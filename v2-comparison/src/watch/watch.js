import './watch.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const canvas = document.querySelector('#w2-canvas');
const explodeBtn = document.querySelector('#w2-explode-btn');
const live = document.querySelector('#w2-live');

async function boot() {
  const { createWatch3Dv2 } = await import('./watch3d.js');
  const stage = createWatch3Dv2(canvas);
  const rig = stage.targetRig;

  let manual = false;
  explodeBtn.addEventListener('click', () => {
    manual = !manual;
    explodeBtn.setAttribute('aria-pressed', String(manual));
    gsap.to(rig, { explode: manual ? 1 : 0, duration: 0.85, ease: 'power3.inOut', overwrite: 'auto' });
    live.textContent = manual ? 'Calibre layers exploded.' : 'Calibre layers assembled.';
  });

  const mm = gsap.matchMedia();
  mm.add({ isDesktop: '(min-width: 921px)', reduce: '(prefers-reduced-motion: reduce)' }, (ctx) => {
    const { isDesktop, reduce } = ctx.conditions;
    if (!isDesktop) {
      // Independent Portrait Framing: Watch sits cleanly in upper half above scrolled copy
      Object.assign(rig, { x: 0, y: 0.72, rotX: 0.14, rotY: -0.22, rotZ: 0, scale: 0.72, explode: 0 });
      if (reduce) return;
      gsap.to(rig, { rotY: 0.58, explode: 1, ease: 'none', scrollTrigger: { trigger: '[data-act="3"]', start: 'top 75%', end: 'top 15%', scrub: 0.85 } });
      gsap.to(rig, { rotY: -0.18, explode: 0, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '[data-act="4"]', start: 'top 80%', end: 'top 25%', scrub: 0.85 } });
      return;
    }

    // Strict Desktop Safe-Zone Blocking: Watch & copy ALWAYS occupy opposing sides (zero text collision!)
    Object.assign(rig, { x: 1.35, y: 0, rotX: 0.1, rotY: -0.34, rotZ: 0.02, scale: 0.96, explode: 0 });
    if (reduce) return;

    // Act 2: Watch crosses smoothly to left clear zone and shows crisp side profile
    gsap.to(rig, {
      x: -1.35, y: 0, rotX: 0.08, rotY: 1.08, rotZ: 0.04, scale: 1.0, explode: 0, ease: 'none',
      scrollTrigger: { trigger: '[data-act="2"]', start: 'top bottom', end: 'top 15%', scrub: 1 },
    });

    // Act 3: Watch crosses right into clear 58% showcase zone & explodes all 6 layers along Z!
    gsap.to(rig, {
      x: 1.15, y: 0, rotX: 0.24, rotY: -0.68, rotZ: -0.02, scale: 0.92, explode: 1, ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: '[data-act="3"]', start: 'top bottom', end: 'top 12%', scrub: 1 },
    });

    // Act 4: Watch reassembles cleanly on the left beside the Private Salon card
    gsap.to(rig, {
      x: -1.38, y: 0, rotX: 0.12, rotY: 0.3, rotZ: 0, scale: 0.92, explode: 0, ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: '[data-act="4"]', start: 'top bottom', end: 'top 18%', scrub: 1 },
    });
  });

  window.addEventListener('beforeunload', () => { mm.revert(); stage.dispose(); });
}

boot();

document.querySelector('#w2-form').addEventListener('submit', (e) => {
  e.preventDefault();
  document.querySelector('#w2-confirm').hidden = false;
  live.textContent = 'Private salon inquiry recorded.';
});
