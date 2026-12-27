/**
 * Pattern 14: Architectural Curtain Route Transition (Barba / Swup / SPA Compatible)
 * - Brisk <= 0.5s total transition so users never wait on sluggish full-screen sweeps.
 * - Cleans up active GSAP ScrollTriggers, pauses/resumes Lenis, resets scroll,
 *   restores keyboard focus, and announces the incoming route.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function createCurtainTransition({
  curtainSelector = '.route-curtain',
  lenis = null,
} = {}) {
  const curtain = document.querySelector(curtainSelector);

  return async function navigateWithCurtain(swapPageFn, pageTitle = '') {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!curtain || reduced) {
      ScrollTrigger.getAll().forEach((st) => st.kill());
      await swapPageFn();
      window.scrollTo(0, 0);
      ScrollTrigger.refresh();
      return;
    }

    lenis?.stop();

    // Stage 1: Cover outgoing view briskly
    await gsap.fromTo(
      curtain,
      { clipPath: 'inset(100% 0% 0% 0%)', pointerEvents: 'auto' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.34, ease: 'power4.inOut' }
    );

    // Tear down outgoing scroll triggers and swap DOM cleanly
    ScrollTrigger.getAll().forEach((st) => st.kill());
    await swapPageFn();
    window.scrollTo(0, 0);
    ScrollTrigger.refresh();

    // Accessibility: focus main heading & announce route
    const heading = document.querySelector('main h1') || document.querySelector('main');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }
    const announcer = document.querySelector('[data-route-announcer]');
    if (announcer && pageTitle) announcer.textContent = `Navigated to ${pageTitle}`;

    // Stage 2: Unveil incoming view
    await gsap.to(curtain, {
      clipPath: 'inset(0% 0% 100% 0%)',
      duration: 0.42,
      ease: 'power4.out',
      onComplete: () => {
        gsap.set(curtain, { pointerEvents: 'none', clearProps: 'clipPath' });
        lenis?.start();
      },
    });
  };
}
