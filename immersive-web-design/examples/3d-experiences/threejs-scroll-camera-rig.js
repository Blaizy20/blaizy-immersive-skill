/**
 * Pattern 24: Three.js Scroll-Based Spline Camera Rig (Hardened v3.2)
 * Reference pattern inspired by brunosimon/folio-2019 & AlexZhangji/turbine-explorer.
 * - Explicit resource ownership: disposes ONLY resources explicitly passed in
 *   `ownedResources` (never blindly destroys caller-shared scene assets!).
 * - True reduced-motion behavior: zero continuous rAF loop (renders strictly on demand).
 * - Guards against rendering after teardown, handles hidden tabs & live motion changes.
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
  ownedResources = null, // Optional: { geometries?: [], materials?: [], textures?: [], renderTargets?: [] }
} = {}) {
  if (typeof window === 'undefined' || !canvas || !scene) {
    return { setProgress: () => {}, dispose: () => {} };
  }

  const isMobile = window.matchMedia('(pointer: coarse)').matches;
  const reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = reducedMQ.matches;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const camera = new THREE.PerspectiveCamera(isMobile ? 50 : 40, 1, 0.1, 100);
  const posCurve = new THREE.CatmullRomCurve3(positionPoints);
  const lookCurve = new THREE.CatmullRomCurve3(lookAtPoints);

  const targetPos = new THREE.Vector3();
  const targetLook = new THREE.Vector3();
  const smoothLook = lookAtPoints[0].clone();
  camera.position.copy(positionPoints[0]);
  camera.lookAt(smoothLook);

  let targetProgress = 0;
  let currentProgress = 0;
  let pointerX = 0;
  let pointerY = 0;
  let isVisible = true;
  let disposed = false;
  let rafId = 0;
  let loopRunning = false;
  let lastTime = performance.now();

  const ac = new AbortController();

  const renderStaticPose = (progress) => {
    if (disposed) return;
    const t = THREE.MathUtils.clamp(progress, 0, 1);
    currentProgress = t;
    posCurve.getPointAt(t, camera.position);
    lookCurve.getPointAt(t, smoothLook);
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
    posCurve.getPointAt(t, targetPos);
    lookCurve.getPointAt(t, targetLook);

    if (!isMobile) {
      targetPos.x += pointerX * 0.18;
      targetPos.y -= pointerY * 0.12;
    }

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
      if (reduced && isVisible && !document.hidden) {
        renderStaticPose(targetProgress);
      }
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
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
    renderer.setSize(rect.width, rect.height, false);
    if (reduced) renderStaticPose(targetProgress);
  };
  resize();

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  if (!isMobile) {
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

  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault(), { signal: ac.signal });
  document.addEventListener('visibilitychange', syncLoop, { signal: ac.signal });
  reducedMQ.addEventListener(
    'change',
    (e) => {
      reduced = e.matches;
      syncLoop();
    },
    { signal: ac.signal }
  );

  const io = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    syncLoop();
  });
  io.observe(canvas);

  // Initial static render if reduced motion
  if (reduced) renderStaticPose(0);

  return {
    setProgress(p) {
      if (disposed) return;
      targetProgress = THREE.MathUtils.clamp(p, 0, 1);
      if (reduced) renderStaticPose(targetProgress);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      ac.abort();
      io.disconnect();
      ro.disconnect();
      stopLoop();

      // Dispose ONLY exclusively owned resources; never destroy caller-shared assets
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
