/**
 * scene-transition-choreographer.js (v4.4.2 — Zero-Dependency Transition Choreography System)
 *
 * Implements six reusable, GPU-composited transition families for choreographed scene
 * and route transitions without relying exclusively on repetitive opacity crossfades:
 *   1. "curtain-wipe"     — Full-viewport colored panel enters one edge -> awaits readiness at 100% cover -> exits opposite edge
 *   2. "cover-retract"    — Colored panel covers viewport -> awaits readiness -> retracts back toward entry edge
 *   3. "expanding-rect"   — Geometric rectangle expands from an intentional origin rect/center -> awaits readiness -> reveals
 *   4. "staggered-panels" — 4 coordinated strips wipe in with subtle stagger -> await readiness -> exit cleanly
 *   5. "masked-reveal"    — Awaits readiness -> reveals incoming visual via directional clip-path inset + subtle scale settle
 *   6. "split-curtain"    — Two opposing panels meet at center -> await readiness -> separate cleanly
 *
 * v4.4.2 Engineering Guarantees:
 * - Unified two-phase async readiness barrier shared across ALL 6 transition families + reduced motion
 * - Optional `onPrepare({ signal })` begins asset loading/decoding at t=0 in parallel with cover animation
 * - Strict barrier: `onRevealStart()` and exit animations NEVER fire before `onPrepare` and `onSwap` succeed
 * - Consistent failure classification: rejected promises, sync throws, timeouts, AND explicit resolved failure
 *   values (`false` or `{ ok: false }`) all trigger safe rollback instead of committing destination state
 * - Safe failure & timeout recovery: aborts the `AbortSignal` immediately on timeout/failure, invokes `onError()`
 *   while still 100% covered (allowing atomic rollback or explicit fallback), retracts the curtain cleanly
 *   so the viewport is NEVER permanently covered, skips `onRevealStart()`, and prevents unhandled rejections
 * - Oversized `-2px` seam-free coverage, strictly `pointer-events: none; aria-hidden="true"`
 * - Monotonic token + AbortController cancellation prevents late async callbacks from mutating outdated scenes
 */

/**
 * Pure timing breakdown calculator (ms) for a full-screen curtain/panel transition.
 * Keeps total motion calm, weighted, and free of artificial loading stalls.
 */
export function computeTransitionTimings({
  totalMs = 960,
  isMobile = false,
  reducedMotion = false,
} = {}) {
  if (reducedMotion) {
    return {
      enterMs: 0,
      holdMs: 0,
      exitMs: 0,
      totalMs: 0,
      swapAtMs: 0,
      incomingStartMs: 0,
    };
  }
  const scaled = Math.round(Math.max(640, Math.min(1280, totalMs * (isMobile ? 0.88 : 1))));
  const enterMs = Math.round(scaled * 0.42); // ~403ms at 960ms total — unhurried weighted rise
  const holdMs = 45;                         // calm 45ms brand-pigment breath at 100% cover
  const exitMs = scaled - enterMs - holdMs;  // ~512ms silky weighted reveal
  return {
    enterMs,
    holdMs,
    exitMs,
    totalMs: scaled,
    swapAtMs: enterMs,
    incomingStartMs: Math.round(enterMs + holdMs + exitMs * 0.24),
  };
}

function makePanel(doc, zIndex) {
  const el = doc.createElement('div');
  el.setAttribute('aria-hidden', 'true');
  Object.assign(el.style, {
    position: 'fixed',
    inset: '-2px',
    zIndex: String(zIndex),
    pointerEvents: 'none',
    visibility: 'hidden',
    willChange: 'transform, clip-path',
  });
  return el;
}

/**
 * Normalizes explicit resolved failure values (`false` or `{ ok: false }`) so callers
 * returning boolean/result failures get the exact same rollback guarantee as rejected promises.
 */
function classifyStepValue(value) {
  if (value === false) {
    return {
      ok: false,
      reason: 'failed',
      error: new Error('Transition readiness step returned false'),
    };
  }
  if (value && typeof value === 'object' && value.ok === false) {
    const reason = typeof value.reason === 'string' && value.reason ? value.reason : 'failed';
    return {
      ok: false,
      reason,
      error: value.error ?? new Error(`Transition readiness step failed (${reason})`),
    };
  }
  return { ok: true, value };
}

/**
 * Safely invokes a sync or async lifecycle callback with AbortSignal awareness,
 * timeout ceiling, resolved-failure classification, and zero unhandled promise rejections.
 */
function settleAsyncStep(fn, payload, { signal, timeoutMs, isCurrent, onTimeout }) {
  if (!fn) return Promise.resolve({ ok: true, value: undefined });
  if (signal?.aborted || !isCurrent()) {
    return Promise.resolve({ ok: false, reason: 'aborted', error: null });
  }

  let rawResult;
  try {
    rawResult = fn(payload);
  } catch (error) {
    return Promise.resolve({ ok: false, reason: 'rejected', error });
  }

  // Fast path for synchronous callbacks
  if (!rawResult || typeof rawResult.then !== 'function') {
    if (signal?.aborted || !isCurrent()) {
      return Promise.resolve({ ok: false, reason: 'aborted', error: null });
    }
    return Promise.resolve(classifyStepValue(rawResult));
  }

  return new Promise((resolve) => {
    let settled = false;
    let timerId = null;

    const finish = (outcome) => {
      if (settled) return;
      settled = true;
      if (timerId !== null) {
        clearTimeout(timerId);
        timerId = null;
      }
      signal?.removeEventListener?.('abort', onAbort);
      resolve(outcome);
    };

    const onAbort = () => finish({ ok: false, reason: 'aborted', error: null });
    signal?.addEventListener?.('abort', onAbort, { once: true });

    if (Number.isFinite(timeoutMs) && timeoutMs > 0) {
      timerId = setTimeout(() => {
        finish({
          ok: false,
          reason: 'timeout',
          error: new Error(`Transition readiness exceeded ${timeoutMs}ms`),
        });
        // Immediately abort the signal on timeout so in-flight async work stops before late mutation
        onTimeout?.();
      }, timeoutMs);
    }

    rawResult.then(
      (value) => {
        if (signal?.aborted || !isCurrent()) {
          finish({ ok: false, reason: 'aborted', error: null });
        } else {
          finish(classifyStepValue(value));
        }
      },
      (error) => {
        if (signal?.aborted || !isCurrent()) {
          finish({ ok: false, reason: 'aborted', error: null });
        } else {
          finish({ ok: false, reason: 'rejected', error });
        }
      }
    );
  });
}

/**
 * Creates a reusable transition choreographer that works with GSAP (when passed via `gsap`)
 * or direct instant/reduced-motion execution.
 */
export function createTransitionChoreographer({
  gsap = null,
  container = typeof document !== 'undefined' ? document.body : null,
  zIndex = 85,
  defaultSwapTimeoutMs = 4000,
  isReducedMotion = () => false,
  isMobile = () => (typeof window !== 'undefined' ? window.innerWidth <= 900 : false),
} = {}) {
  const doc = container?.ownerDocument || (typeof document !== 'undefined' ? document : null);
  let activeToken = 0;
  let activeCancel = null;
  let destroyed = false;

  // Lazy-created reusable DOM layers (reused cleanly across transitions — zero DOM bloat!)
  let primaryPanel = null;
  let splitPanels = null;
  let staggerPanels = null;

  function ensurePrimaryPanel() {
    if (!primaryPanel && doc && container) {
      primaryPanel = makePanel(doc, zIndex);
      container.appendChild(primaryPanel);
    }
    return primaryPanel;
  }

  function ensureSplitPanels() {
    if (!splitPanels && doc && container) {
      splitPanels = [makePanel(doc, zIndex), makePanel(doc, zIndex)];
      splitPanels.forEach((p) => container.appendChild(p));
    }
    return splitPanels;
  }

  function ensureStaggerPanels(count = 4) {
    if (!staggerPanels && doc && container) {
      staggerPanels = Array.from({ length: count }, () => makePanel(doc, zIndex));
      staggerPanels.forEach((p) => container.appendChild(p));
    }
    return staggerPanels;
  }

  function hideAllLayers() {
    const reset = (el) => {
      if (!el) return;
      if (gsap) {
        gsap.killTweensOf(el);
        gsap.set(el, { clearProps: 'transform,clipPath,opacity' });
      } else {
        el.style.transform = '';
        el.style.clipPath = 'none';
        el.style.opacity = '1';
      }
      el.style.visibility = 'hidden';
      el.style.inset = '-2px';
    };
    reset(primaryPanel);
    splitPanels?.forEach(reset);
    staggerPanels?.forEach(reset);
  }

  function cancel() {
    activeToken++;
    if (activeCancel) {
      const fn = activeCancel;
      activeCancel = null;
      fn();
    }
    hideAllLayers();
  }

  /**
   * Builds family-specific Phase 1 (Cover) and Phase 2 (Exit / Retract) animations
   * so all 5 covered transition families share ONE airtight async readiness pipeline.
   */
  function createCoveredFamilyAdapter({ type, axis, dir, color, originRect }) {
    const isH = axis === 'horizontal';
    const prop = isH ? 'xPercent' : 'yPercent';

    // FAMILY F — SPLIT CURTAIN
    if (type === 'split-curtain') {
      const [pA, pB] = ensureSplitPanels();
      [pA, pB].forEach((p) => {
        p.style.backgroundColor = color;
        p.style.visibility = 'visible';
        p.style.clipPath = 'none';
      });
      if (isH) {
        Object.assign(pA.style, { inset: '-2px 50% -2px -2px' });
        Object.assign(pB.style, { inset: '-2px -2px -2px 50%' });
      } else {
        Object.assign(pA.style, { inset: '-2px -2px 50% -2px' });
        Object.assign(pB.style, { inset: '50% -2px -2px -2px' });
      }
      gsap.set(pA, { x: 0, y: 0, xPercent: isH ? -104 : 0, yPercent: isH ? 0 : -104, force3D: true });
      gsap.set(pB, { x: 0, y: 0, xPercent: isH ? 104 : 0, yPercent: isH ? 0 : 104, force3D: true });

      return {
        buildEnter(tl, enterSec) {
          tl.to(pA, { [prop]: 0, force3D: true, duration: enterSec, ease: 'power3.inOut' }, 0)
            .to(pB, { [prop]: 0, force3D: true, duration: enterSec, ease: 'power3.inOut' }, 0);
        },
        buildExit(tl, exitSec, startAt) {
          tl.to(pA, { [prop]: -104, force3D: true, duration: exitSec, ease: 'power3.out' }, startAt)
            .to(pB, { [prop]: 104, force3D: true, duration: exitSec, ease: 'power3.out' }, startAt);
        },
        revealLeadRatio: 0.14,
      };
    }

    // FAMILY D — STAGGERED PANEL WIPE (4 strips)
    if (type === 'staggered-panels') {
      const strips = ensureStaggerPanels(4);
      const entryFrom = dir > 0 ? 104 : -104;
      strips.forEach((p, idx) => {
        p.style.backgroundColor = color;
        p.style.visibility = 'visible';
        p.style.clipPath = 'none';
        const startPct = (idx * 25).toFixed(2);
        const endPct = (100 - (idx + 1) * 25).toFixed(2);
        p.style.inset = isH
          ? `calc(${startPct}% - 1px) -2px calc(${endPct}% - 1px) -2px`
          : `-2px calc(${endPct}% - 1px) -2px calc(${startPct}% - 1px)`;
      });
      gsap.set(strips, {
        x: 0,
        y: 0,
        xPercent: isH ? entryFrom : 0,
        yPercent: isH ? 0 : entryFrom,
        force3D: true,
      });

      return {
        buildEnter(tl, enterSec) {
          tl.to(
            strips,
            { [prop]: 0, force3D: true, duration: enterSec * 0.84, stagger: 0.032, ease: 'power3.inOut' },
            0
          );
        },
        buildExit(tl, exitSec, startAt, { retract }) {
          const exitTo = retract ? entryFrom : -entryFrom;
          tl.to(
            strips,
            { [prop]: exitTo, force3D: true, duration: exitSec * 0.88, stagger: 0.028, ease: 'power3.out' },
            startAt
          );
        },
        revealLeadRatio: 0.18,
      };
    }

    // FAMILY C — EXPANDING SQUARE / RECTANGLE FROM ORIGIN
    if (type === 'expanding-rect') {
      const panel = ensurePrimaryPanel();
      panel.style.backgroundColor = color;
      panel.style.visibility = 'visible';
      panel.style.inset = '-2px';
      const rawVw = typeof window !== 'undefined' ? Number(window.innerWidth) : 1440;
      const rawVh = typeof window !== 'undefined' ? Number(window.innerHeight) : 900;
      const vw = Number.isFinite(rawVw) && rawVw > 0 ? rawVw : 1440;
      const vh = Number.isFinite(rawVh) && rawVh > 0 ? rawVh : 900;
      const rect = originRect || {
        left: vw * 0.44,
        top: vh * 0.44,
        width: vw * 0.12,
        height: vh * 0.12,
      };
      const topPct = Math.max(0, (rect.top / vh) * 100);
      const leftPct = Math.max(0, (rect.left / vw) * 100);
      const bottomPct = Math.max(0, 100 - ((rect.top + rect.height) / vh) * 100);
      const rightPct = Math.max(0, 100 - ((rect.left + rect.width) / vw) * 100);
      const startInset = `inset(${topPct.toFixed(1)}% ${rightPct.toFixed(1)}% ${bottomPct.toFixed(1)}% ${leftPct.toFixed(1)}%)`;

      gsap.set(panel, { x: 0, y: 0, xPercent: 0, yPercent: 0, clipPath: startInset, force3D: true });

      return {
        buildEnter(tl, enterSec) {
          tl.to(panel, { clipPath: 'inset(0% 0% 0% 0%)', duration: enterSec, ease: 'expo.inOut' }, 0);
        },
        buildExit(tl, exitSec, startAt, { retract }) {
          if (retract) {
            tl.to(panel, { clipPath: startInset, duration: exitSec, ease: 'power3.out' }, startAt);
          } else {
            tl.to(
              panel,
              { yPercent: dir > 0 ? -104 : 104, force3D: true, duration: exitSec, ease: 'power3.out' },
              startAt
            );
          }
        },
        revealLeadRatio: 0.18,
      };
    }

    // FAMILY A (DIRECTIONAL CURTAIN WIPE) & FAMILY B (COVER AND RETRACT)
    const panel = ensurePrimaryPanel();
    panel.style.backgroundColor = color;
    panel.style.visibility = 'visible';
    panel.style.clipPath = 'none';
    panel.style.inset = '-2px';

    const enterFrom = dir > 0 ? 104 : -104;
    gsap.set(panel, {
      x: 0,
      y: 0,
      xPercent: isH ? enterFrom : 0,
      yPercent: isH ? 0 : enterFrom,
      force3D: true,
    });

    return {
      buildEnter(tl, enterSec) {
        tl.to(panel, { [prop]: 0, force3D: true, duration: enterSec, ease: 'power3.inOut' }, 0);
      },
      buildExit(tl, exitSec, startAt, { retract }) {
        const exitTo = type === 'cover-retract' || retract ? enterFrom : -enterFrom;
        tl.to(panel, { [prop]: exitTo, force3D: true, duration: exitSec, ease: 'power3.out' }, startAt);
      },
      revealLeadRatio: 0.18,
    };
  }

  /**
   * Executes one choreographed transition cleanly with unified async readiness gating.
   *
   * @param {object} spec
   * @param {'curtain-wipe'|'cover-retract'|'expanding-rect'|'staggered-panels'|'masked-reveal'|'split-curtain'} [spec.type='curtain-wipe']
   * @param {'vertical'|'horizontal'} [spec.axis='vertical']
   * @param {number} [spec.direction=1] +1 forward (bottom->top / right->left), -1 reverse
   * @param {string} [spec.color='#17232E'] Brand-derived solid panel pigment
   * @param {number} [spec.durationMs=960] Total transition duration budget
   * @param {number} [spec.swapTimeoutMs=4000] Timeout ceiling for async preparation/swap before safe fallback recovery
   * @param {{ left: number, top: number, width: number, height: number }|null} [spec.originRect=null]
   * @param {HTMLElement|null} [spec.revealTarget=null]
   * @param {(ctx: { signal: AbortSignal }) => (any|Promise<any>)} [spec.onPrepare] Optional preload/decode hook started at t=0
   * @param {(ctx: { signal: AbortSignal, prepared: any }) => (void|Promise<void>)} [spec.onSwap] Scene swap hook (awaited before reveal!)
   * @param {(info: { reason: 'rejected'|'timeout', error: any, phase: 'prepare'|'swap' }) => void} [spec.onError] Called while covered on failure
   * @param {() => void} [spec.onRevealStart] Fired ONLY after preparation & swap succeed and reveal begins
   * @param {(result: { ok: boolean, reason?: string, error?: any }) => void} [spec.onComplete]
   */
  function run({
    type = 'curtain-wipe',
    axis = 'vertical',
    direction = 1,
    color = '#17232E',
    durationMs = 960,
    swapTimeoutMs = defaultSwapTimeoutMs,
    originRect = null,
    revealTarget = null,
    onPrepare = null,
    onSwap = null,
    onError = null,
    onRevealStart = null,
    onComplete = null,
  } = {}) {
    if (destroyed) return () => {};
    cancel();

    const token = ++activeToken;
    const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const signal = ac?.signal;
    const isCurrent = () => !destroyed && token === activeToken;

    let activeTl = null;
    activeCancel = () => {
      ac?.abort();
      activeTl?.kill();
      activeTl = null;
    };

    const timings = computeTransitionTimings({
      totalMs: durationMs,
      isMobile: isMobile(),
      reducedMotion: isReducedMotion(),
    });

    const safeRevealStart = () => {
      if (!isCurrent()) return;
      onRevealStart?.();
    };

    const safeReportError = (info) => {
      if (!isCurrent()) return;
      try {
        onError?.(info);
      } catch {
        // Keep recovery resilient even if caller error handler throws
      }
    };

    const finishClean = (result = { ok: true }) => {
      if (!isCurrent()) return;
      activeCancel = null;
      activeTl = null;
      hideAllLayers();
      onComplete?.(result);
    };

    // Start incoming media preloading/decoding IMMEDIATELY at t=0 (overlaps curtain cover time!)
    const preparePromise = settleAsyncStep(onPrepare, { signal }, {
      signal,
      timeoutMs: swapTimeoutMs,
      isCurrent,
      onTimeout: () => ac?.abort(),
    });

    const runSwapAfterPrepare = async () => {
      const prep = await preparePromise;
      if (!isCurrent()) return { ok: false, reason: 'aborted' };
      if (!prep.ok) {
        ac?.abort();
        safeReportError({ reason: prep.reason, error: prep.error, phase: 'prepare' });
        return { ok: false, reason: prep.reason, error: prep.error };
      }

      const swapped = await settleAsyncStep(
        onSwap,
        { signal, prepared: prep.value },
        { signal, timeoutMs: swapTimeoutMs, isCurrent, onTimeout: () => ac?.abort() }
      );
      if (!isCurrent()) return { ok: false, reason: 'aborted' };
      if (!swapped.ok) {
        ac?.abort();
        safeReportError({ reason: swapped.reason, error: swapped.error, phase: 'swap' });
        return { ok: false, reason: swapped.reason, error: swapped.error };
      }
      return { ok: true };
    };

    // REDUCED MOTION OR HEADLESS FALLBACK: Strictly awaits readiness before reveal & completion!
    if (timings.totalMs === 0 || !doc || !container || !gsap) {
      runSwapAfterPrepare().then((res) => {
        if (!isCurrent()) return;
        if (res.ok) {
          safeRevealStart();
          finishClean({ ok: true });
        } else {
          finishClean({ ok: false, reason: res.reason, error: res.error });
        }
      });
      return () => {
        if (token === activeToken) cancel();
      };
    }

    const enterSec = timings.enterMs / 1000;
    const holdSec = timings.holdMs / 1000;
    const exitSec = timings.exitMs / 1000;
    const dir = direction >= 0 ? 1 : -1;

    // FAMILY E — MASKED IMAGE / LAYER REVEAL (Strictly waits for prepare + swap BEFORE clip-path starts!)
    if (type === 'masked-reveal' && revealTarget) {
      runSwapAfterPrepare().then((res) => {
        if (!isCurrent()) return;
        if (!res.ok) {
          finishClean({ ok: false, reason: res.reason, error: res.error });
          return;
        }
        const startClip =
          axis === 'horizontal'
            ? dir > 0
              ? 'inset(0 0 0 100%)'
              : 'inset(0 100% 0 0)'
            : dir > 0
            ? 'inset(100% 0 0 0)'
            : 'inset(0 0 100% 0)';

        safeRevealStart();
        const tl = gsap.timeline({
          onComplete: () => {
            if (!isCurrent()) return;
            gsap.set(revealTarget, { clearProps: 'clipPath,transform' });
            finishClean({ ok: true });
          },
        });
        activeTl = tl;
        tl.fromTo(
          revealTarget,
          { clipPath: startClip, scale: 1.045 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            scale: 1,
            duration: (enterSec + exitSec) * 0.86,
            ease: 'power3.inOut',
          }
        );
        activeCancel = () => {
          ac?.abort();
          tl.kill();
          activeTl = null;
          gsap.set(revealTarget, { clearProps: 'clipPath,transform' });
        };
      });
      return () => {
        if (token === activeToken) cancel();
      };
    }

    // FAMILIES A, B, C, D, F — UNIFIED TWO-PHASE COVERED PIPELINE
    // Phase 1 covers viewport -> Strict barrier awaits prepare + swap -> Phase 2 reveals (or retracts cleanly on error!)
    const adapter = createCoveredFamilyAdapter({ type, axis, dir, color, originRect });

    const coverPromise = new Promise((resolve) => {
      const enterTl = gsap.timeline({
        onComplete: () => resolve(true),
      });
      activeTl = enterTl;
      adapter.buildEnter(enterTl, enterSec);
    });

    coverPromise.then(async () => {
      if (!isCurrent()) return;
      const res = await runSwapAfterPrepare();
      if (!isCurrent()) return;

      // Phase 2: Reveal newly prepared scene OR retract overlay cleanly after safe onError recovery!
      const exitTl = gsap.timeline({
        onComplete: () => {
          finishClean(res.ok ? { ok: true } : { ok: false, reason: res.reason, error: res.error });
        },
      });
      activeTl = exitTl;

      const startAt = res.ok ? holdSec : 0.02;
      adapter.buildExit(exitTl, res.ok ? exitSec : Math.min(exitSec, 0.34), startAt, {
        retract: !res.ok,
      });

      if (res.ok) {
        exitTl.call(
          () => {
            safeRevealStart();
          },
          [],
          startAt + exitSec * adapter.revealLeadRatio
        );
      }
    });

    return () => {
      if (token === activeToken) cancel();
    };
  }

  return {
    run,
    cancel,
    destroy() {
      destroyed = true;
      cancel();
      primaryPanel?.remove();
      splitPanels?.forEach((p) => p.remove());
      staggerPanels?.forEach((p) => p.remove());
      primaryPanel = null;
      splitPanels = null;
      staggerPanels = null;
    },
  };
}
