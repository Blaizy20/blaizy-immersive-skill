/**
 * Patterns 14 & 34: Native CSS View Transitions API (Shared-Element Card Morph)
 * Reference pattern verified in bramus/view-transitions-demos & codrops/interlude.
 * - Dynamically assigns `view-transition-name` ONLY to the clicked source element
 *   and matching detail hero during the transition (zero duplicate-name collisions).
 * - Gracefully degrades to instant DOM update when unsupported or reduced-motion.
 *
 * Companion CSS for MPA cross-document transitions:
 *   @view-transition { navigation: auto; }
 *   ::view-transition-group(*) { animation-duration: 0.38s; animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1); }
 *   @media (prefers-reduced-motion: reduce) {
 *     ::view-transition-group(*) { animation-duration: 0.15s; }
 *   }
 */
export async function transitionWithSharedElement({
  sourceEl,
  transitionName = 'hero-media',
  updateDom,
  getTargetEl,
  focusTargetSelector = 'main h1, main',
  announceText = '',
}) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const supportsVT = typeof document.startViewTransition === 'function';

  const finalizeAccessibility = () => {
    const focusEl = document.querySelector(focusTargetSelector);
    if (focusEl) {
      if (!focusEl.hasAttribute('tabindex')) focusEl.setAttribute('tabindex', '-1');
      focusEl.focus({ preventScroll: true });
    }
    const live = document.querySelector('[data-route-announcer]');
    if (live && announceText) live.textContent = announceText;
  };

  if (!supportsVT || reduced) {
    await updateDom();
    finalizeAccessibility();
    return;
  }

  if (sourceEl) sourceEl.style.viewTransitionName = transitionName;

  const transition = document.startViewTransition(async () => {
    if (sourceEl) sourceEl.style.viewTransitionName = '';
    await updateDom();
    const targetEl = typeof getTargetEl === 'function' ? getTargetEl() : null;
    if (targetEl) targetEl.style.viewTransitionName = transitionName;
  });

  try {
    await transition.finished;
  } finally {
    const targetEl = typeof getTargetEl === 'function' ? getTargetEl() : null;
    if (targetEl) targetEl.style.viewTransitionName = '';
    finalizeAccessibility();
  }
}
