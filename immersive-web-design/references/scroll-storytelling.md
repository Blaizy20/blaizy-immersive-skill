# Experience Storyboarding, Continuous Transformations, Motion Pacing & Physical Realism (v4)

Think beyond isolated section entrances. At **Expressive, Immersive, and Experimental** levels, orchestrate an intentional visual journey where ordinary scrolling unlocks discovery, product comprehension, and emotional clarity—without overwhelming visitors or trapping them.

*(For scroll behavior models A–F, discrete settling physics, input calibration, and scrollbar presentation modes, load [references/scroll-physics-viewport.md](./scroll-physics-viewport.md).)*

---

## 1. Connected Experience Storyboarding

Before building substantial interactive sites, design the visitor's emotional and functional arc from first paint to conversion:
- **Opening Hook & First Impression**: What captures attention immediately, establishes what the business sells, and creates genuine curiosity to scroll?
- **Progressive Discovery & Visual Proof**: What product features can be *demonstrated* visually instead of described in three paragraphs?
- **Signature Memorable Moment**: One distinctive interaction derived directly from the product's material, craft, usage, or transformation.
- **Deliberate Resting Moments**: Calm, stable zones for reading, comparing options, or inspecting details without relentless motion.
- **Commercial Resolution & Direct Bypass**: Clear handoff into purchasing/booking/contact—plus immediate top-level access so returning or impatient buyers never have to sit through cinematic acts.

Capture each major scene in `templates/animation-storyboard.md` (narrative purpose, primary visual subject, initial/ending state, user input, primary + supporting motion, information revealed, transition into next scene, scroll behavior model, mobile portrait equivalent, reduced-motion alternative, and asset budget). Never copy identical narrative arcs across unrelated businesses.

---

## 2. Continuous Object & Scene Transformations

Where it strengthens the concept, let a **persistent visual subject** migrate, reframe, transform, or evolve across adjacent scenes so the site feels like one connected film rather than unrelated stacked banners:

- **High-Value Continuous Journeys**:
  - Hero product framed beside headline → shifts into full-scale study or closer macro inspection.
  - Hanging garment → material/patina close-up → on-body worn drape → direct size & bag configuration.
  - Closed product → separated components / cutaway reveal → detail inspection → functional purchase card.
  - Architectural blueprint / section line → completed daylight photography → spatial room sequence.
  - Raw ingredient / craft input → finished tangible product → tasting/selection interface.
- **Unified Normalized Progress (`0 → 1`)**: Bind coordinated properties (subject transform/framing, camera perspective, lighting/shadows, background surface tone, typography entry/exit, contextual specs) to ONE deterministic progress driver per act so forward scroll, reverse scroll, resize, and direct `#anchor` navigation stay synchronized.
- **Visual Medium Continuity**: Bridge transitions between studio photography, macro close-ups, diagrams, and 3D stages through shared tonal grounds, matched framing anchors, or directional wipes rather than abrupt stylistic cuts.
- **Not Mandatory Everywhere**: Do not force a persistent traveling object onto utility, editorial index, or multi-SKU catalog pages where clean scene cuts serve visitors better. Avoid artificial scroll distances (`>25vh` dead zones) and excessive pinning.

---

## 3. Motion Density & Visual Pacing (Alive Without Exhausting)

Multiple coordinated visual changes can happen within a single scroll gesture while keeping the experience calm and readable—**if every moving element obeys a strict hierarchy**:

| Motion Role | Purpose | Visual Authority & Discipline |
| :--- | :--- | :--- |
| **PRIMARY MOTION** | The main product, visual subject, or signature physical transformation. | Owns 100% of visual focus during its beat. Only ONE primary focal transformation active at a time. |
| **SECONDARY MOTION** | Supporting typography, background/surface polarity shifts, contextual specs, chapter indicators. | Moves in quiet harmony with Primary Motion (shorter travel, cleaner easing) to reinforce comprehension—never competes for attention. |
| **AMBIENT MOTION** | Subtle directional light shift, restrained pointer perspective, gentle cloth/atmosphere breath. | Barely conscious depth; pauses when idle or off-screen; never distracts from reading or purchasing. |

**Pacing Rules**:
- Alternate **expressive beats** with **stable resting frames** where copy, specs, and interactive controls sit completely still.
- Every pause point during an interactive sequence must compose a readable, balanced layout—eliminate simultaneous competing focal points and repetitive `fadeInUp` entrance fatigue.

---

## 4. Physically Convincing Motion & Motion Feasibility Assessment

Before building ANY physical product demonstration (aging, bending, pouring, rotating, opening, assembling), run a **Motion Feasibility Assessment**:

1. **Classify Scene Physics**: Separate **rigid**, **flexible/elastic**, **stationary** (ground/wall/shadow), **articulated**, **reflective**, and **deformable** parts.
2. **Choose an Honest, Capable Method**: Rigid transforms · transparent isolated compositing · localized mesh deformation · skeletal/morph targets · real physics · shader displacement · pre-rendered image sequences · scrubbed video · real-time 3D · locked optical macro/curtain comparisons.
3. **Strict Physical Realism Prohibitions**:
   - **NEVER** fake localized deformation by rotating, skewing, or squashing an entire rectangular photograph!
   - **NEVER** tilt studio walls or ground planes along with a product when only the object should move.
   - **NEVER** let visible rectangular edges, ghosted opacity overlaps, or floating disconnected shadows break material believability.
   - **NEVER** present 2 photographs as 4 fake progressive animation stages—either supply authentic intermediate assets or present an honest, crisp two-state before/after comparison!
   - **NEVER** claim a simplified illustrative trick is validated physical simulation.
4. **Ten-Point Physical Check**: Verify contact points, ground stability, center of gravity, material response, local deformation, shadows, perspective consistency, weight/momentum, rebound, and cross-state identity consistency.

---

## 5. Technical Scroll Engines & Live-Tested Guardrails

- **Level 1–2 (`0 KB` JS)**: Native CSS `scroll()` / `view()` wrapped in `@supports (animation-timeline: view())` and `@media (prefers-reduced-motion: no-preference)`. Never set `opacity: 0` in unguarded base CSS!
- **Level 3–4 (GSAP `ScrollTrigger` + Optional `Lenis`)**: Use ONE coordinated rAF source (`gsap.ticker` or `Tempus`), mark nested drawers with `data-lenis-prevent`, and always pair `gsap.matchMedia()` with clean teardown for desktop, mobile portrait, mobile landscape, and reduced motion.
- **Image Sequences vs. Scrubbed `<video>`**: Native `<video>` scroll scrubbing often stutters across Windows/Android/iOS hardware decoders; prefer device-tiered compressed WebP/AVIF `<canvas>` sequences with frame-0 LCP paint and bounded concurrency whenever scroll is the primary precision controller.
- **Critical CSS/GSAP Footguns**:
  1. Never place `clip-path`, `transform`, or `filter` on an ancestor of a `ScrollTrigger pin: true` element (breaks `position: fixed`).
  2. Bind `gsap.quickTo()` per individual DOM node, not a shared multi-node selector.
  3. Release `SplitText` line mask `overflow: visible` after reveal and keep display `line-height ≥ 1.02` to protect descenders.
  4. Never use `overflow-x: hidden` on ancestors of `position: sticky`—use `overflow-x: clip`.
