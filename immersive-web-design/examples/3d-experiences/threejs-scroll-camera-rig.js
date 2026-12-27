/**
 * Pattern 24: Three.js Scroll-Based Spline Camera Rig (Zero Per-Frame GC)
 * Reference pattern inspired by brunosimon/folio-2019 & AlexZhangji/turbine-explorer.
 * - Glides camera position & lookAt target smoothly along authored CatmullRomCurve3 splines.
 * - Pre-allocates Vector3 scratch buffers outside the render loop for zero GC churn.
 * - Pauses rendering automatically when off-screen or backgrounded and disposes cleanly.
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
}) {
  const isMobile = window.matchMedia('(pointer: coarse)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const camera = new THREE.PerspectiveCamera(isMobile ? 50 : 40, 1, 0.1, 100);
  const posCurve = new THREE.CatmullRomCurve3(positionPoints);
  const lookCurve = new THREE.CatmullRomCurve3(lookAtPoints);

  // Pre-allocated vectors (zero garbage collection inside render loop)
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
  let rafId = 0;
  let lastTime = performance.now();

  const ac = new AbortController();

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
    renderer.setSize(rect.width, rect.height, false);
  };
  resize();

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  if (!isMobile && !reduced) {
    window.addEventListener(
      'pointermove',
      (e) => {
        pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
        pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
      },
      { passive: true, signal: ac.signal }
    );
  }

  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault(), { signal: ac.signal });

  const renderFrame = (now) => {
    if (!isVisible || document.hidden) return;
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    currentProgress = reduced
      ? targetProgress
      : THREE.MathUtils.damp(currentProgress, targetProgress, 5, dt);

    const t = THREE.MathUtils.clamp(currentProgress, 0, 1);
    posCurve.getPointAt(t, targetPos);
    lookCurve.getPointAt(t, targetLook);

    if (!isMobile && !reduced) {
      targetPos.x += pointerX * 0.18;
      targetPos.y -= pointerY * 0.12;
    }

    camera.position.lerp(targetPos, 1 - Math.exp(-7 * dt));
    smoothLook.lerp(targetLook, 1 - Math.exp(-7 * dt));
    camera.lookAt(smoothLook);

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(renderFrame);
  };

  const io = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    if (isVisible) {
      lastTime = performance.now();
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(renderFrame);
    } else {
      cancelAnimationFrame(rafId);
    }
  });
  io.observe(canvas);

  return {
    setProgress(p) {
      targetProgress = THREE.MathUtils.clamp(p, 0, 1);
      if (reduced) {
        posCurve.getPointAt(targetProgress, camera.position);
        lookCurve.getPointAt(targetProgress, smoothLook);
        camera.lookAt(smoothLook);
        renderer.render(scene, camera);
      }
    },
    dispose() {
      ac.abort();
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(rafId);
      scene.traverse((obj) => {
        if (obj.isMesh) {
          obj.geometry?.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m?.dispose?.());
        }
      });
      renderer.dispose();
    },
  };
}
