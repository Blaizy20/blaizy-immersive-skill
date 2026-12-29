/**
 * discrete-chapter-settler.js (v4.0 — Zero-Dependency Scroll Settling Controller)
 * Prevents discrete product lookbooks and narrative chapters from stopping in
 * awkward mid-transition states while guaranteeing:
 * - Direction-aware, velocity-aware, and proximity-aware target resolution
 * - Small accidental wheel ticks never skip multiple chapters
 * - Immediate cancellation on any fresh user input (wheel, touch, pointer, keys)
 * - Natural unrestricted entry from above and exit below (zero scroll traps!)
 * - Clean prefers-reduced-motion bypass and full teardown via destroy()
 */

/**
 * Pure deterministic target resolver for N discrete chapter stops (0 .. count-1).
 * @param {object} params
 * @param {number} params.progress Normalized progress in [0, 1]
 * @param {number} params.count Total number of discrete chapter stops (>= 2)
 * @param {number} [params.direction=0] Recent scroll direction (+1 down, -1 up, 0 neutral)
 * @param {number} [params.velocity=0] Normalized progress/sec velocity magnitude
 * @param {number} [params.commitThreshold=0.22] Fraction past a stop needed to advance
 */
export function resolveChapterTarget({
  progress,
  count,
  direction = 0,
  velocity = 0,
  commitThreshold = 0.22,
}) {
  if (!Number.isFinite(count) || count <= 1) {
    return { index: 0, targetProgress: 0 };
  }
  const p = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  const maxIdx = count - 1;
  const pos = p * maxIdx;
  const lower = Math.floor(pos);
  const upper = Math.min(maxIdx, lower + 1);
  const frac = pos - lower;
  const fastFlick = Math.abs(velocity) >= 1.35;
  const effectiveCommit = fastFlick ? Math.min(commitThreshold, 0.1) : commitThreshold;

  let index;
  if (lower === upper) {
    index = lower;
  } else if (direction > 0) {
    index = frac >= effectiveCommit ? upper : lower;
  } else if (direction < 0) {
    index = 1 - frac >= effectiveCommit ? lower : upper;
  } else {
    index = Math.round(pos);
  }

  return {
    index,
    targetProgress: index / maxIdx,
  };
}

/**
 * Attaches an interruptible discrete-chapter settler strictly within an interior
 * scroll range [start, end] so entering/exiting the section stays effortless.
 */
export function createDiscreteChapterSettler({
  getRange,
  count,
  getScrollY = () => (typeof window !== 'undefined' ? window.scrollY : 0),
  scrollToY,
  onSettle = null,
  isDisabled = () => false,
  idleMs = 140,
  commitThreshold = 0.22,
  edgeBufferPx = 28,
  settleEpsilon = 0.015,
} = {}) {
  if (typeof window === 'undefined' || !getRange || !scrollToY || count < 2) {
    return { cancel() {}, destroy() {} };
  }

  let destroyed = false;
  let settleTimer = null;
  let cancelActiveScroll = null;
  let isProgrammatic = false;
  let lastY = getScrollY();
  let lastTime = performance.now();
  let lastDirection = 0;
  let lastVelocity = 0;

  const cancel = () => {
    if (settleTimer !== null) {
      clearTimeout(settleTimer);
      settleTimer = null;
    }
    if (typeof cancelActiveScroll === 'function') {
      const fn = cancelActiveScroll;
      cancelActiveScroll = null;
      fn();
    }
    isProgrammatic = false;
  };

  const performSettle = () => {
    settleTimer = null;
    if (destroyed || isDisabled()) return;

    const range = getRange();
    if (!range || !Number.isFinite(range.start) || !Number.isFinite(range.end)) return;
    const span = range.end - range.start;
    if (span <= edgeBufferPx * 2) return;

    const y = getScrollY();
    // Only settle strictly inside the section's interior so entering/exiting never traps scroll!
    if (y <= range.start + edgeBufferPx || y >= range.end - edgeBufferPx) return;

    const progress = (y - range.start) / span;
    const { index, targetProgress } = resolveChapterTarget({
      progress,
      count,
      direction: lastDirection,
      velocity: lastVelocity,
      commitThreshold,
    });

    if (Math.abs(targetProgress - progress) <= settleEpsilon) {
      onSettle?.({ index, targetProgress, settledAlready: true });
      return;
    }

    const targetY = Math.round(range.start + targetProgress * span);
    isProgrammatic = true;
    const maybeCancel = scrollToY(targetY, () => {
      isProgrammatic = false;
      cancelActiveScroll = null;
      onSettle?.({ index, targetProgress, settledAlready: false });
    });
    cancelActiveScroll = typeof maybeCancel === 'function' ? maybeCancel : null;
  };

  const scheduleSettle = () => {
    if (destroyed || isDisabled() || isProgrammatic) return;
    if (settleTimer !== null) clearTimeout(settleTimer);
    settleTimer = setTimeout(performSettle, idleMs);
  };

  const onScroll = () => {
    if (destroyed) return;
    const now = performance.now();
    const y = getScrollY();
    const dy = y - lastY;
    const dtSec = Math.max(0.016, (now - lastTime) / 1000);
    const range = getRange();
    const span = range ? Math.max(1, range.end - range.start) : 1;

    if (!isProgrammatic && Math.abs(dy) >= 1) {
      lastDirection = dy > 0 ? 1 : -1;
      lastVelocity = (dy / span) / dtSec;
      scheduleSettle();
    }
    lastY = y;
    lastTime = now;
  };

  const onScrollEnd = () => {
    if (destroyed || isDisabled() || isProgrammatic) return;
    if (settleTimer !== null) {
      clearTimeout(settleTimer);
      settleTimer = null;
    }
    performSettle();
  };

  const onUserInterrupt = () => {
    if (isProgrammatic) cancel();
  };

  const onKeyInterrupt = (e) => {
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(e.key)) {
      if (isProgrammatic) cancel();
    }
  };

  const ac = new AbortController();
  const { signal } = ac;
  window.addEventListener('scroll', onScroll, { passive: true, signal });
  if ('onscrollend' in window) {
    window.addEventListener('scrollend', onScrollEnd, { passive: true, signal });
  }
  window.addEventListener('wheel', onUserInterrupt, { passive: true, signal });
  window.addEventListener('touchstart', onUserInterrupt, { passive: true, signal });
  window.addEventListener('pointerdown', onUserInterrupt, { passive: true, signal });
  window.addEventListener('keydown', onKeyInterrupt, { passive: true, signal });

  return {
    cancel,
    destroy() {
      destroyed = true;
      cancel();
      ac.abort();
    },
  };
}
