/**
 * Patterns 10 & 03: Floating Object Animation + Contact Shadow Sync
 * - Pairs asymmetric sine-wave vertical drift & slight tilt with a synchronized
 *   ground shadow scale/opacity shift that sells physical weight.
 * - Pauses automatically when scrolled out of view via IntersectionObserver.
 */
import gsap from 'gsap';

export function initFloatingObjects(selector = '[data-float-stage]') {
  const stages = Array.from(document.querySelectorAll(selector));
  if (!stages.length) return () => {};

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return () => {};

  const timelines = new Map();

  stages.forEach((stage) => {
    const obj = stage.querySelector('[data-float-object]') || stage;
    const shadow = stage.querySelector('[data-float-shadow]');
    const amp = parseFloat(stage.dataset.floatAmp || '9');

    const tl = gsap.timeline({ repeat: -1, yoyo: true, paused: true });
    tl.to(obj, { y: -amp, rotation: 1.4, duration: 2.8, ease: 'sine.inOut' }, 0);

    if (shadow) {
      tl.to(shadow, { scale: 0.9, opacity: 0.55, duration: 2.8, ease: 'sine.inOut' }, 0);
    }

    timelines.set(stage, tl);
  });

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const tl = timelines.get(entry.target);
        if (!tl) return;
        if (entry.isIntersecting) tl.play();
        else tl.pause();
      });
    },
    { threshold: 0.05 }
  );

  stages.forEach((s) => io.observe(s));

  return () => {
    io.disconnect();
    timelines.forEach((tl) => tl.kill());
  };
}
