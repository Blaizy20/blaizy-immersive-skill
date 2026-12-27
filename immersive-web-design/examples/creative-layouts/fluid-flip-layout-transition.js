/**
 * Pattern 25: Fluid Layout & Filter Morph Transition (GSAP Flip)
 * Reference pattern verified in codrops/ScrollBasedLayoutAnimations.
 * - Morphs catalog cards cleanly when filtering categories or toggling Grid <-> List view.
 * - Announces updated item count to screen readers via polite live region.
 */
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';

gsap.registerPlugin(Flip);

export function initFluidFilterGrid({
  gridSelector = '.catalog-grid',
  cardSelector = '.catalog-card',
  filterBtnSelector = '[data-filter]',
  liveRegionSelector = '[data-filter-status]',
}) {
  const grid = document.querySelector(gridSelector);
  const cards = Array.from(document.querySelectorAll(cardSelector));
  const buttons = Array.from(document.querySelectorAll(filterBtnSelector));
  const liveRegion = document.querySelector(liveRegionSelector);
  if (!grid || !cards.length || !buttons.length) return () => {};

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ac = new AbortController();

  const applyFilter = (category) => {
    const state = reduced ? null : Flip.getState(cards);
    let visibleCount = 0;

    cards.forEach((card) => {
      const match = category === 'all' || card.dataset.category === category;
      card.hidden = !match;
      card.style.display = match ? '' : 'none';
      if (match) visibleCount++;
    });

    buttons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.filter === category));
    });

    if (liveRegion) {
      liveRegion.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? 'item' : 'items'}`;
    }

    if (!reduced && state) {
      Flip.from(state, {
        duration: 0.55,
        ease: 'power3.inOut',
        stagger: 0.025,
        absolute: true,
        scale: true,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.4 }),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.92, duration: 0.25 }),
      });
    }
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => applyFilter(btn.dataset.filter || 'all'), { signal: ac.signal });
  });

  return () => ac.abort();
}
