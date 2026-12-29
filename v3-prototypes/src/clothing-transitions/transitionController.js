/**
 * transitionController.js (v4.4.2 — Atomic Scene Commit & Rollback Controller for KŌBO)
 *
 * Keeps destination preparation completely isolated from visible DOM, product, chrome,
 * camera, and navigation state until readiness succeeds. On timeout, rejection, or
 * resolved failure, cancels pending media loads and preserves/restores the last
 * successfully committed scene across every visual, commercial, URL, and a11y surface.
 */

function raceWithTimeoutAndAbort(promise, { signal, timeoutMs, onTimeout }) {
  if (signal?.aborted) {
    return Promise.resolve({ ok: false, reason: 'aborted', error: null });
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
          error: new Error(`Scene media readiness exceeded ${timeoutMs}ms`),
        });
        onTimeout?.();
      }, timeoutMs);
    }

    Promise.resolve(promise).then(
      (val) => {
        if (signal?.aborted) {
          finish({ ok: false, reason: 'aborted', error: null });
        } else if (val === false) {
          finish({ ok: false, reason: 'failed', error: new Error('Scene media preparation returned false') });
        } else if (val && typeof val === 'object' && val.ok === false) {
          finish({
            ok: false,
            reason: val.reason || 'failed',
            error: val.error || new Error('Scene media preparation failed'),
          });
        } else {
          finish({ ok: true, value: val });
        }
      },
      (error) => {
        if (signal?.aborted) {
          finish({ ok: false, reason: 'aborted', error: null });
        } else {
          finish({ ok: false, reason: 'rejected', error });
        }
      }
    );
  });
}

export function createKoboTransitionController({
  gsap,
  choreographer,
  garments,
  sceneHashes,
  state,
  getStage,
  getSceneEl,
  getAnimNodes,
  getRestingCameraPose,
  selectTransitionStrategy,
  prepareSceneMedia,
  commitSceneMedia,
  syncWardrobeCopy,
  renderFitting,
  resetFittingScroll,
  showExclusiveSceneEl,
  updateChromeForScene,
  onRestoreCommitted,
  clearStageError,
  showStageError,
  swapTimeoutMs = 4000,
}) {
  let activeTimeline = null;
  let cancelCurtain = null;
  let activeAbort = null;
  let activeRunToken = 0;

  function describeSceneLabel(sceneIdx) {
    if (sceneIdx >= 3 && sceneIdx <= 5) {
      return garments[sceneIdx - 3]?.title || sceneHashes[sceneIdx] || 'selected garment';
    }
    const slug = sceneHashes[sceneIdx] || 'section';
    return slug.charAt(0).toUpperCase() + slug.slice(1);
  }

  function applyRestingPose(sceneIdx, { pulloutBoost = false } = {}) {
    const stage = getStage?.();
    if (!stage) return;
    const pose = getRestingCameraPose(sceneIdx);
    Object.assign(stage.state, pose);
    stage.state.wardrobeBlend = 1;
    stage.state.revealMode = 0;
    if (pulloutBoost && sceneIdx >= 3) {
      stage.state.wardrobePullout = 1.045;
    }
    stage.requestRender();
  }

  function commitDestinationScene({
    to,
    prepared,
    revealMode = 0,
    revealDir = 1,
    instant = true,
    pulloutBoost = false,
    applyCameraPose = true,
    commitSceneShell = true,
  }) {
    if (to >= 3 && to <= 5) {
      syncWardrobeCopy(to - 3);
    } else if (to === 6) {
      if (!state.hasCustomerSelection && typeof prepared?.targetSelectedIdx === 'number') {
        state.selectedIdx = prepared.targetSelectedIdx;
      }
      renderFitting({ syncStage: false });
      resetFittingScroll?.();
    }

    commitSceneMedia(prepared, { to, instant, revealMode, revealDir });

    if (applyCameraPose) {
      applyRestingPose(to, { pulloutBoost });
    }
    if (commitSceneShell) {
      showExclusiveSceneEl(getSceneEl(to));
      updateChromeForScene(to);
    }
    clearStageError?.();
  }

  function restoreCommittedScene({ committedScene, failedTo, reason }) {
    const stage = getStage?.();
    stage?.cancelPendingWardrobe?.();

    const committedEl = getSceneEl(committedScene);
    const committedNodes = getAnimNodes(committedEl);
    gsap.killTweensOf(committedNodes);

    if (committedScene >= 3 && committedScene <= 5) {
      syncWardrobeCopy(committedScene - 3);
    } else if (committedScene === 6) {
      renderFitting({ syncStage: false });
    }

    applyRestingPose(committedScene, { pulloutBoost: false });
    onRestoreCommitted?.(committedScene);
    showExclusiveSceneEl(committedEl);
    gsap.set(committedNodes, { opacity: 1, y: 0 });
    updateChromeForScene(committedScene);
    state.scene = committedScene;

    if (reason && reason !== 'aborted' && reason !== 'cancelled') {
      const targetLabel = describeSceneLabel(failedTo);
      const currentLabel = describeSceneLabel(committedScene);
      const cause = reason === 'timeout' ? 'took too long to load' : 'could not be loaded';
      showStageError?.(`${targetLabel} ${cause}. Staying on ${currentLabel}.`);
    }
  }

  function cancelActive() {
    activeRunToken++;
    if (activeAbort) {
      activeAbort.abort();
      activeAbort = null;
    }
    if (activeTimeline) {
      activeTimeline.kill();
      activeTimeline = null;
    }
    if (cancelCurtain) {
      const c = cancelCurtain;
      cancelCurtain = null;
      c();
    }
    getStage?.()?.cancelPendingWardrobe?.();
  }

  function run({
    from,
    committedScene = from,
    to,
    direction,
    durationMs,
    onComplete,
  }) {
    cancelActive();
    const runToken = ++activeRunToken;
    const isActive = () => runToken === activeRunToken;

    const fromEl = getSceneEl(committedScene);
    const toEl = getSceneEl(to);
    const sameDomShell = fromEl === toEl;
    const outNodes = getAnimNodes(fromEl);
    const inNodes = getAnimNodes(toEl);
    const sec = Math.max(0, durationMs / 1000);
    const strategy = selectTransitionStrategy(committedScene, to);

    // BOOT SNAPSHOT (initial render where from === to): paint immediately without waiting
    if (sec === 0 && committedScene === to) {
      if (to >= 3 && to <= 5) syncWardrobeCopy(to - 3);
      else if (to === 6) renderFitting({ syncStage: false });
      applyRestingPose(to);
      showExclusiveSceneEl(toEl);
      gsap.set(inNodes, { opacity: 1, y: 0 });
      state.scene = to;
      updateChromeForScene(to);
      clearStageError?.();
      Promise.resolve(prepareSceneMedia({ to, committedScene, signal: null }))
        .then((prep) => {
          if (!isActive() || !prep || prep.ok === false) return;
          commitSceneMedia(prep, { to, instant: true, revealMode: 0, revealDir: 1 });
        })
        .catch(() => {});
      onComplete?.({ ok: true });
      return null;
    }

    // REDUCED-MOTION / INSTANT NAVIGATION (from !== to): still enforces async readiness & atomic rollback!
    if (sec === 0) {
      cancelCurtain = choreographer.run({
        type: 'curtain-wipe',
        direction,
        durationMs: 0,
        swapTimeoutMs,
        onPrepare: ({ signal }) => prepareSceneMedia({ to, committedScene, signal }),
        onSwap: ({ signal, prepared }) => {
          if (signal?.aborted || !isActive()) return { ok: false, reason: 'aborted' };
          commitDestinationScene({ to, prepared, instant: true, revealMode: 0, revealDir: direction });
          gsap.set(inNodes, { opacity: 1, y: 0 });
          return { ok: true };
        },
        onError: ({ reason }) => {
          if (!isActive()) return;
          restoreCommittedScene({ committedScene, failedTo: to, reason });
        },
        onComplete: (result = { ok: true }) => {
          cancelCurtain = null;
          if (!isActive()) return;
          if (result.ok) {
            state.scene = to;
            onComplete?.({ ok: true });
          } else {
            state.scene = committedScene;
            onComplete?.({ ok: false, reason: result.reason || 'failed', error: result.error || null });
          }
        },
      });
      return () => {
        if (isActive()) cancelActive();
      };
    }

    // =========================================================================
    // BRANCH 1: DIRECTIONAL BRAND-DYE CURTAIN WIPE / COVER-RETRACT
    // =========================================================================
    if (strategy.mode === 'curtain-wipe' || strategy.mode === 'cover-retract') {
      gsap.to(outNodes, {
        opacity: 0,
        y: direction > 0 ? -14 : 14,
        duration: Math.min(0.24, sec * 0.26),
        ease: 'power2.in',
        overwrite: true,
      });

      cancelCurtain = choreographer.run({
        type: strategy.mode,
        axis: 'vertical',
        direction,
        color: strategy.color,
        durationMs: Math.min(1160, Math.max(820, durationMs)),
        swapTimeoutMs,
        onPrepare: ({ signal }) => prepareSceneMedia({ to, committedScene, signal }),
        onSwap: ({ signal, prepared }) => {
          if (signal?.aborted || !isActive()) return { ok: false, reason: 'aborted' };
          // Executed ONLY AFTER incoming media is ready AND curtain is at 100% full cover!
          commitDestinationScene({
            to,
            prepared,
            instant: true,
            revealMode: 0,
            revealDir: direction,
            pulloutBoost: true,
          });
          gsap.set(inNodes, { opacity: 0, y: direction > 0 ? 20 : -20 });
          return { ok: true };
        },
        onError: ({ reason }) => {
          if (!isActive()) return;
          // Executed while still 100% covered — restores committed scene completely before curtain retracts!
          restoreCommittedScene({ committedScene, failedTo: to, reason });
        },
        onRevealStart: () => {
          if (!isActive()) return;
          const stage = getStage?.();
          if (stage && to >= 3) {
            gsap.to(stage.state, {
              wardrobePullout: 1.0,
              duration: 0.62,
              ease: 'power3.out',
              onUpdate: () => stage.requestRender(),
            });
          }
          gsap.to(inNodes, {
            opacity: 1,
            y: 0,
            duration: 0.52,
            stagger: 0.065,
            ease: 'power3.out',
            overwrite: true,
          });
        },
        onComplete: (result = { ok: true }) => {
          cancelCurtain = null;
          if (!isActive()) return;
          if (result.ok) {
            state.scene = to;
            showExclusiveSceneEl(toEl);
            onComplete?.({ ok: true });
          } else {
            state.scene = committedScene;
            onComplete?.({ ok: false, reason: result.reason || 'failed', error: result.error || null });
          }
        },
      });

      return () => {
        if (isActive()) {
          cancelActive();
          gsap.killTweensOf(outNodes);
          gsap.killTweensOf(inNodes);
        }
      };
    }

    // =========================================================================
    // BRANCH 2: GPU MASKED INCOMING GARMENT REVEAL (?transition=masked variant)
    // =========================================================================
    if (strategy.mode === 'masked-garment') {
      const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
      activeAbort = ac;

      raceWithTimeoutAndAbort(
        prepareSceneMedia({ to, committedScene, signal: ac?.signal }),
        { signal: ac?.signal, timeoutMs: swapTimeoutMs, onTimeout: () => ac?.abort() }
      ).then((res) => {
        if (!isActive()) return;
        if (!res.ok) {
          restoreCommittedScene({ committedScene, failedTo: to, reason: res.reason });
          onComplete?.({ ok: false, reason: res.reason, error: res.error || null });
          return;
        }

        const stage = getStage?.();
        commitSceneMedia(res.value, { to, instant: false, revealMode: 1, revealDir: direction });
        clearStageError?.();

        const tl = gsap.timeline({
          onUpdate: () => stage?.requestRender(),
          onComplete: () => {
            if (!isActive()) return;
            activeTimeline = null;
            state.scene = to;
            onComplete?.({ ok: true });
          },
        });
        activeTimeline = tl;

        tl.to(outNodes, { opacity: 0, y: direction > 0 ? -16 : 16, duration: sec * 0.22, ease: 'power2.in' }, 0);
        if (stage) {
          tl.fromTo(
            stage.state,
            { wardrobeBlend: 0 },
            { wardrobeBlend: 1, duration: sec * 0.72, ease: 'power3.inOut' },
            sec * 0.08
          );
        }
        tl.call(
          () => {
            if (!isActive()) return;
            syncWardrobeCopy(to - 3);
            updateChromeForScene(to);
            gsap.set(inNodes, { opacity: 0, y: direction > 0 ? 20 : -20 });
          },
          [],
          sec * 0.38
        ).to(inNodes, { opacity: 1, y: 0, duration: sec * 0.38, stagger: 0.05, ease: 'power3.out' }, sec * 0.56);
      });

      return () => {
        if (isActive()) {
          cancelActive();
          gsap.killTweensOf(outNodes);
          gsap.killTweensOf(inNodes);
        }
      };
    }

    // =========================================================================
    // BRANCH 3: CONTINUOUS CAMERA / MATERIAL PATINA / PRODUCT CONTINUITY
    // =========================================================================
    const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
    activeAbort = ac;

    raceWithTimeoutAndAbort(
      prepareSceneMedia({ to, committedScene, signal: ac?.signal }),
      { signal: ac?.signal, timeoutMs: swapTimeoutMs, onTimeout: () => ac?.abort() }
    ).then((res) => {
      if (!isActive()) return;
      if (!res.ok) {
        restoreCommittedScene({ committedScene, failedTo: to, reason: res.reason });
        onComplete?.({ ok: false, reason: res.reason, error: res.error || null });
        return;
      }

      const stage = getStage?.();
      const pose = getRestingCameraPose(to);
      if (to === 6) {
        if (!state.hasCustomerSelection && typeof res.value?.targetSelectedIdx === 'number') {
          state.selectedIdx = res.value.targetSelectedIdx;
        }
        renderFitting({ syncStage: false });
        resetFittingScroll?.();
      }
      commitSceneMedia(res.value, { to, instant: true, revealMode: 0, revealDir: direction });
      clearStageError?.();

      const tl = gsap.timeline({
        onUpdate: () => stage?.requestRender(),
        onComplete: () => {
          if (!isActive()) return;
          activeTimeline = null;
          state.scene = to;
          showExclusiveSceneEl(toEl);
          onComplete?.({ ok: true });
        },
      });
      activeTimeline = tl;

      tl.to(outNodes, { opacity: 0, y: direction > 0 ? -18 : 18, duration: sec * 0.24, stagger: 0.03, ease: 'power2.in' }, 0)
        .call(
          () => {
            if (!isActive()) return;
            if (to >= 3 && to <= 5) syncWardrobeCopy(to - 3);
            if (!sameDomShell) showExclusiveSceneEl(toEl);
            updateChromeForScene(to);
            gsap.set(inNodes, { opacity: 0, y: direction > 0 ? 22 : -22 });
          },
          [],
          sec * 0.26
        );

      if (stage) {
        if (to >= 2 && committedScene < 2) tl.set(stage.state, { showWardrobe: 1 }, sec * 0.45);
        else if (to === 0) tl.set(stage.state, { showWardrobe: 0 }, sec * 0.45);

        tl.to(
          stage.state,
          {
            heroZoom: pose.heroZoom,
            dolly: pose.dolly,
            clothPresence: pose.clothPresence,
            loomZoom: pose.loomZoom,
            wardrobePullout: pose.wardrobePullout,
            patinaMix: pose.patinaMix,
            loupeWeight: pose.loupeWeight,
            breathAmp: pose.breathAmp,
            shopShift: pose.shopShift,
            shopZoom: pose.shopZoom,
            duration: sec * 0.72,
            ease: 'power3.inOut',
          },
          sec * 0.10
        );
      }

      tl.to(inNodes, { opacity: 1, y: 0, duration: sec * 0.36, stagger: 0.06, ease: 'power3.out' }, sec * 0.64);
    });

    return () => {
      if (isActive()) {
        cancelActive();
        gsap.killTweensOf(outNodes);
        gsap.killTweensOf(inNodes);
      }
    };
  }

  return {
    run,
    cancel: cancelActive,
    destroy: cancelActive,
  };
}
