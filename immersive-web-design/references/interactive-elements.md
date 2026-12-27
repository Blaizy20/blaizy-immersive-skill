# Interactive Elements, Microinteractions & Tactile UI

Great microinteractions make an interface feel **physically responsive** without getting in the user's way. Every pointer-reactive effect must gracefully degrade on touch (`pointer: coarse`) and respect `prefers-reduced-motion: reduce`.

---

## 0. Tactile Feedback States, Interruptibility & Filter-Layout Safety

Small interaction responses determine whether an interface feels crisp or brittle:
- **Distinguishable Visual States**: Make `hover`, `active` (press), `selected` (`aria-pressed`/`aria-checked`), `disabled`, `loading`, `success`, and `error` states immediately legible—never rely on color alone.
- **Responsive Without Delay**: Keep feedback lightweight (`< 150ms` response) for button presses, variant switches, bag additions, quantity edits, clipboard copies, and form errors; avoid sluggish, slippery, or overly elastic motion on everyday controls.
- **Touch & Keyboard Parity**: Every hover-driven inspection tool (optical loupes, light-sweep cards, inline hover previews) MUST provide direct tap/click/arrow-key equivalents on coarse pointers and keyboards.
- **Rapid-Click & `GSAP Flip` Overlap Guard**: When filtering grids with `Flip.from()`:
  1. Track the active Flip tween; kill/settle any in-flight transition before measuring the next `Flip.getState()`.
  2. Lock and smoothly animate the grid container's `minHeight` from `prevHeight → nextHeight` (clearing `minHeight` on settle) so `absolute: true` cards NEVER let the following section jump up and overlap mid-transition!

---

## 1. Magnetic Buttons & Elastic Targets

Verified patterns from `waleed46shah/project_MagneticButtons` and `SneakySensei/sticky-cursor-framer-motion`:
- **Mechanism**: On `pointermove`, measure the element's bounding rect (`getBoundingClientRect()`), compute normalized pointer offset `(e.clientX - centerX)` and `(e.clientY - centerY)`, and translate the outer button by `offset * strength` (e.g., `0.25–0.35`, clamped to `±14px`) while translating the inner text/icon slightly further (`0.4–0.5`) for tactile parallax depth.
- **Performance**: Use `gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' })` (or Motion `useMotionValue` + `useSpring`)—never spawn fresh tweens on every `pointermove` without `quickTo` or overwrite handling!
- **Reset**: On `pointerleave`, snap back with a refined spring (`elastic.out(1, 0.4)` for playful/creative brands; `power3.out` for luxury/editorial brands).
- **Guardrails**: Gate strictly behind `window.matchMedia('(hover: hover) and (pointer: fine)').matches`. Never hide click targets by pulling them away from the user's click point (keep offset subtle so the pointer always stays inside the hit area).

---

## 2. Custom Cursors & Spotlight Masks

Verified patterns from `SneakySensei/sticky-cursor-framer-motion` and `frhanjav/mask-cursor`:
- **When Justified**: Creative agencies, developer portfolios, interactive galleries, luxury lookbooks (Level 3–4). **Never** use on dashboards, SaaS forms, or utility sites.
- **Two Strong Archetypes**:
  1. **Contextual Companion Cursor** (recommended over hiding the native pointer): A subtle trailing ring or pill (`pointer-events: none; position: fixed`) that lerps behind the real pointer and displays contextual action labels (`"View"`, `"Drag"`, `"Play"`) when hovering `[data-cursor="view"]` targets. Keeping the native cursor visible prevents accessibility and latency frustration!
  2. **Spotlight / Mask-Reveal Cursor** *(pattern from `frhanjav/mask-cursor`)*: An SVG/CSS `mask-image: radial-gradient(...)` layer revealing secondary editorial copy or imagery beneath the cursor with spring-damped radius scaling on hover.
- **Performance**: Animate `transform: translate3d(x, y, 0)` (not `left`/`top`), cache hover states via event delegation (`closest('[data-cursor]')`), and pause the lerp loop when the cursor rests (`Math.hypot(dx, dy) < 0.05`).
- **Touch & A11y**: Disable completely on `@media (hover: none), (pointer: coarse)` and `prefers-reduced-motion: reduce`.

---

## 3. Interactive & Kinetic Typography

Verified patterns from `greensock/GSAP` (`SplitText` v3.13), `codrops/TextCharacterAnimations`, and `codrops/ScrollTextMotion`:
- **Masked Line/Word Reveals**: Wrap each split line inside an `overflow: hidden` mask container and slide the inner span from `yPercent: 110` to `0` (`stagger: 0.06`, `power4.out`). GSAP 3.13's rewritten `SplitText` supports native `mask: 'lines'` AND built-in screen-reader accessibility (`aria: 'auto'`).
- **Shared-Letter Word Morphing** *(observed in `codrops/TextCharacterAnimations/js/hero.js`)*: Keep characters shared between two hero words anchored while sliding non-shared characters out/in through character masks.
- **Hover Kinetic Swap**: Duplicate link text inside an `overflow: hidden` inline-flex slot (`aria-hidden="true"` on the clone) and slide both vertically (`-100%`) on hover/focus with staggered character or word cadence.
- **Variable Font Pointer/Scroll Proximity**: Map cursor proximity or scroll velocity to CSS `font-variation-settings` (`'wght'`, `'wdth'`) ONLY on short display headlines (`≤ 6` words) so layout recalculation remains negligible.
- **Accessibility Mandatory Rule**: Never leave raw `<div>a</div><div>b</div>` character splits exposed to screen readers! Always set `aria-label` on the parent heading and `aria-hidden="true"` on decorative split spans, or use GSAP 3.13's built-in accessible `SplitText`.

---

## 4. Hover-Triggered Media & Image Distortions

Verified patterns from `codrops/DoubleImageHoverEffects`, `codrops/InlineHoverReveals`, and `codrops/DirectionAwareHoverEffect`:
- **CSS Double-Image Clip Hover** *(0 KB WebGL!)*: Stack two layers of the same (or alternate-angle) image; on hover, animate `clip-path` (`inset()`, `polygon()`, or `circle()`) plus subtle opposing `scale(1.06)` and `filter` shifts via GSAP/CSS. Lightweight, crisp, and ideal for fashion lookbooks and e-commerce product cards.
- **Direction-Aware Overlays**: Compute cursor entry edge (`top`/`right`/`bottom`/`left`) via `Math.atan2(y - cy, x - cx)` normalized to aspect ratio, then slide an editorial caption/action veil in from that exact edge and exit toward the leave edge.
- **Inline Link Media Previews**: Hovering an editorial index row reveals a floating masked thumbnail that tracks pointer Y/X with slight rotational velocity (`velocityX * 0.4deg`), preloaded lazily to keep initial page weight tiny.
- **WebGL Displacement / RGB-Shift Hover**: For Level 4 portfolios/galleries, sample a displacement noise map or pointer velocity trail inside a fragment shader (`OGL`, `Curtains.js`, or `Three.js`)—always keep the underlying semantic `<img>` intact for SEO, touch, and no-WebGL fallback.

---

## 5. Mouse-Reactive Perspective & Dynamic Lighting

- **Card / Stage 3D Tilt**: Normalize cursor position across the card (`[-0.5, 0.5]`), map to restrained `rotateX` / `rotateY` (`±5°` to `±8°` max—excessive angles look cheap and hurt text readability) inside `perspective: 1000px`.
- **Specular Sheen / Radial Spotlight**: Update `--mx` and `--my` CSS variables on the card container to position a subtle radial highlight (`radial-gradient(360px circle at var(--mx) var(--my), rgba(255,255,255,0.08), transparent 65%)`) on border hairlines or dark matte surfaces.
- **Parallax Depth Planes**: Assign `data-depth="0.1"` through `0.4` to child layers (`translateZ` or proportional `translate3d`) lerped smoothly inside a paused-when-idle rAF callback.

---

## 6. Physics-Based & Draggable Interactions

Verified patterns from `liabru/matter-js`, `pmndrs/react-three-rapier`, `giotiskl/physics-playground`, and `greensock/GSAP` (`Draggable`):
- **DOM-Synced 2D Physics (`Matter.js`)**:
  - Ideal for interactive skill pills, playful brand stickers, or falling editorial badges in a bounded container.
  - Initialize physics **only when the section enters the viewport** (`IntersectionObserver`) so bodies drop dramatically in view—and pause `Runner` when scrolled off-screen!
  - Render DOM elements positioned via `transform: translate3d(x, y, 0) rotate(angle rad)` synced from Matter body coordinates—keeps text sharp, selectable, and screen-reader accessible!
- **3D Physics (`Rapier` + `Three.js` / `R3F`)**:
  - Use `@dimforge/rapier3d-compat` or `@react-three/rapier` for collision-driven 3D objects, cursor-repelled object fields, or interactive desk/product toys (verified in `giotiskl/physics-playground`). Always dynamically import WASM bundles.
- **Draggable Cards & Inertia Sliders (`GSAP Draggable` / `Motion drag` / `Anime.js v4 createDraggable`)**:
  - Always pair drag gestures with explicit button controls (Prev/Next) and keyboard arrow support so keyboard and assistive-tech users have full parity.

---

## 7. Interactive Navigation Systems

- **Contextual Auto-Hiding Header**: Hide subtly on downward scroll past `120px` and re-reveal cleanly on upward scroll intent (`deltaY < -8px`) or keyboard focus inside the header (`:focus-within`).
- **Full-Screen Curtain / Asymmetric Index Drawer**: Staggered clip-path nav links with hover-reactive preview photography, synchronized focus trap, `Escape` close, body scroll lock (also call `lenis.stop()` when open and `lenis.start()` when closed!), and `aria-expanded` / `aria-controls` wiring.
- **Shared-Element Active Pill / Underline**: Use `Motion` `layoutId` or `GSAP Flip` so active nav indicators glide physically between links rather than jumping abruptly.

---

## 8. Opt-In Tactile Sound Design (Strict Restraint)

Inspired by instrument UIs (Teenage Engineering) and experiential studios (Active Theory):
- **Never Autoplay Audio**: Always keep sound strictly click- or key-triggered (or behind an explicit muted-by-default `"Sound: Off"` toggle).
- **Appropriate Contexts Only**: Audio hardware showcases, music/arts festivals, interactive instruments, or creative studios—never on corporate, dashboard, healthcare, or calm editorial shopping sites.
- **Zero-Asset Native Synthesis**: Use native browser `AudioContext` (Web Audio API) for crisp low-latency mechanical detents, synth previews, or subtle room chimes with automatic gain-envelope release (`exponentialRampToValueAtTime`) so audio never clicks or blocks bundle load.
