/**
 * Pattern 20: Interactive Product Cards (Lazy Dual-Angle Swap + Quick-Add Feedback)
 * - Lazy-loads secondary editorial angle image on first pointerenter/focus so
 *   catalog grids stay featherweight at initial paint.
 * - Tactile Quick-Add confirmation (`Add to Bag` -> `Added`) + polite ARIA status.
 */
export function initInteractiveProductCards({
  cardSelector = '[data-product-card]',
  onAddToCart = null,
  liveStatusSelector = '[data-cart-live]',
} = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return () => {};
  const cards = Array.from(document.querySelectorAll(cardSelector));
  const liveStatus = document.querySelector(liveStatusSelector);
  if (!cards.length) return () => {};

  const ac = new AbortController();
  const timers = new Set();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) cards.forEach((c) => c.setAttribute('data-reduced-motion', 'true'));

  cards.forEach((card) => {
    const altImg = card.querySelector('img[data-alt-src]');
    const hydrateAlt = () => {
      if (!altImg || altImg.src) return;
      altImg.src = altImg.dataset.altSrc;
      altImg.removeAttribute('data-alt-src');
    };

    card.addEventListener('pointerenter', hydrateAlt, { once: true, signal: ac.signal });
    card.addEventListener('focusin', hydrateAlt, { once: true, signal: ac.signal });

    // Inline colorway dot swap on card
    card.querySelectorAll('[data-card-swatch]').forEach((dot) => {
      dot.addEventListener(
        'click',
        () => {
          const primaryImg = card.querySelector('.product-img-primary');
          if (primaryImg && dot.dataset.primarySrc) {
            primaryImg.src = dot.dataset.primarySrc;
          }
          card.querySelectorAll('[data-card-swatch]').forEach((d) => {
            d.setAttribute('aria-pressed', String(d === dot));
          });
        },
        { signal: ac.signal }
      );
    });

    // Quick-add microinteraction
    const quickBtns = card.querySelectorAll('[data-quick-add]');
    quickBtns.forEach((btn) => {
      btn.addEventListener(
        'click',
        () => {
          const size = btn.dataset.size || 'Default';
          const title = card.dataset.productTitle || 'Item';
          const orig = btn.textContent;

          btn.dataset.state = 'added';
          btn.textContent = 'Added';
          btn.disabled = true;

          if (typeof onAddToCart === 'function') {
            onAddToCart({ id: card.dataset.productId, title, size });
          }
          if (liveStatus) {
            liveStatus.textContent = `Added ${title}, size ${size} to bag.`;
          }

          const id = window.setTimeout(() => {
            timers.delete(id);
            btn.textContent = orig;
            delete btn.dataset.state;
            btn.disabled = false;
          }, 1200);
          timers.add(id);
        },
        { signal: ac.signal }
      );
    });
  });

  return () => {
    ac.abort();
    timers.forEach((id) => window.clearTimeout(id));
    timers.clear();
  };
}
