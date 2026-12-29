# Mobile-First Immersive Art Direction, Touch Intelligence & Adaptive Quality

Mobile is a **first-class creative medium**, not a shrunk or stripped-down desktop fallback. A visitor on a `390×844` phone scrolling with one thumb should experience the same curiosity, emotional pacing, signature product reveal, and commercial clarity as a visitor on a `1920×1080` monitor—expressed natively through portrait proportions, touch ergonomics, and adaptive graphical budgets.

---

## 1. Independent Multi-Viewport Composition Planning

For substantial `Expressive`, `Immersive`, or `Experimental` builds, conceptualize **four viewport behaviors independently** before writing layout or camera code:

| Viewport Mode | Spatial Composition Strategy | Camera / Object Framing | Control & Navigation Placement |
| :--- | :--- | :--- | :--- |
| **Desktop (`1280px–1920px+`)** | Wide asymmetric stages, split editorial spreads, multi-plane lateral depth, horizontal-to-vertical rhythm. | Telephoto framing (`22°–40°`), horizontal migration across optical safe zones (left/right/center). | Minimal top header, subtle side rails, optional contextual hover/pointer tools. |
| **Tablet (`768px–1024px`)** | Balanced 2-column or focused vertical chapters; avoid half-crushed 12-column desktop grids or awkward orphan cards. | Medium framing distance; comfortable tap targets beside visuals. | Top header + touch-friendly segmented tabs or compact drawer. |
| **Mobile Portrait (`320px–430px`)** | **Vertical theater**: persistent product centered cleanly in dedicated vertical window; typography **above and below** the object (never fighting horizontally beside it!). | Slightly wider portrait FOV (`+6°–10°`) or pulled-back camera distance so products never crop horizontally; bottom-entry reveals and vertical assembly axes. | One-thumb bottom zones (bottom sheets, sticky purchase bars respecting `env(safe-area-inset-bottom)`), compact top bar. |
| **Mobile Landscape (`max-height: 500px`)** | Short vertical height breaks tall pinned stacks! Switch gracefully to clean side-by-side 50/50 split (product left, concise text right) and unpin tall traps. | Lower vertical offset, compact padding so headline + object + CTA stay visible without awkward clipping. | Compact single-row header; collapse decorative progress rails. |

**Anti-Gating Rule (Learned from *The Spark* & *Zero*):** Never lock mobile visitors behind a *"Please view on desktop"* wall or mandatory interactive puzzle gate on commercial, SaaS, hospitality, or product sites. Reserve desktop-only gating strictly for non-commercial experimental art films where hardware limits truly prevent rendering—and even then offer an editorial summary or video preview so mobile visitors aren't stranded.

---

## 2. Portrait Scroll Choreography Techniques

Design portrait scrolling so **one thumb moving naturally down the glass** orchestrates clear visual discovery:

- **Centered Persistent Subject:** Anchor the product, bottle, architectural elevation, or UI device cleanly along the vertical axis while environments, lighting, and concise editorial beats pass above and below it (verified in *Kinza*'s phone layout: flavor name above can, flavor stops within thumb reach, vertical gestures still scroll the page).
- **Bottom-Entry & Vertical Assembly:** Instead of wide horizontal spreads that clip off `360px` edges, bring objects up from the bottom edge, stack exploded components vertically along Y, and transition between chapters via vertical curtains or background luminance shifts.
- **Dynamic Viewport & Chrome Hygiene:**
  - Always use `100svh` for above-the-fold hero layouts (prevents mobile URL-bar jump) and `100dvh` for full-screen drawers/modals.
  - Honor safe areas (`padding-bottom: calc(1rem + env(safe-area-inset-bottom))`) on sticky purchase bars and bottom sheets so iOS home indicators never cover CTAs.
  - Reserve explicit top/bottom clearance around sticky headers and purchase bars so focal objects and specs never slide underneath fixed chrome.
  - Handle **orientation flips**, **browser text zoom (`125%–200%`)**, and **virtual keyboard appearance** (forms and search inputs must scroll cleanly into view without sticky bars crushing input fields).
- **Shorter Mobile Scroll Travel:** Condense desktop scroll distances (`50%–65%` of desktop pixel span) so portrait thumb scrolling feels lively and responsive without endless swiping.

---

## 3. Touch & Gesture Intelligence (Mouse ↔ Touch Parity)

Never leave hover-only features inaccessible on phones, and **never hijack vertical scrolling**:

| Desktop Pointer Pattern | Intentional Mobile Touch Equivalent | Gesture Safety & Discoverability Rule |
| :--- | :--- | :--- |
| **Hover Preview / Swap** | **Tap-to-Preview** or horizontal swipe strip | Keep price, title & CTA visible without tapping; show active indicator. |
| **Mouse Magnifier / Loupe** | **Tap-to-Inspect** + selectable material pins | Allow tapping anywhere on macro plate plus numbered focus pills & arrow keys. |
| **360° Product Rotation** | **Horizontal-only drag** (`touch-action: pan-y`) | Lock rotation strictly to horizontal intent (`abs(dx) > abs(dy)`); vertical swipes ALWAYS scroll the page! |
| **Hover-Revealed Annotations** | **Selectable Touch Hotspots** (`≥ 44×44px`) | Show subtle pulsing/numbered pins opening concise non-overlapping detail cards. |
| **Cursor-Reactive Lighting** | **Deliberate Touch Scrub / Scroll-Driven Light** | Drive light angle smoothly from vertical scroll progress or gentle tap; never require continuous finger holding. |
| **Side Configurator Panel** | **Accessible Mobile Bottom Sheet / Drawer** | Dismiss via backdrop tap, close button, or `Escape`; trap focus and restore trigger focus. |

**Three Non-Negotiable Touch Rules:**
1. **Preserve Native Vertical Scroll:** Visitors MUST always be able to scroll past 3D canvases, interactive viewers, galleries, and configurators smoothly (`touch-action: pan-y` on horizontal drag targets; `enableZoom={false}` on OrbitControls).
2. **Make Gestures Discoverable:** Pair drag/scrub surfaces with subtle visual cues, explicit Prev/Next buttons, or range sliders—never hide essential content behind invisible gestures.
3. **Zero Mandatory Multi-Finger Gestures & Full Keyboard Parity:** Never require pinch-zoom or two-finger drag for core product exploration; ensure every touch control works via keyboard (`Tab`, arrows, `Enter`/`Space`).

---

## 4. Adaptive Visual Quality Architecture (4 Capability Tiers)

Do **not** classify every mobile phone as low-end (modern mobile GPUs handle streamlined Three.js at 60fps, as demonstrated in *Aether 1*, *Kinza*, and *Tabasco*), and **never rely solely on User-Agent strings**. Combine feature detection (`WebGPU`/`WebGL2`, `deviceMemory`, `hardwareConcurrency`, `saveData`, `prefers-reduced-motion`) with **real-time rolling frame-time monitoring** (verified in *Zero* and *Forged*):

| Tier | Classification Signals | Visual & Rendering Strategy |
| :--- | :--- | :--- |
| **HIGH** | Desktop or flagship mobile GPU · `WebGPU`/`WebGL2` · sustained `< 20ms` frame time · no Save-Data/reduced-motion | Full real-time 3D/WebGL/WebGPU, PBR or hybrid baked-GI + specular ("fake tracing"), crisp shadows/reflections, DPR up to `2.0`, rich coordinated camera choreography. |
| **MEDIUM** | Mid-tier mobile/laptop or rolling frame times `20–32ms` | Optimized mesh LOD, reduced texture resolution (`≤ 1024px`), baked lightmaps/matcaps instead of live multi-light shadows, reduced particle counts, disabled heavy post-processing bloom/DOF, adaptive DPR (`1.25–1.5`). |
| **LOW** | Constrained GPU, WebGL unavailable, `saveData: true`, or sustained `> 32ms` frame times | Device-tailored WebP/AVIF **frame-by-frame image sequences** (verified in *Digantara*), lightweight CSS/DOM compositing, crisp studio photography with clean colorway wipes and static-photo fallback (verified in *Kinza*). |
| **REDUCED MOTION** | `prefers-reduced-motion: reduce` *(live-monitored for mid-session changes!)* | Zero continuous rAF loops, zero scroll-triggered spatial swoops; crisp static compositions with instant user-controlled view buttons (`Dial / Profile / Calibre`), direct product facts, and full commerce/navigation parity. |

- **Battery & Thermal Hygiene:** Suspend off-screen rendering (`IntersectionObserver`), pause hidden tabs (`document.hidden`), and stop rAF loops automatically whenever a scene settles statically!

---

## 5. Mobile Asset Optimization Pipeline

Avoid shipping full desktop payloads to mobile networks and mobile GPU VRAM:
- **Responsive Crops & Modern Formats:** Use `<picture>` with portrait crops (`4:5` / `9:16`) for mobile + `srcset`/`sizes` serving AVIF/WebP with JPEG fallback; `fetchpriority="high"` strictly on the LCP hero asset.
- **Device-Specific Sequences & Videos:** Follow *Digantara*'s proven rule—export separate frame counts and resolutions for desktop vs. tablet vs. mobile (e.g., 180–300 frames at 1280px desktop vs. 90–140 frames at 720px mobile in compressed WebP), with bounded decode concurrency (`≤ 6` in flight) and sliding-window eviction for long sequences.
- **3D Compression & Off-Thread Decoding:** Compress meshes with **Draco / Meshopt**, textures with **KTX2 / Basis Universal (ETC1S / UASTC)** (as *Zero* used to cut 1.5 GB of raw production assets down to `< 10 MB`), decode bitmaps off the main thread via `createImageBitmap`, and spread GPU uploads across `requestIdleCallback` so scrolling never hitches.
- **Meaningful First Paint & Failure Recovery:** Always render semantic copy and a matched static poster immediately while interactive/3D chunks stream lazily; recover gracefully from broken URLs or WebGL context loss.

---

## 6. Honest Mobile & Cross-Engine Validation

Validate across representative widths (**`320px`** narrow resilience, **`360px`**, **`390px`**, **`430px`**, **`768px`**, **`1024px`**, **`1366px`**, **`1440px`**, **`1920px`**) in both **portrait and landscape** across **Chromium, WebKit, and Firefox** whenever available:
- Test touch scrolling past canvases, fast/reverse scroll flicks, interrupted interactions, variant changes, sticky bars, modals, orientation changes, WebGL-off fallback, throttled/missing assets, and reduced motion.
- **Strict Honesty Rule:** Clearly distinguish **desktop viewport emulation** from **physical iOS/Android hardware testing**—never claim physical mobile device verification based solely on resizing a desktop browser!
