/**
 * Pattern 15: Synchronized Scroll Background & Contrast Polarity Transition
 * - Zero animation-library footprint: uses IntersectionObserver + CSS custom properties.
 * - Updates surface, ink, muted ink, and sticky header polarity synchronously so
 *   WCAG AA contrast is preserved across every light/dark/tonal scroll act.
 *
 * Expected HTML markup on each chapter section:
 *   <section data-surface="#101113" data-ink="#F5F2EB" data-muted="#A8A29E" data-theme="dark">
 */
export function initBackgroundColorTransitions(sectionSelector = '[data-surface]') {
  const sections = Array.from(document.querySelectorAll(sectionSelector));
  if (!sections.length) return () => {};

  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.style.transition = reduced
    ? 'none'
    : 'background-color 0.65s cubic-bezier(0.22, 1, 0.36, 1), color 0.55s ease';

  const applyTheme = (el) => {
    const bg = el.getAttribute('data-surface');
    const ink = el.getAttribute('data-ink');
    const muted = el.getAttribute('data-muted');
    const theme = el.getAttribute('data-theme');

    if (bg) root.style.setProperty('--surface-canvas', bg);
    if (ink) root.style.setProperty('--ink-primary', ink);
    if (muted) root.style.setProperty('--ink-muted', muted);
    if (theme) root.setAttribute('data-active-theme', theme);
  };

  // Apply first section immediately
  applyTheme(sections[0]);

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) applyTheme(entry.target);
      });
    },
    {
      rootMargin: '-45% 0px -45% 0px', // Triggers cleanly at viewport vertical midpoint
      threshold: 0,
    }
  );

  sections.forEach((s) => io.observe(s));
  return () => io.disconnect();
}
