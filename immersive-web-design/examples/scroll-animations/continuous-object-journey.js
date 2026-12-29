/**
 * Pattern 11 & 30: Continuous Persistent-Object & Multi-Layer Scroll Choreography (v3.3)
 * Inspired by codrops/OneElementScroll (`Flip.fit` responsive waypoints) & Kinza/Tabasco journeys.
 *
 * - Intended Use Cases: Persistent product, bottle, architectural frame, or UI card traveling
 *   seamlessly across heterogeneous editorial chapters while coordinating background, lighting,
 *   and typography from ONE normalized scroll progression.
 * - Required Assets: One primary focal DOM element (`.journey-hero-object`) + responsive layout
 *   waypoint boxes (`[data-journey-step]`) carrying optional `data-bg`, `data-ink`, `data-accent`.
 * - Implementation Requirements: GSAP (`ScrollTrigger`, `Flip`); zero hardcoded desktop coordinates.
 * - Initialization: `const cleanup = initContinuousObjectJourney({ ... })`.
 * - Cleanup: Call returned `cleanup()` on route leave/unmount (kills triggers, Flip ctx & resize timer).
 * - Responsive Behavior: Reads actual CSS layout geometry of `[data-journey-step]` waypoints on
 *   desktop, tablet, mobile portrait, and mobile landscape—automatically rebuilding cleanly on resize.
 * - Touch Behavior: Preserves native vertical scrolling (no scroll hijacking); direct `#anchor`
 *   jumps settle accurately onto the matching waypoint state.
 * - Reduced-Motion Behavior: Places object cleanly in its opening resting slot with instant theme
 *   updates and zero spatial travel; handles mid-session preference changes.
 * - Performance Considerations: Uses GPU-composited Flip transforms & CSS custom properties; debounces
 *   resize recalculation (`180ms`) to avoid layout thrash.
 * - Fallback Behavior: Without JS or under reduced motion, semantic sections and product imagery remain visible.
 * - Known Limitations: Waypoint boxes must remain in layout flow (do not use `display: none` on active steps).
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';

gsap.registerPlugin(ScrollTrigger, Flip);

export function initContinuousObjectJourney({
  wrapperSelector = '.journey-wrapper',
  objectSelector = '.journey-hero-object',
  stepSelector = '[data-journey-step]',
  onProgress = null, // Optional callback: ({ progress, stepIndex, totalSteps }) => void
} = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return () => {};
  const wrapper = document.querySelector(wrapperSelector);
  const heroObj = document.querySelector(objectSelector);
  const steps = Array.from(document.querySelectorAll(stepSelector));
  if (!wrapper || !heroObj || !steps.length) return () => {};

  const root = document.documentElement;
  const reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ac = new AbortController();

  let flipCtx = null;
  let resizeTimer = 0;
  let lastStepIdx = -1;

  const applyStepAtmosphere = (idx) => {
    const step = steps[idx];
    if (!step || idx === lastStepIdx) return;
    lastStepIdx = idx;
    const bg = step.getAttribute('data-bg');
    const ink = step.getAttribute('data-ink');
    const accent = step.getAttribute('data-accent');
    if (bg) root.style.setProperty('--journey-bg', bg);
    if (ink) root.style.setProperty('--journey-ink', ink);
    if (accent) root.style.setProperty('--journey-accent', accent);
    steps.forEach((el, i) => el.setAttribute('data-step-active', String(i === idx)));
  };

  const build = () => {
    flipCtx?.revert();
    flipCtx = null;
    lastStepIdx = -1;

    if (reducedMQ.matches) {
      gsap.set(heroObj, { clearProps: 'all' });
      applyStepAtmosphere(0);
      return;
    }

    flipCtx = gsap.context(() => {
      const states = steps.map((el) => Flip.getState(el));
      const isPortrait = window.matchMedia('(max-width: 767px)').matches;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapper,
          start: 'clamp(top center)',
          endTrigger: steps[steps.length - 1],
          end: 'clamp(center center)',
          scrub: isPortrait ? 0.55 : 0.85,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            const stepIndex = Math.min(steps.length - 1, Math.floor(p * steps.length));
            applyStepAtmosphere(stepIndex);
            onProgress?.({ progress: p, stepIndex, totalSteps: steps.length });
          },
        },
      });

      states.forEach((state, idx) => {
        const fitTween = Flip.fit(heroObj, state, {
          duration: 1,
          ease: idx === 0 ? 'none' : 'sine.inOut',
          scale: true,
          absolute: false,
        });
        if (fitTween) tl.add(fitTween, idx === 0 ? 0 : '+=0.25');
      });

      applyStepAtmosphere(0);
    }, wrapper);
  };

  build();

  window.addEventListener(
    'resize',
    () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(build, 180);
    },
    { signal: ac.signal }
  );

  reducedMQ.addEventListener('change', build, { signal: ac.signal });

  return () => {
    ac.abort();
    window.clearTimeout(resizeTimer);
    flipCtx?.revert();
    flipCtx = null;
  };
}
