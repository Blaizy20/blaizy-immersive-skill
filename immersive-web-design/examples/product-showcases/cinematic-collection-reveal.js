/**
 * Pattern 28: Cinematic Editorial Collection Reveal
 * - Pairs ScrollTrigger clip-path unveils on asymmetric lookbook plates with
 *   opposing vertical column drift on desktop.
 * - Pair in CSS with zero-JS sibling focus dimming:
 *     @media (hover: hover) {
 *       .collection-grid:has(.collection-plate:hover) .collection-plate:not(:hover) {
 *         opacity: 0.55; transition: opacity 0.35s ease;
 *       }
 *     }
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initCollectionReveal(sectionSelector = '.collection-chapter') {
  const sections = Array.from(document.querySelectorAll(sectionSelector));
  if (!sections.length) return () => {};

  const mm = gsap.matchMedia();

  mm.add(
    {
      isDesktop: '(min-width: 900px)',
      reduceMotion: '(prefers-reduced-motion: reduce)',
    },
    (context) => {
      const { isDesktop, reduceMotion } = context.conditions;
      if (reduceMotion) return;

      sections.forEach((section) => {
        const plates = gsap.utils.toArray('.collection-plate', section);

        // Staggered clip-path entry wave per visible batch
        ScrollTrigger.batch(plates, {
          start: 'top 86%',
          once: true,
          onEnter: (batch) => {
            gsap.fromTo(
              batch,
              { clipPath: 'inset(18% 0% 0% 0%)', opacity: 0 },
              {
                clipPath: 'inset(0% 0% 0% 0%)',
                opacity: 1,
                duration: 0.9,
                stagger: 0.08,
                ease: 'power4.out',
                clearProps: 'clipPath',
              }
            );
          },
        });

        // Desktop-only subtle opposing column parallax
        if (isDesktop) {
          const offsetCol = section.querySelectorAll('.collection-col-offset');
          offsetCol.forEach((col) => {
            gsap.fromTo(
              col,
              { y: 36 },
              {
                y: -36,
                ease: 'none',
                scrollTrigger: {
                  trigger: section,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.7,
                },
              }
            );
          });
        }
      });
    }
  );

  return () => mm.revert();
}
