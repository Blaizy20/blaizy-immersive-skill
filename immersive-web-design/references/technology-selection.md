# Technology Selection & Framework-Agnostic Matrix

**Core Rule**: Inspect the target project's existing stack first (`package.json`, framework, styling). **Never** install redundant libraries or force every project onto the same stack. Use native web standards first; add specialized libraries only when they demonstrably unlock the chosen Interactivity Level (1–4).

---

## 1. Decision Funnel (Zero-Bloat First)

1. **Can Native CSS handle it cleanly?** (Transitions, hover/focus, `@keyframes`, `clip-path`, `scroll-snap`, CSS Scroll-Driven `scroll()`/`view()`, View Transitions API) → **Use Native CSS (0 KB JS)**.
2. **Is it simple scroll visibility or light imperative motion?** (`IntersectionObserver`, Web Animations API) → **Use Native Browser APIs (0 KB)**.
3. **Already in React/Vue with `motion` / `framer-motion` installed?** → Use **Motion** for layout transitions (`layoutId`), spring gestures, drawers, and moderate `useScroll` parallax.
4. **Need precision scroll choreography, pinning, multi-stage timelines, FLIP across DOM containers, or accessible SplitText?** → Use **GSAP 3.13+** (Core + `ScrollTrigger` + `Flip` + `SplitText` + `Draggable` are now 100% free including commercial use under the Webflow Standard 'No Charge' License; verify terms if reselling a competing visual site-builder).
5. **Need ultra-smooth inertia scroll synchronized with WebGL/ScrollTrigger?** → Add **Lenis** (`MIT`, ~3–5 KB gzipped) synced into GSAP's ticker or **Tempus**—strictly on Level 3–4 editorial/showcase sites, never on dashboards.
6. **Need 2D WebGL distortion or DOM-synced shader planes without full 3D engine overhead?** → Prefer **OGL** (`Unlicense`, ultra-lightweight), **Curtains.js** (`MIT`), or **PixiJS v8** (`MIT`).
7. **Need full 3D product visualization, lighting, PBR materials, exploded views, or WebGPU compute shaders?** → Use **Three.js** (`MIT`, including `WebGPURenderer` + TSL with automatic WebGL 2 fallback) or **React Three Fiber + Drei** (`MIT`) inside React apps (lazy-loaded!).

---

## 2. Comprehensive Technology Evaluation Matrix (27+ Technologies)

### A. Native Browser & CSS Primitives (Zero Dependency)

| Technology | Strengths | Limitations | Perf & Browser Support (2026) | Best Use Cases |
| :--- | :--- | :--- | :--- | :--- |
| **Native CSS Transitions & `@keyframes`** | 0 KB JS; runs on compositor thread for `transform`, `opacity`, `clip-path`, `filter`. | Limited timeline choreography & dynamic velocity physics. | Universal; 60–120fps when compositor-only. | Level 1–2 microinteractions, hover states, navigation underlines, loading pulses. |
| **CSS Scroll-Driven Animations (`scroll()`, `view()`)** | Off-main-thread compositor-driven scrubbing with 0 KB JS! Immune to JS main-thread jank. | No complex pinning choreography or cross-element FLIP; check older Safari `<26` fallback (always progressive-enhance so base state stays visible!). | **Baseline 2026** (Chrome 115+, Safari 26+, Firefox 159+). Wrap in `@supports (animation-timeline: view())`. | Reading progress bars, parallax depth shifts, card entrance scales, sticky header transitions, Level 1–2 sites. |
| **CSS View Transitions API** | Native compositor snapshots for seamless shared-element morphs across SPA states and MPA navigations. | Cross-document MPA support still narrower than SPA; requires careful `view-transition-name` uniqueness. | SPA: **Baseline** (Chrome 111+, Safari 18.2+, Firefox 144+). Graceful instant fallback when unsupported. | Gallery-to-detail hero morphs, route transitions, filter re-layouts, minimalist portfolios. |
| **Web Animations API (WAAPI)** | Native imperative control (`.play()`, `.reverse()`, `.playbackRate`, `finished` promise) on compositor thread. | Verbose for complex multi-target staggers/timelines compared to GSAP or Motion. | Universal modern support; 0 KB. | Dynamic imperative microinteractions, interrupting/reversing transitions, custom utility hooks. |
| **Intersection Observer API** | Async off-main-thread viewport visibility triggers; zero scroll-listener overhead. | Discrete threshold firing (not continuous scrub progress). | Universal; 0 KB. | Triggering once-only reveals, pausing off-screen WebGL/video loops, active nav section tracking. |
| **HTML5 2D Canvas** | Fast bitmap blitting, low memory overhead vs WebGL context limits, crisp Apple-style image sequence scrubbing. | CPU/2D-compositor bound for huge particle counts or 3D shading. | Universal; handle DPR scaling carefully. | Scroll-controlled image sequences (product 360°), lightweight editorial canvas effects, 2D generative backgrounds. |
| **Vanilla JavaScript** | Zero framework lock-in, full lifecycle control, minimal bundle overhead. | Manual state & cleanup discipline required (`AbortController`, `ResizeObserver`). | Universal; fastest startup & INP. | Static/Astro/MPA sites, magnetic buttons, custom cursors, scroll-video scrubbers, glue code. |

### B. Core Animation & Smooth Scroll Libraries

| Technology | Strengths | Limitations | Perf, Bundle & License | Best Use Cases |
| :--- | :--- | :--- | :--- | :--- |
| **GSAP (v3.13+)** | Industry gold standard for precision timelines, easing, `ScrollTrigger`, `Flip`, `SplitText` (rewritten in 3.13 with 50% smaller footprint + built-in accessibility), `ScrollSmoother`, `Draggable`, `MorphSVG`, `gsap.matchMedia()`, `gsap.context()`. | Imperative API (use `@gsap/react` `useGSAP()` in React for safe cleanup). | ~23 KB core (+plugins tree-shaken). **Standard 'No Charge' License** (all bonus plugins free via Webflow for standard commercial/personal web projects; check terms for competing site builders). | Level 2–4 pinned storytelling, complex multi-act choreography, horizontal scroll galleries, FLIP layouts, split text, SVG morphing. |
| **ScrollTrigger (GSAP)** | Pinning, scrubbed timelines, snap points, velocity tracking, `matchMedia()` responsive teardown, `ScrollTrigger.refresh()`. | Can miscalculate triggers if images/fonts load after init without `refresh()`. | Tree-shakable GSAP plugin; pairs seamlessly with Lenis. | All Level 3–4 scroll choreography, continuous cross-section object journeys. |
| **Motion (formerly Framer Motion)** | Declarative React (`motion/react`), Vue (`motion-v`), and Vanilla JS (`motion`) APIs; hybrid WAAPI + `ScrollTimeline` + JS spring engine; unmatched `layoutId` shared-element animations and `AnimatePresence`. | Complex multi-act pinned scroll timelines are less ergonomic than GSAP ScrollTrigger. | ~4 KB (`motion/mini`) to ~34 KB full React. **MIT**. | React/Next.js apps, SaaS UI, drawers/modals, spring gestures, sticky cursors, Level 1–3 UI motion. |
| **Anime.js (v4)** | Lightweight modular JS engine; v4 brings native Auto Layout engine, `createDraggable()`, `createMotionPath()`, SVG/DOM/JS object animation, clean ES modules. | Smaller ecosystem of scroll-pinning recipes than GSAP ScrollTrigger. | Lightweight modular ESM. **MIT**. | Creative JS/SVG animations, staggered grids, lightweight interactive experiences, studios using Darkroom/Satus stack. |
| **Lenis** | Smooth momentum scrolling while preserving native scrollbar, `position: sticky`, accessibility, and browser gestures; clean React/Vue bindings; syncs cleanly with GSAP & WebGL. | Never use on data dashboards or dense utility apps; mark nested scroll containers with `data-lenis-prevent`. | ~3–5 KB gzipped. **MIT** (`darkroomengineering/lenis`). | Level 3–4 editorial, agency, luxury product launch, and WebGL-synced scroll experiences. |
| **Tempus** | Single centralized `requestAnimationFrame` coordinator with priority ordering and FPS throttling—eliminates competing rAF loops between Lenis, GSAP, Anime.js, and Three.js. | Unnecessary if you only run GSAP (which has `gsap.ticker`) or R3F (`useFrame`). | Tiny (<2 KB). **MIT** (`darkroomengineering/tempus`). | Multi-engine creative sites combining Lenis + Three.js + DOM animation. |

### C. 3D, WebGL, WebGPU & Shader Engines

| Technology | Strengths | Limitations | Perf, Bundle & License | Best Use Cases |
| :--- | :--- | :--- | :--- | :--- |
| **Three.js (WebGL2 & WebGPU/TSL)** | Unmatched 3D ecosystem: PBR materials, HDRI lighting, GLTF/Draco/KTX2 loaders, OrbitControls, post-processing, and modern `WebGPURenderer` + **TSL** (JS/TS node shaders compiling to WGSL or automatic WebGL 2 fallback). | ~150+ KB gzipped; requires manual GPU resource disposal (`geometry`/`material`/`texture`) and DPR/mobile budgeting. | Always dynamically import (`import()`). **MIT**. | Level 4 product showcases, 3D configurators, exploded views, scroll-driven 3D cameras, interactive worlds. |
| **React Three Fiber (R3F)** | Declarative React reconciler for Three.js with automatic lifecycle disposal on unmount, pointer raycasting events, and reactive state integration. | React-only; never trigger React `setState` inside `useFrame` (mutate refs directly for 60fps). | React + Three.js ecosystem. **MIT**. | React/Next.js 3D product stages, interactive 3D portfolios, DOM-synced 3D via `@14islands/r3f-scroll-rig`. |
| **React Three Drei** | Production-tested R3F abstractions: `Environment`, `ContactShadows`, `MeshTransmissionMaterial`, `Float`, `ScrollControls`, `Html`, `useGLTF`, `Center`, `Bounds`. | Easy to over-bundle if importing everything without tree-shaking; audit shader cost on mobile. | Tree-shakable helpers. **MIT**. | Rapidly building studio-lit R3F product viewers, transmission glass, floating ambient rigs. |
| **WebGL (Raw) & GLSL** | Maximum control and minimal bundle size for bespoke full-screen fragment effects and Navier-Stokes fluids. | High boilerplate for cameras, lighting, and PBR materials. | 0 KB runtime overhead. | Custom full-screen fluid simulations (`PavelDoGreat`), bespoke shader backdrops, ultra-light creative experiments. |
| **WebGPU & TSL** | Compute shaders (100k+ GPU particles/simulations), lower CPU draw-call overhead, type-safe node shaders via Three.js TSL. Supported across Chrome, Safari, and Firefox (~85–90% global reach). | Edge-case hardware still lacks native WebGPU—always feature-detect (`navigator.gpu`) or use Three.js `WebGPURenderer` automatic WebGL 2 fallback. | Production-ready via Three.js `three/webgpu` + `three/tsl`. | Next-gen GPU particle systems, procedural glass/refraction transitions, compute-driven creative visuals. |
| **OGL** | Minimal, zero-dependency, low-overhead WebGL library with clean math, meshes, post-processing, flowmaps, and GPGPU primitives. | Smaller high-level PBR/loader ecosystem than Three.js. | Very small (~20–30 KB). **Unlicense**. | WebGL image distortion galleries, mouse flowmaps, liquid hover effects, fast creative portfolios. |
| **PixiJS (v8)** | Blazing-fast 2D WebGL & WebGPU renderer with displacement filters, sprite batching, masks, and mesh planes. | Not a full 3D PBR scene engine. | Moderate (~60–100 KB modular). **MIT**. | Interactive 2D image-distortion galleries, rich canvas micro-experiences, editorial visualizers. |
| **Curtains.js** | Maps DOM `<img>`/`<video>` elements directly onto WebGL planes synced to scroll with custom vertex/fragment shaders. | Older architecture than R3F scroll-rig or Three.js WebGPU, though still rock-solid for vanilla DOM-to-WebGL planes. | Lightweight (~20 KB). **MIT**. | Vanilla JS editorial sites needing scroll-velocity-bent images and hover displacement ripples. |
| **Spline (`@splinetool/react-spline`)** | Visual 3D design tool with rapid scene creation, built-in events, and easy embed component. | Heavier runtime payload, less granular shader/disposal/LCP control than raw Three.js/R3F; watch mobile frame rates. | Lazy-load strictly; verify scene file size (<2–3 MB). **MIT** wrapper (Spline platform terms apply). | Rapid 3D brand illustrations, marketing accents when custom Three.js engineering isn't justified. |

### D. Page Transitions, Vector Motion, Sliders & Physics

| Technology | Strengths | Limitations | Perf, Bundle & License | Best Use Cases |
| :--- | :--- | :--- | :--- | :--- |
| **Barba.js** | Smooth SPA-like page transitions for multi-page server-rendered sites with lifecycle hooks (`leave`/`enter`/`once`) and route-specific rules. | Requires careful cleanup & re-init of scripts, ScrollTriggers, and focus/ARIA announcements per page. | Small (~7 KB). **MIT**. | Static/MPA editorial, agency, and portfolio websites without an SPA framework. |
| **Swup** | Extensible MPA page transition engine with strong plugin ecosystem (A11y plugin, Preload, Head, Scroll) and native View Transitions support. | Same MPA re-initialization discipline required. | Small (~6 KB). **MIT**. | Server-rendered / Astro / CMS sites needing reliable accessible transitions. |
| **Rive (`@rive-app/react-canvas`)** | Compact binary vector animations with **interactive state machines** (reacts to hover, click, scroll progress, cursor X/Y at 60fps). | Requires authoring `.riv` files in Rive Editor. | Very small `.riv` payloads + lightweight WASM/Canvas runtime. **MIT** runtime. | Interactive icons, mascot/character UI feedback, stateful SaaS explainers, tactile loading animations. |
| **Lottie (`lottie-web`)** | Plays exported After Effects JSON animations (SVG/Canvas/HTML renderers). | Complex AE files produce bloated JSON and heavy SVG DOM nodes; prefers `canvas` renderer for complex vectors; lacks Rive's native state-machine interactivity. | Medium (~50–70 KB; consider `lottie_light`). **MIT**. | Pre-authored brand icon bursts, micro-illustrations, onboarding sequences. |
| **Swiper.js** | Battle-tested touch/pointer carousel with hardware-accelerated effects (`cards`, `creative`, `coverflow`), virtual slides, keyboard & ARIA a11y module. | Don't use it when simple CSS `scroll-snap-type` already solves a basic horizontal strip! | Modular imports (`swiper/modules`). **MIT**. | Complex mobile-first e-commerce product galleries, card stacks, creative slider showcases. |
| **Matter.js** | Full 2D rigid-body physics (gravity, collisions, constraints, mouse drag/throw) in pure JavaScript. | Syncing DOM boxes to physics bodies requires careful `ResizeObserver` & `transform` updates; pause when off-screen! | ~30 KB gzipped. **MIT**. | Playful falling tag/badge interactive sections, draggable physics stickers, agency footer toys. |
| **Rapier (`@dimforge/rapier3d` / `react-three-rapier`)** | Ultra-fast Rust/WASM 2D & 3D physics engine with deterministic collision detection and R3F integration. | WASM binary payload (~300 KB–1 MB); always lazy-load and justify visually. | High runtime performance; lazy-load WASM. **Apache-2.0** (Rapier) / **MIT** (`react-three-rapier`). | Level 4 interactive 3D physics playgrounds, falling 3D objects, tactile spatial portfolios. |

---

## 3. Framework Adaptation, SSR & Component Lifecycle Safety

Component-based apps (React, Next.js, Vue, Svelte, Astro) mount, double-mount in dev StrictMode, route-transition, and unmount continuously. Every reusable motion or 3D module MUST honor:
- **SSR Compatibility**: Never access `window`, `document`, `navigator`, or `matchMedia` at module top-level or during server rendering—guard with `typeof window !== 'undefined'` or run strictly inside `useEffect` / `onMounted`.
- **Dev StrictMode & Repeated Init Safety**: Make every initializer idempotent and return a deterministic cleanup function that kills GSAP contexts/ScrollTriggers (`ctx.revert()`), aborts listeners (`AbortController`), disconnects `ResizeObserver` / `IntersectionObserver`, cancels `rAF`/`setTimeout`/`requestIdleCallback`, and flips a `disposed` flag guarding pending async imports (`await import(...)`) or asset loads.
- **Shared Resource Ownership**: Dispose ONLY GPU geometries, materials, textures, and render targets exclusively owned by the component—clone shared `useGLTF` scenes/materials before mutating or disposing!
- **Route Transitions & Back/Forward Scroll Restoration**: Clean up active ScrollTriggers/pinned spacers on route leave and call `ScrollTrigger.refresh()` after new route content and restored scroll positions settle.
- **Framework Bindings**:
  - **Next.js (App Router) / React**: Isolate animated islands in `'use client'` leaf components; wrap GSAP in `useGSAP()`; lazy-load 3D/physics via `next/dynamic({ ssr: false })` over a matched LCP poster.
  - **Astro**: Keep pages zero-JS by default; hydrate below-the-fold showcases with `client:visible`; pair `ClientRouter` with clean teardown (`astro:before-swap` / `astro:page-load`).
  - **Vue / Nuxt**: Run GSAP inside `onMounted` (`gsap.context()`) and revert cleanly in `onUnmounted`.
  - **Vanilla HTML / CSS / JS**: Prefer native CSS Scroll-Driven Animations + View Transitions + modular ESM with explicit `destroy()`.

---

## 4. Existing Project Integration Mode *(Established Apps & Production Codebases)*

Activate this mode automatically whenever upgrading an **existing functional application** (production storefront, SaaS app, school/enterprise system, or client repo) rather than starting a greenfield demo:

1. **Map Live Systems Before Touching Styles**: Inspect existing framework conventions, routing, auth/authorization flows, API request/response contracts, database-backed queries, state management, form validation, business calculations, product inventory/pricing sources, and existing test suites.
2. **Hard Functional Preservation Rules**:
   - **Preserve** established functional behavior, routes, auth guards, API contracts, form submissions, business logic, database integration, and authoritative product/inventory data.
   - **Reuse** existing state stores, hooks, and component interfaces—never silently replace live data or working API calls with hardcoded mock data.
   - **Avoid** unrequested framework migrations, unrelated module rewrites, or destructive refactoring.
3. **Incremental Enhancement First**: Prefer surgical visual, typographic, and motion upgrades layered cleanly onto working components; run existing automated tests and verify core user journeys after visual changes.
