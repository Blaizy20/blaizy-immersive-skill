/**
 * Accessible Roving-Tabindex RadioGroup & Tablist Helpers
 * - Preserves DOM nodes and keyboard focus during state updates.
 * - Full WAI-ARIA ArrowLeft/ArrowRight/ArrowUp/ArrowDown/Home/End navigation.
 */

export function wireRovingGroup({
  container,
  getItems,
  getSelectedIndex,
  onSelect,
  orientation = 'both', // 'horizontal' | 'vertical' | 'both'
}) {
  if (!container) return { syncTabStops: () => {}, destroy: () => {} };
  const ac = new AbortController();

  const syncTabStops = () => {
    const items = getItems();
    const activeIdx = Math.max(0, getSelectedIndex());
    items.forEach((el, idx) => {
      el.tabIndex = idx === activeIdx ? 0 : -1;
    });
  };

  container.addEventListener(
    'keydown',
    (e) => {
      const items = getItems();
      if (!items.length) return;
      const curIdx = items.indexOf(document.activeElement);
      if (curIdx === -1) return;

      const allowH = orientation === 'horizontal' || orientation === 'both';
      const allowV = orientation === 'vertical' || orientation === 'both';

      let nextIdx = -1;
      if ((allowH && e.key === 'ArrowRight') || (allowV && e.key === 'ArrowDown')) {
        nextIdx = (curIdx + 1) % items.length;
      } else if ((allowH && e.key === 'ArrowLeft') || (allowV && e.key === 'ArrowUp')) {
        nextIdx = (curIdx - 1 + items.length) % items.length;
      } else if (e.key === 'Home') {
        nextIdx = 0;
      } else if (e.key === 'End') {
        nextIdx = items.length - 1;
      } else {
        return;
      }

      e.preventDefault();
      onSelect(nextIdx, items[nextIdx]);
      syncTabStops();
      items[nextIdx]?.focus?.();
    },
    { signal: ac.signal }
  );

  syncTabStops();
  return {
    syncTabStops,
    destroy: () => ac.abort(),
  };
}
