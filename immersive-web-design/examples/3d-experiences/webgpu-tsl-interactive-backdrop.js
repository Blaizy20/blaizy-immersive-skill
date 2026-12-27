/**
 * Patterns 32 & 35: Three.js WebGPU + TSL Interactive Surface Backdrop
 * Reference architecture verified in codrops/ScrollAnimationsGrid/js/stage.js
 * and Three.js WebGPURenderer documentation.
 * - Uses `three/webgpu` and `three/tsl` (automatically transpiles to WGSL on
 *   WebGPU browsers AND falls back transparently to GLSL / WebGL 2!).
 * - Restrained monochrome/warm-mineral light interference (zero cliché neon glow).
 * - Automatically pauses off-screen and stops completely under prefers-reduced-motion.
 */
import * as THREE from 'three/webgpu';
import { Fn, uniform, uv, vec2, vec3, sin, cos, length, mix, smoothstep } from 'three/tsl';

export async function initWebGPUTSLBackdrop({
  canvas,
  colorA = '#121316',
  colorB = '#23252b',
  highlight = '#d6cfc2',
}) {
  if (!canvas) return () => {};

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.matchMedia('(pointer: coarse)').matches;

  const renderer = new THREE.WebGPURenderer({ canvas, antialias: false, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5));
  await renderer.init(); // Required before first render in Three.js WebGPURenderer

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const uTime = uniform(0);
  const uPointer = uniform(new THREE.Vector2(0.5, 0.5));
  const uColorA = uniform(new THREE.Color(colorA));
  const uColorB = uniform(new THREE.Color(colorB));
  const uHighlight = uniform(new THREE.Color(highlight));

  // Procedural TSL silk-wave interference node graph (compiles to WGSL or GLSL)
  const surfaceColorNode = Fn(() => {
    const st = uv();
    const waveA = sin(st.x.mul(5.0).add(uTime.mul(0.35))).mul(cos(st.y.mul(4.0).sub(uTime.mul(0.25))));
    const baseMix = mix(uColorA, uColorB, waveA.mul(0.5).add(0.5));

    // Whisper-subtle pointer light falloff
    const d = length(st.sub(uPointer));
    const sheen = smoothstep(0.45, 0.0, d).mul(0.14);
    return mix(baseMix, uHighlight, sheen);
  });

  const material = new THREE.MeshBasicNodeMaterial();
  material.colorNode = surfaceColorNode();

  const geometry = new THREE.PlaneGeometry(2, 2);
  const quad = new THREE.Mesh(geometry, material);
  scene.add(quad);

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    renderer.setSize(rect.width, rect.height, false);
  };
  resize();

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const ac = new AbortController();
  const targetPtr = new THREE.Vector2(0.5, 0.5);

  if (!isMobile && !reduced) {
    window.addEventListener(
      'pointermove',
      (e) => {
        targetPtr.set(e.clientX / window.innerWidth, 1 - e.clientY / window.innerHeight);
      },
      { passive: true, signal: ac.signal }
    );
  }

  let isVisible = true;
  let rafId = 0;
  let last = performance.now();

  const renderFrame = (now) => {
    if (!isVisible || document.hidden) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    uTime.value += dt;
    uPointer.value.lerp(targetPtr, 1 - Math.exp(-5 * dt));
    renderer.render(scene, camera);

    if (!reduced) {
      rafId = requestAnimationFrame(renderFrame);
    }
  };

  // Paint single crisp static frame under prefers-reduced-motion
  if (reduced) {
    renderer.render(scene, camera);
  }

  const io = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    if (isVisible && !reduced) {
      last = performance.now();
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(renderFrame);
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
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  };
}
