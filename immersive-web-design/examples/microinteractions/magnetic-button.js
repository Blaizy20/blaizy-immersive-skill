/**
 * Pattern 08: Magnetic Button (GSAP quickTo + Fine-Pointer & Reduced-Motion Safe)
 * - Pulls outer button subtly toward pointer while inner text translates further
 *   for tactile optical depth.
 * - Caches bounding rect on pointerenter to prevent layout thrashing on pointermove.
 */
import gsap from 'gsap';

export function initMagneticButtons(selector = '[data-magnetic]') {
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!canHover || reduced) return () => {};

  const buttons = Array.from(document.querySelectorAll(selector));
  const ac = new AbortController();

  buttons.forEach((btn) => {
    const inner = btn.querySelector('[data-magnetic-inner]') || btn.firstElementChild;
    const strength = parseFloat(btn.dataset.magneticStrength || '0.28');
    const maxOffset = parseFloat(btn.dataset.magneticMax || '14');

    const xTo = gsap.quickTo(btn, 'x', { duration: 0.45, ease: 'power3.out' });
    const yTo = gsap.quickTo(btn, 'y', { duration: 0.45, ease: 'power3.out' });
    const innerXTo = inner ? gsap.quickTo(inner, 'x', { duration: 0.35, ease: 'power3.out' }) : null;
    const innerYTo = inner ? gsap.quickTo(inner, 'y', { duration: 0.35, ease: 'power3.out' }) : null;

    let rect = null;

    btn.addEventListener(
      'pointerenter',
      () => {
        rect = btn.getBoundingClientRect();
      },
      { signal: ac.signal }
    );

    btn.addEventListener(
      'pointermove',
      (e) => {
        if (!rect) rect = btn.getBoundingClientRect();
        const dx = e.clientX - (rect.left + rect.width / 2);
        const dy = e.clientY - (rect.top + rect.height / 2);
        const tx = gsap.utils.clamp(-maxOffset, maxOffset, dx * strength);
        const ty = gsap.utils.clamp(-maxOffset, maxOffset, dy * strength);
        xTo(tx);
        yTo(ty);
        if (innerXTo && innerYTo) {
          innerXTo(tx * 0.45);
          innerYTo(ty * 0.45);
        }
      },
      { signal: ac.signal }
    );

    btn.addEventListener(
      'pointerleave',
      () => {
        rect = null;
        gsap.to(btn, { x: 0, y: 0, duration: 0.65, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
        if (inner) {
          gsap.to(inner, { x: 0, y: 0, duration: 0.55, ease: 'power3.out', overwrite: 'auto' });
        }
      },
      { signal: ac.signal }
    );
  });

  return () => {
    ac.abort();
    gsap.set(buttons, { clearProps: 'transform' });
  };
}
