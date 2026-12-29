# Scroll-Driven Storytelling & Experience Choreography

Scroll is the web's most natural narrative controller. At **Level 2–4**, design scrolling as a connected, subject-driven experience rather than disconnected tech demos or automatic animation defaults.

---

## 1. Subject-Derived Signature Interaction (Anti-Default Rule)

For every ambitious immersive project (**Level 3–4**), invent **one memorable signature interaction** derived directly from the physical function, material, ritual, or identity of the subject:

| Subject / Brand | Subject-Derived Signature Interaction | Avoid Defaulting Blindly To… |
| :--- | :--- | :--- |
| **Camera / Optics Brand** | Scroll smoothly pulls focal length (`24mm → 50mm → 135mm`) shifting framing compression and depth of field across one photograph. | Generic rotating 3D camera body. |
| **Performance Running Shoe** | Scroll drives heel-strike impact compression across the midsole foam & carbon plate rebound—visualizing energy return. | Automatic static exploded layers when compression tells the real story. |
| **Mechanical Keyboard** | Scroll depresses keycap into switch housing, demonstrating actuation travel, tactile bump, and acoustic profile. | Generic floating tilted cards. |
| **Luxury Mechanical Watch** | Smooth macro tour from angled chamfered bezel → side profile → sapphire opening revealing live oscillating escapement. | Flat 2D clip masks or obscured overlays. |
| **Botanical Fragrance** | Scrolling gently unfolds the scent pyramid (Top → Heart → Base notes) through warm macro botanical plates & tonal atmosphere shifts. | Technical monospace specs or horizontal sliders. |
| **Artisan Coffee Roaster** | Quiet vertical scroll follows the pour-over ritual (grounds bloom → water spiral → extraction clarity → tasting profile). | Aggressive dark-mode scroll-jacking. |

**Anti-Default Guard**: Do **not** automatically reach for rotating 3D models, exploded product views, floating objects, horizontal galleries, or generic parallax unless that specific mechanic directly serves the subject's story.

---

## 2. Continuous Scroll-Directed Experiences & 14-Field Scene Storyboard

When routing to **Immersive** or **Experimental** mode, conceptualize the site as a **continuous sequence of connected visual scenes** rather than isolated animated cards stacked between blank sections:

- **Continuous Scene Capabilities**: Persistent objects traveling across chapters · seamless environment/light transformations · cinematic camera choreography · foreground/background depth shifts · typography interacting cleanly with subjects · assembly/disassembly · material transformations · physical product demonstrations · environmental storytelling · scroll-controlled perspective changes · coordinated parallel timelines · interactive resting states · meaningful visual climaxes · seamless handoffs into functional shopping/booking interfaces.
- **9-Beat Narrative Rhythm**: *Opening Hook → Establishing Composition → Narrative Progression → Intermediate Reveals → Signature Interaction → Visual Climax → Resting Moments (calm stillness!) → Final Resolution → Primary User Action*.
- **Visual Medium Continuity**: When transitioning between photography, technical diagrams, and 3D scenes, create a deliberate bridge (shared tonal band, cropped macro handoff, or matched silhouette framing) that clarifies their relationship instead of abrupt stylistic jumps. Apply continuous storytelling selectively—never force it onto `Functional` or `Refined` utility builds.
- **Coordinated Multi-Layer Scroll Timelines (Unified Progress Architecture)**:
  - Drive all synchronized properties from **ONE normalized scroll progress value (`0 → 1`)** per act/stage rather than scattered unrelated triggers or hardcoded desktop-only pixel coordinates.
  - Designate **one primary focal subject** (product, bottle, UI frame, architectural space) and bind supporting layers coherently to it: object position & orientation, camera spline, scale, background surface/lighting, typography opacity/offset, material/ripening/wear states, shadow grounding, component separation, and contextual annotations.
  - **Eight Timeline Correctness Guarantees**:
    1. Forward scroll advances naturally; backward scroll reverses symmetrically with zero pop cuts.
    2. Fast scroll flicks never leave stale overlays or skipped target frames (guarantee final-frame convergence!).
    3. Pausing at *any* intermediate point (`10%`, `25%`, `50%`, `75%`, `90%`) forms a balanced, legible composition.
    4. Window resize / orientation change recalculates responsive waypoints (`Flip.fit` / `invalidateOnRefresh: true`).
    5. Direct anchor/section navigation lands accurately on the right visual state.
    6. Touch scrolling remains predictable without hijacking vertical gestures.
    7. Interactive product state (selected flavor/colorway/size) survives scroll transitions intact.
    8. Multi-variant handoffs share one normalized timeline (`from = floor(p*(n-1))`, `to = min(from+1, n-1)`, `blend = smoothstep(frac)` — verified in *Kinza*).
- **Mandatory 14-Field Scene Spec** (capture in `templates/animation-storyboard.md` for every major scene):
  1. Scroll progression range · 2. Initial visual state · 3. Final visual state · 4. Primary focal subject · 5. Camera position & movement · 6. Environmental/lighting changes · 7. Typography behavior · 8. Object transformations · 9. Intended emotional response · 10. Information communicated · 11. Transition into next scene · 12. Reverse-scroll behavior · 13. Independent mobile portrait adaptation · 14. Reduced-motion alternative.

---

## 2.5 Physically Convincing Motion & Motion Feasibility Assessment (Critical!)

Before building ANY physical product demonstration (compression, bending, pouring, rotating, opening, floating), conduct an explicit **Motion Feasibility Assessment**:

### Step 1: Classify Scene Physics
Identify which parts of the subject and environment are: **rigid** · **flexible / elastic** · **stationary (ground/wall/shadow plane)** · **articulated (hinges/gears/switches)** · **reflective / refractive** · **deformable**.

### Step 2: Match Implementation Method to Real Physics
Choose a technique actually capable of the claimed physical motion:
`Rigid transforms` · `Layered transparent compositing` · `Transparent product isolation` · `Localized mesh deformation` · `Skeletal animation` · `Morph targets` · `Physics simulation` · `Shader displacement` · `Pre-rendered image sequences` · `Scroll-scrubbed video` · `Detailed real-time 3D`.

### Step 3: Strict Physical Illusion Prohibitions
- **NEVER fake localized deformation by rotating, squashing, skewing, or scaling an entire rectangular studio photograph!**
- **NEVER rotate studio backgrounds, walls, or ground planes together with a product** when only the product (or part of it) is supposed to move!
- **NEVER let visible rectangular image edges, artificial clipping boxes, or floating disconnected shadows break the physical illusion.**
- **NEVER describe a simplified illustrative diagram or transform trick as validated engineering or physical simulation behavior.**

### Step 4: Ten-Point Physical Credibility Check
Evaluate every product motion against: **Contact points** · **Ground stability** · **Center of gravity** · **Material response** · **Local deformation** · **Shadow behavior** · **Perspective consistency** · **Weight & momentum** · **Compression & rebound** · **Continuity across states**.
If available assets cannot convincingly support the motion, **choose a different, genuinely convincing interaction** (e.g., optical macro loupe, scroll-directed lighting/angle cross-dissolve, or dedicated isolated-layer / 3D / image-sequence production) rather than faking broken physics.

---

## 3. Connected Continuity & Single-rAF Scroll Engines

### Pattern A: Connected Persistent Visual Element
Where the narrative warrants it, allow ONE persistent visual element (product, photograph, architectural frame, or camera) to migrate, reframe, transform, or shift functional role across sections:
- Match exact end coordinates of Beat `N` to start coordinates of Beat `N+1` (`immediateRender: false` on chained GSAP tweens).
- Reserve explicit **optical safe zones** around the persistent element so scrolling headlines, captions, and specification panels NEVER collide with or obscure the focal subject!

### Pattern B: Zero-JS CSS Scroll-Driven Animations (`scroll()` & `view()`)
Ideal for **Level 1–2** reveals, reading rails, and subtle parallax. Runs off-main-thread on the browser compositor:
- **Progressive-Enhancement Rule** *(verified in `eakbulut/dolly/src/dolly.css`)*: **NEVER** hide content (`opacity: 0`) in base CSS rules; let `@keyframes` inside `@supports (animation-timeline: view())` and `@media (prefers-reduced-motion: no-preference)` own the entry state.
- For once-only latching, pair with `IntersectionObserver` or `bramus/sda-utilities` (`runOnce`).

### Pattern C: GSAP `ScrollTrigger` + Single-rAF Smooth Scroll (`Lenis`)
Best for **Level 3–4** coordinated timelines:
```js
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
lenis.on('scroll', ScrollTrigger.update);
const tick = (time) => lenis.raf(time * 1000);
gsap.ticker.add(tick);
gsap.ticker.lagSmoothing(0);
```
- Use `Tempus` (`darkroomengineering/tempus`) if orchestrating `Lenis` + `Three.js` + `Anime.js` simultaneously.
- Mark nested scrollable drawers/modals with `data-lenis-prevent`.
- Skip `Lenis` completely on Level 1 dashboards/utility apps and under `prefers-reduced-motion: reduce`.

---

## 4. User Control, Scrubbed Media & Live-Tested Engineering Guardrails

### Preserving User Agency
- **Reverse & Fast Scrolling**: Every scrubbed or triggered animation must scrub cleanly backward, survive rapid wheel flicks without sticking at `opacity: 0`, and never lock native scrollbar dragging, keyboard `PageDown`/`Space`, or `#anchor` jumps.
- **No Dead Scroll Zones**: Never require scrolling more than `20–25vh` inside a pinned span without continuous visual progression.
- **Canvas Image Sequences vs. Scrubbed `<video>` (Verified Tradeoffs from *Digantara* & *AirPods*)**:
  - **Native `<video>` scroll scrubbing** often performs smoothly on modern macOS Safari/Chrome yet jitters, stalls, or drops frames unpredictably on Windows, Android, and iOS due to hardware video-decoder seek latency and autoplay-unlock quirks—even when re-encoded all-intra (`-g 1 -an -movflags faststart`).
  - **Frame-by-Frame WebP/AVIF `<canvas>` Image Sequences** deliver deterministic, pixel-exact bidirectional scrubbing across desktop, iOS, and Android when paired with: (a) separate frame counts & resolutions per device tier (desktop vs. tablet vs. mobile), (b) CDN-cached compressed WebP/AVIF frames, (c) bounded concurrency loading + nearest-decoded fallback, and (d) instant frame-0 LCP paint. Reserve `<video>` strictly for short secondary clips or simple ambient loops; choose frame sequences whenever scroll is the primary precision controller for complex mechanical reveals!

### Critical Live-Tested CSS/GSAP Footguns (Avoid!)
1. **NEVER apply `clip-path`, `transform`, or `filter` on an ancestor of a `ScrollTrigger pin: true` section**: CSS creates a new containing block that breaks `position: fixed` pinning! Isolate seam `clip-path` transitions onto sibling sections, never parent wrappers enclosing pinned blocks.
2. **Bind `gsap.quickTo()` per individual DOM element**: Calling `gsap.quickTo('.cards', 'skewY')` on a multi-element selector does not reliably track every node independently—map one `quickTo` setter per element.
3. **Release `SplitText` line masks after reveal**: Set `mask.style.overflow = 'visible'` on completion and maintain display `line-height ≥ 1.02` so descenders (`p`, `y`, `g`) never clip.
4. **Always use `gsap.matchMedia()`**: Craft distinct desktop landscape vs. mobile portrait tracks (`(min-width: 768px)` vs. `(max-width: 767px)`) and clean reduced-motion overrides so pins, offsets, and styles revert automatically on resize.
