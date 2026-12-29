# Performance Engineering & Core Web Vitals for Interactive Sites

An impressive animation that drops frames, delays Largest Contentful Paint (LCP), causes Cumulative Layout Shift (CLS), or overheats mobile phones is a failed implementation. Visual ambition must ALWAYS stay inside strict performance budgets.

---

## 1. Core Web Vitals & First-Impression Resilience

| Metric | Target | Motion-Specific Engineering Rules |
| :--- | :---: | :--- |
| **LCP** (Largest Contentful Paint) | **≤ 2.5s** *(aim ≤ 1.8s)* | **Never** hide hero H1 or hero imagery behind blocking loading curtains, artificial loading percentages, or `opacity: 0` waiting on JS bundles! Render semantic HTML + matched static fallback imagery immediately (`fetchpriority="high"`), reserve explicit space, and progressively enhance JS/WebGL on top. |
| **INP** (Interaction to Next Paint) | **≤ 200ms** *(aim ≤ 100ms)* | Keep pointer/click/scroll handlers lightweight (`< 8ms`). Avoid synchronous layout thrashing (`getBoundingClientRect()` inside loops—cache via `ResizeObserver`). |
| **CLS** (Cumulative Layout Shift) | **≤ 0.1** *(aim 0.00)* | Declare explicit `width`/`height` or CSS `aspect-ratio` on every `<img>`, `<video>`, and `<canvas>`. Prevent FOUC with `font-display: swap` and never inject dynamic banners above already-visible content. |

### Slow-Load, Immediate-Scroll & Asset-Failure Safety
- Initialize scroll triggers cleanly even if a visitor begins scrolling before fonts, images, or lazy 3D chunks finish loading (`ScrollTrigger.refresh()` after font/image ready).
- Test graceful degradation when WebGL, videos, custom fonts, or external assets fail—navigation and purchasing must remain 100% functional.
- **Measure Before Claiming**: Audit for duplicate libraries, redundant rAF loops, unused dependencies, and off-screen animations before optimizing. Never rewrite clean working code for marginal theoretical gains, and **never fabricate** CWV metrics, FPS readings, or bundle reductions.

---

## 2. Compositor-Only Animation Discipline

- **Animate ONLY GPU-Composited Properties** whenever possible:
  - `transform` (`translate3d`, `scale`, `rotate`), `opacity`, `clip-path`, and restrained `filter`.
- **NEVER animate layout-triggering properties continuously**: `width`, `height`, `top`, `left`, `margin`, `padding`, `border-width`, `font-size`.
  - If an element must appear to resize/reposition across a grid, use the **FLIP technique** (`GSAP Flip`, `Motion layout`, or `Anime.js v4` Auto Layout) which measures once and animates exclusively via `transform`!
- **Disciplined `will-change` Usage**:
  - Do NOT plaster `will-change: transform` onto dozens of static cards (creates bloated GPU texture memory layers and crashes mobile Safari).
  - Apply `will-change` surgically to actively scrubbed hero layers or toggle it right before/after imperative transitions.

---

## 3. Single `requestAnimationFrame` Loop Architecture

Multiple competing `rAF` loops (`Lenis`, `GSAP`, `Three.js`, custom cursors) cause frame drift, double layout reads, and dropped frames.

- **GSAP + Lenis**: Drive `lenis.raf(time * 1000)` inside `gsap.ticker.add(...)` with `gsap.ticker.lagSmoothing(0)`.
- **Multi-Engine (Lenis + Three.js + Anime.js)**: Use a single scheduler such as **Tempus** (`darkroomengineering/tempus`) with explicit priority ordering:
  1. Priority `-1`: Scroll engine update (`Lenis`)
  2. Priority `0`: DOM / timeline updates (`GSAP` / `Anime.js`)
  3. Priority `1`: WebGL / WebGPU render pass (`Three.js`)
- **Idle Stopping**: Custom cursors, magnetic buttons, and spring followers MUST stop scheduling frames once settled (`Math.abs(target - current) < 0.01`).

---

## 4. WebGL, Canvas & Media Optimization

1. **Cap Device Pixel Ratio (DPR)**:
   - Desktop: `Math.min(window.devicePixelRatio, 2)`
   - Mobile / Low-Power: `Math.min(window.devicePixelRatio, 1.5)` (or `1.0` for fluid/post-processing shaders).
2. **Pause Off-Screen & Hidden Tabs**:
   - Attach an `IntersectionObserver` to every `<canvas>`, WebGL stage, physics world, and looping `<video>`—pause rendering completely when `entry.isIntersecting === false` and when `document.hidden === true`.
3. **3D & Asset Compression Budgets**:
   - Models: Draco or Meshopt compressed `.glb`, merged static meshes to minimize draw calls (`< 50` draw calls for hero scenes).
   - Textures: KTX2 / WebP, power-of-two dimensions (`≤ 2048px` desktop, `≤ 1024px` mobile).
   - Images: AVIF/WebP with `srcset` + `sizes`, `loading="lazy"` + `decoding="async"` for below-the-fold media (`loading="eager"` + `fetchpriority="high"` ONLY for hero LCP media).
   - Videos: Muted WebM (VP9/AV1) + H.264 MP4 fallback, compressed (`< 3–6 MB`), explicit `poster` frame, lazy `preload="none"` below the fold.
4. **Code Splitting & Dynamic Imports**:
   - Never bundle `three`, `@react-three/fiber`, `rapier`, `matter-js`, or `lottie-web` into the main route chunk if the interactive module lives below the fold or behind an interaction. Use dynamic `import()` / `React.lazy` + `Suspense` (verified in `ladybug-me/portfolio/src/App.tsx`).

---

## 5. Adaptive Visual Quality & Capability Tiering

Adapt visual fidelity based on **actual browser features, hardware hints, user preferences, AND observed runtime frame times**—never blanket-downgrade every mobile device via UA sniffing (full 4-tier architecture & mobile asset pipeline live in `references/mobile-immersive-experience.md` §4–5; reusable runtime governor in `examples/scroll-animations/adaptive-quality-controller.js`):
- **`high`**: WebGPU/WebGL2 + sustained `< 20ms` frame times → full real-time 3D, dynamic specular highlights + baked GI lightmaps, DPR up to `2.0`.
- **`medium`**: Mid-tier GPU or rolling frame times `20–32ms` → optimized LODs, `≤ 1024px` textures/matcaps, simplified post-processing, DPR `1.25–1.5`.
- **`low`**: Constrained GPU, WebGL unavailable, `saveData: true`, or sustained `> 32ms` → device-sized WebP/AVIF frame sequences, lightweight DOM compositing, or crisp static photography with smooth transitions.
- **`reduced`**: `prefers-reduced-motion: reduce` (live-monitored!) → zero continuous rAF loops, on-demand static views with direct manual controls.

### Proven Production Optimization Techniques (From Inspected Case Studies)
- **Hybrid Baked GI + Real-Time Specular ("Fake Tracing" — *Forged*):** Bake static ambient lighting and color bleed into KTX2 lightmap atlases; compute only crisp real-time specular reflections & highlights on hero surfaces.
- **Off-Thread Decode + Incremental Upload (*Zero*):** Compress 3D meshes with Draco + GPU-compressed KTX2/Basis textures, decode images off-thread (`createImageBitmap`), and upload textures incrementally via `requestIdleCallback` so scrolling never hitches.
- **Device-Specific Frame Sets (*Digantara*):** Serve smaller resolution & frame-count WebP sequences to phones/tablets than desktops instead of forcing mobile browsers to decode 4K desktop sequences.

---

## 6. Mandatory Cleanup, Async Safety & Shared Resource Ownership

Every animated module MUST return a deterministic cleanup/dispose function (or run inside `useGSAP()` / `gsap.context()`):
- **GSAP & SplitText**: `ctx.revert()` and `split.revert()` on resize/unmount; cancel in-flight tweens with monotonic tokens so stale `onComplete` callbacks never commit after rapid clicks or teardown.
- **Lenis & Timers**: `gsap.ticker.remove(tick); lenis.destroy()`; clear BOTH `cancelIdleCallback` AND fallback `clearTimeout` handles plus any pending UI feedback timers.
- **DOM Listeners, Observers & Async Guards**: Use a single `AbortController`, disconnect `IntersectionObserver`/`ResizeObserver`, and check a `disposed` flag immediately after every `await import(...)` or async image/asset load.
- **Three.js / WebGL Ownership**: Dispose ONLY exclusively owned geometries, materials, textures, FBOs, `envRT`, and renderers—never blindly dispose caller-shared scene assets or cached `useGLTF` meshes! Stop rendering immediately once `disposed === true` or when stationary under `prefers-reduced-motion: reduce`.
