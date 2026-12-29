/**
 * Pattern 24: Responsive Desktop & Mobile Portrait Three.js Scroll Camera Rig (v3.3)
 * Inspired by brunosimon/folio-2019, Aether 1, and Kinza mobile 3D camera blocking.
 *
 * - Intended Use Cases: Scroll-choreographed 3D product showcases, spatial architecture tours,
 *   and interactive hero models requiring distinct desktop landscape vs. mobile portrait framing.
 * - Required Assets: Caller-provided `THREE.Scene` and `<canvas>` (plus static LCP poster behind canvas).
 * - Implementation Requirements: `three`; pass optional `ownedResources` for exclusive GPU disposal.
 * - Initialization: `const rig = createScrollCameraRig({ canvas, scene, ... })`; drive via `rig.setProgress(0..1)`.
 * - Cleanup: `rig.dispose()` aborts listeners, observers, rAF loop, renderer, and ONLY owned resources.
 * - Responsive Behavior: Automatically selects `mobilePositionPoints`/`mobileLookAtPoints` & wider
 *   portrait FOV when `width < 768px` (or `height > width`), recalculating cleanly on orientation flips.
 * - Touch Behavior: Supports optional horizontal-only drag inspection (`touch-action: pan-y`) so
 *   vertical swipes ALWAYS scroll the page cleanly without getting trapped in the canvas!
 * - Reduced-Motion Behavior: Zero continuous rAF loop; renders strictly on-demand on `setProgress`,
 *   resize, or user drag, and listens for live mid-session reduced-motion preference changes.
 * - Performance Considerations: Pre-allocated Vector3 buffers (zero per-frame GC), dynamic DPR
 *   governor hook (`setPixelRatioCap`), off-screen IntersectionObserver & hidden-tab pause.
 * - Fallback Behavior: Keep a matched static poster `<img>` behind `<canvas>` for WebGL-unavailable devices.
 * - Known Limitations: Does not dispose caller-owned scene meshes unless listed in `ownedResources`.
 */
import * as THREE from 'three';

export function createScrollCameraRig({
  canvas,
  scene,
  positionPoints = [
    new THREE.Vector3(0, 1.4, 6.0),
    new THREE.Vector3(3.2, 1.1, 3.4),
    new THREE.Vector3(-2.6, 2.2, 3.8),
    new THREE.Vector3(0, 0.9, 4.2),
  ],
  lookAtPoints = [
    new THREE.Vector3(0, 0.4, 0),
    new THREE.Vector3(0, 0.6, 0),
    new THREE.Vector3(0, 0.3, 0),
    new THREE.Vector3(0, 0.4, 0),
  ],
  // Optional portrait mobile spline (defaults to pulled-back centered framing so product never crops)
  mobilePositionPoints = null,
  mobileLookAtPoints = null,
  desktopFov = 38,
  mobileFov = 48,
  enableHorizontalDrag = true,
  ownedResources = null, // Optional: { geometries?: [], materials?: [], textures?: [], renderTargets?: [] }
} = {}) {
  if (typeof window === 'undefined' || !canvas || !scene) {
    return { setProgress: () => {}, setPixelRatioCap: () => {}, dispose: () => {} };
  }

  const isCoarse = window.matchMedia('(pointer: coarse)').matches;
  const reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = reducedMQ.matches;
  let dprCap = isCoarse ? 1.5 : 2;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const desktopPosCurve = new THREE.CatmullRomCurve3(positionPoints);
  const desktopLookCurve = new THREE.CatmullRomCurve3(lookAtPoints);
  const mobilePosCurve = new THREE.CatmullRomCurve3(
    mobilePositionPoints || positionPoints.map((p) => new THREE.Vector3(p.x * 0.35, p.y + 0.25, p.z * 1.22))
  );
  const mobileLookCurve = new THREE.CatmullRomCurve3(
    mobileLookAtPoints || lookAtPoints.map((p) => new THREE.Vector3(p.x * 0.35, p.y + 0.15, p.z))
  );

  const isPortraitViewport = () => window.innerWidth < 768 || window.innerHeight > window.innerWidth * 1.15;
  const activeCurves = () =>
    isPortraitViewport()
      ? { pos: mobilePosCurve, look: mobileLookCurve }
      : { pos: desktopPosCurve, look: desktopLookCurve };

  const camera = new THREE.PerspectiveCamera(isPortraitViewport() ? mobileFov : desktopFov, 1, 0.1, 100);

  const targetPos = new THREE.Vector3();
  const targetLook = new THREE.Vector3();
  const smoothLook = lookAtPoints[0].clone();
  activeCurves().pos.getPointAt(0, camera.position);
  activeCurves().look.getPointAt(0, smoothLook);
  camera.lookAt(smoothLook);

  let targetProgress = 0;
  let currentProgress = 0;
  let pointerX = 0;
  let pointerY = 0;
  let dragYaw = 0;
  let isVisible = true;
  let disposed = false;
  let rafId = 0;
  let loopRunning = false;
  let lastTime = performance.now();

  const ac = new AbortController();

  const renderStaticPose = (progress) => {
    if (disposed) return;
    const t = THREE.MathUtils.clamp(progress, 0, 1);
    const { pos, look } = activeCurves();
    currentProgress = t;
    pos.getPointAt(t, camera.position);
    camera.position.x += Math.sin(dragYaw) * 0.65;
    look.getPointAt(t, smoothLook);
    camera.lookAt(smoothLook);
    renderer.render(scene, camera);
  };

  const stopLoop = () => {
    cancelAnimationFrame(rafId);
    loopRunning = false;
  };

  const renderFrame = (now) => {
    if (disposed || !isVisible || document.hidden || reduced) {
      loopRunning = false;
      return;
    }
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    currentProgress = THREE.MathUtils.damp(currentProgress, targetProgress, 5, dt);
    const t = THREE.MathUtils.clamp(currentProgress, 0, 1);
    const { pos, look } = activeCurves();
    pos.getPointAt(t, targetPos);
    look.getPointAt(t, targetLook);

    if (!isCoarse) {
      targetPos.x += pointerX * 0.18;
      targetPos.y -= pointerY * 0.12;
    }
    targetPos.x += Math.sin(dragYaw) * 0.65;

    camera.position.lerp(targetPos, 1 - Math.exp(-7 * dt));
    smoothLook.lerp(targetLook, 1 - Math.exp(-7 * dt));
    camera.lookAt(smoothLook);

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(renderFrame);
  };

  const syncLoop = () => {
    if (disposed) return;
    if (reduced || !isVisible || document.hidden) {
      stopLoop();
      if (reduced && isVisible && !document.hidden) renderStaticPose(targetProgress);
      return;
    }
    if (!loopRunning) {
      loopRunning = true;
      lastTime = performance.now();
      rafId = requestAnimationFrame(renderFrame);
    }
  };

  const resize = () => {
    if (disposed) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    camera.fov = isPortraitViewport() ? mobileFov : desktopFov;
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    renderer.setSize(rect.width, rect.height, false);
    if (reduced) renderStaticPose(targetProgress);
  };
  resize();

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  if (!isCoarse) {
    window.addEventListener(
      'pointermove',
      (e) => {
        if (reduced) return;
        pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
        pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
      },
      { passive: true, signal: ac.signal }
    );
  }

  // Horizontal-only drag inspection that NEVER hijacks vertical touch scrolling (`pan-y`)
  if (enableHorizontalDrag) {
    canvas.style.touchAction = 'pan-y';
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let lockedAxis = null;
    canvas.addEventListener(
      'pointerdown',
      (e) => {
        dragging = true;
        startX = e.clientX;
        startY = e.clientY;
        lockedAxis = null;
      },
      { passive: true, signal: ac.signal }
    );
    window.addEventListener(
      'pointermove',
      (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (!lockedAxis && Math.hypot(dx, dy) > 6) {
          lockedAxis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
        }
        if (lockedAxis !== 'x') return;
        dragYaw = THREE.MathUtils.clamp(dragYaw + dx * 0.006, -0.9, 0.9);
        startX = e.clientX;
        if (reduced) renderStaticPose(targetProgress);
      },
      { passive: true, signal: ac.signal }
    );
    window.addEventListener('pointerup', () => { dragging = false; lockedAxis = null; }, { signal: ac.signal });
  }

  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault(), { signal: ac.signal });
  document.addEventListener('visibilitychange', syncLoop, { signal: ac.signal });
  reducedMQ.addEventListener('change', (e) => { reduced = e.matches; syncLoop(); }, { signal: ac.signal });

  const io = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    syncLoop();
  });
  io.observe(canvas);

  if (reduced) renderStaticPose(0);

  return {
    setProgress(p) {
      if (disposed) return;
      targetProgress = THREE.MathUtils.clamp(p, 0, 1);
      if (reduced) renderStaticPose(targetProgress);
    },
    setPixelRatioCap(nextCap) {
      dprCap = Math.max(0.75, Math.min(2, nextCap));
      resize();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      ac.abort();
      io.disconnect();
      ro.disconnect();
      stopLoop();
      if (ownedResources) {
        ownedResources.geometries?.forEach((g) => g?.dispose?.());
        ownedResources.materials?.forEach((m) => m?.dispose?.());
        ownedResources.textures?.forEach((t) => t?.dispose?.());
        ownedResources.renderTargets?.forEach((rt) => rt?.dispose?.());
      }
      renderer.dispose();
    },
  };
}
