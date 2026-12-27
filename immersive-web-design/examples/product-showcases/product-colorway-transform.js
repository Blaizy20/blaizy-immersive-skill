/**
 * Pattern 26: Product Colorway Transformation (Clip-Path Wipe + Theme Sync)
 * - Preloads colorway imagery on swatch hover/focus for zero-flicker swaps.
 * - Synchronizes hero image wipe, ambient studio backdrop tint, contrast tokens,
 *   and accessible radiogroup state (`aria-checked` + live label update).
 */
import gsap from 'gsap';

export function initProductColorwayTransform({
  stageSelector = '.colorway-stage',
  swatchSelector = '[data-colorway]',
  labelSelector = '[data-colorway-name]',
}) {
  const stage = document.querySelector(stageSelector);
  const swatches = Array.from(document.querySelectorAll(swatchSelector));
  const label = document.querySelector(labelSelector);
  if (!stage || !swatches.length) return () => {};

  const baseImg = stage.querySelector('.colorway-img-current');
  const nextImg = stage.querySelector('.colorway-img-incoming');
  if (!baseImg || !nextImg) return () => {};

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ac = new AbortController();
  const preloaded = new Set();
  let busy = false;

  const preload = (src) => {
    if (!src || preloaded.has(src)) return;
    preloaded.add(src);
    const img = new Image();
    img.src = src;
  };

  const selectSwatch = (btn) => {
    if (busy || btn.getAttribute('aria-checked') === 'true') return;
    const src = btn.dataset.src;
    const bg = btn.dataset.bg;
    const ink = btn.dataset.ink;
    const accent = btn.dataset.accent;
    const name = btn.dataset.name || btn.textContent.trim();

    swatches.forEach((s) => s.setAttribute('aria-checked', String(s === btn)));
    if (bg) stage.style.setProperty('--stage-bg', bg);
    if (ink) stage.style.setProperty('--stage-ink', ink);
    if (accent) stage.style.setProperty('--stage-accent', accent);
    if (label) label.textContent = name;

    if (!src) return;

    if (reduced) {
      baseImg.src = src;
      baseImg.alt = name;
      return;
    }

    busy = true;
    nextImg.src = src;
    nextImg.alt = name;

    gsap.set(nextImg, { opacity: 1, clipPath: 'inset(0% 100% 0% 0%)', scale: 1.05 });
    gsap.to(nextImg, {
      clipPath: 'inset(0% 0% 0% 0%)',
      scale: 1,
      duration: 0.65,
      ease: 'power3.inOut',
      onComplete: () => {
        baseImg.src = src;
        baseImg.alt = name;
        gsap.set(nextImg, { opacity: 0, clearProps: 'clipPath,transform' });
        busy = false;
      },
    });
  };

  swatches.forEach((btn) => {
    btn.addEventListener('pointerenter', () => preload(btn.dataset.src), { signal: ac.signal });
    btn.addEventListener('focus', () => preload(btn.dataset.src), { signal: ac.signal });
    btn.addEventListener('click', () => selectSwatch(btn), { signal: ac.signal });
  });

  return () => ac.abort();
}
