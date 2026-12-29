# Scroll Interaction Modes, Gesture Recognition, Scene Choreography & Viewport Presentation (v4.4.2)

**Core Interaction Principle**: For cinematic product storytelling, **the visitor controls WHEN an important transition begins; independent time-based choreography controls HOW it is performed**. Do not force visitors to manually rotate a mouse wheel through every frame of a dramatic camera transition, and never let scrubbed progress strand the interface halfway between two unreadable states. Equally, never force gesture-based scene navigation onto dashboards, forms, documentation, or conventional shopping sections.

---

## 1. Five Distinct Scroll Interaction Modes (Never Force One Globally)

| Mode | Control Architecture | Ideal Use Cases | Avoid When… |
| :--- | :--- | :--- | :--- |
| **Mode A — Native Scrolling** | Standard browser scroll untouched; optional subtle CSS reveals. | Shopping/PDP panels, forms, dashboards, documentation, long reading, footers, utility UI. | Never replace unless choreographed storytelling demonstrably elevates comprehension. |
| **Mode B — Continuous Scrubbing** | Direct 1:1 linkage between pointer/scroll input and physical state; every intermediate state is meaningful. | 360° product rotation, mechanical assembly exploration, before-and-after textile comparisons, continuous spatial panning. | Multi-scene cinematic camera transitions where stopping at `45%` leaves conflicting headlines or incomplete lighting. |
| **Mode C — Scroll-Triggered Independent Animation** | Crossing an explicit scroll threshold fires an **independent, time-based animation** that plays to completion even if scrolling stops immediately. | Hero transformations, feature introductions, environmental shifts, narrative reveals inside a scrolling page. | Visitors expect manual 1:1 reverse-scrub control over every millimeter. |
| **Mode D — Gesture-Based Scene Navigation** | Intelligent gesture recognizer interprets one intentional wheel/trackpad/swipe/key gesture and plays a complete, sequenced time-based transition between stable resting scenes. | Full-viewport product launches, fashion lookbooks, cinematic chapters, feature-by-feature storytelling. | Long articles, product grids, checkout flows, or task-heavy software interfaces. |
| **Mode E — Hybrid Scrolling** | Combines **Mode D** (cinematic opening & chapters) with **Mode B** (protected in-scene direct manipulation) and **Mode A** (full native scrolling released cleanly for shopping, specs & footer). | Flagship commercial launches uniting memorable storytelling with serious e-commerce usability. | Switching modes abruptly without clear spatial cues or boundary release. |

*Note: Adding extra scrub smoothing or easing to a Mode B scrubbed transition does **not** fix mid-transition suspension—switch to Mode C or Mode D when transitions need guaranteed choreographed completion.*

---

## 2. Intelligent Gesture Recognition & Adaptive Velocity Timing

A single physical wheel flick or trackpad swipe fires dozens of raw `wheel` events plus decaying OS momentum. Never treat every raw `wheel` event as a scene change, and never stack competing scroll smoothers (`Lenis`), wheel hijacks, and snap loops.

### Gesture Normalization & Inertial Tail Absorption
1. **Normalize Input**: Convert `deltaMode === 1` (`×32px`) and `deltaMode === 2` (`×600px`) into pixels; ignore gestures where horizontal motion dominates (`|deltaX| > |deltaY| * 1.15`) or events inside `[data-gesture-ignore]`, form controls, sliders, or open modals.
2. **Accumulate Deliberate Intent**: Require a clear movement threshold (e.g., `~42px` accumulated within a `150ms` window) so tiny jitters never jump scenes while slow deliberate scrolling still registers promptly.
3. **Absorb Residual Trackpad Momentum**: Lock same-direction inertial decay after firing a transition until input goes silent (`~150ms`) OR a genuine new impulse spike arrives (`|delta| >= prev * 1.45`)—preventing one strong flick from skipping 3 scenes without imposing sluggish multi-second cooldowns.
4. **Smooth Reverse Interruption**: A deliberate opposite-direction gesture mid-transition cancels the active timeline from its **live interpolated state** (zero teleporting!) and smoothly redirects back.
5. **Touch & Mobile Vertical Swipes**: Detect deliberate vertical swipe distance (`≥ 42px` or fast flick `≥ 24px` at `≥ 0.35 px/ms`) strictly when vertical dominance holds (`|dy| > |dx| * 1.3`); never hijack horizontal cloth/slider drags or native touch scrolling inside released sections!
6. **Boundary Release & Full Keyboard Parity**: Always release boundaries cleanly (Scene 0 up; native-scroll entry/exit at final shopping section) and support `ArrowUp/Down`, `PageUp/Down`, `Home/End`, direct chapter buttons, URL `#hash` sync, and instant `0ms` reduced-motion cuts.

### Velocity-Aware Duration Calibration *(Weighted Editorial Baseline — Tune Visually)*
Select transition duration **once at gesture onset** (never jittering mid-flight), favoring calm, weighted deceleration over twitchy whip-fast movement:
- **Slow deliberate navigation**: `1050–1250ms` · **Normal mouse wheel**: `880–1040ms` · **Fast deliberate flick**: `700–820ms` · **Touch swipe**: `680–920ms` · **Direct chapter / keyboard jump**: `640–780ms` · **Reduced motion**: `0ms` (instant).

---

## 3. Authoritative Scene-State & Sequenced Transition Choreography

Use a **single finite-state source of truth** (`currentScene`, `targetScene`, `direction`, `isTransitioning`, `nativeReleased`) with GSAP timelines (or WAAPI) sequencing layers rather than moving everything in lockstep:
- **`0% – 24%`**: Outgoing typography, inspection pins, and HUD clear out cleanly (`pointer-events: none` immediately so text never overlaps incoming content).
- **`10% – 82%`**: Coordinated primary camera move, lighting polarity change, material/cloth transition, or depth-push plays with weighted easing (`power3.inOut`)—independent of continued scrolling!
- **`64% – 100%`**: Incoming typography, controls, and active indicators arrive cleanly into a balanced, readable resting composition.
- **Anti-Ghosting & No Edge Duplication**: Never slice unrelated garments in half with vertical `clip-path` wipes, and never use mirror-repeat UVs when shifting studio photography laterally (extend seamless backdrop tone/wall instead!).

*(Zero-dependency blueprints: [examples/scroll-animations/cinematic-scene-navigator.js](../examples/scroll-animations/cinematic-scene-navigator.js) for Mode D/E gesture scenes, [examples/page-transitions/scene-transition-choreographer.js](../examples/page-transitions/scene-transition-choreographer.js) for 6-family transition choreography, and [examples/scroll-animations/discrete-chapter-settler.js](../examples/scroll-animations/discrete-chapter-settler.js) for interior Mode B/C scroll settling.)*

---

## 3.5 Scene Transition Choreography Vocabulary & Selection Intelligence

Do not rely exclusively on identical fade-in/fade-out crossfades across every scene—and do **not** randomly alternate unrelated effects just for novelty. Establish a **restrained, coherent transition language** using 2–3 complementary families selected by narrative relationship, brand identity, interaction frequency, and device budget:

| Transition Family | Visual Mechanism | Best Narrative Fit |
| :--- | :--- | :--- |
| **A. Directional Curtain Wipe** | Solid brand-pigment panel sweeps from entry edge (`translate3d`, `-2px` oversized bleed) → swaps scene at `100%` cover → exits opposite edge (reverses on backward navigation). | Major chapter shifts & bold garment/environment pivots where clean concealment elevates dramatic reveal. |
| **B. Cover & Retract** | Panel enters to `100%` coverage → swaps scene → retracts cleanly back toward entry edge. | Compact route changes or alternating editorial sheets where directional pull-back feels tactile. |
| **C. Expanding Rectangle / Square** | Expands from an intentional origin (thumbnail, CTA, detail, brand mark, or center) to full viewport → swaps → exits/reveals. | Card-to-detail dives, lookbook focus entries, architectural index transitions. |
| **D. Staggered Panel Wipe** | 3–5 strips enter with tight `~30ms` stagger → swap while covered → exit cleanly. | Expressive editorial & graphic studio chapters (use sparingly; skip on frequent clicks). |
| **E. Masked Image Reveal** | Incoming product/environment reveals via directional `clip-path` or GPU mask edge + subtle `1.05→1.0` scale settle. | Repeated product/colorway switches (fast, lightweight, keeps product photograph as the transition surface!). |
| **F. Split Curtain** | Twin panels close to center seam → swap → part smoothly outward. | Ceremonial hero unveils or architectural portals. |
| **G. Material-Inspired / Continuous Camera** | Continuous camera dolly into material, fabric/dye abrasion, lighting shadow sweep, or persistent garment repositioning. | Consecutive scenes sharing the **same physical subject**—never interrupt continuous product journeys with gratuitous curtains! |

### Curtain Art Direction, Timing & Reliability Guardrails
- **Brand-Derived Pigments**: Pull solid panel colors directly from the brand's materials and incoming photography (avoid neon gradients, arbitrary hues, or fake loading spinners inside transition curtains).
- **Fluid Weighted Timing**: Typical desktop full-screen curtain cadence `~840–1060ms` (`0–220ms` outgoing type retreats · `0–400ms` panel covers `100%` · `40–50ms` calm brand-pigment breath & concealed swap · `450–960ms` silky weighted exit reveal · `580–1050ms` incoming copy settles) using `power3.inOut` / `expo.inOut` + `power3.out`; shorten gently on mobile (`~0.88×`) and swap instantly (`0ms`) under `prefers-reduced-motion: reduce`. Keep frequent in-panel variant switches brisker (`~550–650ms`).
- **Unified Async Readiness, Failure & Zero-Stuck Safety**: Keep overlays strictly `pointer-events: none; aria-hidden="true"`. Begin incoming media preloading/decoding at `t = 0` (`onPrepare({ signal })`), and enforce a strict readiness barrier across **every** transition family (`curtain-wipe`, `cover-retract`, `split-curtain`, `staggered-panels`, `expanding-rect`, `masked-reveal`, and `reduced-motion`) so exit reveals and `onRevealStart()` **never** fire before `onPrepare` and `onSwap` succeed. Treat rejected promises, timeouts, and resolved failure values (`false` / `{ ok: false }`) consistently: abort the `AbortSignal` immediately, run `onError()` while still 100% covered, skip `onRevealStart()`, and smoothly retract the overlay so failed assets never reveal incomplete content, leak unhandled rejections, or leave the viewport covered.
- **Atomic Destination Commit & Full Rollback**: **An animation completing does not automatically mean that the requested navigation or product replacement succeeded.** Prepare incoming assets off-stage before mutating visible DOM or authoritative navigator state, and commit destination scene index, product identity/copy/pricing, imagery, chapter indicators, URL hash, `aria-live` announcements, camera pose, and native-scroll release **only after the operation succeeds**. On failure or timeout, signal failure to the scene navigator (`onComplete({ ok: false, reason })` / `onFail()`), preserve the last valid committed state (or intentionally commit a complete, internally consistent fallback state), guarantee the next navigation step starts from the actual committed scene, and cancel pending loads so late responses can never overwrite the restored scene.

---

## 4. Cinematic Viewport & Scrollbar Presentation

Select scrollbar styling deliberately while always preserving native wheel, touch, keyboard, `#anchor`, and high-contrast scrolling:
- **Native Scrollbar**: Dashboards, docs, forms, admin portals, and released shopping sections.
- **Subtle Themed Scrollbar**: `scrollbar-width: thin` harmonized to page surface & ink (editorial & refined e-commerce).
- **Concealed Native Scrollbar + Progress/Chapter Rail**: `overflow-y: auto; scrollbar-width: none` strictly on unobstructed cinematic scenes paired with quiet chapter indicators—and **automatically restored** under `@media (prefers-contrast: more)` / `forced-colors: active` ([examples/scroll-animations/cinematic-scrollbar-controller.css](../examples/scroll-animations/cinematic-scrollbar-controller.css)).
