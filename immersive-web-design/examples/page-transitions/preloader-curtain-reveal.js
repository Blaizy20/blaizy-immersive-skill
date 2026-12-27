/**
 * Pattern 27: Non-Blocking Interactive Preloader Curtain (Level 4 Heavy Assets ONLY)
 * - Use ONLY when hydrating genuine WebGL/GLB/sequence payloads.
 * - Skips automatically on repeat visits in the same session, honors a hard failsafe
 *   timeout (3.5s max) so slow secondary assets never trap users, and removes itself
 *   cleanly from the DOM on completion.
 */
import gsap from 'gsap';

export function initAssetPreloader({
  overlaySelector = '.asset-preloader',
  counterSelector = '.preloader-percent',
  barSelector = '.preloader-bar',
  sessionKey = 'site_preloaded_v1',
  maxWaitMs = 3500,
  onRevealComplete = () => {},
} = {}) {
  const overlay = document.querySelector(overlaySelector);
  if (!overlay) {
    onRevealComplete();
    return { setProgress: () => {}, complete: () => {} };
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const alreadyVisited = sessionStorage.getItem(sessionKey) === '1';

  if (alreadyVisited || reduced) {
    overlay.remove();
    onRevealComplete();
    return { setProgress: () => {}, complete: () => {} };
  }

  const counterEl = overlay.querySelector(counterSelector);
  const barEl = overlay.querySelector(barSelector);
  const state = { val: 0 };
  let finished = false;

  const updateUI = () => {
    const pct = Math.min(100, Math.round(state.val));
    if (counterEl) counterEl.textContent = String(pct).padStart(2, '0');
    if (barEl) barEl.style.transform = `scaleX(${(pct / 100).toFixed(4)})`;
  };

  const setProgress = (ratio) => {
    if (finished) return;
    gsap.to(state, {
      val: Math.max(state.val, Math.min(100, ratio * 100)),
      duration: 0.35,
      ease: 'power2.out',
      onUpdate: updateUI,
    });
  };

  const complete = () => {
    if (finished) return;
    finished = true;
    clearTimeout(failsafeTimer);
    sessionStorage.setItem(sessionKey, '1');

    const tl = gsap.timeline({
      onComplete: () => {
        overlay.remove();
        onRevealComplete();
      },
    });

    tl.to(state, { val: 100, duration: 0.25, ease: 'power2.out', onUpdate: updateUI })
      .to(overlay, {
        clipPath: 'inset(0% 0% 100% 0%)',
        duration: 0.55,
        ease: 'power4.inOut',
      });
  };

  // Hard failsafe ensures a slow third-party asset never locks out the user
  const failsafeTimer = window.setTimeout(complete, maxWaitMs);

  return { setProgress, complete };
}
