/**
 * Pattern 19 & 02: Apple-Style Canvas Image Sequence Scrub
 * Reference pattern verified in Fr4n0m/airpods-animation.
 * - Paints frame 0 immediately for instant LCP.
 * - Two-pass progressive preload: stride-4 keyframes first, then intermediate frames.
 * - Redraws canvas ONLY when integer frame changes; DPR capped at <= 2.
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
}) {
  const container = document.querySelector(containerSelector);
  const canvas = document.querySelector(canvasSelector);
  if (!container || !canvas) return () => {};

  const ctx = canvas.getContext('2d', { alpha: true });
  const images = new Array(frameCount);
  const state = { frame: 0 };
  let lastRendered = -1;
  let destroyed = false;

  const drawFrame = (index) => {
    const img = images[index] || images[0];
    if (!img || !img.complete || !img.naturalWidth) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const cw = Math.round(rect.width * dpr);
    const ch = Math.round(rect.height * dpr);

    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }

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
  };

  const loadFrame = (idx) => {
    if (destroyed || images[idx]) return;
    const img = new Image();
    img.decoding = 'async';
    img.src = getFrameUrl(idx);
    img.onload = () => {
      if (!destroyed && (idx === 0 || idx === Math.round(state.frame))) {
        drawFrame(idx);
      }
    };
    images[idx] = img;
  };

  // Pass 1: Frame 0 immediately, then coarse stride-4 keyframes
  loadFrame(0);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ro = new ResizeObserver(() => drawFrame(Math.round(state.frame)));
  ro.observe(canvas);

  if (reducedMotion) {
    // Expose clean static frame 0; caller can wire accessible Prev/Next buttons to drawFrame()
    return () => {
      destroyed = true;
      ro.disconnect();
    };
  }

  for (let i = 4; i < frameCount; i += 4) loadFrame(i);
  const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 250));
  const idleId = idle(() => {
    for (let i = 1; i < frameCount; i++) loadFrame(i);
  });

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
      onUpdate: () => {
        const idx = Math.round(state.frame);
        if (idx !== lastRendered) {
          lastRendered = idx;
          drawFrame(idx);
        }
      },
    });
  }, container);

  return () => {
    destroyed = true;
    if (window.cancelIdleCallback) window.cancelIdleCallback(idleId);
    ro.disconnect();
    ctxGsap.revert();
  };
}
