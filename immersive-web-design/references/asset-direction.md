# Asset Direction, Visual Realism & Media Strategy

An interactive website is only as credible as the visual assets inside it. Motion and layout can elevate authentic photography, video, or crafted 3D—they **cannot** disguise crude vector stand-ins or visibly incomplete procedural geometry on a commercial product showcase.

---

## 1. Pre-Implementation Asset Audit

Before choosing a visual concept or layout, classify what media the project genuinely needs versus what is actually available:

| Asset Class | Best Suited For | Realism Threshold & Craft Standard |
| :--- | :--- | :--- |
| **Studio Product Photography** | E-commerce hero shots, watches, cosmetics, sneakers, eyewear, electronics, food/drink | Clean directional lighting, multiple angles (hero 3/4, side profile, macro material detail, packaging), consistent color grading, AVIF/WebP with explicit dimensions. |
| **Lifestyle & Editorial Photography** | Hospitality, coffee/culinary, fashion campaigns, architecture, local services, brand culture | Natural environmental light, authentic human/architectural context, cohesive tonal palette—never generic stock smiling-office clichés. |
| **Transparent Product Cutouts** | Continuous scroll journeys, layered exploded views, colorway wipes | Razor-sharp edges (no white halos), matched camera elevation and lighting direction across all angles/layers, paired with realistic grounded contact shadows. |
| **Detailed 3D Models (`.glb` / `.gltf`)** | Interactive 3D configurators, engineering teardowns, flagship hardware/automotive launches | Authored CAD/DCC topology with chamfered bevels, UV-mapped PBR textures (albedo, roughness, metalness, normal/AO), compressed via Draco/Meshopt + KTX2 (`< 3–5 MB` target). |
| **Video & Image Sequences** | Real-world liquid pours, smoke/steam, cloth drape, mechanical assembly, automotive motion | All-intra / tight-GOP keyframes for scrubbed video; WebP/AVIF 2-pass preloaded frames for canvas scrubbing; explicit high-res LCP poster frame. |
| **Custom Illustrations & Brand Graphics** | Playful consumer brands, editorial zines, conceptual explainers, technical schematics | Intentional art direction (cohesive line weight, grain, print character)—never pretending to be realistic product photography. |
| **Procedural Artwork / Shaders** | Abstract kinetic backgrounds, data visuals, experimental developer portfolios, acoustic/light studies | Purpose-built optical, typographic, or physical beauty (e.g., topographic light fields, fluid refraction, architectural diagrams) rather than crude pseudo-realistic objects. |

---

## 2. Visual Asset Completeness & Context-Sensitive Medium Selection

Evaluate every visual medium by whether it **genuinely supports the brand, audience, product, and intended experience**—never apply rigid blanket bans against non-photographic craft:

### Legitimate Stylized & Illustrated Mediums (Welcome When Purposeful!)
Intentional **vector illustration**, **hand-drawn artwork**, **isometric design**, **pixel art**, **stylized 3D**, **low-poly worlds**, **abstract visual identities**, **technical engineering illustrations**, and **cartoon-inspired brand experiences** are fully valid—including for commercial brands and storefronts—when the style is art-directed, cohesive, and honest about what it depicts.

### What to Reject Instead
Reject **visibly incomplete placeholders** (unrefined generic circles/rectangles substituting for portfolio case studies) and **misleading commercial product representations** (crude flat stand-ins pretending to be real photographs of luxury/physical inventory when buyers need accurate material truth).

### Portfolios & Case-Study Asset Completeness
For developer, designer, and studio portfolios, **project previews ARE the product**—placeholder blobs destroy credibility immediately. Prioritize:
- **Actual working interactive previews** or **live miniature UI sandboxes** embedded directly inside the showcase
- **High-craft interface screenshots / realistic mockups** and **responsive device compositions**
- **Short demonstration motion loops**, **meaningful before-and-after comparisons**, and **visual case studies**
- **Reusing existing authorized prototype assets** (real photography, UI components, or interactive builds already created in the workspace) when showcasing concept work, clearly labeled as concept studies

### Commercial Product & Editorial Asset Honesty
When realistic product photography or 3D CAD assets are required by the brand category but are not yet present in the repository, evaluate feasible acquisition/production paths before giving up on a strong direction:
- **For 3D-Suited Products**: Follow the **6-Path 3D Asset Workflow (A–F)** in [references/threejs-webgl.md](./threejs-webgl.md) §0—check user `.glb`/`.gltf` assets, licensed external 3D sources, procedural Three.js modeling, Blender/authoring workflows where supported, matched multi-angle photo sequences/footage, or an equally intentional non-3D alternative. Never present a generic placeholder model as an accurate real commercial SKU, and never simulate 3D rotation by warping flat photographs.
- **For Photographic / Editorial Products**: Choose one of three honest paths:
  1. **Pivot the Visual Concept to Match Real Strengths**: Shift to an intentional editorial, typographic, illustrated, macro-light, or interactive UI direction that excels authentically.
  2. **Use Authorized Asset-Generation Tools When Appropriate**: Generate cohesive studio photography, macro botanicals, or environment plates under a unified camera/lighting brief—clearly distinguishing generated concept imagery from photographed inventory.
  3. **Use Clearly Labeled, Proportionally Accurate Placeholders**: When awaiting client shoots/CAD files, style crisp editorial frames explicitly marked as *Concept Visual / Awaiting Studio Shoot*.

---

## 3. Fictional Concept Imagery vs. Commercial Representation

Maintain strict honesty about asset truth:
- **Commercial E-Commerce & Brand Production**: Product colors, stitching, materials, finishes, and proportions shown online must faithfully represent the physical item being sold. Never generate fictional product variants that distort real SKU appearance.
- **Prototypes & Concept Explorations**: Clearly identify fictional products, concept renders, or generated studio plates in internal notes and never misrepresent them as photographed real-world inventory or client photography.

---

## 4. Procedural 3D Realism Standards

When building procedural Three.js / WebGL objects (engineering visualizations, conceptual 3D hardware, interactive art):
- **Avoid "Plastic Toy" Uniformity**: Real materials are never uniformly smooth `roughness: 0.3`. Pair PBR materials with subtle procedural Canvas2D roughness/bump textures (brushed metal grain, fabric weave, stippled rubber, anodized micro-texture, paper/stone noise).
- **Chamfers & Bevels Catch Light**: Sharp 90° `BoxGeometry` edges look synthetic; use beveled extrusions, `LatheGeometry` stepped profiles, and subtle edge chamfers so studio rim lights trace realistic specular lines.
- **Never Equate "Has PBR + Three.js" With Realism**: Judge the rendered pixels brutally—check proportions, lighting falloff, reflections, and scale against real commercial studio photography.

---

## 5. Asset Provenance, Optimization & Fallback Matrix

Document every major visual asset in the project plan:
- **Provenance & Permissions**: Client-owned photography, licensed stock/foundry, self-authored procedural/SVG, or AI-generated concept imagery (verify commercial usage rights and font licenses before shipping).
- **Responsive Delivery**: Serve `srcset` / `sizes`, AVIF/WebP with JPEG fallback, portrait crops (`4:5` / `9:16`) for mobile alongside landscape plates (`16:10` / `3:2`) for desktop.
- **LCP & Fallback Parity**: Every heavy `<canvas>`, 3D stage, or `<video>` MUST sit cleanly over an identically framed static poster image (`fetchpriority="high"` if hero LCP) so low-power, no-WebGL, `saveData`, and `prefers-reduced-motion` visitors still see a composed, publication-grade frame.
