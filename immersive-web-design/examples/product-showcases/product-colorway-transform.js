/**
 * Pattern 26: Product Colorway Transformation (Hardened v3.2 — Last-Selection-Wins)
 * - Cancels running wipes before early returns so rapid A -> B -> A never commits B.
 * - Handles delayed image loading and failed image URLs gracefully.
 * - Full WAI-ARIA radiogroup arrow-key navigation + roving tabindex (preserves focus).
 * - Cleans up GSAP tweens & listeners cleanly on teardown.
 */
import gsap from 'gsap';

export function initProductColorwayTransform({
  stageSelector = '.colorway-stage',
  swatchSelector = '[data-colorway]',
  labelSelector = '[data-colorway-name]',
} = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return () => {};
  const stage = document.querySelector(stageSelector);
  const swatches = Array.from(document.querySelectorAll(swatchSelector));
  const label = document.querySelector(labelSelector);
  if (!stage || !swatches.length) return () => {};

  const baseImg = stage.querySelector('.colorway-img-current');
  const nextImg = stage.querySelector('.colorway-img-incoming');
  if (!baseImg || !nextImg) return () => {};

  const reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = reducedMQ.matches;
  const ac = new AbortController();
  const preloaded = new Set();

  let requestId = 0;
  let committedSrc = baseImg.getAttribute('src') || '';
  let activeTween = null;

  const preload = (src) => {
    if (!src || preloaded.has(src)) return;
    preloaded.add(src);
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
  };

  const resetOverlay = () => {
    if (activeTween) {
      activeTween.kill();
      activeTween = null;
    }
    gsap.set(nextImg, { opacity: 0, clearProps: 'clipPath,transform' });
  };

  const loadSrc = (src) =>
    new Promise((resolve, reject) => {
      const probe = new Image();
      probe.decoding = 'async';
      probe.onload = () => (probe.decode ? probe.decode().then(resolve, resolve) : resolve());
      probe.onerror = () => reject(new Error(`Failed to load ${src}`));
      probe.src = src;
      if (probe.complete && probe.naturalWidth > 0) resolve();
    });

  const syncTabStops = (activeIdx) => {
    swatches.forEach((s, idx) => {
      s.setAttribute('aria-checked', String(idx === activeIdx));
      s.tabIndex = idx === activeIdx ? 0 : -1;
    });
  };

  const selectSwatch = (btn) => {
    const idx = swatches.indexOf(btn);
    if (idx === -1) return;

    const src = btn.dataset.src || '';
    const bg = btn.dataset.bg;
    const ink = btn.dataset.ink;
    const accent = btn.dataset.accent;
    const name = btn.dataset.name || btn.textContent.trim();

    syncTabStops(idx);
    if (bg) stage.style.setProperty('--stage-bg', bg);
    if (ink) stage.style.setProperty('--stage-ink', ink);
    if (accent) stage.style.setProperty('--stage-accent', accent);
    if (label) label.textContent = name;

    if (!src) return;

    // Increment monotonic token & cancel any running wipe BEFORE early return (fixes A -> B -> A!)
    const token = ++requestId;
    resetOverlay();

    if (src === committedSrc) {
      baseImg.alt = name;
      return;
    }

    loadSrc(src)
      .then(() => {
        if (token !== requestId) return;

        if (reduced) {
          committedSrc = src;
          baseImg.src = src;
          baseImg.alt = name;
          return;
        }

        nextImg.src = src;
        nextImg.alt = '';
        gsap.set(nextImg, { opacity: 1, clipPath: 'inset(0% 100% 0% 0%)', scale: 1.04 });
        activeTween = gsap.to(nextImg, {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          duration: 0.58,
          ease: 'power3.inOut',
          onComplete: () => {
            if (token !== requestId) return;
            committedSrc = src;
            baseImg.src = src;
            baseImg.alt = name;
            activeTween = null;
            gsap.set(nextImg, { opacity: 0, clearProps: 'clipPath,transform' });
          },
        });
      })
      .catch(() => {
        if (token === requestId) resetOverlay();
      });
  };

  const initialIdx = Math.max(0, swatches.findIndex((s) => s.getAttribute('aria-checked') === 'true'));
  syncTabStops(initialIdx);

  swatches.forEach((btn, idx) => {
    btn.addEventListener('pointerenter', () => preload(btn.dataset.src), { signal: ac.signal });
    btn.addEventListener('focus', () => preload(btn.dataset.src), { signal: ac.signal });
    btn.addEventListener('click', () => selectSwatch(btn), { signal: ac.signal });
    btn.addEventListener(
      'keydown',
      (e) => {
        let next = -1;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (idx + 1) % swatches.length;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (idx - 1 + swatches.length) % swatches.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = swatches.length - 1;
        if (next !== -1) {
          e.preventDefault();
          selectSwatch(swatches[next]);
          swatches[next].focus();
        }
      },
      { signal: ac.signal }
    );
  });

  reducedMQ.addEventListener('change', (e) => { reduced = e.matches; }, { signal: ac.signal });

  return () => {
    requestId++;
    ac.abort();
    resetOverlay();
  };
}
