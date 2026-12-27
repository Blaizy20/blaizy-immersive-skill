/**
 * Pattern 04: Pinned Storytelling Sequence (GSAP ScrollTrigger + MatchMedia)
 * - Pins a split narrative stage on desktop while 3-4 editorial beats crossfade
 *   in sync with visual centerpiece transforms and a live chapter progress readout.
 * - Automatically unpins into clean stacked chapters on mobile (< 768px) and
 *   prefers-reduced-motion: reduce.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initPinnedStorytelling(rootSelector = '.story-pinned') {
  const root = document.querySelector(rootSelector);
  if (!root) return () => {};

  const mm = gsap.matchMedia();

  mm.add(
    {
      isDesktop: '(min-width: 768px)',
      reduceMotion: '(prefers-reduced-motion: reduce)',
    },
    (context) => {
      const { isDesktop, reduceMotion } = context.conditions;
      const beats = gsap.utils.toArray('.story-beat', root);
      const visuals = gsap.utils.toArray('.story-visual', root);
      const counter = root.querySelector('.story-counter');
      const progressBar = root.querySelector('.story-progress-fill');

      if (!beats.length) return;

      // Mobile or reduced-motion: unpinned readable vertical cadence
      if (!isDesktop || reduceMotion) {
        gsap.set([...beats, ...visuals], { clearProps: 'all', opacity: 1, y: 0 });
        return;
      }

      // Stage initial beat cleanly so Beat 0 is immediately readable upon pin entry
      gsap.set(beats, { opacity: 0, y: 28, pointerEvents: 'none' });
      gsap.set(beats[0], { opacity: 1, y: 0, pointerEvents: 'auto' });
      gsap.set(visuals, { opacity: 0, scale: 1.05 });
      gsap.set(visuals[0], { opacity: 1, scale: 1 });

      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: () => `+=${beats.length * window.innerHeight * 0.95}`,
          pin: true,
          scrub: 0.85,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressBar) {
              progressBar.style.transform = `scaleX(${self.progress.toFixed(4)})`;
            }
            if (counter) {
              const activeIdx = Math.min(
                beats.length,
                Math.floor(self.progress * beats.length) + 1
              );
              counter.textContent = `${String(activeIdx).padStart(2, '0')} / ${String(beats.length).padStart(2, '0')}`;
            }
          },
        },
      });

      // Overlap outgoing & incoming beats so users never hit dead scroll zones
      beats.forEach((beat, i) => {
        if (i === 0) return;
        const prevBeat = beats[i - 1];
        const prevVisual = visuals[i - 1];
        const nextVisual = visuals[i];
        const label = `beat-${i}`;

        tl.addLabel(label)
          .to(prevBeat, { opacity: 0, y: -24, pointerEvents: 'none', duration: 0.35 }, label)
          .to(beat, { opacity: 1, y: 0, pointerEvents: 'auto', duration: 0.45 }, `${label}+=0.18`);

        if (prevVisual && nextVisual) {
          tl.to(prevVisual, { opacity: 0, scale: 0.96, duration: 0.45 }, label)
            .fromTo(nextVisual, { opacity: 0, scale: 1.06 }, { opacity: 1, scale: 1, duration: 0.55 }, `${label}+=0.1`);
        }
      });
    }
  );

  return () => mm.revert();
}
