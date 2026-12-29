/**
 * Pattern 12: Scroll-Driven Exploded View & Vertical Mobile Assembly / Process Stage (v3.3)
 *
 * - Intended Use Cases: Hardware disassembly, manufacturing stages, layered packaging, or
 *   architectural section cutaways across desktop AND portrait mobile.
 * - Required Assets: Transparent layered WebP/PNG cutouts (or Three.js sub-meshes via `onProgress`).
 *   Each layer defines desktop offsets (`data-explode-x`, `data-explode-y`, `data-explode-rot`)
 *   and optional portrait mobile vertical offsets (`data-mobile-y`).
 * - Implementation Requirements: GSAP + ScrollTrigger; zero WebGL required for 2D layered assets.
 * - Initialization: `const cleanup = initExplodedProductView({ stageSelector, ... })`.
 * - Cleanup: Call returned cleanup fn to abort listeners and revert `gsap.matchMedia()`.
 * - Responsive Behavior: Desktop uses full multi-axis separation; mobile portrait switches to
 *   clean vertical Y assembly (`x: 0`) so components never clip off narrow `320px–430px` edges!
 * - Touch Behavior: Preserves native vertical scrolling; tap hotspots / toggle button inspect layers directly.
 * - Reduced-Motion Behavior: Keeps static assembled frame by default; toggle snaps cleanly to
 *   exploded view with zero spatial travel and full callout visibility.
 * - Performance Considerations: Animates strictly GPU transforms & opacity; zero layout reflows.
 * - Fallback Behavior: Assembled hero layer & semantic callout list remain readable without JS.
 * - Known Limitations: Transparent cutouts must share consistent camera angle & lighting direction.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initExplodedProductView({
  stageSelector = '.exploded-stage',
  toggleBtnSelector = '[data-explode-toggle]',
  onProgress = null, // Optional: (progress01) => void for driving 3D or process readouts
} = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return () => {};
  const stage = document.querySelector(stageSelector);
  if (!stage) return () => {};

  const layers = gsap.utils.toArray('[data-explode-layer]', stage);
  const callouts = gsap.utils.toArray('[data-explode-callout]', stage);
  const toggleBtn = document.querySelector(toggleBtnSelector);
  if (!layers.length) return () => {};

  const ac = new AbortController();
  const mm = gsap.matchMedia();
  let isExploded = false;

  const targetOffsetFor = (el, isDesktop) => {
    const dx = isDesktop ? parseFloat(el.dataset.explodeX || '0') : 0; // Never clip horizontally on phones!
    const dy = isDesktop
      ? parseFloat(el.dataset.explodeY || '0')
      : parseFloat(el.dataset.mobileY || String(parseFloat(el.dataset.explodeY || '0') * 0.72));
    const rot = isDesktop ? parseFloat(el.dataset.explodeRot || '0') : 0;
    return { x: dx, y: dy, rotate: rot };
  };

  const setExplodedState = (expanded, duration = 0.6) => {
    isExploded = expanded;
    const isDesktop = window.matchMedia('(min-width: 768px)').matches;
    toggleBtn?.setAttribute('aria-pressed', String(expanded));
    layers.forEach((el) => {
      const t = expanded ? targetOffsetFor(el, isDesktop) : { x: 0, y: 0, rotate: 0 };
      gsap.to(el, { ...t, duration, ease: 'power3.out', overwrite: 'auto' });
    });
    gsap.to(callouts, {
      opacity: expanded ? 1 : 0,
      y: expanded ? 0 : 10,
      duration: duration * 0.6,
      stagger: 0.04,
      overwrite: 'auto',
    });
    onProgress?.(expanded ? 1 : 0);
  };

  toggleBtn?.addEventListener(
    'click',
    () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setExplodedState(!isExploded, reduced ? 0.01 : 0.6);
    },
    { signal: ac.signal }
  );

  mm.add(
    {
      isDesktop: '(min-width: 768px)',
      isShortLandscape: '(max-height: 500px)',
      reduceMotion: '(prefers-reduced-motion: reduce)',
    },
    (context) => {
      const { isDesktop, isShortLandscape, reduceMotion } = context.conditions;

      if (reduceMotion) {
        gsap.set(callouts, { opacity: 1, y: 0 });
        return;
      }

      gsap.set(callouts, { opacity: 0, y: 12 });
      const shouldPin = isDesktop && !isShortLandscape;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: shouldPin ? 'top top' : 'top 22%',
          end: shouldPin ? '+=1600' : '+=820',
          pin: shouldPin,
          scrub: 0.75,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => onProgress?.(self.progress),
        },
      });

      layers.forEach((el) => {
        const t = targetOffsetFor(el, isDesktop);
        tl.to(el, { ...t, ease: 'power2.inOut', duration: 1 }, 0);
      });

      tl.to(callouts, { opacity: 1, y: 0, stagger: 0.1, duration: 0.42, ease: 'power2.out' }, 0.55);
    }
  );

  return () => {
    ac.abort();
    mm.revert();
  };
}
