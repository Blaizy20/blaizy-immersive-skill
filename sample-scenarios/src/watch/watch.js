/**
 * Scenario 4: VALOIS GENÈVE — 4-Act 3D Scroll Choreography + Dynamic Three.js Hydration
 * - Dynamically imports the PBR Three.js 3D watch stage (code-split cleanly out of non-3D scenarios!)
 * - Drives continuous 3D position, true side-profile case rotation, isometric 3D Z-axis
 *   exploded cutaway (separating crystal, hands, dial, live movement, case, and caseback!),
 *   and reassembly via GSAP ScrollTrigger + frame-rate-independent damping.
 */
import './watch.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const canvas = document.querySelector('#watch-webgl-canvas');
const xrayBtn = document.querySelector('#xray-toggle');
const live = document.querySelector('#watch-live');

async function boot() {
  const { createWatch3DStage } = await import('./watch3d.js');
  const stage = createWatch3DStage(canvas);
  const rig = stage.targetRig;

  // Manual 3D Exploded Cutaway Toggle (accessible + keyboard/reduced-motion parity)
  let manualExploded = false;
  xrayBtn.addEventListener('click', () => {
    manualExploded = !manualExploded;
    xrayBtn.setAttribute('aria-pressed', String(manualExploded));
    gsap.to(rig, {
      explode: manualExploded ? 1 : 0,
      rotY: manualExploded ? 0.62 : -0.24,
      rotX: manualExploded ? 0.28 : 0.12,
      duration: 0.9,
      ease: 'power3.inOut',
      overwrite: 'auto',
    });
    live.textContent = manualExploded
      ? '3D timepiece layers exploded to expose Calibre V-07 mechanical movement.'
      : '3D timepiece reassembled.';
  });

  // 4-Act Continuous 3D Spatial Choreography via gsap.matchMedia
  const mm = gsap.matchMedia();
  mm.add({ isDesktop: '(min-width: 901px)', reduce: '(prefers-reduced-motion: reduce)' }, (ctx) => {
    const { isDesktop, reduce } = ctx.conditions;
    if (reduce) {
      rig.x = 0;
      rig.y = -0.05;
      rig.rotX = 0.1;
      rig.rotY = -0.2;
      rig.scale = 0.95;
      rig.explode = 0;
      return;
    }

    gsap.from('.wt-hero-title', { y: 24, opacity: 0, duration: 1.0, ease: 'power4.out' });

    if (!isDesktop) {
      // Mobile: centered 3D rotation + Z-axis exploded reveal on Act 3
      gsap.to(rig, {
        rotY: 0.72,
        rotX: 0.26,
        explode: 1,
        ease: 'none',
        scrollTrigger: { trigger: '[data-act="3"]', start: 'top 75%', end: 'top 10%', scrub: 0.9 },
      });
      gsap.to(rig, {
        rotY: -0.2,
        rotX: 0.1,
        explode: 0,
        ease: 'none',
        immediateRender: false,
        scrollTrigger: { trigger: '[data-act="4"]', start: 'top 85%', end: 'top 20%', scrub: 0.9 },
      });
      return;
    }

    // Act 01 Initial Hero Pose: dramatic 3/4 establishing angle slightly below headline
    Object.assign(rig, { x: 0, y: -0.22, rotX: 0.14, rotY: -0.22, rotZ: 0.02, scale: 0.92, explode: 0 });

    // Act 01 -> Act 02: Watch glides right and turns to a crisp 3D side profile showing off
    // the 8.4mm titanium case, fluted champagne crown, and twin chronograph pushers!
    gsap.to(rig, {
      x: 1.58,
      y: 0.0,
      rotX: 0.12,
      rotY: -1.06,
      rotZ: -0.06,
      scale: 1.06,
      explode: 0,
      ease: 'none',
      scrollTrigger: { trigger: '[data-act="2"]', start: 'top bottom', end: 'top 12%', scrub: 1 },
    });

    // Act 02 -> Act 03: Watch swings center into dramatic 3/4 cutaway orientation AND
    // explodes all 6 horological layers forward/backward along the Z-axis!
    gsap.to(rig, {
      x: 0.0,
      y: -0.04,
      rotX: 0.26,
      rotY: 0.64,
      rotZ: 0.04,
      scale: 1.04,
      explode: 1.0,
      ease: 'none',
      immediateRender: false,
      scrollTrigger: { trigger: '[data-act="3"]', start: 'top bottom', end: 'top 10%', scrub: 1 },
    });

    // Act 03 -> Act 04: Reassembles with Swiss precision and docks neatly on the left
    // beside the Private Allocation salon reservation card.
    gsap.to(rig, {
      x: -1.55,
      y: 0.02,
      rotX: 0.14,
      rotY: 0.32,
      rotZ: -0.03,
      scale: 0.94,
      explode: 0.0,
      ease: 'none',
      immediateRender: false,
      scrollTrigger: { trigger: '[data-act="4"]', start: 'top bottom', end: 'top 15%', scrub: 1 },
    });
  });

  window.addEventListener('beforeunload', () => {
    mm.revert();
    stage.dispose();
  });
}

boot();

// Private Allocation Form Confirmation
document.querySelector('#allocation-form').addEventListener('submit', (e) => {
  e.preventDefault();
  document.querySelector('#alloc-confirm').hidden = false;
  live.textContent = 'Private dossier request registered.';
});
