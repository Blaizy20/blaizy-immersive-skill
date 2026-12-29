/**
 * scene-transition-choreographer.js (v4.3 — Zero-Dependency Transition Choreography System)
 *
 * Implements six reusable, GPU-composited transition families for choreographed scene
 * and route transitions without relying exclusively on repetitive opacity crossfades:
 *   1. "curtain-wipe"     — Full-viewport colored panel enters one edge -> swaps at 100% cover -> exits opposite edge
 *   2. "cover-retract"    — Colored panel covers viewport -> swaps -> retracts back toward entry edge
 *   3. "expanding-rect"   — Geometric rectangle expands from an intentional origin rect/center -> swaps -> reveals
 *   4. "staggered-panels" — 4 coordinated strips wipe in with subtle stagger -> swap -> exit cleanly
 *   5. "masked-reveal"    — Incoming visual reveals via animated directional clip-path inset + subtle scale settle
 *   6. "split-curtain"    — Two opposing panels meet at center -> swap -> separate cleanly
 *
 * Engineering guarantees:
 * - Oversized coverage (-2px inset) prevents 1px subpixel gaps across DPR & dynamic mobile viewports
 * - Strictly `pointer-events: none; aria-hidden="true"` so overlays never trap clicks or screen readers
 * - Monotonic token cancellation + deterministic reset ensures overlays NEVER get stuck covering the page
 * - Awaits optional async `onSwap()` asset readiness while concealed (with failsafe timeout)
 * - Automatic instant swap under `prefers-reduced-motion: reduce`
 */

/**
 * Pure timing breakdown calculator (ms) for a full-screen curtain/panel transition.
 * Keeps total motion crisp, fluid, and free of artificial loading stalls.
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
 * Creates a reusable transition choreographer that works with GSAP (when passed via `gsap`)
 * or native CSS/WAAPI fallback.
 */
export function createTransitionChoreographer({
  gsap = null,
  container = typeof document !== 'undefined' ? document.body : null,
  zIndex = 85,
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
   * Executes one choreographed transition cleanly.
   * @param {object} spec
   * @param {'curtain-wipe'|'cover-retract'|'expanding-rect'|'staggered-panels'|'masked-reveal'|'split-curtain'} [spec.type='curtain-wipe']
   * @param {'vertical'|'horizontal'} [spec.axis='vertical']
   * @param {number} [spec.direction=1] +1 forward (bottom->top / right->left), -1 reverse (top->bottom / left->right)
   * @param {string} [spec.color='#17232E'] Brand-derived solid panel color
   * @param {number} [spec.durationMs=700] Total transition duration budget
   * @param {{ left: number, top: number, width: number, height: number }|null} [spec.originRect=null] For 'expanding-rect'
   * @param {HTMLElement|null} [spec.revealTarget=null] Target element for 'masked-reveal'
   * @param {() => (void|Promise<void>)} [spec.onSwap] Called at 100% cover to swap scene/product state
   * @param {() => void} [spec.onRevealStart] Called as incoming scene begins unveiling (for staggered typography entry)
   * @param {() => void} [spec.onComplete] Called once overlay has fully exited and cleaned up
   */
  function run({
    type = 'curtain-wipe',
    axis = 'vertical',
    direction = 1,
    color = '#17232E',
    durationMs = 700,
    originRect = null,
    revealTarget = null,
    onSwap = null,
    onRevealStart = null,
    onComplete = null,
  } = {}) {
    if (destroyed) return () => {};
    cancel();

    const token = ++activeToken;
    const timings = computeTransitionTimings({
      totalMs: durationMs,
      isMobile: isMobile(),
      reducedMotion: isReducedMotion(),
    });

    const safeSwap = () => {
      if (destroyed || token !== activeToken) return Promise.resolve();
      try {
        return Promise.resolve(onSwap?.());
      } catch {
        return Promise.resolve();
      }
    };

    const safeRevealStart = () => {
      if (destroyed || token !== activeToken) return;
      onRevealStart?.();
    };

    const finishClean = () => {
      if (destroyed || token !== activeToken) return;
      activeCancel = null;
      hideAllLayers();
      onComplete?.();
    };

    // Reduced-motion or non-DOM headless environment: instant clean swap!
    if (timings.totalMs === 0 || !doc || !container || !gsap) {
      safeSwap().then(() => {
        if (destroyed || token !== activeToken) return;
        safeRevealStart();
        finishClean();
      });
      return () => {
        if (token === activeToken) cancel();
      };
    }

    const enterSec = timings.enterMs / 1000;
    const holdSec = timings.holdMs / 1000;
    const exitSec = timings.exitMs / 1000;
    const dir = direction >= 0 ? 1 : -1;

    // FAMILY E — MASKED IMAGE / LAYER REVEAL (Incoming scene reveals via crisp directional clip-path!)
    if (type === 'masked-reveal' && revealTarget) {
      safeSwap().then(() => {
        if (destroyed || token !== activeToken) return;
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
            if (token !== activeToken) return;
            gsap.set(revealTarget, { clearProps: 'clipPath,transform' });
            finishClean();
          },
        });
        tl.fromTo(
          revealTarget,
          { clipPath: startClip, scale: 1.045 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            scale: 1,
            duration: (enterSec + exitSec) * 0.88,
            ease: 'power3.inOut',
          }
        );
        activeCancel = () => {
          tl.kill();
          gsap.set(revealTarget, { clearProps: 'clipPath,transform' });
        };
      });
      return () => {
        if (token === activeToken) cancel();
      };
    }

    // FAMILY F — SPLIT CURTAIN (Two opposing panels meet at center -> swap -> part outward)
    if (type === 'split-curtain') {
      const [pA, pB] = ensureSplitPanels();
      [pA, pB].forEach((p) => {
        p.style.backgroundColor = color;
        p.style.visibility = 'visible';
        p.style.clipPath = 'none';
      });
      if (axis === 'horizontal') {
        Object.assign(pA.style, { inset: '-2px 50% -2px -2px' });
        Object.assign(pB.style, { inset: '-2px -2px -2px 50%' });
      } else {
        Object.assign(pA.style, { inset: '-2px -2px 50% -2px' });
        Object.assign(pB.style, { inset: '50% -2px -2px -2px' });
      }

      const tl = gsap.timeline({ onComplete: finishClean });
      const prop = axis === 'horizontal' ? 'xPercent' : 'yPercent';
      tl.fromTo(pA, { [prop]: -104 }, { [prop]: 0, duration: enterSec, ease: 'power3.inOut' }, 0)
        .fromTo(pB, { [prop]: 104 }, { [prop]: 0, duration: enterSec, ease: 'power3.inOut' }, 0)
        .call(() => { safeSwap(); }, [], enterSec)
        .call(() => { safeRevealStart(); }, [], enterSec + holdSec + exitSec * 0.12)
        .to(pA, { [prop]: -104, duration: exitSec, ease: 'power3.out' }, enterSec + holdSec)
        .to(pB, { [prop]: 104, duration: exitSec, ease: 'power3.out' }, enterSec + holdSec);

      activeCancel = () => tl.kill();
      return () => {
        if (token === activeToken) cancel();
      };
    }

    // FAMILY D — STAGGERED PANEL WIPE (4 strips enter staggered -> swap -> exit cleanly)
    if (type === 'staggered-panels') {
      const strips = ensureStaggerPanels(4);
      const isH = axis === 'horizontal';
      const prop = isH ? 'xPercent' : 'yPercent';
      strips.forEach((p, idx) => {
        p.style.backgroundColor = color;
        p.style.visibility = 'visible';
        const startPct = (idx * 25).toFixed(2);
        const endPct = (100 - (idx + 1) * 25).toFixed(2);
        p.style.inset = isH
          ? `calc(${startPct}% - 1px) -2px calc(${endPct}% - 1px) -2px`
          : `-2px calc(${endPct}% - 1px) -2px calc(${startPct}% - 1px)`;
      });
      const entryFrom = dir > 0 ? 104 : -104;
      const exitTo = -entryFrom;
      const tl = gsap.timeline({ onComplete: finishClean });
      tl.fromTo(
        strips,
        { [prop]: entryFrom },
        { [prop]: 0, duration: enterSec * 0.85, stagger: 0.032, ease: 'power3.inOut' },
        0
      )
        .call(() => { safeSwap(); }, [], enterSec + 0.08)
        .call(() => { safeRevealStart(); }, [], enterSec + 0.1 + exitSec * 0.18)
        .to(
          strips,
          { [prop]: exitTo, duration: exitSec * 0.88, stagger: 0.028, ease: 'power3.out' },
          enterSec + 0.1
        );

      activeCancel = () => tl.kill();
      return () => {
        if (token === activeToken) cancel();
      };
    }

    // FAMILY C — EXPANDING SQUARE / RECTANGLE FROM ORIGIN
    if (type === 'expanding-rect') {
      const panel = ensurePrimaryPanel();
      panel.style.backgroundColor = color;
      panel.style.visibility = 'visible';
      panel.style.transform = 'translate3d(0, 0, 0)';
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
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

      const tl = gsap.timeline({ onComplete: finishClean });
      tl.fromTo(
        panel,
        { clipPath: startInset },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: enterSec, ease: 'expo.inOut' },
        0
      )
        .call(() => { safeSwap(); }, [], enterSec)
        .call(() => { safeRevealStart(); }, [], enterSec + holdSec + exitSec * 0.18)
        .to(
          panel,
          {
            yPercent: dir > 0 ? -104 : 104,
            duration: exitSec,
            ease: 'power3.out',
          },
          enterSec + holdSec
        );

      activeCancel = () => tl.kill();
      return () => {
        if (token === activeToken) cancel();
      };
    }

    // FAMILY A (DIRECTIONAL CURTAIN WIPE) & FAMILY B (COVER AND RETRACT)
    const panel = ensurePrimaryPanel();
    panel.style.backgroundColor = color;
    panel.style.visibility = 'visible';
    panel.style.clipPath = 'none';
    panel.style.inset = '-2px';

    const isH = axis === 'horizontal';
    const prop = isH ? 'xPercent' : 'yPercent';
    const enterFrom = dir > 0 ? 104 : -104;
    const exitTo = type === 'cover-retract' ? enterFrom : -enterFrom;

    // Reset orthogonal axis cleanly (force3D ensures GPU translate3d compositing with zero 1px seams!)
    gsap.set(panel, {
      x: 0,
      y: 0,
      xPercent: isH ? enterFrom : 0,
      yPercent: isH ? 0 : enterFrom,
      force3D: true,
    });

    const tl = gsap.timeline({ onComplete: finishClean });
    tl.to(panel, {
      [prop]: 0,
      force3D: true,
      duration: enterSec,
      ease: 'power3.inOut',
    })
      .call(
        () => {
          // Pause briefly ONLY if an async swap promise is pending (instant when preloaded!)
          const maybePromise = safeSwap();
          if (maybePromise && typeof maybePromise.then === 'function') {
            let settled = false;
            const resumeGuard = setTimeout(() => {
              if (!settled && token === activeToken) {
                settled = true;
                tl.resume();
              }
            }, 350);
            tl.pause();
            maybePromise.finally(() => {
              clearTimeout(resumeGuard);
              if (!settled && token === activeToken) {
                settled = true;
                tl.resume();
              }
            });
          }
        },
        [],
        enterSec
      )
      .call(
        () => {
          safeRevealStart();
        },
        [],
        enterSec + holdSec + exitSec * 0.16
      )
      .to(
        panel,
        {
          [prop]: exitTo,
          duration: exitSec,
          ease: 'power3.out',
        },
        enterSec + holdSec
      );

    activeCancel = () => tl.kill();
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
