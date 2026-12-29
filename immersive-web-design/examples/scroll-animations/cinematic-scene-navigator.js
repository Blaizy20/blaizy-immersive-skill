/**
 * cinematic-scene-navigator.js (v4.4.2 — Zero-Dependency Gesture-Driven Scene Engine)
 *
 * Implements Mode D (Gesture-Based Scene Navigation) + Mode E (Hybrid Native Release):
 * - Visitor controls WHEN a cinematic transition begins; time-based timelines control HOW it plays.
 * - Normalizes mouse wheels, high-res wheels, precision trackpads (with inertial tail absorption),
 *   touchscreen vertical swipes, keyboard navigation, and direct chapter jumps.
 * - Velocity-aware transition duration calibration (slow / normal / fast / touch / direct / reduced).
 * - Atomic commit & rollback: distinguishes successful commit (`onComplete()` / `onComplete({ ok: true })`),
 *   cancellation (`{ ok: false, reason: 'cancelled' }`), and failed navigation (`{ ok: false, reason: 'timeout' | 'rejected' | 'failed' }`
 *   or `onFail(reason, error)`). Failed transitions preserve `currentScene`, restore `targetScene` and `nativeReleased`,
 *   and guarantee the next navigation step starts from the last successfully committed scene.
 * - Releases native scrolling completely upon entering conventional sections (e.g. shopping/forms)
 *   and respects interactive sliders/controls via `[data-gesture-ignore]`.
 */

const INTERACTIVE_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT', 'OPTION']);

/**
 * Pure velocity-aware duration mapper (ms). Chosen ONCE at gesture onset so transitions
 * never jitter mid-flight while still feeling tailored to each visitor's scrolling style.
 */
export function resolveTransitionDurationMs({
  source = 'wheel',
  intensity = 100,
  reducedMotion = false,
} = {}) {
  if (reducedMotion) return 0;
  if (source === 'direct' || source === 'keyboard') return 720;
  if (source === 'touch') {
    // intensity = swipe velocity in px/ms (typically 0.25 .. 1.8)
    if (intensity >= 1.1) return 680;
    if (intensity >= 0.55) return 800;
    return 920;
  }
  // Wheel / trackpad intensity = normalized pixel impulse (calm, weighted editorial pacing)
  const abs = Math.abs(intensity);
  if (abs >= 190) return 760;  // Fast deliberate scroll (700-820ms)
  if (abs >= 80) return 960;   // Normal wheel / trackpad (880-1040ms)
  return 1150;                 // Slow deliberate navigation (1050-1250ms)
}

/**
 * Normalize WheelEvent deltaY across pixel, line, and page modes.
 */
export function normalizeWheelDeltaY(event) {
  let dy = Number(event?.deltaY) || 0;
  if (event?.deltaMode === 1) dy *= 32;
  else if (event?.deltaMode === 2) dy *= 600;
  return dy;
}

/**
 * Pure, unit-testable wheel & trackpad gesture recognizer that distinguishes ONE
 * intentional physical gesture from multi-event inertial momentum tails.
 */
export function createWheelGestureRecognizer({
  triggerThreshold = 42,
  idleResetMs = 150,
  newImpulseRatio = 1.45,
  reverseInterruptThreshold = 26,
  now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()),
} = {}) {
  let accum = 0;
  let lastTs = 0;
  let prevAbs = 0;
  let lockedDir = 0; // non-zero while absorbing the inertial tail of an already-fired gesture
  let lastDir = 0;

  return {
    /**
     * Feed one normalized wheel deltaY.
     * @returns {{ triggered: boolean, direction: number, intensity: number, isReverseInterrupt: boolean }}
     */
    feed(deltaY, { isTransitioning = false, activeDirection = 0, timestamp = now() } = {}) {
      const abs = Math.abs(deltaY);
      const dir = deltaY > 0 ? 1 : deltaY < 0 ? -1 : 0;
      const dt = lastTs ? timestamp - lastTs : Infinity;
      lastTs = timestamp;

      if (dir === 0 || abs < 1) {
        return { triggered: false, direction: 0, intensity: 0, isReverseInterrupt: false };
      }

      // Silence gap indicates previous gesture & inertial tail completely ended
      if (dt >= idleResetMs) {
        accum = 0;
        lockedDir = 0;
        prevAbs = 0;
      }

      // Deliberate reverse direction while a transition is active -> allow immediate clean redirect!
      if (isTransitioning && activeDirection !== 0 && dir === -activeDirection) {
        if (dir !== lastDir) accum = 0;
        lastDir = dir;
        accum += deltaY;
        prevAbs = abs;
        if (Math.abs(accum) >= reverseInterruptThreshold) {
          const intensity = Math.max(abs, Math.abs(accum));
          accum = 0;
          lockedDir = dir;
          return { triggered: true, direction: dir, intensity, isReverseInterrupt: true };
        }
        return { triggered: false, direction: 0, intensity: 0, isReverseInterrupt: false };
      }

      // Same direction while locked: absorb decaying trackpad inertia tail!
      if (lockedDir === dir) {
        // Detect a genuinely NEW intentional physical flick (sharp acceleration spike after transition finished)
        const isFreshSpike = !isTransitioning && abs >= 28 && prevAbs > 0 && abs >= prevAbs * newImpulseRatio;
        prevAbs = abs;
        if (!isFreshSpike) {
          return { triggered: false, direction: 0, intensity: 0, isReverseInterrupt: false };
        }
        lockedDir = 0;
        accum = 0;
      }

      // Ignore same-direction extra nudges while a transition is already playing
      if (isTransitioning) {
        prevAbs = abs;
        return { triggered: false, direction: 0, intensity: 0, isReverseInterrupt: false };
      }

      if (dir !== lastDir) accum = 0;
      lastDir = dir;
      accum += deltaY;
      prevAbs = abs;

      if (Math.abs(accum) >= triggerThreshold) {
        const intensity = Math.max(abs, Math.abs(accum));
        accum = 0;
        lockedDir = dir;
        return { triggered: true, direction: dir, intensity, isReverseInterrupt: false };
      }

      return { triggered: false, direction: 0, intensity: 0, isReverseInterrupt: false };
    },

    reset() {
      accum = 0;
      lockedDir = 0;
      prevAbs = 0;
      lastDir = 0;
      lastTs = 0;
    },
  };
}

/**
 * Authoritative finite-state cinematic scene navigator with Hybrid Native Release.
 *
 * @param {object} options
 * @param {number} options.sceneCount Total discrete scenes (0 .. sceneCount - 1)
 * @param {number} [options.nativeReleaseScene] Scene index that releases native scrolling (defaults to last scene)
 * @param {() => HTMLElement|null} [options.getNativeScrollEl] Scroll container for the native-released scene
 * @param {(ctx: { from: number, to: number, direction: number, durationMs: number, source: string, isRedirect: boolean, onComplete: () => void }) => (() => void)|void} options.onTransition
 * @param {(state: object) => void} [options.onStateChange]
 * @param {() => boolean} [options.isReducedMotion]
 * @param {() => boolean} [options.isBlocked] Return true when a modal/drawer is open
 * @param {HTMLElement|Window} [options.target=window]
 * @param {number} [options.initialScene=0]
 */
export function createCinematicSceneNavigator({
  sceneCount,
  nativeReleaseScene = sceneCount - 1,
  getNativeScrollEl = () => null,
  onTransition,
  onStateChange = null,
  isReducedMotion = () => false,
  isBlocked = () => false,
  target = typeof window !== 'undefined' ? window : null,
  initialScene = 0,
} = {}) {
  const clampScene = (idx) => Math.max(0, Math.min(sceneCount - 1, idx));

  const state = {
    currentScene: clampScene(initialScene),
    targetScene: clampScene(initialScene),
    direction: 0,
    isTransitioning: false,
    nativeReleased: clampScene(initialScene) === nativeReleaseScene,
    lastStatus: 'idle',
    lastReason: null,
    failedTargetScene: null,
  };

  let cancelActiveTransition = null;
  let transitionToken = 0;
  let destroyed = false;

  const wheelRecognizer = createWheelGestureRecognizer();

  function emitState() {
    onStateChange?.({ ...state });
  }

  function isIgnoredTarget(node) {
    if (!node || typeof node !== 'object') return false;
    if (INTERACTIVE_TAGS.has(node.tagName)) return true;
    if (typeof node.closest === 'function') {
      if (node.closest('[data-gesture-ignore], [role="slider"], [role="dialog"], [aria-modal="true"]')) {
        return true;
      }
    }
    return false;
  }

  function goTo(rawIndex, { source = 'direct', intensity = 110 } = {}) {
    if (destroyed || isBlocked()) return false;
    const to = clampScene(rawIndex);

    // Already stably at target or already heading to that exact target
    if (!state.isTransitioning && to === state.currentScene) return false;
    if (state.isTransitioning && to === state.targetScene) return false;

    const isRedirect = state.isTransitioning;
    const committedScene = state.currentScene;
    if (cancelActiveTransition) {
      const cancel = cancelActiveTransition;
      cancelActiveTransition = null;
      cancel();
    }

    const from = state.isTransitioning ? state.targetScene : state.currentScene;
    const direction = to > state.currentScene ? 1 : to < state.currentScene ? -1 : state.direction || 1;
    const durationMs = resolveTransitionDurationMs({
      source,
      intensity,
      reducedMotion: isReducedMotion(),
    });

    const token = ++transitionToken;
    let settled = false;
    state.targetScene = to;
    state.direction = direction;
    state.isTransitioning = true;
    state.nativeReleased = false;
    state.lastStatus = 'transitioning';
    state.lastReason = null;
    state.failedTargetScene = null;
    emitState();

    const finish = (outcome) => {
      if (settled || destroyed || token !== transitionToken) return;
      settled = true;
      cancelActiveTransition = null;

      const succeeded =
        outcome === undefined
          ? true
          : typeof outcome === 'boolean'
          ? outcome
          : outcome !== null && typeof outcome === 'object'
          ? outcome.ok !== false
          : Boolean(outcome);

      if (succeeded) {
        state.currentScene = to;
        state.targetScene = to;
        state.direction = 0;
        state.isTransitioning = false;
        state.nativeReleased = to === nativeReleaseScene;
        state.lastStatus = 'committed';
        state.lastReason = null;
        state.failedTargetScene = null;
      } else {
        const reason =
          outcome && typeof outcome === 'object' && typeof outcome.reason === 'string' && outcome.reason
            ? outcome.reason
            : 'failed';
        state.targetScene = state.currentScene;
        state.direction = 0;
        state.isTransitioning = false;
        state.nativeReleased = state.currentScene === nativeReleaseScene;
        state.lastStatus = reason === 'cancelled' || reason === 'aborted' ? 'cancelled' : 'failed';
        state.lastReason = reason;
        state.failedTargetScene = state.lastStatus === 'failed' ? to : null;
      }
      emitState();
    };

    const fail = (reason = 'failed', error = null) => finish({ ok: false, reason, error });

    const maybeCancel = onTransition?.({
      from,
      committedScene,
      to,
      direction,
      durationMs,
      source,
      isRedirect,
      onComplete: finish,
      onFail: fail,
    });

    if (token === transitionToken && state.isTransitioning) {
      cancelActiveTransition = typeof maybeCancel === 'function' ? maybeCancel : null;
      if (durationMs === 0 && !cancelActiveTransition) {
        finish({ ok: true });
      }
    }
    return true;
  }

  function step(delta, meta = {}) {
    const base = state.isTransitioning ? state.targetScene : state.currentScene;
    return goTo(base + delta, meta);
  }

  // Wheel handler (passive: false ONLY when cinematic mode owns the viewport; releases native scroll cleanly!)
  const onWheel = (e) => {
    if (destroyed || isBlocked() || isIgnoredTarget(e.target)) return;

    const dx = Math.abs(Number(e.deltaX) || 0);
    const dy = normalizeWheelDeltaY(e);
    if (dx > Math.abs(dy) * 1.15) return; // Never hijack horizontal trackpad gestures

    // In Native-Released scene (e.g. Fitting Table), let native browser scrolling run untouched!
    // Only intercept an explicit upward wheel when scrolled cleanly back to top (scrollTop <= 1).
    if (state.nativeReleased) {
      const scroller = getNativeScrollEl();
      const atTop = !scroller || scroller.scrollTop <= 1;
      if (dy > 0 || !atTop) {
        wheelRecognizer.reset();
        return; // Native scroll owns this gesture!
      }
    }

    // Boundary release: at Scene 0 scrolling up, do not trap
    if (!state.isTransitioning && state.currentScene === 0 && dy < 0) return;

    // Prevent raw page jitter while cinematic scene navigator handles the gesture
    e.preventDefault?.();

    const res = wheelRecognizer.feed(dy, {
      isTransitioning: state.isTransitioning,
      activeDirection: state.direction,
    });

    if (res.triggered) {
      if (res.isReverseInterrupt) {
        // Smoothly redirect back toward the origin scene of the interrupted transition!
        goTo(state.currentScene, {
          source: 'wheel',
          intensity: res.intensity,
        });
      } else {
        step(res.direction, { source: 'wheel', intensity: res.intensity });
      }
    }
  };

  // Touchscreen vertical swipe handler (preserves horizontal cloth/slider drags & native fitting scroll!)
  let touchStart = null;
  const onTouchStart = (e) => {
    if (destroyed || isBlocked() || e.touches?.length !== 1 || isIgnoredTarget(e.target)) {
      touchStart = null;
      return;
    }
    const t = e.touches[0];
    const scroller = getNativeScrollEl();
    touchStart = {
      x: t.clientX,
      y: t.clientY,
      time: performance.now(),
      startedAtNativeTop: !scroller || scroller.scrollTop <= 1,
    };
  };

  const onTouchMove = (e) => {
    if (!touchStart || destroyed || isBlocked() || e.touches?.length !== 1) return;
    if (state.nativeReleased) return; // Never block native touch scroll inside shopping/fitting scene!
    const t = e.touches[0];
    const dx = t.clientX - touchStart.x;
    const dy = t.clientY - touchStart.y;
    // Prevent native bounce strictly on deliberate vertical cinematic swipes
    if (Math.abs(dy) > Math.abs(dx) * 1.35 && Math.abs(dy) > 10) {
      e.preventDefault?.();
    }
  };

  const onTouchEnd = (e) => {
    if (!touchStart || destroyed || isBlocked()) {
      touchStart = null;
      return;
    }
    const t = e.changedTouches?.[0];
    if (!t) {
      touchStart = null;
      return;
    }
    const dx = t.clientX - touchStart.x;
    const dy = t.clientY - touchStart.y;
    const dt = Math.max(16, performance.now() - touchStart.time);
    const startedAtTop = touchStart.startedAtNativeTop;
    touchStart = null;

    // Ignore horizontal swipes or tiny accidental taps
    if (Math.abs(dy) <= Math.abs(dx) * 1.3) return;
    const velocity = Math.abs(dy) / dt; // px/ms
    const deliberateSwipe = Math.abs(dy) >= 42 || (Math.abs(dy) >= 24 && velocity >= 0.35);
    if (!deliberateSwipe) return;

    // Swipe UP (dy < 0) advances forward (+1); swipe DOWN (dy > 0) navigates backward (-1)
    const dir = dy < 0 ? 1 : -1;

    if (state.nativeReleased) {
      if (dir === -1 && startedAtTop) {
        step(-1, { source: 'touch', intensity: velocity });
      }
      return;
    }

    if (state.isTransitioning && dir === -state.direction) {
      goTo(state.currentScene, { source: 'touch', intensity: velocity });
      return;
    }
    if (!state.isTransitioning) {
      step(dir, { source: 'touch', intensity: velocity });
    }
  };

  // Accessible Keyboard Navigation (Never hijacks form fields, sliders, or buttons!)
  const onKeyDown = (e) => {
    if (destroyed || isBlocked() || isIgnoredTarget(e.target)) return;
    const activeTag = e.target?.tagName;
    if (activeTag === 'BUTTON' || activeTag === 'A') {
      if (e.key === ' ' || e.key === 'Enter') return;
    }

    if (state.nativeReleased) {
      const scroller = getNativeScrollEl();
      const atTop = !scroller || scroller.scrollTop <= 1;
      if ((e.key === 'ArrowUp' || e.key === 'PageUp') && atTop) {
        e.preventDefault?.();
        step(-1, { source: 'keyboard' });
      } else if (e.key === 'Home') {
        e.preventDefault?.();
        goTo(0, { source: 'keyboard' });
      }
      return;
    }

    if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) {
      e.preventDefault?.();
      step(1, { source: 'keyboard' });
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) {
      e.preventDefault?.();
      step(-1, { source: 'keyboard' });
    } else if (e.key === 'Home') {
      e.preventDefault?.();
      goTo(0, { source: 'keyboard' });
    } else if (e.key === 'End') {
      e.preventDefault?.();
      goTo(sceneCount - 1, { source: 'keyboard' });
    }
  };

  const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const sig = ac ? { signal: ac.signal } : {};

  if (target && typeof target.addEventListener === 'function') {
    target.addEventListener('wheel', onWheel, { passive: false, ...sig });
    target.addEventListener('touchstart', onTouchStart, { passive: true, ...sig });
    target.addEventListener('touchmove', onTouchMove, { passive: false, ...sig });
    target.addEventListener('touchend', onTouchEnd, { passive: true, ...sig });
    target.addEventListener('keydown', onKeyDown, sig);
  }

  return {
    goTo,
    step,
    getState: () => ({ ...state }),
    // Exposed for deterministic automated behavioral testing
    _handlers: { onWheel, onTouchStart, onTouchMove, onTouchEnd, onKeyDown },
    destroy() {
      destroyed = true;
      transitionToken++;
      if (cancelActiveTransition) {
        cancelActiveTransition();
        cancelActiveTransition = null;
      }
      ac?.abort();
    },
  };
}
