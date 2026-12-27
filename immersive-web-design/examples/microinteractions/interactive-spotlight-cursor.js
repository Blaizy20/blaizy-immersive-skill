/**
 * Pattern 09: Contextual Companion Cursor (Idle-Pausing, Zero-Lag Native Pointer)
 * - Keeps the native OS pointer visible for precision accessibility while
 *   trailing a refined pill/ring that shows contextual affordances (`[data-cursor="View"]`).
 * - Stops scheduling requestAnimationFrame automatically once settled.
 * - Never mounts on touch/coarse-pointer devices or reduced-motion sessions.
 */
export function initInteractiveCursor() {
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!finePointer || reduced) return () => {};

  const el = document.createElement('div');
  el.className = 'companion-cursor';
  el.setAttribute('aria-hidden', 'true');
  el.style.cssText = [
    'position:fixed',
    'top:0',
    'left:0',
    'pointer-events:none',
    'z-index:9999',
    'opacity:0',
    'transform:translate3d(-100px,-100px,0)',
    'transition:opacity 0.25s ease, background-color 0.25s ease',
  ].join(';');

  const label = document.createElement('span');
  label.className = 'companion-cursor__label';
  el.appendChild(label);
  document.body.appendChild(el);

  const ac = new AbortController();
  let tx = -100;
  let ty = -100;
  let cx = -100;
  let cy = -100;
  let rafId = 0;
  let running = false;

  const tick = () => {
    cx += (tx - cx) * 0.16;
    cy += (ty - cy) * 0.16;
    el.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0) translate(-50%, -50%)`;

    if (Math.hypot(tx - cx, ty - cy) > 0.1) {
      rafId = requestAnimationFrame(tick);
    } else {
      running = false;
    }
  };

  const kick = () => {
    if (!running) {
      running = true;
      rafId = requestAnimationFrame(tick);
    }
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      tx = e.clientX;
      ty = e.clientY;
      el.style.opacity = '1';
      kick();
    },
    { passive: true, signal: ac.signal }
  );

  document.addEventListener(
    'pointerover',
    (e) => {
      const target = e.target.closest?.('[data-cursor]');
      if (target) {
        const text = target.getAttribute('data-cursor') || '';
        label.textContent = text;
        el.dataset.state = text ? 'label' : 'active';
      } else {
        label.textContent = '';
        delete el.dataset.state;
      }
    },
    { signal: ac.signal }
  );

  document.addEventListener(
    'pointerleave',
    () => {
      el.style.opacity = '0';
    },
    { signal: ac.signal }
  );

  return () => {
    ac.abort();
    cancelAnimationFrame(rafId);
    el.remove();
  };
}
