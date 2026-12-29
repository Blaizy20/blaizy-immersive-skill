# Responsive Interaction, Curiosity, Justification & Tactile UI (v4)

An exceptional interface feels **perceptively alive** to human input—encouraging natural curiosity and exploration—while staying ruthlessly disciplined about why each interaction exists. Every pointer effect must provide genuine touch and keyboard equivalents and respect `prefers-reduced-motion: reduce`.

---

## 0. Interaction Justification & Restraint Gate (Mandatory Filter)

Before adding ANY notable animation or interactive widget, answer two hard questions:
1. **Which real goal does this serve?** Every significant effect must concretely advance at least one of: *Product understanding · Brand expression · Navigation clarity · Visual hierarchy · Emotional engagement · Customer confidence · Physical realism · Functionality · Clear feedback · Meaningful exploration · Storytelling · Conversion*.
2. **The Removal Test**: *If we deleted this effect, would the website feel clearer, faster, or equally effective?* If yes—**cut it**.

**Never Arbitrarily Inject From Habit**:
Magnetic buttons · custom cursors · parallax layers · floating objects · 3D models · particle systems · split-text headlines · horizontal scroll strips · pinned sections · scroll-triggered entrances · optical magnifiers · carousels · background videos · complex page transitions. Every one of these remains in your toolkit—**only when genuinely earned by the business and concept**.

---

## 1. Responsive Interaction, Curiosity & Zero-Instruction Discoverability

Make the site feel aware of visitor intent so users naturally explore without needing explanatory paragraphs (*"Move your mouse here to..."*):

- **Product-Aware Tactility**: Pointer-responsive lighting sheen, subtle studio perspective breath, drag-to-rotate / swipe-to-inspect views, tactile before-and-after curtains, interactive material/weave exploration, live fit or configuration previews, and context-sensitive reactions that reveal real product truth.
- **Visual Affordances Over Instructions**: Communicate interactivity through crisp handles (`↔`), subtle loupe framing, active swatch rings, numbered hotspot pins (`≥ 44×44px`), and micro-responses (`< 150ms`) rather than verbose UI tutorial captions.
- **Complete Feedback Matrix**: Visually distinguish `hover`, `active` (press), `selected` (`aria-pressed` / `aria-checked`), `disabled`, `loading`, `success`, and `error` states—never rely on color alone. Keep everyday controls snappy (`120–180ms`), never sluggish, slippery, or overly bouncy.
- **Universal Input Parity**: Never lock meaningful functionality behind hover-only overlays, precision dragging, or multi-finger gestures. Pair every pointer tool with tap/click controls, buttons, or arrow-key navigation.
- **Rapid-Click & `GSAP Flip` Overlap Guard**: Cancel/settle in-flight transitions before capturing the next `Flip.getState()`, and smoothly animate container `minHeight` from `prev → next` (clearing on settle) so `absolute: true` items never cause lower sections to collapse upward mid-filter.

---

## 2. Magnetic Buttons & Elastic Targets *(Use Selectively)*

Verified patterns from `waleed46shah/project_MagneticButtons` and `SneakySensei/sticky-cursor-framer-motion`:
- Measure `getBoundingClientRect()` on `pointermove`, translate outer button by `offset * 0.25–0.35` (clamped `±14px`) and inner label slightly further via `gsap.quickTo()` (never spawning unthrottled tweens per move).
- Gate strictly behind `(hover: hover) and (pointer: fine)` and `prefers-reduced-motion: no-preference`. Keep pull subtle so hit targets never dodge the user's click.

---

## 3. Custom Cursors & Spotlight Masks *(Level 3–4 Creative Only)*

- **Contextual Companion Cursor** (preferred over hiding the native pointer): Fixed trailing pill (`pointer-events: none`) animated with `translate3d`, showing brief contextual verbs (`"Inspect"`, `"Drag"`) over `[data-cursor]` targets while pausing rAF whenever idle (`Math.hypot(dx, dy) < 0.05`).
- **Spotlight Mask Reveal** (`frhanjav/mask-cursor`): Radial `mask-image` reveal for editorial/portfolio concepts. Disable entirely on touch (`pointer: coarse`), dashboards, SaaS forms, and reduced motion.

---

## 4. Kinetic Typography & Hover Media

- **Masked Line/Word Reveals**: Slide lines from `yPercent: 110 → 0` inside `overflow: hidden` masks, releasing `overflow: visible` after completion; preserve screen-reader text via `aria-label` + `aria-hidden="true"` on split spans (or GSAP 3.13 `SplitText` `aria: 'auto'`).
- **Variable Font Proximity/Scroll**: Restrict `font-variation-settings` animation to short display headlines (`≤ 6` words).
- **Double-Image Clip Hover & Direction-Aware Overlays** (`codrops/DoubleImageHoverEffects`, `codrops/DirectionAwareHoverEffect`): Stack matched secondary angles (e.g., studio flat → worn on-body) and wipe cleanly via `clip-path` (`0 KB` WebGL) with tap/toggle parity on touch devices.
- **WebGL Image Distortion**: Keep semantic `<img>` intact for SEO, touch, and WebGL-off fallback.

---

## 5. Mouse-Reactive Perspective, Physics & Navigation Systems

- **Restrained Tilt & Specular Sheen**: Clamp card/stage tilt to `±4°–7°` inside `perspective: 1000px`; update `--mx` / `--my` CSS vars for soft directional sheen on dark matte or glass surfaces—never distort typography readability.
- **2D/3D Physics (`Matter.js` / `Rapier` / `GSAP Draggable`)**: Initialize only when visible (`IntersectionObserver`), pause when off-screen, sync DOM boxes via `translate3d` + `rotate` so text stays accessible, and pair drags with explicit Prev/Next buttons + arrow keys.
- **Interactive Navigation & Modals**: Auto-hide headers only on deliberate downward scroll past `120px` and re-reveal on upward scroll or `:focus-within`. Always stop `Lenis`, trap focus, apply `inert` to ALL background siblings (including header & sticky bars), cancel stale closing callbacks on reopen, and restore trigger focus on close.
- **Opt-In Sound Design**: Strictly click/toggle-initiated (`Sound: Off` by default), synthesized via native `AudioContext` only on audio/music/experimental brand experiences—never autoplay.
