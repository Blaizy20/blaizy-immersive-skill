/**
 * Pattern 11: Continuous Cross-Section Hero Object Journey
 * Reference pattern inspired by pixelgridui/animated-bottle-scroll & StovBuilds.
 * - One persistent hero object travels continuously across 4 scrolling acts
 *   (Hero -> Craft -> Detail -> Conversion) with exact state continuity.
 * - Uses `immediateRender: false` on chained acts so earlier beats stay clean.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initContinuousObjectJourney({
  wrapperSelector = '.journey-wrapper',
  objectSelector = '.journey-hero-object',
}) {
  const wrapper = document.querySelector(wrapperSelector);
  const heroObj = document.querySelector(objectSelector);
  if (!wrapper || !heroObj) return () => {};

  const mm = gsap.matchMedia();

  mm.add(
    {
      isDesktop: '(min-width: 900px)',
      reduceMotion: '(prefers-reduced-motion: reduce)',
    },
    (context) => {
      const { isDesktop, reduceMotion } = context.conditions;

      if (reduceMotion) {
        gsap.set(heroObj, { clearProps: 'all' });
        return;
      }

      if (!isDesktop) {
        // Mobile: calm centered vertical scale & slight tilt without horizontal clipping
        gsap.fromTo(
          heroObj,
          { scale: 1, rotate: 0 },
          {
            scale: 0.9,
            rotate: -6,
            ease: 'none',
            scrollTrigger: {
              trigger: wrapper,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.8,
            },
          }
        );
        return;
      }

      // Desktop 4-Act Directed Journey (each act's end matches next act's start)
      gsap.set(heroObj, { xPercent: 0, yPercent: 0, scale: 1, rotate: 0 });

      // Act 1 -> Act 2: Hero center glides to right editorial column
      gsap.to(heroObj, {
        xPercent: 52,
        yPercent: 4,
        scale: 0.84,
        rotate: -14,
        ease: 'none',
        scrollTrigger: {
          trigger: '[data-act="2"]',
          start: 'top bottom',
          end: 'top top',
          scrub: 1,
        },
      });

      // Act 2 -> Act 3: Sweeps center for monumental macro craftsmanship inspection
      gsap.to(heroObj, {
        xPercent: 0,
        yPercent: -4,
        scale: 1.18,
        rotate: 6,
        ease: 'none',
        immediateRender: false,
        scrollTrigger: {
          trigger: '[data-act="3"]',
          start: 'top bottom',
          end: 'top top',
          scrub: 1,
        },
      });

      // Act 3 -> Act 4: Docks neatly into left conversion card alongside CTA & pricing
      gsap.to(heroObj, {
        xPercent: -48,
        yPercent: 2,
        scale: 0.78,
        rotate: 0,
        ease: 'none',
        immediateRender: false,
        scrollTrigger: {
          trigger: '[data-act="4"]',
          start: 'top bottom',
          end: 'top 15%',
          scrub: 1,
        },
      });
    }
  );

  return () => mm.revert();
}
