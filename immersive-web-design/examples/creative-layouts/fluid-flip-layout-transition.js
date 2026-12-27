/**
 * Pattern 25: Fluid Layout & Filter Morph Transition (Hardened v3.2 — GSAP Flip)
 * Reference pattern inspired by codrops/ScrollBasedLayoutAnimations.
 * - Reconciles in-flight Flip tweens on rapid repeated filter clicks.
 * - Smoothly locks and animates container height so adjacent sections never
 *   snap upward and overlap mid-transition cards!
 * - SSR-safe, accessible live status count, and complete cleanup on teardown.
 */
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';

gsap.registerPlugin(Flip);

export function initFluidFilterGrid({
  gridSelector = '.catalog-grid',
  cardSelector = '.catalog-card',
  filterBtnSelector = '[data-filter]',
  liveRegionSelector = '[data-filter-status]',
  onSettled = null,
} = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return () => {};
  const grid = document.querySelector(gridSelector);
  const cards = Array.from(document.querySelectorAll(cardSelector));
  const buttons = Array.from(document.querySelectorAll(filterBtnSelector));
  const liveRegion = document.querySelector(liveRegionSelector);
  if (!grid || !cards.length || !buttons.length) return () => {};

  const reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = reducedMQ.matches;
  const ac = new AbortController();

  let activeFilter = 'all';
  let activeFlip = null;
  let activeHeightTween = null;

  const cancelActive = () => {
    if (activeFlip) {
      activeFlip.progress(1).kill();
      activeFlip = null;
    }
    if (activeHeightTween) {
      activeHeightTween.kill();
      activeHeightTween = null;
    }
    gsap.killTweensOf(cards);
    gsap.set(cards, { clearProps: 'transform,opacity,position,top,left,width,height,zIndex' });
    gsap.set(grid, { clearProps: 'height' });
  };

  const applyFilter = (category) => {
    if (category === activeFilter && !activeFlip) return;
    cancelActive();
    activeFilter = category;

    const prevHeight = grid.offsetHeight;
    const state = reduced ? null : Flip.getState(cards);
    let visibleCount = 0;

    cards.forEach((card) => {
      const match = category === 'all' || card.dataset.category === category;
      card.hidden = !match;
      card.style.display = match ? '' : 'none';
      if (match) visibleCount++;
    });

    buttons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String((btn.dataset.filter || 'all') === category));
    });

    if (liveRegion) {
      liveRegion.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? 'item' : 'items'}`;
    }

    if (reduced || !state) {
      onSettled?.();
      return;
    }

    const nextHeight = grid.offsetHeight;
    gsap.set(grid, { height: prevHeight });
    activeHeightTween = gsap.to(grid, {
      height: nextHeight,
      duration: 0.45,
      ease: 'power3.inOut',
      onComplete: () => {
        gsap.set(grid, { clearProps: 'height' });
        activeHeightTween = null;
      },
    });

    activeFlip = Flip.from(state, {
      duration: 0.45,
      ease: 'power3.inOut',
      absolute: true,
      simple: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.34 }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.96, duration: 0.24 }),
      onComplete: () => {
        gsap.set(cards, { clearProps: 'transform,opacity,position,top,left,width,height,zIndex' });
        activeFlip = null;
        onSettled?.();
      },
    });
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => applyFilter(btn.dataset.filter || 'all'), { signal: ac.signal });
  });
  reducedMQ.addEventListener('change', (e) => { reduced = e.matches; }, { signal: ac.signal });

  return () => {
    ac.abort();
    cancelActive();
  };
}
