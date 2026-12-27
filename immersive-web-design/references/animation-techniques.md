# Reusable Animation Pattern Library (35 Patterns)

Each pattern documents visual intent, trigger, sequence, recommended tech, implementation approach, reusable code, customization levers, performance guardrails, mobile fallback, reduced-motion alternative, and verified reference repositories. Full standalone modules live in `examples/`.

---

## 01. Cinematic Hero Reveal
- **Visual description**: Above-the-fold editorial plate reveals cleanly via subtle scale-settle (`1.06 → 1.0`) while display headline lines rise out of tight baseline masks, followed by eyebrow metadata and primary CTA.
- **Intended purpose**: Establish immediate brand authority and focal hierarchy without blocking LCP.
- **Recommended use cases**: Luxury launches, agency homepages, fashion lookbooks, portfolios, product drops.
- **Interaction trigger**: Page mount / font-ready (never behind a long blank curtain).
- **Animation sequence**: `0.0s` hero media visible immediately (`scale 1.06 → 1.0`, `1.1s power3.out`) → `0.1s` masked headline lines (`yPercent: 110 → 0`, `stagger: 0.08`, `0.85s power4.out`) → `0.4s` subtitle + CTA (`opacity 0→1, y 16→0`, `0.55s power3.out`).
- **Recommended technology**: GSAP + SplitText v3.13 (or pure CSS `@keyframes` for Level 1–2).
- **Implementation approach**: Keep `<img>` visible at `opacity: 1` for instant LCP; animate only transforms/masks inside `gsap.context()`.
- **Reusable code example**:
  ```js
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  tl.fromTo('.hero-media img', { scale: 1.06 }, { scale: 1, duration: 1.1, ease: 'power3.out' }, 0)
    .from('.hero-line-inner', { yPercent: 110, duration: 0.85, stagger: 0.08 }, 0.1)
    .from('.hero-meta, .hero-cta', { y: 16, opacity: 0, duration: 0.55, stagger: 0.07 }, 0.38);
  ```
- **Customization options**: Clip-path curtain (`inset(12% round 16px) → inset(0%)`), duration scale (`0.5s` technical vs `1.1s` luxury).
- **Performance considerations**: Preload hero image (`fetchpriority="high"`); avoid hiding LCP elements at `opacity: 0`.
- **Mobile fallback**: Keep reveal brisk (`0.6s`) and disable excessive image scale on small viewports.
- **Reduced-motion alternative**: Instant visibility (`opacity: 1; transform: none`).
- **Reference repositories**: `8bsite/fashion-brand-website-template`, `codrops/SeamTransitions`, `codrops/TextCharacterAnimations`.

---

## 02. Scroll-Controlled Product Rotation
- **Visual description**: Hero product rotates smoothly 360° or across hero angles in lockstep with vertical scroll.
- **Intended purpose**: Let users inspect craftsmanship, materials, and silhouette effortlessly by scrolling.
- **Recommended use cases**: Sneaker drops, hardware/headphones, watches, beverages, industrial devices.
- **Interaction trigger**: Vertical scroll progress (`ScrollTrigger scrub: 0.8`).
- **Animation sequence**: Pin stage (`180vh–240vh`) → scrub `rotation.y` (`0 → Math.PI * 2`) or frame index (`0 → N-1`) while benefit callouts crossfade at `20%`, `55%`, `85%`.
- **Recommended technology**: HTML5 `<canvas>` image sequence (sharpest/lightest) or Three.js/R3F GLB model.
- **Implementation approach**: Map scrubbed timeline progress directly to a plain state object (`rig.angle` or `playhead.frame`) read inside the render pass; never re-render React trees per scroll tick.
- **Reusable code example**: See full modules [canvas-image-sequence-scrub.js](../examples/scroll-animations/canvas-image-sequence-scrub.js) and [r3f-scroll-product-stage.tsx](../examples/3d-experiences/r3f-scroll-product-stage.tsx).
  ```js
  gsap.to(productGroup.rotation, {
    y: Math.PI * 2,
    ease: 'none',
    scrollTrigger: { trigger: '.product-stage', start: 'top top', end: '+=2000', pin: true, scrub: 0.8 },
  });
  ```
- **Customization options**: Axis tilt (`rotation.x`), lighting shift, snap points at key angles (`snap: [0, 0.33, 0.66, 1]`).
- **Performance considerations**: Cap canvas DPR (`≤2`), Draco-compress GLB, draw canvas only when integer frame index changes.
- **Mobile fallback**: Shorter vertical scrub (`+=1000`) or horizontal swipeable angle gallery (`scroll-snap-type: x mandatory`).
- **Reduced-motion alternative**: Static angle tabs (`Front | Side | Sole | Rear`) swapping clean stills with `150ms` opacity crossfade.
- **Reference repositories**: `Fr4n0m/airpods-animation`, `StovBuilds/brand-homepage-reimagined`, `adrianhajdin/iphone`.

---

## 03. Multi-Layer Parallax
- **Visual description**: Foreground, midground, and background planes travel at subtly different scroll speeds, creating architectural depth without jarring dizziness.
- **Intended purpose**: Add dimensional richness to editorial photography, landscapes, and layered product compositions.
- **Recommended use cases**: Hospitality, architecture, fashion lookbooks, brand storytelling, portfolios.
- **Interaction trigger**: Element traversing viewport (`view()` timeline or `ScrollTrigger scrub: true`).
- **Animation sequence**: Background plate moves `-10% → +10%` vertically inside an `overflow: hidden` mask (`height: 120%`), while foreground caption moves subtly faster (`+4% → -4%`).
- **Recommended technology**: Native CSS Scroll-Driven Animations (`animation-timeline: view()`) for Level 2; GSAP `ScrollTrigger` for complex multi-plane Level 3.
- **Implementation approach**: Oversize clipped image (`height: 120%; top: -10%`) and animate strictly via `transform: translate3d(0, ..., 0)`.
- **Reusable code example**: See [css-scroll-driven-reveals.css](../examples/scroll-animations/css-scroll-driven-reveals.css) and [floating-ambient-parallax.js](../examples/interactive-objects/floating-ambient-parallax.js).
  ```css
  @supports (animation-timeline: view()) {
    @media (prefers-reduced-motion: no-preference) {
      .parallax-img { animation: parallax-shift linear both; animation-timeline: view(); animation-range: entry 0% exit 100%; }
      @keyframes parallax-shift { from { transform: translateY(-10%); } to { transform: translateY(10%); } }
    }
  }
  ```
- **Customization options**: Speed factor (`data-speed`), scale zoom combined with vertical shift.
- **Performance considerations**: Runs off-main-thread with CSS `view()`; keep translate delta subtle (`≤ 15%`) to avoid blank edge bleed.
- **Mobile fallback**: Reduce travel amplitude by 50% or disable on low-power devices.
- **Reduced-motion alternative**: Static framed image (`transform: none`).
- **Reference repositories**: `eakbulut/dolly`, `codrops/OnScrollColumnsRows`, `css-scroll-driven/css-scroll-driven`.

---

## 04. Pinned Storytelling Sequence
- **Visual description**: A sticky full-viewport stage holds a visual centerpiece while 3–4 narrative chapters fade, slide, and transform cleanly as the user scrolls through a single pinned span.
- **Intended purpose**: Tell a structured step-by-step product or brand story without forcing users to track bouncing layout jumps.
- **Recommended use cases**: Flagship launches, SaaS feature walkthroughs, architecture case studies, CPG/beverage stories.
- **Interaction trigger**: Vertical scroll across pinned chapter container.
- **Animation sequence**: Beat 1 visible at `0%` → Beat 1 fades/lifts out (`28%–35%`) while Beat 2 enters (`32%–42%`) and visual centerpiece transforms simultaneously → repeat for Beats 3–4 → unpin smoothly at `100%`.
- **Recommended technology**: GSAP `ScrollTrigger` timeline (`pin: true, scrub: 1`) wrapped in `gsap.matchMedia()`.
- **Implementation approach**: Ensure Beat 1 is immediately readable at scroll entry; update an active chapter indicator (`01 / 04`) via `onUpdate`.
- **Reusable code example**: See [pinned-storytelling-timeline.js](../examples/scroll-animations/pinned-storytelling-timeline.js).
- **Customization options**: Chapter snap points, progress rail, simultaneous background/media morph.
- **Performance considerations**: Call `ScrollTrigger.refresh()` after fonts/images settle; avoid nesting CSS `position: sticky` inside pinned ancestors.
- **Mobile fallback**: Unpin below `768px` into clean stacked vertical chapters with crisp visual-above-copy cards.
- **Reduced-motion alternative**: Unpinned vertical chapter layout showing all steps sequentially without scroll locking.
- **Reference repositories**: `Prince-Elie/Spylt-awward-clone`, `codrops/ScrollBasedLayoutAnimations`, `pixelgridui/animated-bottle-scroll`.

---

## 05. Horizontal Scroll Gallery
- **Visual description**: Vertical scrolling smoothly translates a wide editorial gallery track horizontally across the pinned viewport before resuming vertical page flow.
- **Intended purpose**: Showcase sequential photography, lookbooks, product collections, or timelines in a cinematic widescreen strip.
- **Recommended use cases**: Fashion collections, photography series, sneaker colorways, agency case studies.
- **Interaction trigger**: Vertical scroll (`ScrollTrigger` with `pin: true, scrub: 1`).
- **Animation sequence**: Pin wrapper → translate track `x: 0 → -(track.scrollWidth - innerWidth)` → optional inner card parallax via `containerAnimation`.
- **Recommended technology**: GSAP `ScrollTrigger` (`invalidateOnRefresh: true`) on desktop; native CSS `scroll-snap` on mobile.
- **Implementation approach**: Always compute distance dynamically via a function `x: () => -(track.scrollWidth - window.innerWidth)` so resizes never clip the final card.
- **Reusable code example**: See [horizontal-scroll-gallery.js](../examples/scroll-animations/horizontal-scroll-gallery.js).
- **Customization options**: Velocity skew (`±3deg`), card counter (`01 / 08`), keyboard Left/Right & Prev/Next buttons.
- **Performance considerations**: Animate single track `translate3d` rather than moving every card separately; lazy-load off-screen gallery images.
- **Mobile fallback**: Disable pinning on `< 768px` / `pointer: coarse`; switch to native horizontal touch swipe (`overflow-x: auto; scroll-snap-type: x mandatory`).
- **Reduced-motion alternative**: Native horizontal scrollable container with explicit Prev/Next buttons (zero scroll pinning).
- **Reference repositories**: `Prince-Elie/Spylt-awward-clone`, `greensock/GSAP`, `nolimits4web/swiper`.

---

## 06. Image Mask Reveal
- **Visual description**: High-res imagery unveils organically through an animated CSS `clip-path` curtain paired with a subtle opposing inner-image zoom-out (`scale 1.12 → 1.0`).
- **Intended purpose**: Deliver magazine-grade photography entrances that feel far more intentional than generic opacity fade-ins.
- **Recommended use cases**: Editorial layouts, luxury e-commerce, architecture, photography portfolios, lookbooks.
- **Interaction trigger**: Scroll into viewport (`ScrollTrigger` once or CSS `view()`).
- **Animation sequence**: Container `clip-path: inset(100% 0% 0% 0%) → inset(0% 0% 0% 0%)` (`0.95s power4.out`) synchronized with inner `<img>` `scale: 1.12 → 1.0` (`1.15s power3.out`).
- **Recommended technology**: GSAP `ScrollTrigger`, Motion, or native CSS `view()` + `@keyframes`.
- **Implementation approach**: Animate `clip-path` strictly on an aspect-ratio-locked wrapper with `overflow: hidden`; keep base CSS visible until JS/CSS `@supports` activates.
- **Reusable code example**: See [image-mask-clip-reveal.js](../examples/creative-layouts/image-mask-clip-reveal.js).
- **Customization options**: Direction (bottom-up, left-to-right, iris circle, rounded-inset expansion), corner radius morph.
- **Performance considerations**: Compositor-friendly; avoid combining with heavy CSS `filter: blur()`.
- **Mobile fallback**: Slightly shorter duration (`0.65s`) and smaller inner scale (`1.06 → 1.0`).
- **Reduced-motion alternative**: Immediate full `clip-path: inset(0%)` with gentle `150ms` opacity fade or instant visibility.
- **Reference repositories**: `8bsite/fashion-brand-website-template`, `codrops/DoubleImageHoverEffects`, `Prince-Elie/Spylt-awward-clone`.

---

## 07. Split Text Animation
- **Visual description**: Display headlines reveal line-by-line or word-by-word sliding upward from crisp invisible baseline masks.
- **Intended purpose**: Give editorial typography physical cadence and rhythm without chaotic bouncing letters.
- **Recommended use cases**: Hero headlines, chapter titles, pull quotes, luxury/agency statements.
- **Interaction trigger**: Initial load (hero) or scroll into viewport (`start: 'top 85%'`).
- **Animation sequence**: Split lines wrapped in `overflow: hidden` masks → inner spans animate `yPercent: 110 → 0`, `stagger: 0.06`, `0.8s power4.out`.
- **Recommended technology**: GSAP 3.13+ `SplitText` (`mask: 'lines', autoSplit: true, aria: 'auto'`) or custom accessible splitter.
- **Implementation approach**: Wait for `document.fonts.ready` before splitting so line breaks measure accurately; preserve accessible text via `aria-label` + `aria-hidden="true"` on visual fragments.
- **Reusable code example**: See [split-text-mask-reveal.js](../examples/microinteractions/split-text-mask-reveal.js).
- **Customization options**: Lines vs. words vs. shared-character morphing (`codrops/TextCharacterAnimations`), slight skew (`skewY: 3 → 0`).
- **Performance considerations**: Limit character-level splits to short display titles (`≤ 8 words`); use line splits for longer headings; revert on unmount.
- **Mobile fallback**: Line-level reveals only (fewer DOM spans, faster layout on narrow screens).
- **Reduced-motion alternative**: Do not split DOM; render text immediately or fade opacity `≤ 180ms`.
- **Reference repositories**: `greensock/GSAP` (`src/SplitText.js`), `codrops/TextCharacterAnimations`, `8bsite/fashion-brand-website-template`.

---

## 08. Magnetic Button
- **Visual description**: Primary CTA gently gravitates toward the user's cursor within its boundary while inner label shifts slightly further for tactile parallax, snapping smoothly back on leave.
- **Intended purpose**: Provide unmistakable tactile polish on signature CTAs and navigation icons.
- **Recommended use cases**: Creative portfolios, luxury brand CTAs, interactive product showcases, agencies.
- **Interaction trigger**: `pointermove` / `pointerleave` (fine pointers only).
- **Animation sequence**: Cursor enters → `x = dx * 0.28`, `y = dy * 0.28` (clamped `±14px`), inner text `x = dx * 0.42` via `gsap.quickTo` → pointer leaves → elastic/quart settle back to `(0, 0)`.
- **Recommended technology**: GSAP `quickTo`, Motion `useSpring`, or lightweight Vanilla JS rAF lerp.
- **Implementation approach**: Cache `getBoundingClientRect()` on `pointerenter` (or invalidate on scroll/resize) so `pointermove` avoids continuous layout reads.
- **Reusable code example**: See [magnetic-button.js](../examples/microinteractions/magnetic-button.js).
- **Customization options**: Pull strength (`0.15` luxury subtle vs `0.35` playful), return easing (`power3.out` vs `elastic.out(1, 0.45)`), background fill sweep.
- **Performance considerations**: Uses `translate3d` only; zero active rAF loops when not hovered.
- **Mobile fallback**: Disabled automatically via `(hover: hover) and (pointer: fine)`; native active press `scale(0.97)`.
- **Reduced-motion alternative**: Disable magnetic translation; preserve crisp hover color/border feedback.
- **Reference repositories**: `waleed46shah/project_MagneticButtons`, `SneakySensei/sticky-cursor-framer-motion`.

---

## 09. Interactive Cursor
- **Visual description**: A refined companion ring or contextual pill trails the pointer smoothly and morphs label/scale (`"View"`, `"Drag"`, `"Play"`) over interactive targets—or acts as an editorial spotlight mask.
- **Intended purpose**: Communicate non-obvious interactive affordances (draggable galleries, full-bleed case studies) while reinforcing art direction.
- **Recommended use cases**: Creative portfolios, design studios, interactive lookbooks (Level 3–4 ONLY; never dashboards).
- **Interaction trigger**: Global `pointermove` + delegated `[data-cursor]` hover states.
- **Animation sequence**: Continuous damped lerp (`cur += (target - cur) * 0.16`) paused automatically when settled; morphs diameter and caption on entering `[data-cursor]` elements.
- **Recommended technology**: Vanilla JS (`translate3d`) + CSS, GSAP `quickTo`, or Motion `useSpring`.
- **Implementation approach**: Keep native cursor visible (or ensure zero-lag pointer dot) so precision clicking is never impaired; set `pointer-events: none; z-index: 9999`.
- **Reusable code example**: See [interactive-spotlight-cursor.js](../examples/microinteractions/interactive-spotlight-cursor.js).
- **Customization options**: Trailing ring, contextual pill label, mix-blend difference dot, SVG spotlight mask (`frhanjav/mask-cursor`).
- **Performance considerations**: Stop rAF loop when `Math.hypot(tx - cx, ty - cy) < 0.05`; never animate `width`/`height` (use `scale`).
- **Mobile fallback**: Never mount on `(hover: none)` or `(pointer: coarse)` devices.
- **Reduced-motion alternative**: Disabled completely; rely on clear native pointer & standard hover cues.
- **Reference repositories**: `SneakySensei/sticky-cursor-framer-motion`, `frhanjav/mask-cursor`.

---

## 10. Floating Object Animation
- **Visual description**: Hero product, packaging, or editorial visual exhibits ultra-subtle, organic buoyant drift (`±6–10px` Y, `±1.5°` rotation) enhanced by gentle pointer/scroll depth parallax.
- **Intended purpose**: Keep focal products feeling alive and weightless without distracting jitter.
- **Recommended use cases**: Sneaker/audio/beverage heroes, hardware showcases, spatial 3D stages.
- **Interaction trigger**: Ambient viewport presence (paused off-screen via `IntersectionObserver`).
- **Animation sequence**: Asymmetric sine-wave loop (`y: -8px → +8px` over `3.6s sine.inOut`, phase-offset slight `rotation: -1.5° → 1.5°` over `4.4s`) plus shadow scale counter-sync (`shadow scale 0.92 ↔ 1.0`).
- **Recommended technology**: Native CSS `@keyframes`, GSAP, or R3F Drei `<Float>`.
- **Implementation approach**: Synchronize an elliptical contact shadow beneath the floating product that subtly shrinks & lightens as the object rises—this sells physical weight instantly!
- **Reusable code example**: See [floating-ambient-parallax.js](../examples/interactive-objects/floating-ambient-parallax.js).
- **Customization options**: Amplitude, period, pointer tilt offset, 3D Drei `<Float speed={1.5} floatIntensity={0.6}>`.
- **Performance considerations**: Pause CSS/JS animation via `IntersectionObserver` when scrolled out of view.
- **Mobile fallback**: Keep gentle CSS float with zero pointer-tracking listeners.
- **Reduced-motion alternative**: Freeze at neutral resting pose (`transform: none`).
- **Reference repositories**: `pmndrs/drei`, `pixelgridui/animated-bottle-scroll`.

---

## 11. Scroll-Based Object Transformation
- **Visual description**: One signature object (product cutout, glass card, typography block, or 3D model) travels seamlessly across 3–5 scrolling sections while changing scale, orientation, position, and narrative role.
- **Intended purpose**: Bind an entire landing page into one unforgettable, cohesive directed journey.
- **Recommended use cases**: Flagship product launches, beverage/sneaker storytelling, hardware narratives.
- **Interaction trigger**: Master vertical scroll across multi-section `.story-wrapper`.
- **Animation sequence**: Act 1 centered monumental hero (`scale 1.0, x 0`) → Act 2 glides right & tilts (`x: 24vw, rot: -14deg, scale: 0.85`) → Act 3 centers & scales up for macro detail (`x: 0, rot: 0, scale: 1.15`) → Act 4 settles neatly into closing buy card (`x: -20vw, scale: 0.78`).
- **Recommended technology**: GSAP `ScrollTrigger` master timeline (`scrub: 1`) + `gsap.matchMedia()`.
- **Implementation approach**: Anchor stage with `position: fixed; pointer-events: none` (visible across story wrapper) and match exact end/start values across acts (`immediateRender: false`).
- **Reusable code example**: See [continuous-object-journey.js](../examples/scroll-animations/continuous-object-journey.js).
- **Customization options**: Synchronized drop-shadow direction, clip reveal overlays, background color chapters.
- **Performance considerations**: Pure `transform` + `opacity` on one layer; zero layout recalculation during scroll.
- **Mobile fallback**: Simplify to centered vertical scale/tilt choreography or crisp per-section framed imagery below `768px`.
- **Reduced-motion alternative**: Place static high-res product images inline within each narrative section.
- **Reference repositories**: `pixelgridui/animated-bottle-scroll`, `StovBuilds/brand-homepage-reimagined`, `Eslamraafat1/Car`.

---

## 12. Exploded Product View
- **Visual description**: Layered hardware, sneaker, watch, or engine separates smoothly along semantic assembly axes (`-Y`, `+Y`, `+Z`) on scroll or toggle, revealing numbered engineering callout pins.
- **Intended purpose**: Prove engineering depth and material craftsmanship visually in seconds.
- **Recommended use cases**: Flagship sneakers, headphones/laptops, automotive, mechanical watches, industrial engineering.
- **Interaction trigger**: Pinned scroll scrub (`0 → 1`) and/or interactive "Explode / Assemble" toggle slider.
- **Animation sequence**: `0%–20%` angle shift into isometric view → `20%–75%` sub-parts translate along authored `explodeVec` offsets → `60%–90%` technical callout lines & spec labels reveal → `90%–100%` optional re-assembly.
- **Recommended technology**: Three.js / R3F (3D sub-meshes) OR layered transparent PNG/WebP PNGs driven by GSAP ScrollTrigger (zero-WebGL alternative!).
- **Implementation approach**: Author each component's rest position and directional vector explicitly; keep callout labels in crisp HTML (projected or positioned cleanly) rather than blurry canvas text.
- **Reusable code example**: See [exploded-view-scroll.js](../examples/product-showcases/exploded-view-scroll.js).
- **Customization options**: Staggered layer offset, click-to-isolate individual layer, interactive slider scrubber.
- **Performance considerations**: Layered WebP cutout approach costs ~0 GPU overhead and works on every mobile device; 3D approach requires Draco GLB + DPR cap.
- **Mobile fallback**: Layered vertical explode with compact bottom callout strip (never let side callouts overflow `375px`).
- **Reduced-motion alternative**: Clean button toggle (`Assembled | Exploded`) jumping directly to crisp exploded diagram with readable spec list.
- **Reference repositories**: `AlexZhangji/turbine-explorer`, `StovBuilds/brand-homepage-reimagined`, `Eslamraafat1/Car`.

---

## 13. Interactive 3D Product Viewer
- **Visual description**: Studio-lit 3D product stage with smooth damped orbit inspection, realistic HDRI reflections, soft contact shadows, preset camera angle buttons, and finish/colorway toggles.
- **Intended purpose**: Give shoppers tactile confidence inspecting a physical product from every angle.
- **Recommended use cases**: High-ticket e-commerce (sneakers, eyewear, furniture, hardware, automotive).
- **Interaction trigger**: Pointer drag orbit, preset angle buttons, colorway swatches.
- **Animation sequence**: Lazy hydrate canvas over matching poster still → smooth camera fly-to presets via damped interpolation → material finish crossfade on swatch click.
- **Recommended technology**: Three.js or React Three Fiber + Drei (`OrbitControls`, `Environment`, `ContactShadows`), dynamically imported.
- **Implementation approach**: Clamp polar angles (`minPolarAngle`, `maxPolarAngle`) and disable zoom-wheel hijacking (`enableZoom={false}` unless user enters full-screen inspect mode) so page scrolling is never trapped!
- **Reusable code example**: See [r3f-scroll-product-stage.tsx](../examples/3d-experiences/r3f-scroll-product-stage.tsx).
- **Customization options**: Studio HDRI presets, zoom-in detail hotspots, AR Quick Look (`<model-viewer>` / USDZ) export.
- **Performance considerations**: Use `frameloop="demand"` when idle, DPR `≤ 2`, Draco + KTX2 compression, dispose on unmount.
- **Mobile fallback**: Disable heavy post-processing, cap DPR at `1.5`, or swap to crisp 2D interactive angle switcher on low-memory devices.
- **Reduced-motion alternative**: Disable idle turntable rotation; keep instant preset angle buttons & high-res static views.
- **Reference repositories**: `adrianhajdin/iphone`, `AlexZhangji/turbine-explorer`, `pmndrs/drei`, `ladybug-me/portfolio`.

---

## 14. Seamless Page Transition
- **Visual description**: Navigating between pages morphs shared hero imagery cleanly into place (View Transitions) or sweeps an understated architectural curtain (`0.45s`) without jarring white browser flashes.
- **Intended purpose**: Preserve spatial continuity and premium editorial craft across routes.
- **Recommended use cases**: Portfolios, creative agencies, e-commerce catalogs→PDPs, editorial magazines.
- **Interaction trigger**: Internal route navigation click.
- **Animation sequence**: *Option A (View Transitions)*: Browser snapshots outgoing & incoming DOM and cross-morphs matched `view-transition-name` hero cards (`0.4s cubic-bezier(0.22,1,0.36,1)`). *Option B (Curtain)*: Curtain wipes up (`0.35s power4.inOut`) → swap content + reset scroll → reveal (`0.4s power4.out`).
- **Recommended technology**: Native **CSS View Transitions API** (SPA / Astro `ClientRouter`), **Swup**, or **Barba.js** (MPA).
- **Implementation approach**: Keep total transition time `≤ 550ms`; always manage scroll restoration, cleanup old `ScrollTrigger`s, reset focus to `<main>`, and announce new route via `aria-live`.
- **Reusable code example**: See [view-transitions-spa-mpa.js](../examples/page-transitions/view-transitions-spa-mpa.js) and [curtain-route-transition.js](../examples/page-transitions/curtain-route-transition.js).
- **Customization options**: Shared-image hero morph, editorial wipe curtain, subtle crossfade + upward drift, WebGL shader seam (`codrops/interlude`).
- **Performance considerations**: Prefetch target route on hover/focus (`rel="prefetch"` / Swup Preload) so transitions never stall waiting on network latency.
- **Mobile fallback**: Brisk `250ms` crossfade or native View Transition.
- **Reduced-motion alternative**: Instant navigation or gentle `150ms` opacity crossfade (`::view-transition-group(*) { animation-duration: 150ms; }`).
- **Reference repositories**: `bramus/view-transitions-demos`, `codrops/interlude`, `swup/swup`, `barbajs/barba`.

---

## 15. Background Color Transition
- **Visual description**: As the user scrolls between narrative chapters (or selects product colorways), the full page surface and typography contrast shift smoothly in harmony (e.g., warm bone `#F5F2EB` → deep charcoal `#101113` → muted terracotta).
- **Intended purpose**: Signal tonal act changes without clunky bordered boxes or harsh horizontal stripes.
- **Recommended use cases**: Luxury storytelling, fashion lookbooks, creative agencies, multi-edition product launches.
- **Interaction trigger**: Section `ScrollTrigger` enter/enterBack (`start: 'top 55%'`) or colorway selection.
- **Animation sequence**: Animate root CSS variables (`--surface-canvas`, `--ink-primary`, `--ink-muted`, `--border-hairline`) via smooth `0.65s power2.out` transition (or CSS `transition: background-color 0.6s, color 0.6s`).
- **Recommended technology**: GSAP `ScrollTrigger` + CSS custom properties (or `IntersectionObserver` + CSS transitions—0 KB animation lib!).
- **Implementation approach**: Annotate each section with `data-theme="dark" data-bg="#101113" data-ink="#F5F2EB"` and synchronize sticky header ink polarity automatically.
- **Reusable code example**: See [background-color-transition.js](../examples/microinteractions/background-color-transition.js).
- **Customization options**: Discrete chapter triggers vs. continuous scrubbed `oklch` interpolation.
- **Performance considerations**: Avoid triggering deep style recalcs on massive DOM trees—transition a dedicated `position: fixed; inset: 0; z-index: -1` backdrop layer + scoped contrast classes.
- **Mobile fallback**: Identical (lightweight and touch-safe).
- **Reduced-motion alternative**: Instant or gentle `200ms` surface switch; verify WCAG AA contrast at every state.
- **Reference repositories**: `Samudra-GITHub/Krama`, `codrops/SeamTransitions`, `8bsite/fashion-brand-website-template`.

---

## 16. Mouse-Reactive Perspective
- **Visual description**: Featured card, hardware render, or editorial stage tilts subtly in 3D space (`±6°` max) toward the cursor with a delicate specular border highlight and layered child depth.
- **Intended purpose**: Add tactile physicality to hero cards, pricing/feature showcase panels, or interactive media frames.
- **Recommended use cases**: Tech startups, product showcases, interactive cards, creative portfolios.
- **Interaction trigger**: `pointermove` / `pointerleave` on fine-pointer devices.
- **Animation sequence**: Map pointer coordinates `[-0.5, 0.5]` → `rotateY(nx * 12deg) rotateX(-ny * 12deg)` + update `--mx`/`--my` specular gradient coordinates → smooth ease back to `0deg` on leave.
- **Recommended technology**: Vanilla JS + CSS `transform` (`perspective(1000px)`), GSAP `quickTo`, or Motion springs.
- **Implementation approach**: Never exceed `±8°` rotation (larger angles distort text rendering and look amateurish); keep specular light whisper-subtle (`rgba(255,255,255,0.08)`).
- **Reusable code example**: See [mouse-reactive-perspective.js](../examples/microinteractions/mouse-reactive-perspective.js).
- **Customization options**: Inner child depth planes (`translateZ(24px)`), glare sheen opacity, tilt inversion.
- **Performance considerations**: GPU transform only; throttle/lerp smoothly and stop rAF on `pointerleave` settle.
- **Mobile fallback**: Disabled completely on `(pointer: coarse)` (never rely on shaky gyroscope permissions).
- **Reduced-motion alternative**: Disable 3D rotation; retain subtle border-contrast highlight on hover/focus.
- **Reference repositories**: `codrops/DoubleImageHoverEffects`, `HasnainIrfan/3d-portfolio`.

---

## 17. Animated Navigation
- **Visual description**: Minimal top bar hides discreetly on downward scroll and glides back on upward intent; opening the menu reveals a full-screen editorial curtain or crisp asymmetric drawer with staggered links and hover media previews.
- **Intended purpose**: Keep visual focus on content while making navigation feel effortless and art-directed.
- **Recommended use cases**: Editorial sites, agencies, fashion/e-commerce stores, portfolios.
- **Interaction trigger**: Scroll direction change (header) + menu button click / `Escape` (drawer).
- **Animation sequence**: Backdrop fade (`0.3s`) + drawer `clip-path` wipe (`0.55s power4.inOut`) → nav links slide up from masks (`stagger: 0.05`) → reverse 30% faster on close.
- **Recommended technology**: GSAP, Motion (`AnimatePresence`), or CSS transitions + Vanilla JS.
- **Implementation approach**: Toggle `aria-expanded`, apply `inert` to background `<main>`, call `lenis.stop()` when open, trap focus cleanly, and restore focus to trigger on close.
- **Reusable code example**: See [animated-navigation-drawer.js](../examples/interactive-objects/animated-navigation-drawer.js).
- **Customization options**: Shared-element active underline (`layoutId`/Flip), hover preview thumbnails per route, split-screen index.
- **Performance considerations**: Animate `clip-path`/`transform` on fixed overlay; keep DOM mounted with `visibility: hidden` when closed for instant open INP.
- **Mobile fallback**: Full-viewport thumb-friendly drawer with `≥ 48px` vertical link spacing; omit hover image preview on touch.
- **Reduced-motion alternative**: Instant or `150ms` opacity fade open/close with zero slide choreography.
- **Reference repositories**: `Thakuma07/Truus.co-Awwward-Website`, `Samudra-GITHub/Krama`, `8bsite/fashion-brand-website-template`.

---

## 18. Scroll-Controlled Video
- **Visual description**: High-craft product reel or architectural flythrough scrubs smoothly forward and backward in direct response to vertical scroll progress.
- **Intended purpose**: Deliver cinema-grade motion storytelling with fluid real-world lighting/reflections that 3D WebGL would struggle to replicate cleanly.
- **Recommended use cases**: Hardware launches, automotive, hospitality, beverages, film/studio reels.
- **Interaction trigger**: Vertical scroll across pinned or sticky video section.
- **Animation sequence**: Wait for `loadedmetadata` → interpolate target time `progress * video.duration` via smoothed rAF lerp (`currentTime += (target - currentTime) * 0.15`) to prevent seek stutter.
- **Recommended technology**: HTML5 `<video>` (re-encoded all-intra / tight GOP keyframes) + GSAP `ScrollTrigger`.
- **Implementation approach**: Encode with `ffmpeg -vcodec libx264 -g 1 -crf 23 -an -movflags faststart`; unlock iOS Safari video playback via silent `play()`+`pause()` on first `touchstart`; show immediate `poster` frame.
- **Reusable code example**: See [scroll-controlled-video.js](../examples/scroll-animations/scroll-controlled-video.js).
- **Customization options**: Synchronized overlay captions, ambient audio toggle (strictly opt-in, muted by default).
- **Performance considerations**: Keep scrubbed clips short (`4–8s`, `< 5 MB`, `720p–1080p`), pause seeking when off-screen.
- **Mobile fallback**: Standard autoplay-muted looping ambient clip (with Play/Pause control) or high-res poster if `saveData` is enabled.
- **Reduced-motion alternative**: Static crisp poster frame with native Play/Pause video controls (`controls` attribute).
- **Reference repositories**: `Prince-Elie/Spylt-awward-clone`, `adrianhajdin/iphone`.

---

## 19. Image Sequence Playback
- **Visual description**: Crisp frame-by-frame product rotation, liquid splash, or hardware opening painted onto an HTML5 `<canvas>` at locked 60fps directly scrubbed by scroll (the signature Apple product-page technique).
- **Intended purpose**: Guarantee zero-stutter backward/forward frame scrubbing across Safari, iOS, Firefox, and Chrome without video codec seek lag.
- **Recommended use cases**: Flagship consumer electronics, sneakers, luxury cosmetics, watches, beverage cans.
- **Interaction trigger**: Vertical scroll (`ScrollTrigger pin + scrub`).
- **Animation sequence**: Render frame `0` immediately → progressively preload remaining WebP/AVIF frames → on scroll update, paint `frames[Math.round(index)]` only when index changes.
- **Recommended technology**: HTML5 2D `<canvas>` + GSAP `ScrollTrigger` (or Vanilla scroll listener).
- **Implementation approach**: Use cover/contain math on `ResizeObserver`, cap canvas DPR (`≤2`), and load frames in 2 passes (first every 4th frame for rapid rough scrub, then fill intermediate frames!).
- **Reusable code example**: See [canvas-image-sequence-scrub.js](../examples/scroll-animations/canvas-image-sequence-scrub.js).
- **Customization options**: Synchronized text beats, dual mobile/desktop crop sets, frame stride preloading.
- **Performance considerations**: Resize frames to actual display dimensions (`1280×720` WebP ~15–25 KB/frame → 80 frames ≈ 1.6 MB total); avoid huge PNG sequences!
- **Mobile fallback**: Load `720px` mobile frame set with 40–50 frames (half stride) to halve bandwidth and memory.
- **Reduced-motion alternative**: Render static hero frame + accessible prev/next angle buttons jumping to 4 keyframe stills.
- **Reference repositories**: `Fr4n0m/airpods-animation`, `greensock/GSAP`.

---

## 20. Interactive Product Cards
- **Visual description**: Clean e-commerce product cards featuring smooth dual-angle hover swap (studio packshot ↔ editorial on-body), subtle inner-image scale, colorway dot preview, and unobtrusive quick-size tray.
- **Intended purpose**: Elevate product discovery and speed up shopping without cluttering the catalog grid.
- **Recommended use cases**: Sneaker stores, streetwear, fashion, furniture, hardware accessories.
- **Interaction trigger**: Pointer hover (`@media (hover: hover)`), focus-within, swatch click.
- **Animation sequence**: Base photo fades/clips (`0.45s power2.out`) revealing secondary photo (`scale 1.05 → 1.0`) while quick-add size bar glides smoothly up (`y: 100% → 0%`, `0.3s`).
- **Recommended technology**: Native CSS transitions + minimal Vanilla JS (or Motion/GSAP).
- **Implementation approach**: Lock card image container with explicit `aspect-ratio: 4 / 5` (zero CLS); lazy-load secondary angle image on first card pointerenter/focus.
- **Reusable code example**: See [interactive-product-cards.js](../examples/product-showcases/interactive-product-cards.js).
- **Customization options**: Clip-path wipe vs crossfade, inline colorway swatch preview, instant `"Added ✓"` feedback pill.
- **Performance considerations**: Zero continuous JS listeners; pure CSS transforms/opacity.
- **Mobile fallback**: Show secondary angle via native horizontal swipe dots inside card or clean tap-to-PDP; never trap quick-add behind hover.
- **Reduced-motion alternative**: Instant image swap and static visible quick-add/link action.
- **Reference repositories**: `Samudra-GITHub/Krama`, `codrops/DoubleImageHoverEffects`, `8bsite/fashion-brand-website-template`.

---

## 21. Dynamic Typography
- **Visual description**: Oversized display typography that reacts smoothly to scroll progress or velocity—shifting horizontal marquee lanes in opposite directions, morphing variable font weight/width, or expanding letter masks.
- **Intended purpose**: Turn typography itself into kinetic visual architecture when photography is minimal or brand voice is bold.
- **Recommended use cases**: Creative agencies, streetwear, brutalist/editorial brands, event websites, portfolios.
- **Interaction trigger**: Vertical scroll progress / scroll velocity / hover.
- **Animation sequence**: Opposing typographic rows translate `xPercent: -12 → +12` and `+12 → -12` on scroll scrub, or variable font `wght` interpolates smoothly on a short hero word.
- **Recommended technology**: GSAP `ScrollTrigger`, CSS Scroll-Driven `view()`, or `SplitText`.
- **Implementation approach**: Animate `transform: translate3d` on duplicated marquee tracks (`aria-hidden="true"` on visual duplicates!) rather than mutating layout metrics on long copy.
- **Reusable code example**:
  ```js
  gsap.utils.toArray('.kinetic-row').forEach((row, i) => {
    const dir = i % 2 === 0 ? -1 : 1;
    gsap.fromTo(row, { xPercent: dir * -8 }, {
      xPercent: dir * 8, ease: 'none',
      scrollTrigger: { trigger: row, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
    });
  });
  ```
- **Customization options**: Velocity boost via `ScrollTrigger.getVelocity()`, outline-to-solid text fill scrub, shared-character swaps.
- **Performance considerations**: Wrap parent container in `overflow-x: clip`; mark duplicate decorative marquee spans `aria-hidden="true"`.
- **Mobile fallback**: Reduce horizontal drift range (`±4%`) so text remains comfortably legible.
- **Reduced-motion alternative**: Static centered/aligned typographic band with zero marquee motion.
- **Reference repositories**: `codrops/ScrollTextMotion`, `codrops/TextCharacterAnimations`.

---

## 22. Staggered Content Reveal
- **Visual description**: Structured grid items, numbered index rows, or editorial specs enter cleanly in a tight, directional wave (`0.05s–0.08s` stagger) strictly on first appearance.
- **Intended purpose**: Guide eye scanning order cleanly across collections and feature indices without sluggish waiting.
- **Recommended use cases**: Portfolios, SaaS feature lists, editorial indices, lookbook grids, team/press grids.
- **Interaction trigger**: Container enters viewport (`IntersectionObserver` or `ScrollTrigger.batch()`).
- **Animation sequence**: Batch visible items → `y: 24 → 0`, `opacity: 0 → 1`, `duration: 0.55s`, `stagger: 0.06`, `ease: 'power3.out'`, `once: true`.
- **Recommended technology**: `ScrollTrigger.batch()` (handles dynamic multi-column rows cleanly!), Motion `staggerChildren`, or `IntersectionObserver` + CSS transition-delay.
- **Implementation approach**: Cap total stagger cascade under `0.5s` (never force users to wait 2 seconds for item #20 to appear!). Use `ScrollTrigger.batch()` so each visible row staggers independently.
- **Reusable code example**:
  ```js
  ScrollTrigger.batch('.grid-item', {
    start: 'top 88%',
    once: true,
    onEnter: (batch) => gsap.fromTo(batch, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.06, ease: 'power3.out', overwrite: true }),
  });
  ```
- **Customization options**: Grid ripple (`stagger: { from: 'start', grid: 'auto', each: 0.05 }`), hairline border draw (`scaleX: 0 → 1`).
- **Performance considerations**: Fire `once: true` and `clearProps: 'transform'` on completion to release compositor layers.
- **Mobile fallback**: Tighter `y: 16` and faster `0.4s` stagger for rapid thumb scrolling.
- **Reduced-motion alternative**: Immediate full visibility (`opacity: 1; transform: none`).
- **Reference repositories**: `HasnainIrfan/3d-portfolio`, `greensock/GSAP`, `eakbulut/dolly`.

---

## 23. Interactive Image Distortion
- **Visual description**: Hovering or scrolling across gallery photography triggers subtle organic liquid ripples, RGB chromatic separation, or velocity-driven plane curvature via WebGL shaders.
- **Intended purpose**: Elevate avant-garde portfolios, fashion campaigns, and artistic galleries with tactile optical materiality.
- **Recommended use cases**: Creative developer portfolios, art exhibitions, luxury editorial lookbooks (Level 4).
- **Interaction trigger**: Pointer velocity over image plane + scroll velocity.
- **Animation sequence**: Sync WebGL plane bounds to DOM `<img>` → pass smoothed `uHover`, `uMouse`, and `uVelocity` uniforms to vertex/fragment shaders → decay smoothly to `0` at rest.
- **Recommended technology**: **OGL** (lightest), **Curtains.js**, **PixiJS v8**, or **Three.js / R3F** (`@14islands/r3f-scroll-rig`).
- **Implementation approach**: Keep real semantic `<img>` elements in DOM (`opacity: 0` ONLY after WebGL texture uploads successfully!) so SEO, screen readers, and fallback devices stay 100% intact.
- **Reusable code example**: See [webgl-image-distortion-shader.glsl](../examples/3d-experiences/webgl-image-distortion-shader.glsl).
- **Customization options**: Wave ripple, velocity barrel curve, subtle chromatic RGB split (`±0.004`), hover zoom displacement.
- **Performance considerations**: Cap DPR (`≤2`), pause shader rendering when velocity & hover settle to `0`, dispose textures on unmount.
- **Mobile fallback**: Render semantic `<img>` directly with crisp CSS scale hover/tap (skip WebGL plane sync on mobile).
- **Reduced-motion alternative**: Static crisp `<img>` without shader distortion.
- **Reference repositories**: `oframe/ogl`, `martinlaxenaire/curtainsjs`, `YildizDikme/3D-threejs-spiral-gallery`, `14islands/r3f-scroll-rig`.

---

## 24. Scroll-Based Camera Movement
- **Visual description**: Scrolling glides a 3D camera smoothly along an authored spatial spline—circling an architectural facade, gliding through a 3D gallery, or zooming into product engineering details.
- **Intended purpose**: Deliver theatrical spatial exploration guided naturally by standard vertical scroll.
- **Recommended use cases**: Automotive, architecture, flagship 3D launches, creative studio worlds (Level 4).
- **Interaction trigger**: Vertical scroll progress mapped `0 → 1` along `THREE.CatmullRomCurve3`.
- **Animation sequence**: Sample `posCurve.getPointAt(t)` and `lookCurve.getPointAt(t)` → damp camera smoothly (`THREE.MathUtils.damp`) → layer subtle pointer parallax (`±0.15` units) on desktop.
- **Recommended technology**: Three.js / R3F + GSAP `ScrollTrigger` (or Drei `ScrollControls`).
- **Implementation approach**: Author separate position and lookAt splines so focal framing stays balanced at every scroll percentage; avoid abrupt FOV whips that cause motion sickness.
- **Reusable code example**: See [threejs-scroll-camera-rig.js](../examples/3d-experiences/threejs-scroll-camera-rig.js).
- **Customization options**: Subtle FOV shifts (`45° → 38°` telephoto hero compression), chapter camera snap points, DOF focus pull.
- **Performance considerations**: Pre-allocate reusable `THREE.Vector3` objects outside the render loop (zero GC churn per frame!).
- **Mobile fallback**: Narrower camera distance (`fov` adjustment for portrait aspect ratio) or simplified preset chapter stills on low-tier devices.
- **Reduced-motion alternative**: Static chapter camera presets selectable via accessible Prev/Next buttons.
- **Reference repositories**: `brunosimon/folio-2019`, `AlexZhangji/turbine-explorer`, `YildizDikme/3D-threejs-spiral-gallery`.

---

## 25. Fluid Layout Transition
- **Visual description**: Toggling between layout modes (Grid ↔ List, Category Filter, or Card ↔ Expanded Detail) morphs every element smoothly across rows and columns into its exact new geometric slot.
- **Intended purpose**: Preserve user spatial memory during filtering, sorting, and view changes instead of disorienting instant jumps.
- **Recommended use cases**: E-commerce catalogs, photography archives, project indexes, SaaS dashboards.
- **Interaction trigger**: Filter chip click, sort toggle, view-mode button, or scroll threshold.
- **Animation sequence**: Capture First rects (`Flip.getState` or `startViewTransition`) → apply DOM/class change → animate Invert+Play (`0.55s power3.inOut`, `stagger: 0.02`, exiting items fade/scale cleanly).
- **Recommended technology**: **GSAP Flip**, **Motion `layout` / `layoutId`**, **Anime.js v4 Auto Layout**, or **CSS View Transitions API**.
- **Implementation approach**: Keep `absolute: true` (in GSAP Flip) during exiting element transitions so siblings glide cleanly without waiting on exiting space collapse.
- **Reusable code example**: See [fluid-flip-layout-transition.js](../examples/creative-layouts/fluid-flip-layout-transition.js).
- **Customization options**: `scale: true` vs reflowing aspect ratio, fade-in/out hooks (`onEnter`/`onLeave`), spring easing.
- **Performance considerations**: Pure `transform` FLIP math—zero continuous layout thrashing; limit simultaneous FLIPped nodes to `< 40` visible cards.
- **Mobile fallback**: Identical (very smooth and fast on touch devices).
- **Reduced-motion alternative**: Instant DOM re-layout with gentle `150ms` opacity fade.
- **Reference repositories**: `codrops/ScrollBasedLayoutAnimations`, `motiondivision/motion`, `juliangarnier/anime`.

---

## 26. Product Color Transformation
- **Visual description**: Selecting a sneaker/device/car colorway triggers an art-directed directional wipe across the hero product while studio background lighting, accent buttons, and specification labels transform in sync.
- **Intended purpose**: Make variant customization feel tangible, emotional, and high-converting.
- **Recommended use cases**: Sneaker e-commerce, consumer electronics, automotive configurators, luxury accessories.
- **Interaction trigger**: Colorway swatch button click (with hover/focus image preloading).
- **Animation sequence**: Preload next variant on swatch hover → click triggers incoming product layer `clip-path: inset(0 100% 0 0) → inset(0 0% 0 0)` (`0.65s power3.inOut`) + subtle `scale 1.04 → 1.0` + root `--stage-bg` / `--stage-ink` / `--stage-accent` update + live swatch name crossfade.
- **Recommended technology**: GSAP + CSS custom properties (2D photography) or Three.js PBR material color/texture uniform lerp (3D).
- **Implementation approach**: Use real radio buttons (`role="radiogroup"`) with descriptive colorway names; verify WCAG AA contrast for every colorway theme combination.
- **Reusable code example**: See [product-colorway-transform.js](../examples/product-showcases/product-colorway-transform.js).
- **Customization options**: Radial iris reveal originating from clicked swatch coordinates, 3D PBR roughness/metalness shift.
- **Performance considerations**: Preload alternate assets on swatch pointerenter/focus so swap has zero network delay; use stacked absolute layers to avoid CLS.
- **Mobile fallback**: Identical crisp wipe with `≥ 44px` tactile swatch buttons.
- **Reduced-motion alternative**: Immediate swap (`150ms` opacity crossfade) with synchronized accessible contrast theme.
- **Reference repositories**: `StovBuilds/brand-homepage-reimagined`, `adrianhajdin/iphone`, `Samudra-GITHub/Krama`.

---

## 27. Interactive Loading Experience
- **Visual description**: A brief, purposeful, non-blocking progress sequence (used ONLY when genuinely hydrating heavy 3D/media assets) featuring crisp tabular percentage readout (`00 → 100`) that parts cleanly via a fast `0.5s` curtain reveal directly into the staged hero.
- **Intended purpose**: Mask unavoidable multi-MB WebGL/image-sequence initialization gracefully while setting art-directed anticipation.
- **Recommended use cases**: Level 4 3D worlds, WebGL galleries, interactive product configurators (NEVER on standard marketing/content sites or dashboards!).
- **Interaction trigger**: Initial heavy-asset load (skipped immediately on repeat visits via `sessionStorage` or if assets resolve `< 300ms`).
- **Animation sequence**: Real asset loader progress (`THREE.LoadingManager` / `preloadImages`) drives smooth `tabular-nums` counter + hairline progress bar → at `100%`, curtain lifts (`clip-path` or `yPercent: -100`, `0.55s power4.inOut`) → hand off directly to Hero Reveal → remove overlay from DOM.
- **Recommended technology**: Vanilla JS + GSAP + `THREE.LoadingManager`.
- **Implementation approach**: Never fake artificial `3-second` timers! Always enforce a hard failsafe timeout (`≤ 4s`) so a slow secondary asset never locks the user out of the page, and keep `<main>` HTML crawlable for SEO.
- **Reusable code example**: See [preloader-curtain-reveal.js](../examples/page-transitions/preloader-curtain-reveal.js).
- **Customization options**: Split horizontal doors, brand wordmark fill mask, minimal top progress bar (preferred for Level 1–3!).
- **Performance considerations**: Prefer instant static hero + unobtrusive corner progress indicator over full-screen blocking preloaders whenever LCP matters.
- **Mobile fallback**: Thin top progress hairline + instant poster hero (avoid blocking full-screen splash screens on mobile networks).
- **Reduced-motion alternative**: Simple non-blocking `opacity` fade-out (`150ms`) once ready.
- **Reference repositories**: `brunosimon/folio-2019`, `codrops/ScrollAnimationsGrid`, `YildizDikme/3D-threejs-spiral-gallery`.

---

## 28. Cinematic Collection Reveal
- **Visual description**: Editorial seasonal drop or lookbook unveiling asymmetric photography plates with synchronized chapter typography, subtle opposing column parallax, and focus-dimming hover states across neighboring items.
- **Intended purpose**: Present curated collections with monograph prestige rather than sterile database grid rows.
- **Recommended use cases**: Fashion drops, sneaker collections, real estate developments, photography series, luxury portfolios.
- **Interaction trigger**: Scroll entry + pointer hover focus.
- **Animation sequence**: Chapter header splits & unveils → asymmetric plates reveal with staggered `clip-path` + inner image zoom-settle → hovering one plate gently dims sibling plates (`opacity: 0.55`) while elevating hovered plate caption.
- **Recommended technology**: GSAP `ScrollTrigger` + CSS Grid + CSS `:has()` sibling dimming (0 KB JS for focus hover!).
- **Implementation approach**: Use modern CSS `:has(.plate:hover) .plate:not(:hover)` inside `@media (hover: hover)` for buttery zero-JS focus dimming!
- **Reusable code example**: See [cinematic-collection-reveal.js](../examples/product-showcases/cinematic-collection-reveal.js).
- **Customization options**: Lookbook numbering (`LOOK 01`), editorial pull-quote interstitials, quick-shop modal morph.
- **Performance considerations**: Lock aspect ratios (`4/5`, `3/4`, `16/10`), lazy-load lower plates, avoid heavy blur filters on dimmed siblings.
- **Mobile fallback**: Clean single-column editorial cadence with generous vertical breathing room and zero dimming hover states.
- **Reduced-motion alternative**: Instant visibility with crisp static hover underline/border cues.
- **Reference repositories**: `8bsite/fashion-brand-website-template`, `Samudra-GITHub/Krama`, `codrops/OnScrollColumnsRows`.

---

## 29. Physics-Based Object Interaction
- **Visual description**: Interactive tags, brand badges, stickers, or 3D objects drop naturally into a bounded stage under gravity and respond realistically to pointer dragging, throwing, and collisions.
- **Intended purpose**: Create memorable tactile delight and playful interactivity on creative portfolios, consumer brands, or agency pages.
- **Recommended use cases**: Playful interactive brands, creative agencies, interactive portfolios, event/festival pages.
- **Interaction trigger**: Section scrolls into view (`IntersectionObserver` starts drop) + pointer drag/throw.
- **Animation sequence**: Bodies spawn staggered above viewport bounds → drop & bounce off invisible walls/floor → user grabs & flings objects with realistic angular momentum → physics runner pauses automatically when scrolled out of view.
- **Recommended technology**: **Matter.js** (DOM-synced 2D rigid bodies) or **Rapier (`@dimforge/rapier3d` / `@react-three/rapier`)** (3D WebGL physics).
- **Implementation approach**: Keep real HTML pill/button elements synced to Matter.js bodies via `translate3d(x, y, 0) rotate(angle rad)` so text stays crisp at any zoom and screen-reader accessible!
- **Reusable code example**: See [physics-falling-tags-matter.js](../examples/interactive-objects/physics-falling-tags-matter.js).
- **Customization options**: Gravity strength, restitution (bounciness), wall bounds resize via `ResizeObserver`, "Reset / Shake" accessible button.
- **Performance considerations**: Lazy-load Matter.js/Rapier chunk via `import()`, cap body count (`≤ 25` DOM items), pause simulation off-screen, clamp physics timestep.
- **Mobile fallback**: Reduce body count (`≤ 12`), support touch drag cleanly without blocking vertical page scroll (`touch-action: pan-y` outside grabbed item), or show clean tactile flexbox tag cluster.
- **Reduced-motion alternative**: Render items in a static, neatly wrapped accessible flexbox cluster (zero physics drop or gravity).
- **Reference repositories**: `liabru/matter-js`, `giotiskl/physics-playground`, `pmndrs/react-three-rapier`.

---

## 30. Continuous Section Transition
- **Visual description**: Adjacent sections blend organically without harsh horizontal seam lines—an expanding rounded frame grows edge-to-edge on scroll, or an outgoing hero image morphs cleanly into an inset editorial plate below.
- **Intended purpose**: Eliminate the "stacked webpage boxes" look and make the site feel like one uninterrupted visual stream.
- **Recommended use cases**: Flagship launches, luxury hospitality, architecture, agencies, creative portfolios.
- **Interaction trigger**: Vertical scroll across the section seam (`start: 'top bottom', end: 'top top', scrub: true`).
- **Animation sequence**: Incoming section enters slightly inset (`clip-path: inset(0 4% round 28px)` or `scale: 0.94`) while outgoing section subtly recedes (`scale: 0.96, opacity: 0.75`) → incoming section locks flush to `inset(0 0% round 0px)` at viewport top.
- **Recommended technology**: GSAP `ScrollTrigger` (or `GSAP Flip` for cross-container image handoff) or CSS `animation-timeline: view()`.
- **Implementation approach**: Ensure outgoing sticky hero has `z-index: 1` and incoming seamless panel sits cleanly at `z-index: 2` with matching border-radius morph (`clip-path` avoids repainting rounded masks poorly).
- **Reusable code example**:
  ```js
  gsap.fromTo('.next-chapter', { clipPath: 'inset(0% 4% 0% 4% round 28px)' }, {
    clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
    scrollTrigger: { trigger: '.next-chapter', start: 'top bottom', end: 'top 15%', scrub: true },
  });
  ```
- **Customization options**: Outgoing dim/recede scale, WebGL seam shader (`codrops/SeamTransitions`), curved SVG horizon mask.
- **Performance considerations**: Animate `clip-path` / `transform` only; never animate box-shadow blur radius on full-viewport layers.
- **Mobile fallback**: Smaller initial inset (`2%` with `16px` radius) so content never looks cramped on `375px`.
- **Reduced-motion alternative**: Clean full-bleed static sections with consistent vertical spacing.
- **Reference repositories**: `codrops/SeamTransitions`, `codrops/ScrollBasedLayoutAnimations`, `codrops/ScrollAnimationsGrid`.

---

## Research-Discovered Bonus Patterns (31–35)

### 31. Velocity-Reactive Skew & Inertia Grid
- **Visual description**: Gallery columns or editorial cards gently tilt/skew (`±3–5deg`) or shift opposing columns proportionally to real-time scroll speed, settling smoothly back to crisp `0deg` when scrolling stops.
- **Intended purpose**: Give scrolling physical momentum and tactile responsiveness.
- **Recommended use cases**: Photography archives, fashion lookbooks, creative studios, portfolio work indexes.
- **Interaction trigger**: Scroll velocity (`ScrollTrigger.getVelocity()` or `lenis.velocity`).
- **Animation sequence**: Clamp velocity `skew = clamp(velocity / -350, -5, 5)` → drive `gsap.quickTo(items, 'skewY', { duration: 0.45, ease: 'power3.out' })` → returns naturally to `0` on scroll stop.
- **Recommended technology**: GSAP `ScrollTrigger` + `quickTo` (or `Lenis` velocity callback).
- **Implementation approach**: Clamp tightly (`±4–5deg`) so photography and typography never distort uncomfortably on fast wheel flicks.
- **Reusable code example**:
  ```js
  const setSkew = gsap.quickTo('.vel-card', 'skewY', { duration: 0.45, ease: 'power3.out' });
  ScrollTrigger.create({
    onUpdate: (self) => setSkew(gsap.utils.clamp(-4.5, 4.5, self.getVelocity() / -400)),
  });
  ```
- **Customization options**: Apply to WebGL plane vertex bend instead of CSS `skewY`, or apply opposing Y offset to odd/even grid columns.
- **Performance considerations**: Single `quickTo` batch updating pure `transform`; zero layout shift.
- **Mobile fallback**: Reduce clamp to `±2deg` or disable on touch momentum scroll.
- **Reduced-motion alternative**: Disabled completely (`skewY: 0`).
- **Reference repositories**: `codrops/OnScrollColumnsRows`, `YildizDikme/3D-threejs-spiral-gallery`, `darkroomengineering/lenis`.

### 32. WebGL Fluid & Flowmap Backdrop
- **Visual description**: Subtle painterly liquid or refractive flowmap background responds organically to pointer trails and scroll velocity, lending luminous atmospheric depth behind crisp foreground typography.
- **Intended purpose**: Create unmistakable bespoke visual atmosphere for avant-garde creative portfolios, music/entertainment, or luxury digital experiences.
- **Recommended use cases**: Creative developer portfolios, entertainment/event launches, experiential studios (Level 4).
- **Interaction trigger**: Pointer velocity splats + gentle ambient drift.
- **Animation sequence**: Low-res ping-pong FBO advection/curl/vorticity solver (or OGL mouse flowmap) → composited beneath accessible foreground copy with high-contrast scrim discipline.
- **Recommended technology**: **OGL** (flowmap distortion), **Three.js WebGPU/TSL** (`three/tsl`), or raw WebGL (`PavelDoGreat/WebGL-Fluid-Simulation`).
- **Implementation approach**: Keep simulation grid low-res (`128–256`), throttle/pause when off-screen or tab hidden, and enforce WCAG AA text contrast over every fluid color range!
- **Reusable code example**: See WebGPU/TSL interactive backdrop module [webgpu-tsl-interactive-backdrop.js](../examples/3d-experiences/webgpu-tsl-interactive-backdrop.js).
- **Customization options**: Monochrome silk ink, subtle iridescent refraction, restrained dark graphite ripples.
- **Performance considerations**: Cap DPR (`≤ 1.5`), lazy-load canvas, `aria-hidden="true"`, automatic WebGL 2 fallback.
- **Mobile fallback**: Static pre-rendered editorial gradient/grain texture or lightweight CSS radial sheen.
- **Reduced-motion alternative**: Static frozen poster frame (zero continuous fluid simulation).
- **Reference repositories**: `PavelDoGreat/WebGL-Fluid-Simulation`, `oframe/ogl`, `codrops/ScrollAnimationsGrid`.

### 33. Direction-Aware Hover Overlay
- **Visual description**: Hovering over a gallery or work tile slides an editorial caption overlay in from the exact edge (top, right, bottom, or left) where the user's cursor entered—and sweeps it out toward the exit edge.
- **Intended purpose**: Reward cursor exploration across dense image grids with crisp, physically grounded responsiveness.
- **Recommended use cases**: Photography indexes, agency case-study grids, portfolio archives, architectural catalogs.
- **Interaction trigger**: `pointerenter` / `pointerleave` (fine pointers only).
- **Animation sequence**: Compute normalized entry quadrant via `Math.atan2` → set initial overlay offset `(±100%, 0)` or `(0, ±100%)` immediately → animate to `(0, 0)` in `0.32s power3.out` → animate out toward leave quadrant in `0.25s`.
- **Recommended technology**: Vanilla JS + CSS transforms or GSAP (`overwrite: true`).
- **Implementation approach**: Aspect-normalize `(x - cx) * (h / w)` before `atan2` so tall and wide rectangular cards detect edges accurately.
- **Reusable code example**:
  ```js
  function getEdge(e, el) {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) * (r.height > r.width ? r.width / r.height : 1);
    const y = (e.clientY - r.top - r.height / 2) * (r.width > r.height ? r.height / r.width : 1);
    return ['top', 'right', 'bottom', 'left'][Math.round((Math.atan2(y, x) * (180 / Math.PI) + 180) / 90 + 3) % 4];
  }
  ```
- **Customization options**: Clip-path reveal instead of slide, slight inner image counter-pan.
- **Performance considerations**: Zero idle rAF loops; pure GPU `translate3d`.
- **Mobile fallback**: Render title/metadata cleanly below image (never trap titles inside hover overlays on touch!).
- **Reduced-motion alternative**: Subtle `150ms` opacity fade overlay on hover/focus.
- **Reference repositories**: `codrops/DirectionAwareHoverEffect`, `codrops/DoubleImageHoverEffects`.

### 34. Shared-Element Morph (View Transitions & FLIP)
- **Visual description**: Clicking a thumbnail card in a gallery or product list smoothly expands and glides that exact photograph into the full-bleed hero header of the detail view (and reverses cleanly on Back).
- **Intended purpose**: Maintain continuous spatial context between overview and detail views with near-zero JavaScript overhead.
- **Recommended use cases**: Minimalist photography lightboxes, e-commerce PLPs→PDPs, portfolio case studies, dashboards.
- **Interaction trigger**: Card click / route navigation / lightbox open.
- **Animation sequence**: Assign unique `view-transition-name: item-42` on clicked card + matching target hero → invoke `document.startViewTransition(updateDOM)` → browser smoothly interpolates position, size, and crossfade (`0.38s cubic-bezier(0.22,1,0.36,1)`).
- **Recommended technology**: **CSS View Transitions API** (native!) or **Motion `layoutId`** / **GSAP Flip**.
- **Implementation approach**: Dynamically set `view-transition-name` ONLY on the active clicked element right before transition (and clear after `transition.finished`) to avoid duplicate-name collisions and overhead on large grids.
- **Reusable code example**: See [view-transitions-spa-mpa.js](../examples/page-transitions/view-transitions-spa-mpa.js).
- **Customization options**: Paired caption slide, radius interpolation, custom `::view-transition-old/new` keyframes.
- **Performance considerations**: Compositor-native; automatically falls back to instant state update on older browsers.
- **Mobile fallback**: Identical (feels native-app quality on mobile Safari/Chrome!).
- **Reduced-motion alternative**: Swap spatial morph for a calm `150ms` crossfade via `@media (prefers-reduced-motion: reduce)`.
- **Reference repositories**: `bramus/view-transitions-demos`, `codrops/interlude`, `swup/swup`.

### 35. Procedural Glass / WebGPU Seam Transition
- **Visual description**: High-impact full-screen gallery or chapter transitions where the outgoing visual refracts, splits, or wipes across a procedural TSL/WebGPU shader mesh into the incoming image.
- **Intended purpose**: Serve as an unmistakable flagship creative showcase moment for avant-garde galleries, campaigns, or studios.
- **Recommended use cases**: Experimental portfolios, luxury campaigns, interactive exhibitions, entertainment (Level 4 ONLY).
- **Interaction trigger**: Next/Prev gallery click or chapter transition trigger.
- **Animation sequence**: Capture impact coordinates `uOrigin` → animate `uProgress: 0 → 1` (`0.9s power3.inOut`) displacing procedural shard/refraction UVs and crossfading `uTexFrom` → `uTexTo` → settle cleanly onto crisp resting image.
- **Recommended technology**: **Three.js `three/webgpu` + `three/tsl`** (automatic WebGL 2 fallback) + **GSAP**.
- **Implementation approach**: Pre-compute fracture/seam geometry once at startup; pause canvas loop whenever `uProgress` is at rest (`0` or `1`).
- **Reusable code example**: See WebGPU/TSL shader architecture in [webgpu-tsl-interactive-backdrop.js](../examples/3d-experiences/webgpu-tsl-interactive-backdrop.js).
- **Customization options**: Glass fracture (`cracks.js`), tempered dicing (`dice.js`), liquid wipe, fluted glass refraction.
- **Performance considerations**: Pause renderer between transitions, cap DPR `≤ 1.5–2`, gracefully fall back to CSS `clip-path` wipe if WebGL/WebGPU unavailable.
- **Mobile fallback**: Clean CSS `clip-path` wipe transition (fast, zero GPU crash risk).
- **Reduced-motion alternative**: Simple `200ms` crossfade between crisp photographs.
- **Reference repositories**: `codrops/BreakingGlassTransitions`, `codrops/3DCarousel`, `codrops/ScrollAnimationsGrid`.
