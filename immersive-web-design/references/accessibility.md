# Accessibility & Inclusive Motion Engineering

Immersive design and WCAG AA accessibility are **not** trade-offs. Motion should enrich comprehension and craft while guaranteeing every keyboard, screen-reader, mobile, and motion-sensitive user has complete, dignified access to all content and functionality.

---

## 1. Reduced Motion (`prefers-reduced-motion: reduce`)

Motion-sensitive users experience nausea, dizziness, or migraines from parallax, zoom scaling, vestibular scrolling, and continuous looping motion. **Reduced motion does NOT mean zero feedback**—replace spatial/vestibular movement with calm, immediate state cues (subtle `opacity` crossfade `≤ 180ms`, color/border transitions, or instant state visibility).

### CSS Foundation (Include in Every Project)
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```
*(Or selectively preserve crisp `150ms` opacity/color feedback on interactive controls while disabling transforms, parallax, and loops.)*

### JavaScript / GSAP Pattern (`gsap.matchMedia()`)
Always wrap Level 2–4 timelines inside `gsap.matchMedia()`:
```js
const mm = gsap.matchMedia();

mm.add(
  {
    isDesktop: '(min-width: 768px)',
    reduceMotion: '(prefers-reduced-motion: reduce)',
  },
  (context) => {
    const { isDesktop, reduceMotion } = context.conditions;

    if (reduceMotion) {
      // Ensure everything is cleanly visible with zero spatial travel
      gsap.set('.reveal-item, .story-panel', { clearProps: 'all', opacity: 1 });
      return;
    }

    if (isDesktop) {
      // Full pinned / scrubbed choreography
    } else {
      // Lightweight mobile reveals without horizontal pinning
    }
  }
);
```
- **Lenis / Smooth Scroll**: Do **not** instantiate `Lenis` when `prefers-reduced-motion: reduce` is active—preserve native instantaneous scrolling.
- **3D / Canvas / Video Under Reduced Motion**: Stop continuous `requestAnimationFrame` loops completely (`frameloop="demand"` in R3F, on-demand single-frame render in Three.js/Canvas), suppress involuntary scroll-driven camera swoops and pointer parallax, snap camera/exploded compositions instantaneously on explicit user view buttons, and listen to `matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', ...)` so mid-session changes apply immediately.

---

## 2. Screen-Reader Semantics for Animated Patterns

### A. Split Text Animations (Critical!)
Splitting `<h1>Crafted to Move</h1>` into 15 `<span>` elements causes screen readers like NVDA/VoiceOver to announce `"C — r — a — f — t — e — d"` letter-by-letter unless handled properly!
- **GSAP 3.13+ `SplitText`**: Uses built-in accessibility (`aria: 'auto'` by default in v3.13+, verified in `greensock/GSAP/src/SplitText.js`).
- **Custom / Vanilla / Motion Split Text**: Always place the exact text in `aria-label` (or an `.sr-only` sibling span) and mark all visual split spans `aria-hidden="true"`:
  ```html
  <h1 class="split-headline" aria-label="Crafted to Move">
    <span aria-hidden="true" class="line"><span class="line-inner">Crafted to Move</span></span>
  </h1>
  ```

### B. Decorative vs. Informative Canvas / WebGL / SVG
- Purely decorative shader backdrops, particles, or ambient visuals MUST carry `aria-hidden="true"` and `tabindex="-1"`.
- Meaningful interactive 3D product viewers MUST carry `role="img"` (or `role="region"`) with a descriptive `aria-label` AND expose native HTML `<button>` controls for rotating views, exploding/assembling layers, and switching colorways so keyboard & screen-reader users get the exact same product information.

### C. Live Announcements for Dynamic State & Route Transitions
- **SPA / Barba / Swup / View Transitions**: After every route change, update `document.title`, announce the new page name in a visually hidden `<div aria-live="polite" class="sr-only">`, and move focus cleanly to `<main tabindex="-1">` or the new `<h1>`.
- **Cart, Filters & Dynamic Counters**: Announce filter counts (`"Showing 12 sneakers"`) and cart confirmations (`"Added Obsidian Runner, Size 10 to bag"`) via `aria-live="polite"`.

---

## 3. Keyboard Navigation, Stable DOM Focus & Complete Modal Containment

1. **Visible Focus Rings (`:focus-visible`)**: Never write `outline: none` without a clear, high-contrast `:focus-visible` indicator (`2px solid var(--accent-primary); outline-offset: 3px`).
2. **Stable DOM & Focus Preservation (Never Blow Away Focused Controls!)**:
   - Avoid wiping and recreating focused buttons, swatches, size pills, or shopping bag rows with `innerHTML = ''` on every state change! Build stable DOM nodes (or keyed rows) and patch attributes/text in place so keyboard focus stays locked during colorway/size/volume selection and quantity edits.
   - For custom `role="radiogroup"` or `role="tablist"` controls, use native `<input type="radio">` where appropriate OR implement full WAI-ARIA roving `tabIndex` (`0` / `-1`) + `ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown`/`Home`/`End` navigation.
   - When an item is removed (e.g., decrementing bag quantity to 0), explicitly transfer focus to the nearest logical remaining control (next row, previous row, or drawer close button).
3. **Complete Modal / Drawer Containment (Beyond `<main>`)**:
   - Prefer native `<dialog>.showModal()` where appropriate. For custom overlays, apply `inert` to **ALL** top-level background siblings outside the dialog (`<header>`, `<footer>`, skip links, sticky purchase bars, floating HUDs—not just `<main>`!), saving and restoring each element's exact pre-existing `inert` state, prior document `overflow`, scroll position, and Lenis state.
   - Trap `Tab` / `Shift+Tab` inside focusable dialog controls, prevent competing open modals, close on `Escape`, and restore focus to the exact triggering control (`lastTrigger?.focus()`).
4. **Visually Hidden Sticky Controls MUST Be `inert`**: Never rely solely on `aria-hidden="true"`, `opacity: 0`, `pointer-events: none`, or off-screen CSS transforms (`translateY(110%)`) to hide a sticky purchase bar—always toggle `.inert = true` while off-screen so keyboard users never tab into invisible buttons!
5. **Draggable, Sliders & Non-Interference**: Every drag-only gallery, loupe, or comparison control MUST have keyboard equivalents (`Prev`/`Next`, `<input type="range">`, arrow keys). Custom cursors, magnetic buttons, horizontal scrolling, and pinned scenes must never hijack Tab order, text selection, or basic reading—and reduced-motion modes must preserve complete visual identity and factual information.

---

## 4. Touch, Mobile & Visual Contrast

- **Hover Isolation**: Gate purely visual hover effects inside `@media (hover: hover) and (pointer: fine)` so touch taps never trigger sticky broken hover states.
- **No Hover-Only Critical Content**: Product prices, sizes, captions, navigation links, and CTAs must ALWAYS be discoverable without hovering.
- **Contrast Across Dynamic Backgrounds**: Test WCAG AA contrast (`≥ 4.5:1` body text, `≥ 3:1` large display `≥ 24px` and UI borders) across **every** background color transition chapter and **every** interactive colorway theme.
- **Minimum Target Size**: Keep interactive controls (swatch buttons, slider arrows, menu toggles) at least `44×44px` on touch screens.
