/**
 * Pattern 26: Product Colorway Transformation & Scroll Variant Handoff (v3.3)
 * Inspired by Kinza (`rasas.co/resources/kinza-build` — normalized multi-variant smoothstep handoff).
 *
 * - Intended Use Cases: E-commerce colorway wipes AND multi-SKU scroll showcases where one product
 *   banks out while the next enters on a unified stage with synchronized background color.
 * - Required Assets: Matched studio photographs or WebGL textures for each variant (same camera height).
 * - Implementation Requirements: GSAP for interactive clip-path wipes; zero dependencies for pure
 *   `computeVariantHandoff()` scroll math (usable in DOM, Canvas, or Three.js).
 * - Initialization: `initProductColorwayTransform(...)` or `initScrollVariantHandoff(...)`.
 * - Cleanup: Call returned cleanup fn to abort listeners, cancel pending wipes, and kill ScrollTriggers.
 * - Responsive Behavior: Preserves aspect ratios cleanly across desktop & mobile portrait.
 * - Touch Behavior: Full click/tap + radiogroup arrow navigation (`ArrowLeft`/`ArrowRight`/`Home`/`End`);
 *   scroll handoff preserves native vertical touch scrolling.
 * - Reduced-Motion Behavior: Swaps imagery & palette instantly with zero wipe/banking motion.
 * - Performance Considerations: Preloads on hover/focus, cancels stale transitions (fixes A->B->A race!).
 * - Fallback Behavior: Gracefully preserves last loaded valid photo if a variant URL fails to load.
 * - Known Limitations: Requires matched framing across variant photos to avoid visual scale jumps.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Normalized product-to-product handoff math (Kinza pattern).
 * Reverses symmetrically on upward scroll with smoothstep easing (`0..1`).
 */
export function computeVariantHandoff(scrolled, travel, count = 3) {
  if (count <= 1) return { from: 0, to: 0, progress: 0, blend: 0 };
  const progress = Math.max(0, Math.min(1, scrolled / Math.max(1, travel)));
  const position = progress * (count - 1);
  const from = Math.floor(position);
  const to = Math.min(from + 1, count - 1);
  const t = position - from;
  const blend = t * t * (3 - 2 * t);
  return { from, to, progress, blend };
}

/**
 * Scroll-driven product-to-product stage handoff (DOM/CSS or custom 3D callback).
 */
export function initScrollVariantHandoff({
  sectionSelector = '.variant-handoff-section',
  itemSelector = '[data-variant-slide]',
  onBlend = null, // Optional: ({ from, to, blend, progress }) => void (for Three.js/WebGL sync)
} = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return () => {};
  const section = document.querySelector(sectionSelector);
  const items = Array.from(document.querySelectorAll(itemSelector));
  if (!section || items.length < 2) return () => {};

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const applyVisual = ({ from, to, blend, progress }) => {
    items.forEach((el, idx) => {
      if (idx === from && from === to) {
        el.style.opacity = '1';
        el.style.transform = 'translate3d(0,0,0) scale(1)';
      } else if (idx === from) {
        el.style.opacity = String((1 - blend).toFixed(3));
        el.style.transform = reduced
          ? 'none'
          : `translate3d(${(-blend * 18).toFixed(1)}%, ${(blend * 6).toFixed(1)}%, 0) scale(${(1 - blend * 0.08).toFixed(3)})`;
      } else if (idx === to) {
        el.style.opacity = String(blend.toFixed(3));
        el.style.transform = reduced
          ? 'none'
          : `translate3d(${((1 - blend) * 18).toFixed(1)}%, ${((1 - blend) * 6).toFixed(1)}%, 0) scale(${(0.92 + blend * 0.08).toFixed(3)})`;
      } else {
        el.style.opacity = '0';
      }
    });
    const activeEl = blend >= 0.5 ? items[to] : items[from];
    const bg = activeEl?.dataset.bg;
    if (bg) section.style.setProperty('--handoff-bg', bg);
    onBlend?.({ from, to, blend, progress });
  };

  applyVisual(computeVariantHandoff(0, 1, items.length));

  const st = ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (self) => {
      const state = computeVariantHandoff(self.progress, 1, items.length);
      applyVisual(state);
    },
  });

  return () => st.kill();
}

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
