/**
 * Pattern 19 & 02: Apple-Style Canvas Image Sequence Scrub (Hardened v3.2)
 * Reference pattern inspired by Fr4n0m/airpods-animation.
 * - Tracks explicit per-frame status (idle | loading | decoded | failed).
 * - Never lets late-loading frame 0 overwrite a newer requested frame.
 * - Selects the nearest successfully decoded fallback frame & handles broken frames cleanly.
 * - Bounded concurrency queue + proper cleanup of BOTH requestIdleCallback and setTimeout.
 * - Zero redundant redraws, DPR capped <= 2, SSR-safe, and static reduced-motion parity.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initCanvasImageSequence({
  containerSelector = '.sequence-stage',
  canvasSelector = '#product-sequence',
  frameCount = 90,
  getFrameUrl = (idx) => `/frames/product-${String(idx + 1).padStart(4, '0')}.webp`,
  fit = 'contain', // 'contain' | 'cover'
  maxConcurrent = 6,
  maxCachedDecoded = 0, // Optional sliding-window cap for huge sequences (0 = keep all)
} = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return () => {};
  const container = document.querySelector(containerSelector);
  const canvas = document.querySelector(canvasSelector);
  if (!container || !canvas || frameCount <= 0) return () => {};

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return () => {};

  // Frame states: 'idle' | 'loading' | 'decoded' | 'failed'
  const status = new Array(frameCount).fill('idle');
  const images = new Array(frameCount).fill(null);
  const state = { frame: 0 };

  let requestedFrame = 0;
  let lastDrawnFrame = -1;
  let lastCw = 0;
  let lastCh = 0;
  let destroyed = false;
  let inFlight = 0;
  let idleHandle = null;
  let idleUsedFallbackTimer = false;
  const loadQueue = [];
  const queuedSet = new Set();

  function findNearestDecoded(targetIdx) {
    if (status[targetIdx] === 'decoded' && images[targetIdx]) return targetIdx;
    for (let offset = 1; offset < frameCount; offset++) {
      const prev = targetIdx - offset;
      if (prev >= 0 && status[prev] === 'decoded' && images[prev]) return prev;
      const next = targetIdx + offset;
      if (next < frameCount && status[next] === 'decoded' && images[next]) return next;
    }
    return -1;
  }

  function evictDistantFrames(anchorIdx) {
    if (!maxCachedDecoded || maxCachedDecoded >= frameCount) return;
    const decoded = [];
    for (let i = 0; i < frameCount; i++) {
      if (status[i] === 'decoded' && i !== 0) decoded.push(i);
    }
    if (decoded.length <= maxCachedDecoded) return;
    decoded.sort((a, b) => Math.abs(b - anchorIdx) - Math.abs(a - anchorIdx));
    const excess = decoded.length - maxCachedDecoded;
    for (let i = 0; i < excess; i++) {
      const idx = decoded[i];
      images[idx] = null;
      status[idx] = 'idle';
    }
  }

  function drawFrame(targetIdx, { force = false } = {}) {
    if (destroyed) return;
    const bestIdx = findNearestDecoded(targetIdx);
    if (bestIdx === -1) return;

    const img = images[bestIdx];
    if (!img || !img.naturalWidth || !img.naturalHeight) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const cw = Math.round(rect.width * dpr);
    const ch = Math.round(rect.height * dpr);
    if (!cw || !ch) return;

    const sizeChanged = cw !== lastCw || ch !== lastCh;
    if (!force && !sizeChanged && bestIdx === lastDrawnFrame) return;

    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    lastCw = cw;
    lastCh = ch;
    lastDrawnFrame = bestIdx;

    ctx.clearRect(0, 0, cw, ch);

    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = cw / ch;
    let drawW, drawH;

    if ((fit === 'cover' && imgRatio > canvasRatio) || (fit === 'contain' && imgRatio < canvasRatio)) {
      drawH = ch;
      drawW = ch * imgRatio;
    } else {
      drawW = cw;
      drawH = cw / imgRatio;
    }

    const dx = (cw - drawW) / 2;
    const dy = (ch - drawH) / 2;
    ctx.drawImage(img, dx, dy, drawW, drawH);
  }

  function pumpQueue() {
    while (!destroyed && inFlight < maxConcurrent && loadQueue.length > 0) {
      const idx = loadQueue.shift();
      queuedSet.delete(idx);
      if (status[idx] !== 'idle') continue;

      status[idx] = 'loading';
      inFlight++;

      const img = new Image();
      img.decoding = 'async';

      const finishLoaded = () => {
        inFlight--;
        if (destroyed) return;
        if (!img.naturalWidth) {
          status[idx] = 'failed';
          images[idx] = null;
          pumpQueue();
          return;
        }
        images[idx] = img;
        status[idx] = 'decoded';
        evictDistantFrames(requestedFrame);

        // Only redraw if this frame matches the current requested frame OR fills an empty canvas
        // (never allow a late-loading frame 0 to overwrite a newer requested frame!)
        if (idx === requestedFrame || lastDrawnFrame === -1) {
          drawFrame(requestedFrame);
        } else if (Math.abs(idx - requestedFrame) < Math.abs(lastDrawnFrame - requestedFrame)) {
          drawFrame(requestedFrame);
        }
        pumpQueue();
      };

      img.onload = () => {
        if (typeof img.decode === 'function') {
          img.decode().then(finishLoaded, finishLoaded);
        } else {
          finishLoaded();
        }
      };

      img.onerror = () => {
        inFlight--;
        if (destroyed) return;
        status[idx] = 'failed';
        images[idx] = null;
        pumpQueue();
      };

      img.src = getFrameUrl(idx);
    }
  }

  function enqueueFrame(idx, highPriority = false) {
    if (destroyed || idx < 0 || idx >= frameCount) return;
    if (status[idx] !== 'idle' || queuedSet.has(idx)) return;
    queuedSet.add(idx);
    if (highPriority) loadQueue.unshift(idx);
    else loadQueue.push(idx);
    pumpQueue();
  }

  function requestFrame(idx) {
    requestedFrame = Math.max(0, Math.min(frameCount - 1, Math.round(idx)));
    if (status[requestedFrame] === 'idle') enqueueFrame(requestedFrame, true);
    drawFrame(requestedFrame);
  }

  // Pass 1: Immediately prioritize frame 0 for LCP
  enqueueFrame(0, true);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ro = new ResizeObserver(() => drawFrame(requestedFrame, { force: true }));
  ro.observe(canvas);

  if (reducedMotion) {
    return () => {
      destroyed = true;
      loadQueue.length = 0;
      ro.disconnect();
    };
  }

  // Pass 2: Coarse keyframes first, then remaining frames during browser idle
  for (let i = 4; i < frameCount; i += 4) enqueueFrame(i);

  if (typeof window.requestIdleCallback === 'function') {
    idleHandle = window.requestIdleCallback(() => {
      for (let i = 1; i < frameCount; i++) enqueueFrame(i);
    });
  } else {
    idleUsedFallbackTimer = true;
    idleHandle = window.setTimeout(() => {
      for (let i = 1; i < frameCount; i++) enqueueFrame(i);
    }, 250);
  }

  const ctxGsap = gsap.context(() => {
    gsap.to(state, {
      frame: frameCount - 1,
      ease: 'none',
      scrollTrigger: {
        trigger: container,
        start: 'top top',
        end: '+=2200',
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
      },
      onUpdate: () => requestFrame(state.frame),
    });
  }, container);

  return () => {
    destroyed = true;
    loadQueue.length = 0;
    queuedSet.clear();
    if (idleHandle !== null) {
      if (idleUsedFallbackTimer) window.clearTimeout(idleHandle);
      else window.cancelIdleCallback?.(idleHandle);
    }
    ro.disconnect();
    ctxGsap.revert();
  };
}
