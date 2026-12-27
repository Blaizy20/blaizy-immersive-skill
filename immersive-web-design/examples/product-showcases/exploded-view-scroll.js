/**
 * Pattern 12: Scroll-Driven Exploded Product View (Zero-WebGL Layered Cutouts)
 * - Works identically with transparent WebP product component layers OR as a
 *   state driver for 3D Three.js sub-meshes (verified in AlexZhangji/turbine-explorer
 *   and StovBuilds/brand-homepage-reimagined).
 * - Each layer specifies `data-explode-y` / `data-explode-x` / `data-explode-rot`.
 * - Includes an accessible toggle button for reduced-motion & keyboard users.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initExplodedProductView({
  stageSelector = '.exploded-stage',
  toggleBtnSelector = '[data-explode-toggle]',
}) {
  const stage = document.querySelector(stageSelector);
  if (!stage) return () => {};

  const layers = gsap.utils.toArray('[data-explode-layer]', stage);
  const callouts = gsap.utils.toArray('[data-explode-callout]', stage);
  const toggleBtn = document.querySelector(toggleBtnSelector);
  if (!layers.length) return () => {};

  const ac = new AbortController();
  const mm = gsap.matchMedia();
  let isExploded = false;

  const setExplodedState = (expanded, duration = 0.65) => {
    isExploded = expanded;
    toggleBtn?.setAttribute('aria-pressed', String(expanded));
    layers.forEach((el) => {
      gsap.to(el, {
        x: expanded ? parseFloat(el.dataset.explodeX || '0') : 0,
        y: expanded ? parseFloat(el.dataset.explodeY || '0') : 0,
        rotate: expanded ? parseFloat(el.dataset.explodeRot || '0') : 0,
        duration,
        ease: 'power3.out',
      });
    });
    gsap.to(callouts, {
      opacity: expanded ? 1 : 0,
      y: expanded ? 0 : 10,
      duration: duration * 0.6,
      stagger: 0.05,
    });
  };

  toggleBtn?.addEventListener(
    'click',
    () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setExplodedState(!isExploded, reduced ? 0.01 : 0.65);
    },
    { signal: ac.signal }
  );

  mm.add(
    {
      isDesktop: '(min-width: 768px)',
      reduceMotion: '(prefers-reduced-motion: reduce)',
    },
    (context) => {
      const { isDesktop, reduceMotion } = context.conditions;

      if (reduceMotion) {
        // Leave assembled cleanly; keyboard users toggle full exploded view instantly
        gsap.set(callouts, { opacity: 1, y: 0 });
        return;
      }

      gsap.set(callouts, { opacity: 0, y: 12 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: isDesktop ? 'top top' : 'top 20%',
          end: isDesktop ? '+=1800' : '+=900',
          pin: isDesktop,
          scrub: 0.85,
          anticipatePin: 1,
        },
      });

      layers.forEach((el) => {
        const factor = isDesktop ? 1 : 0.55;
        tl.to(
          el,
          {
            x: parseFloat(el.dataset.explodeX || '0') * factor,
            y: parseFloat(el.dataset.explodeY || '0') * factor,
            rotate: parseFloat(el.dataset.explodeRot || '0') * factor,
            ease: 'power2.inOut',
            duration: 1,
          },
          0
        );
      });

      tl.to(callouts, { opacity: 1, y: 0, stagger: 0.12, duration: 0.45, ease: 'power2.out' }, 0.55);
    }
  );

  return () => {
    ac.abort();
    mm.revert();
  };
}
