# 3D, WebGL, WebGPU & Cinematic Product Art Direction (v4.4)

Use 3D and custom shaders **only** when they deliver genuine spatial, material, or interactive value (**Level 4**, or disciplined hero accents at **Level 3**). **Never treat the mere presence of a 3D renderer or PBR materials as proof of visual realism**—judge the rendered frame as critically as a commercial studio photographer.

---

## 0. Interactive 3D Opportunity Assessment & 6-Path Asset Workflow

Before dismissing or forcing 3D on a product-focused website, run this **8-Question 3D Opportunity Assessment**:
1. Would real 3D genuinely improve product comprehension over photography?
2. Would buyers benefit from rotating and inspecting multiple continuous angles?
3. Does the product possess meaningful mechanical, acoustic, modular, or articulated behavior?
4. Would live finish, fabric, wood, or colorway material configuration raise buyer confidence?
5. Could a clean exploded view demonstrate real internal construction?
6. Does spatial interaction fit the brand's identity and customer patience?
7. What feasible 3D asset production path is available? *(Never automatically reject a strong 3D idea solely because a `.glb` isn't sitting in the repo yet—evaluate Paths A–F below first!)*
8. Can mobile devices deliver the core experience smoothly (with adaptive DPR/LOD or graceful image fallback)?

### Practical 3D Asset Acquisition & Production Paths (A–F)
Evaluate in priority order against geometry fidelity, product identity accuracy, licensing, payload budget, and mobile performance:
- **Path A — User-Provided CAD / `.glb` / `.gltf`**: Highest product accuracy; optimize with Draco/Meshopt + KTX2/WebP textures and studio IBL lighting.
- **Path B — Appropriately Licensed External 3D Assets**: When research & acquisition are authorized and match the subject honestly (verify license & attribution; never pass off an unrelated generic model as an exact real commercial SKU!).
- **Path C — Procedural Three.js Geometry**: Strong for precision geometric/architectural forms, bespoke horology/hardware studies, modular furniture blocks, or conceptual art when paired with beveled/lathe silhouettes and micro-roughness textures—never when organic realism would read toy-like.
- **Path D — 3D Authoring / Blender Workflows**: When supported in the environment or asset pipeline to sculpt, retopologize, bake normal/AO maps, and export clean `.glb` assets.
- **Path E — Matched Multi-Angle Photography, Image Sequences or Footage**: Often superior to real-time 3D for soft textiles, apparel drape, food/drink, and organic luxury surfaces; never simulate 3D rotation by warping a flat photograph!
- **Path F — Purposeful Alternative Representation**: Editorial photography, optical shader inspection, or crisp interactive UI demos when real-time 3D would be inaccurate, oversized, or commercially counterproductive.

### Selective Interactive 3D Capabilities Checklist *(Pick Only What Serves the Buyer)*
- Pointer & horizontal touch rotation (`touch-action: pan-y` preserving vertical page scroll) · damped camera orbit · controlled zoom bounds (`enableZoom` carefully scoped so page scrolling isn't trapped) · selectable inspection hotspots · live material/finish configuration · unobstructed exploded components · scroll-driven camera choreography · explicit **Reset View** control · keyboard angle buttons & arrow-key parity · on-demand static `prefers-reduced-motion` views · adaptive mobile controls/DPR · instant static-poster WebGL-failure fallback · strict resource ownership & GPU disposal.

---

## 1. Product-Specific Cinematography, Shot Variety & Exploded View Craft

**Anti-Monotony Rule**: Do **not** rely solely on one product model sliding endlessly left → center → right at the same camera distance! Every camera move must reveal something genuinely new about form, thinness, material grain, or internal construction.

### Eleven Distinct Product Shots to Choreograph
1. **Establishing Shot** (`35–50mm` / `fov: 36–46°`) — architectural mood & scale
2. **Silhouette Reveal** — backlit rim light carving form from shadow before key light rises
3. **Hero Beauty Shot** (**Telephoto `85–120mm` / `fov: 22–30°`** — luxury standard eliminating wide-angle distortion)
4. **Side Profile** (`100–135mm` / `fov: 20–26°`) — proves slim profile, lugs, crown, sole rocker
5. **Extreme Macro Detail** — tight close-up on balance wheel, weave fibers, chamfered bevels, ruby jewels
6. **Material Close-Up** — raking light rolling specular reflection across brushed metal, leather grain, or knit
7. **Internal Mechanism Inspection** — unobstructed close view of moving gears/optics/acoustics
8. **Environmental Product Demonstration** — grounded contact plane & coherent lighting environment
9. **Dynamic Perspective Transition** — smooth camera push-in or arc shifting visual scale meaningfully
10. **Lighting-Driven Transformation** — daylight-to-dusk or studio key-sweep transforming mood without moving the object
11. **Final Purchasing Composition** — calm, unobstructed resting frame anchored cleanly beside conversion controls

### Eight-Point Exploded View Craft Standard
Whenever an exploded view IS justified by the subject's internal engineering:
1. **Genuine Component Visibility**: Every separated internal sub-assembly must be clearly recognizable and detailed.
2. **Unobstructed Oblique Angle**: Tilt camera/subject steeply enough (`±55–70°` yaw or elevated isometric arc) that front layers separate **cleanly out of the sightline** of interior mechanics.
3. **Zero Front-Shell / Dial Occlusion**: Never leave an opaque or semi-opaque watch dial, lid, or chassis blocking the movement behind it—translate/part front shells far enough forward or laterally clear!
4. **Generous Layer Spacing**: Separate parts along proportional physical assembly axes with clean visual air between each tier.
5. **Follow With a Dedicated Macro Close-Up**: Don't stop at a distant exploded view—push the camera tight into the heart of the revealed mechanism.
6. **Sufficient Scroll Inspection Distance**: Budget generous scroll distance (`110–150vh`) so users can study the exploded state smoothly.
7. **Non-Colliding Annotations**: Keep labels/callouts cleanly anchored in safe negative space outside the exploded silhouette.
8. **Visual-to-Claim Honesty**: Verify every claimed detail (e.g., coiled hairspring, ruby bearings, beveled bridges, carbon weave) is visibly present in the rendered viewport!

### Camera Blocking, HUD Clearance & Initial Fallback Image
- **Protect the Focal Subject & Editorial Panels**: Typography, headlines, navigation bars, floating chapter indicators, and persistent view toggles MUST NEVER overlap product descriptions, specification rows, or focal 3D subjects on standard laptop heights (`768px–900px`) or mobile.
- **Instant Initial Fallback Image**: Always place a matched, art-directed static hero photograph/poster behind any interactive WebGL `<canvas>` so the visitor NEVER sees an empty blank canvas while Three.js loads or initializes!
- **Independent Mobile Portrait Camera**: Author a dedicated mobile portrait camera block (`fov`, distance, vertical framing) so 3D subjects sit cleanly in dedicated visual space above/below copy rather than fading awkwardly behind text.

---

## 2. Commercial Studio Lighting Hierarchy & Dark-on-Dark Clarity

Never dump flat ambient light onto a 3D model, and **never lose critical dial, material, or mechanical details in darkness solely to preserve mood**. Build a disciplined 5-part lighting hierarchy:
1. **Key Light (Primary Sculptor)**: Large elevated 45° softbox or directional light defining primary form, facet crispness, and shadow falloff.
2. **Fill / Hemisphere & Inspection Bounce**: Soft opposing fill (`HemisphereLight` + subtle bounce) ensuring dark-on-dark surfaces (obsidian dials, titanium bevels, leather grain) stay clearly legible across every camera angle—plus a dedicated inspection fill that lifts internal gears/bridges smoothly when exploded or in macro close-up.
3. **Rim / Kicker Light (Silhouette Separation)**: Tight rear-side strip light tracing metallic bezels, sneakers, glass edges, and dark silhouettes cleanly against dark studios.
4. **Negative Fill ("Black Flags")**: Crucial for realistic watches, jewelry, and polished metal! Placing dark absorptive cards/zones in the reflection environment carves crisp dark contrast bands across chrome and brushed titanium so metal looks dense and luxurious instead of washed-out gray.
5. **Grounded Contact Shadow**: Soft elliptical/baked contact shadow (`ContactShadows` in Drei or custom shadow catcher) anchoring physical gravity.

### Luxury Material Realism Checklist
- **Micro-Surface Imperfection & Grain**: Uniform smooth PBR values (`roughness: 0.3`) look like plastic toys. Add subtle Canvas2D or tiled procedural roughness/bump maps (brushed titanium lines, satin anodized grain, calfskin pebble, knit mesh weave, subtle glass Fresnel).
- **Bevels & Chamfers Catch Light**: Real machined goods never have razor-sharp 90° edges—use chamfered extrusions, `LatheGeometry` stepped profiles, and subtle edge radii so rim lighting traces authentic specular lines.
- **Honest Realism Audit**: Compare rendered screenshots against real commercial photography of the category—verify proportions, strap/sole thickness, reflection clarity, and lighting contrast. If procedural geometry still reads visibly toy-like, pivot to real photography, authorized generated studio plates, or an authored `.glb` scan (see `references/asset-direction.md`).

---

## 3. Choosing the Right Rendering Layer

| Goal | Recommended Engine | Verified Reference Pattern |
| :--- | :--- | :--- |
| **Full 3D Product Showcase / Configurator (Vanilla / Astro / Vue)** | **Three.js** (`WebGLRenderer` or `WebGPURenderer` + TSL) | `AlexZhangji/turbine-explorer`, `StovBuilds/brand-homepage-reimagined`, `brunosimon/folio-2019` |
| **3D Showcase in React / Next.js** | **React Three Fiber + Drei** (lazy-loaded with `Suspense`) | `ladybug-me/portfolio`, `HasnainIrfan/3d-portfolio`, `adrianhajdin/iphone` |
| **DOM Elements Synced with Persistent WebGL Canvas** | **`@14islands/r3f-scroll-rig`** (React) or **Curtains.js** (Vanilla) | `14islands/r3f-scroll-rig`, `martinlaxenaire/curtainsjs` |
| **Lightweight WebGL Image Distortion / Flowmap / Shaders** | **OGL** (minimal, zero deps) or **PixiJS v8** (2D filters) | `oframe/ogl`, `pixijs/pixijs`, `YildizDikme/3D-threejs-spiral-gallery` |
| **Next-Gen Compute Shaders / Procedural Transitions** | **Three.js `three/webgpu` + `three/tsl`** (auto WebGL 2 fallback) | `codrops/ScrollAnimationsGrid/js/stage.js`, `codrops/BreakingGlassTransitions` |
| **Real-Time Fluid Simulation** | **Raw WebGL Ping-Pong FBOs** (low-res sim grid `128–256`) | `PavelDoGreat/WebGL-Fluid-Simulation` |

---

## 4. Production Architecture, Performance & Lifecycle Safety

1. **Decouple State From Rendering**: Drive scroll interpolation (`GSAP ScrollTrigger`) into a plain `targetRig` object and damp smoothly inside the render loop using `THREE.MathUtils.damp(cur, target, lambda, dt)` (with `dt = Math.min(delta, 0.05)`). Never trigger React `setState` inside `useFrame`.
2. **Tone Mapping & Color Management**: Always set `renderer.toneMapping = THREE.ACESFilmicToneMapping` and `renderer.outputColorSpace = THREE.SRGBColorSpace` with studio IBL (`PMREMGenerator` + `RoomEnvironment` or real `.hdr` environment map).
3. **DPR Capping (Mandatory)**: `Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2)`.
4. **Asset Budgets**: Compress `.glb` with Draco/Meshopt, textures with KTX2/WebP (`≤ 2048px` desktop / `≤ 1024px` mobile), target `< 2–4 MB` initial 3D payload, and code-split `three` via dynamic `import()`.
5. **Pause Off-Screen & Dispose Completely**: Pause rendering via `IntersectionObserver` + `document.hidden`; handle `webglcontextlost`; traverse and `.dispose()` every geometry, material, texture, `envRT`, and renderer on unmount; render a crisp matched static poster behind the canvas for instant LCP and graceful degradation.
