/**
 * Pattern 05: Horizontal Scroll Gallery (GSAP ScrollTrigger + Native Mobile Snap)
 * - Desktop: Vertical scroll smoothly translates a wide gallery track with
 *   optional inner image parallax via `containerAnimation` and dynamic resize math.
 * - Mobile / Reduced Motion: Disables pinning completely so CSS native horizontal
 *   scroll-snap (`overflow-x: auto; scroll-snap-type: x mandatory`) takes over.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initHorizontalGallery(sectionSelector = '.h-gallery-section') {
  const section = document.querySelector(sectionSelector);
  const track = section?.querySelector('.h-gallery-track');
  if (!section || !track) return () => {};

  const mm = gsap.matchMedia();

  mm.add(
    {
      isDesktop: '(min-width: 768px) and (pointer: fine)',
      reduceMotion: '(prefers-reduced-motion: reduce)',
    },
    (context) => {
      const { isDesktop, reduceMotion } = context.conditions;
      if (!isDesktop || reduceMotion) {
        gsap.set(track, { clearProps: 'transform' });
        return;
      }

      const getTravelDistance = () => Math.max(0, track.scrollWidth - window.innerWidth);

      const horizontalTween = gsap.to(track, {
        x: () => -getTravelDistance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${getTravelDistance()}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // Subtle inner-frame parallax inside each gallery plate
      gsap.utils.toArray('.h-gallery-card img', track).forEach((img) => {
        gsap.fromTo(
          img,
          { xPercent: -6 },
          {
            xPercent: 6,
            ease: 'none',
            scrollTrigger: {
              trigger: img.closest('.h-gallery-card'),
              containerAnimation: horizontalTween,
              start: 'left right',
              end: 'right left',
              scrub: true,
            },
          }
        );
      });
    }
  );

  return () => mm.revert();
}
