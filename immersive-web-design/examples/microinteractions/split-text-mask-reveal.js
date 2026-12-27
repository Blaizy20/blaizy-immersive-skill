/**
 * Pattern 07: Accessible Split-Text Masked Line Reveal
 * - Uses GSAP 3.13+ SplitText (free under Webflow Standard license) with built-in
 *   masking (`mask: 'lines'`) and screen-reader preservation (`aria: 'auto'`).
 * - Waits for document.fonts.ready so line wrapping measures accurately.
 * - Falls back gracefully with zero DOM splitting under prefers-reduced-motion.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

export async function initSplitTextReveals(selector = '[data-split-reveal]') {
  const elements = Array.from(document.querySelectorAll(selector));
  if (!elements.length) return () => {};

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    gsap.set(elements, { clearProps: 'all', opacity: 1 });
    return () => {};
  }

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const splits = [];
  const ctx = gsap.context(() => {
    elements.forEach((el) => {
      const isHero = el.hasAttribute('data-split-hero');
      const split = SplitText.create(el, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        aria: 'auto', // Preserves single clean screen-reader label on heading
        onSplit(self) {
          return gsap.from(self.lines, {
            yPercent: 110,
            duration: 0.85,
            stagger: 0.07,
            ease: 'power4.out',
            ...(isHero
              ? { delay: 0.1 }
              : {
                  scrollTrigger: {
                    trigger: el,
                    start: 'top 86%',
                    once: true,
                  },
                }),
          });
        },
      });
      splits.push(split);
    });
  });

  return () => {
    splits.forEach((s) => s.revert());
    ctx.revert();
  };
}
