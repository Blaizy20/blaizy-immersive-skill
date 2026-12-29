/**
 * Touch, Pointer & Keyboard Product / Material Inspector (v3.3 — Zero Dependencies)
 * Implements mouse-to-touch gesture parity without trapping vertical page scrolling.
 *
 * - Intended Use Cases: Macro material loupes, annotated product hotspots, or tactile detail viewers
 *   across desktop hover, mobile tap-to-inspect, and keyboard arrow navigation.
 * - Required Assets: High-resolution product/macro photograph (`<img>` inside `[data-inspector-stage]`).
 * - Implementation Requirements: Pure HTML/CSS/JS (zero external dependencies).
 * - Initialization: `const cleanup = initTouchProductInspector({ stageSelector, ... })`.
 * - Cleanup: Call returned cleanup fn to abort all listeners cleanly.
 * - Responsive Behavior: Scales percentage coordinates (`0..100%`) seamlessly from 320px to 1920px+.
 * - Touch Behavior: Uses `touch-action: pan-y` so vertical swipes ALWAYS scroll the page cleanly;
 *   tapping the plate OR tapping numbered hotspot buttons (`>= 44x44px`) moves the inspector lens.
 * - Reduced-Motion Behavior: Moves lens instantly without glide lag; keeps all annotations legible.
 * - Performance Considerations: Updates inline transform/background-position only on active user input
 *   (zero idle rAF loop!).
 * - Fallback Behavior: Base photograph and semantic annotation list remain fully visible without JS.
 * - Known Limitations: Optical magnification uses CSS background-size zoom; provide 2x source imagery
 *   for razor-sharp macro detail on high-DPR displays.
 */

export function initTouchProductInspector({
  stageSelector = '[data-inspector-stage]',
  lensSelector = '[data-inspector-lens]',
  hotspotSelector = '[data-inspector-spot]',
  statusSelector = '[data-inspector-status]',
  keyboardStep = 6,
  onInspect = null, // Optional: ({ xPct, yPct, spotId }) => void
} = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return () => {};
  const stage = document.querySelector(stageSelector);
  const lens = stage?.querySelector(lensSelector);
  if (!stage || !lens) return () => {};

  const hotspots = Array.from(stage.querySelectorAll(hotspotSelector));
  const statusEl = document.querySelector(statusSelector);
  const ac = new AbortController();

  // Preserve vertical page scrolling while allowing tap & horizontal inspection
  stage.style.touchAction = 'pan-y';
  if (!stage.hasAttribute('tabindex')) stage.tabIndex = 0;

  let curX = 50;
  let curY = 50;

  const moveLens = (xPct, yPct, { spotId = null, label = '' } = {}) => {
    curX = Math.max(8, Math.min(92, xPct));
    curY = Math.max(10, Math.min(90, yPct));
    lens.style.left = `${curX.toFixed(1)}%`;
    lens.style.top = `${curY.toFixed(1)}%`;
    lens.style.backgroundPosition = `${curX.toFixed(1)}% ${curY.toFixed(1)}%`;

    if (spotId) {
      hotspots.forEach((btn) => {
        const active = btn.dataset.inspectorSpot === spotId;
        btn.setAttribute('aria-pressed', String(active));
      });
    }
    if (statusEl && label) statusEl.textContent = label;
    onInspect?.({ xPct: curX, yPct: curY, spotId });
  };

  const fromClientPoint = (clientX, clientY) => {
    const r = stage.getBoundingClientRect();
    if (!r.width || !r.height) return;
    moveLens(((clientX - r.left) / r.width) * 100, ((clientY - r.top) / r.height) * 100);
  };

  // Desktop hover glide + mobile tap-to-inspect (never captures vertical touch scroll!)
  stage.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch') return;
      fromClientPoint(e.clientX, e.clientY);
    },
    { passive: true, signal: ac.signal }
  );

  stage.addEventListener(
    'pointerdown',
    (e) => {
      if (e.target.closest(hotspotSelector)) return;
      fromClientPoint(e.clientX, e.clientY);
    },
    { passive: true, signal: ac.signal }
  );

  // Full keyboard arrow navigation on the stage
  stage.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); moveLens(curX - keyboardStep, curY); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); moveLens(curX + keyboardStep, curY); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); moveLens(curX, curY - keyboardStep); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); moveLens(curX, curY + keyboardStep); }
    },
    { signal: ac.signal }
  );

  // Accessible selectable hotspots (discoverable alternative for touch & keyboard)
  hotspots.forEach((btn) => {
    btn.addEventListener(
      'click',
      () => {
        moveLens(parseFloat(btn.dataset.x || '50'), parseFloat(btn.dataset.y || '50'), {
          spotId: btn.dataset.inspectorSpot || null,
          label: btn.dataset.label || btn.getAttribute('aria-label') || '',
        });
      },
      { signal: ac.signal }
    );
  });

  moveLens(50, 50);

  return () => ac.abort();
}
