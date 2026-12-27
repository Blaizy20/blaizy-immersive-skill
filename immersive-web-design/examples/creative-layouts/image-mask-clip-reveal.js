/**
 * Pattern 06: Architectural Image Mask Reveal (GSAP ScrollTrigger)
 * - Unveils photography via directional CSS clip-path paired with subtle opposing
 *   inner image scale settle (1.12 -> 1.0).
 * - Progressive-enhanced: never hides images in base CSS before JS executes.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const DIRECTIONS = {
  up: 'inset(100% 0% 0% 0%)',
  down: 'inset(0% 0% 100% 0%)',
  left: 'inset(0% 100% 0% 0%)',
  right: 'inset(0% 0% 0% 100%)',
  inset: 'inset(12% 8% 12% 8% round 16px)',
};

export function initImageMaskReveals(selector = '[data-mask-reveal]') {
  const frames = Array.from(document.querySelectorAll(selector));
  if (!frames.length) return () => {};

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    gsap.set(frames, { clearProps: 'clipPath' });
    return () => {};
  }

  const ctx = gsap.context(() => {
    frames.forEach((frame) => {
      const dir = frame.getAttribute('data-mask-reveal') || 'up';
      const fromClip = DIRECTIONS[dir] || DIRECTIONS.up;
      const img = frame.querySelector('img, video');

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: frame,
          start: 'top 85%',
          once: true,
        },
      });

      tl.fromTo(
        frame,
        { clipPath: fromClip },
        { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 0.95, ease: 'power4.out', clearProps: 'clipPath' },
        0
      );

      if (img) {
        tl.fromTo(img, { scale: 1.12 }, { scale: 1, duration: 1.15, ease: 'power3.out', clearProps: 'transform' }, 0);
      }
    });
  });

  return () => ctx.revert();
}
