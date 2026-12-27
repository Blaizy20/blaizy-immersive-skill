/**
 * Race-Free Product Image Wipe Transition Controller (Last-Selection-Wins)
 * Fixes A -> B -> A race conditions, stale onComplete commits, delayed loads,
 * and broken image failures while avoiding unnecessary transitions when only
 * non-image variant attributes (e.g. shoe size) change.
 */

export function createHeroImageTransitionController({
  currentImg,
  nextImg,
  statusEl = null,
  isReducedMotion = () => false,
  animateWipe, // ({ nextImg, onComplete }) => cancelFn
  loadImage = null, // optional custom loader for testing: (src) => Promise<void>
}) {
  let requestId = 0;
  let committedSrc = currentImg.getAttribute('src') || '';
  let latestRequestedSrc = committedSrc;
  let activeCancel = null;
  let isTransitioning = false;

  const defaultLoadImage = (src) =>
    new Promise((resolve, reject) => {
      const probe = new Image();
      probe.decoding = 'async';
      probe.onload = () => {
        if (typeof probe.decode === 'function') {
          probe.decode().then(resolve, resolve);
        } else {
          resolve();
        }
      };
      probe.onerror = () => reject(new Error(`Image failed to load: ${src}`));
      probe.src = src;
      if (probe.complete && probe.naturalWidth > 0) resolve();
    });

  const loader = loadImage || defaultLoadImage;

  function resetOverlay() {
    if (activeCancel) {
      activeCancel();
      activeCancel = null;
    }
    isTransitioning = false;
    nextImg.style.clipPath = 'inset(0 0 0 100%)';
    nextImg.style.opacity = '0';
    nextImg.removeAttribute('data-transitioning');
  }

  function setStatus(state, message = '') {
    if (!statusEl) return;
    statusEl.dataset.state = state;
    statusEl.textContent = message;
    statusEl.hidden = !message;
  }

  function transition(newSrc, altText) {
    if (!newSrc) return Promise.resolve(false);

    // Sync alt immediately if same committed image and nothing is mid-flight
    if (newSrc === committedSrc && !isTransitioning && newSrc === latestRequestedSrc) {
      currentImg.alt = altText;
      setStatus('ready', '');
      return Promise.resolve(true);
    }

    // Increment monotonic token & ALWAYS cancel any running/pending transition FIRST
    const token = ++requestId;
    latestRequestedSrc = newSrc;
    resetOverlay();

    // Case: A -> B -> A while B was mid-flight (A is already on currentImg!)
    // Because we just cancelled B's tween and reset the overlay, A is cleanly restored immediately!
    if (newSrc === committedSrc) {
      currentImg.alt = altText;
      setStatus('ready', '');
      return Promise.resolve(true);
    }

    setStatus('loading', '');

    return loader(newSrc)
      .then(() => {
        // Stale load check: a newer selection arrived while this image was loading
        if (token !== requestId) return false;

        if (isReducedMotion()) {
          committedSrc = newSrc;
          currentImg.src = newSrc;
          currentImg.alt = altText;
          setStatus('ready', '');
          return true;
        }

        isTransitioning = true;
        nextImg.src = newSrc;
        nextImg.alt = '';
        nextImg.style.opacity = '1';
        nextImg.setAttribute('data-transitioning', 'true');

        return new Promise((resolve) => {
          activeCancel = animateWipe({
            nextImg,
            onComplete: () => {
              // Stale animation guard: never commit if superseded
              if (token !== requestId) {
                resolve(false);
                return;
              }
              committedSrc = newSrc;
              currentImg.src = newSrc;
              currentImg.alt = altText;
              activeCancel = null;
              isTransitioning = false;
              nextImg.style.clipPath = 'inset(0 0 0 100%)';
              nextImg.style.opacity = '0';
              nextImg.removeAttribute('data-transitioning');
              setStatus('ready', '');
              resolve(true);
            },
          });
        });
      })
      .catch(() => {
        if (token !== requestId) return false;
        resetOverlay();
        setStatus('error', `Preview unavailable for ${altText}. Showing last loaded view.`);
        return false;
      });
  }

  return {
    transition,
    getState: () => ({ committedSrc, latestRequestedSrc, isTransitioning, requestId }),
    destroy() {
      requestId++;
      resetOverlay();
    },
  };
}
