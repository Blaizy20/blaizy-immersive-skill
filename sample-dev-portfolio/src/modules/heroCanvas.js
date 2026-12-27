/**
 * Dynamically-imported Three.js Kinetic Topographic Wave Mesh (Hero Stage)
 * - Restraint over clichés: dark obsidian gallery chamber with fine architectural
 *   mineral contour wireframe + subtle vermilion highlight ridge.
 * - DPR capped (<= 2 desktop, <= 1.5 mobile), pauses when scrolled off-screen or
 *   when tab is hidden, renders one static sculptural frame on prefers-reduced-motion,
 *   and cleanly disposes all GPU buffers on teardown.
 */
export async function initHeroWebGL(canvas) {
  if (!canvas) return () => {};

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.matchMedia('(pointer: coarse)').matches;

  // Dynamic import keeps Three.js cleanly split out of the critical initial bundle
  const THREE = await import('three');

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    return () => {}; // Clean fallback SVG beneath canvas remains visible
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.setClearColor(0x131417, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x131417, 5.5, 13.5);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
  camera.position.set(0, 2.35, 5.1);
  camera.lookAt(0, -0.1, 0);

  // Architectural wave topography plane (wireframe + subtle inner shaded surface)
  const segs = isMobile ? 28 : 44;
  const geo = new THREE.PlaneGeometry(7.2, 7.2, segs, segs);
  geo.rotateX(-Math.PI * 0.44);

  const basePositions = new Float32Array(geo.attributes.position.array);

  const surfaceMat = new THREE.MeshStandardMaterial({
    color: 0x1b1d22,
    roughness: 0.78,
    metalness: 0.18,
    flatShading: true,
  });
  const surfaceMesh = new THREE.Mesh(geo, surfaceMat);
  scene.add(surfaceMesh);

  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xf3efe6,
    wireframe: true,
    transparent: true,
    opacity: 0.19,
  });
  const wireMesh = new THREE.Mesh(geo, wireMat);
  wireMesh.position.y = 0.012;
  scene.add(wireMesh);

  // Focal vermilion meridian ribbon cutting across the wave surface
  const ribbonPoints = [];
  const ribbonSamples = 48;
  for (let i = 0; i < ribbonSamples; i++) {
    ribbonPoints.push(new THREE.Vector3((i / (ribbonSamples - 1) - 0.5) * 6.8, 0.08, 0));
  }
  const ribbonGeo = new THREE.BufferGeometry().setFromPoints(ribbonPoints);
  const ribbonMat = new THREE.LineBasicMaterial({ color: 0xd83a1e });
  const ribbonLine = new THREE.Line(ribbonGeo, ribbonMat);
  scene.add(ribbonLine);

  // Studio-grade restrained lighting
  const amb = new THREE.AmbientLight(0xf3efe6, 0.7);
  const key = new THREE.DirectionalLight(0xfff4e0, 1.85);
  key.position.set(3.5, 5.0, 4.0);
  const rim = new THREE.DirectionalLight(0xd83a1e, 1.15);
  rim.position.set(-4.0, 2.2, -3.5);
  scene.add(amb, key, rim);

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

  const ac = new AbortController();
  let ptrX = 0;
  let ptrY = 0;
  let smoothX = 0;
  let smoothY = 0;

  if (!isMobile && !reduced) {
    window.addEventListener(
      'pointermove',
      (e) => {
        ptrX = (e.clientX / window.innerWidth - 0.5) * 2;
        ptrY = (e.clientY / window.innerHeight - 0.5) * 2;
      },
      { passive: true, signal: ac.signal }
    );
  }

  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault(), { signal: ac.signal });

  const deformSurface = (t) => {
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const ix = i * 3;
      const bx = basePositions[ix];
      const by = basePositions[ix + 1];
      const bz = basePositions[ix + 2];

      const wave =
        Math.sin(bx * 0.85 + t * 0.9 + smoothX * 1.4) * 0.34 +
        Math.cos(bz * 0.9 - t * 0.7 + smoothY * 1.1) * 0.24 +
        Math.sin((bx + bz) * 0.55 + t * 0.45) * 0.14;

      pos.setY(i, by + wave);
    }
    pos.needsUpdate = true;

    // Update vermilion focal ridge along z = 0 slice
    const rPos = ribbonGeo.attributes.position;
    for (let i = 0; i < ribbonSamples; i++) {
      const x = rPos.getX(i);
      const y =
        Math.sin(x * 0.85 + t * 0.9 + smoothX * 1.4) * 0.34 +
        Math.cos(-t * 0.7 + smoothY * 1.1) * 0.24 +
        Math.sin(x * 0.55 + t * 0.45) * 0.14 +
        0.1;
      rPos.setY(i, y);
    }
    rPos.needsUpdate = true;
  };

  let isVisible = true;
  let rafId = 0;
  let elapsed = 0.8;
  let lastNow = performance.now();

  // Render initial sculptural frame immediately
  deformSurface(elapsed);
  renderer.render(scene, camera);

  const tick = (now) => {
    if (!isVisible || document.hidden || reduced) return;
    const dt = Math.min((now - lastNow) / 1000, 0.05);
    lastNow = now;
    elapsed += dt;

    smoothX += (ptrX - smoothX) * Math.min(1, dt * 4.5);
    smoothY += (ptrY - smoothY) * Math.min(1, dt * 4.5);

    deformSurface(elapsed);

    camera.position.x = smoothX * 0.55;
    camera.position.y = 2.35 - smoothY * 0.28;
    camera.lookAt(0, -0.05, 0);

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    if (isVisible && !reduced) {
      lastNow = performance.now();
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(rafId);
    }
  });
  io.observe(canvas);

  return () => {
    ac.abort();
    io.disconnect();
    ro.disconnect();
    cancelAnimationFrame(rafId);
    geo.dispose();
    ribbonGeo.dispose();
    surfaceMat.dispose();
    wireMat.dispose();
    ribbonMat.dispose();
    renderer.dispose();
  };
}
