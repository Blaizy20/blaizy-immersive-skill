# Frontend Implementation Plan

Use this template during **STEP 7–8** to translate the Creative Brief and Animation Storyboard into an actionable, architecture-aligned engineering plan without adding unnecessary dependencies.

## 1. Existing Workspace Assessment

- **Framework & Router**: `[e.g., Next.js App Router / Astro / Vite + React / Vue / Vanilla HTML+JS]`
- **Styling Approach**: `[e.g., Tailwind CSS v4 / CSS Modules / Vanilla CSS / SCSS]`
- **Already Installed Motion / Graphics Libraries**: `[List from package.json — prefer reusing these first]`
- **Proposed New Dependencies (Strictly Justified)**:
  - `[Package name]` — `[Exact purpose, gzipped budget, license, why native CSS/WAAPI is insufficient]`
  - *(Write "None — native CSS + WAAPI / existing stack is sufficient" whenever true.)*

---

## 2. Architecture & File Breakdown

| File / Module | Responsibility | Dependencies | Cleanup / Lifecycle |
| :--- | :--- | :--- | :--- |
| `src/styles/tokens.css` | Typography scale, OKLCH/hex palette, spacing, motion curves, reduced-motion tokens | Native CSS | Static |
| `src/lib/motion.ts` | Shared easing constants, `prefersReducedMotion()` helper, optional single-rAF Lenis+GSAP bridge | `gsap` / `lenis` *(if Level 3+)* | `destroy()` on teardown |
| `src/components/Hero.*` | Above-the-fold composition, immediate LCP asset, entry choreography | CSS / GSAP / Motion | `gsap.context().revert()` |
| `src/components/StorySection.*` | Pinned/scrubbed narrative or CSS scroll-driven sequence with `gsap.matchMedia()` breakpoints | `ScrollTrigger` or CSS | Reverts on breakpoint change |
| `src/components/InteractiveStage.*` | Lazy-loaded 3D / Canvas / interactive showcase with IntersectionObserver pause | `three` / `ogl` / Canvas *(if Level 4)* | Full GPU disposal + `webglcontextlost` |

---

## 3. Progressive Enhancement Layers

1. **Layer 0 — Semantic HTML & Core CSS**: Page is 100% readable, navigable, and convertible with zero JS animations (SEO & LCP safe).
2. **Layer 1 — Responsive Layout & Visual Tokens**: Typographic hierarchy, editorial grid, contrast-safe surfaces, fluid sizing (`clamp()`).
3. **Layer 2 — Accessible Microinteractions**: CSS transitions, `:focus-visible`, hover states gated behind `@media (hover: hover)`.
4. **Layer 3 — Scroll Choreography**: Wrapped in `gsap.matchMedia()` / `@media (prefers-reduced-motion: no-preference)` with desktop vs. mobile tracks.
5. **Layer 4 — GPU / WebGL / Physics Enhancement** *(only if selected)*: Dynamically imported, DPR-capped, paused offscreen, paired with static poster fallback.

---

## 4. Asset & Media Preparation Checklist

- `[ ]` Hero image preloaded (`<link rel="preload">` / `fetchpriority="high"`), AVIF/WebP formats, explicit dimensions.
- `[ ]` Videos encoded with frequent keyframes (if scroll-scrubbed), muted + `playsinline`, lightweight poster frame, WebM + MP4 fallback.
- `[ ]` 3D models (`.glb`) compressed with Draco/Meshopt, textures resized (`≤ 2048px` desktop / `≤ 1024px` mobile) and KTX2/WebP compressed, total scene payload budgeted (`< 3–5 MB` target).
- `[ ]` Custom fonts subsetted with `font-display: swap` and metric-adjusted fallback.

---

## 5. Verification Plan

1. **Static / Build Check**: Typecheck, lint, production bundle size inspection (verify dynamic chunks for any 3D/physics code).
2. **Desktop & Mobile Visual Walkthrough**: Verify scroll continuity, pin entry/exit seams, typography legibility, and zero layout shifts.
3. **Reduced-Motion Emulation**: Verify instant readability and clean static/fade fallback under `prefers-reduced-motion: reduce`.
4. **Keyboard & Focus Walkthrough**: Tab through full page, drawers, tabs, and interactive widgets.
5. **Performance Profiling**: Check 60fps frame pacing during scroll, confirm zero WebGL/listener leaks on route navigation.
