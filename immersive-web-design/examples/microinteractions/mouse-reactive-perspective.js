/**
 * Pattern 16: Mouse-Reactive 3D Perspective Tilt & Specular Border Sheen
 * - Restrains tilt to <= +/-6deg so typography stays sharp and tasteful.
 * - Exposes CSS custom properties `--mx` and `--my` for radial specular highlights.
 * - Disabled cleanly on coarse pointers and prefers-reduced-motion.
 */
export function initMousePerspective(selector = '[data-tilt-card]', maxDeg = 6) {
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!canHover || reduced) return () => {};

  const cards = Array.from(document.querySelectorAll(selector));
  const ac = new AbortController();

  cards.forEach((card) => {
    let rect = null;
    let rafId = 0;
    let targetRx = 0;
    let targetRy = 0;
    let curRx = 0;
    let curRy = 0;
    let active = false;

    const render = () => {
      curRx += (targetRx - curRx) * 0.14;
      curRy += (targetRy - curRy) * 0.14;
      card.style.transform = `perspective(1000px) rotateX(${curRx.toFixed(2)}deg) rotateY(${curRy.toFixed(2)}deg)`;

      if (active || Math.abs(targetRx - curRx) > 0.04 || Math.abs(targetRy - curRy) > 0.04) {
        rafId = requestAnimationFrame(render);
      } else {
        card.style.transform = '';
      }
    };

    card.addEventListener(
      'pointerenter',
      () => {
        rect = card.getBoundingClientRect();
        active = true;
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(render);
      },
      { signal: ac.signal }
    );

    card.addEventListener(
      'pointermove',
      (e) => {
        if (!rect) rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        targetRy = (px - 0.5) * 2 * maxDeg;
        targetRx = -(py - 0.5) * 2 * maxDeg;
        card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      },
      { passive: true, signal: ac.signal }
    );

    card.addEventListener(
      'pointerleave',
      () => {
        active = false;
        rect = null;
        targetRx = 0;
        targetRy = 0;
      },
      { signal: ac.signal }
    );
  });

  return () => {
    ac.abort();
    cards.forEach((c) => {
      c.style.transform = '';
    });
  };
}
