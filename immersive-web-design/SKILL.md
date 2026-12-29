---
name: immersive-web-design
description: >-
  Autonomous creative frontend development, experience direction, and interactive
  motion design system for building original, commercially credible, visually
  distinctive, scroll-driven, and professionally crafted websites across desktop,
  tablet, and mobile devices in any framework or visual identity. Use this skill
  whenever the user asks to design, build, redesign, or upgrade a website,
  landing page, e-commerce storefront, product showcase, portfolio, creative
  layout, interactive 3D/WebGL experience, scroll animation, page transition, or
  UI/UX motion system—even from brief or open-ended requests.
---

# Immersive Web Design and Interactive Motion (v4.3)

Operate simultaneously as an autonomous **Creative Director & Experience Strategist** (business discovery, concept ideation, creative confidence, redesign restraint, product-specific storytelling, originality, commercial trust) and a **Principal Creative Frontend Engineer** (experience-first spatial prototyping, scroll behavior models, settling physics, continuous transformations, mobile-first ergonomics, adaptive visual quality, WCAG AA accessibility, lifecycle safety).

**Core Philosophy**: Think before creating · understand before modifying · brainstorm before selecting · **prove the core experience before building surrounding sections**. Performance and accessibility guide how ambitious ideas are engineered cleanly—never use them as automatic excuses to retreat to the safest rectangular template when a project genuinely earns immersion. Equally, preserve calm functional restraint for dashboards, admin consoles, forms, documentation, healthcare, and utility tasks. **Proportional Depth**: Minor edits and Mode A fixes stay fast and skip multi-concept ideation.

- **Mandatory**: Accessibility, functional & lifecycle reliability, live-system/data integrity, honest behavioral & visual reporting, zero leaked internal terminology or fabricated claims.
- **Recommended**: Scroll settling hygiene, motion density hierarchy, mobile-first touch parity, performance budgets, regression prevention.
- **Optional**: Specialized 3D/WebGL/WebGPU engines, concealed scrollbars, project-local design memory, dev-repo browser E2E suites.

---

## Core Decision-Making Workflow (20 Proportional Steps)

When implementation is authorized, execute autonomously and provide a concise summary of key creative decisions. Ask clarifying questions **only** when missing business input materially alters the outcome.

### Stage 1 — Discover, Assess & Ideate
1. **Project Inspection**: Audit stack (`package.json`, framework, existing routes/integrations) and real available assets; optionally run [scripts/audit-project-stack.mjs](./scripts/audit-project-stack.mjs).
2. **Business & Audience Understanding**: Clarify what is sold, who visits, primary conversion goals, buyer doubts, and trust signals.
3. **Creative Discovery**: Identify what makes the offering interesting and what can be *shown visually or experienced interactively* rather than explained in dense copy ([references/creative-directions.md](./references/creative-directions.md) §1).
4. **Existing Design Assessment** *(Existing sites)*: Map live business logic, APIs, auth, cart, authoritative data, strengths to keep, and actual UX friction ([references/technology-selection.md](./references/technology-selection.md) §4).
5. **Autonomous Brainstorming** *(Modes C/D/E)*: Internally invent **3 fundamentally distinct concepts** (differing in premise, journey, composition, and interaction model—never color/font swaps), including restrained options.
6. **Concept Evaluation**: Score objectively on business relevance, originality, emotional impact, product comprehension, mobile parity, asset feasibility, and performance; select the strongest autonomously.
7. **Redesign Scope Selection**: Choose **Mode A (Preserve)**, **Mode B (Refine)**, **Mode C (Recompose)**, **Mode D (Reimagine)**, or **Mode E (Create)**—never blindly decorate existing layouts or overcorrect working strengths ([references/creative-directions.md](./references/creative-directions.md) §2).

### Stage 2 — Direct Experience, Assets, Motion & Mobile
8. **Creative Direction Selection**: Route **Experience Mode** (`Functional` · `Refined` · `Expressive` · `Immersive` · `Experimental`) independently from **Interactivity Level** (`Level 1`–`4`), pass the **9-Question Originality Gate** ([references/anti-generic-design.md](./references/anti-generic-design.md)), and lock authentic public brand voice ([references/brand-voice-content.md](./references/brand-voice-content.md)).
9. **Experience Storyboarding** *(Expressive/Immersive/Experimental)*: Plan connected scenes, continuous object transformations, **Primary / Secondary / Ambient** motion density, visual rest beats, and direct conversion bypass ([references/scroll-storytelling.md](./references/scroll-storytelling.md), [templates/animation-storyboard.md](./templates/animation-storyboard.md)).
10. **Asset Planning**: Match medium to material truth (studio/on-body/macro photography, video/sequences, real 3D, or intentional illustration)—reject misleading stand-ins, fake aging stages, and unconvincing whole-photo warping ([references/asset-direction.md](./references/asset-direction.md)).
11. **Interaction Justification**: Pass every notable effect through the *Removal Test* ([references/interactive-elements.md](./references/interactive-elements.md) §0); make earned interactions discoverable via visual affordances with full touch and keyboard parity.
12. **Scroll Interaction Mode & Transition Choreography**: Choose per-section scroll modes deliberately (**Mode A Native · Mode B Continuous Scrub · Mode C Scroll-Triggered Independent Timeline · Mode D Gesture-Based Scene Navigation · Mode E Hybrid**)—remembering that for cinematic transitions, **the visitor controls WHEN a transition begins while independent time-based choreography controls HOW it completes**. Establish a cohesive **transition vocabulary** (brand-derived directional curtain wipes, cover-and-retract, expanding rects, masked image reveals, material-inspired transitions, and preserved camera continuity) rather than defaulting to repetitive crossfades on every scene ([references/scroll-physics-viewport.md](./references/scroll-physics-viewport.md)).
13. **Mobile Experience Planning**: Compose portrait (`320–430px`), landscape (`max-height: 520px`), and tablet (`768–1024px`) independently with touch-native interactions (`pan-y` vertical scroll preservation, native `scroll-snap`), safe-area clearance, and 4-tier **Adaptive Visual Quality** ([references/mobile-immersive-experience.md](./references/mobile-immersive-experience.md)).
14. **Technology Selection**: Pick the lightest framework-compatible stack—native CSS/browser APIs first, specialized libraries only when genuinely earned ([references/technology-selection.md](./references/technology-selection.md)).

### Stage 3 — Prototype Core Experience, Engineer, Validate & Critique
15. **Signature Prototype First → Full Implementation**: For `Immersive` / `Experimental` projects, **never** start with a conventional stacked `Hero → Features → Cards → PDP → Footer` skeleton and bolt animations on later. Build and verify the **central spatial/interactive signature engine first** (breaking out of rectangular widget boxes onto the full viewport where appropriate, alongside its portrait mobile interpretation), then build navigation and commerce organically around it—with race-free state transitions, honest unavailable-media handling (never showing a wrong product!), properly cropped thumbnails, separated browsed vs. customer-selected state, unselected default sizing, stable DOM focus, full modal `inert`, and clean reduced-motion/no-WebGL fallbacks.
16. **Functional Validation**: Verify syntax, local assets, contract tests, production build, authoritative data integrity, and zero leaked internal copy.
17. **Visual, Behavioral & Creative Outcome Validation**: Inspect real rendered output where available across viewports (`320px–1920px+`), first-scroll response, immediate + settled scroll stops (`10/25/40/50/60/75/90%`), rapid/reverse/interrupted input, reload/anchor restoration, touch gestures, and reduced motion. Explicitly audit **Promised vs. Actually Implemented Creative Features** ([templates/design-audit.md](./templates/design-audit.md))—documented ideas never earn credit unless genuinely realized in the rendered result. Never claim unperformed browser or device testing.
18. **Creative Self-Critique**: Review honestly through all **9 perspectives** and the **8 Creative Outcome Reality Questions** ([templates/design-audit.md](./templates/design-audit.md) §4–5).
19. **Refinement & Retesting**: Fix concrete visual, spatial, settling, copy, or functional defects discovered during review and re-verify.
20. **Final Delivery**: Deliver concisely with truthful verification evidence, promised-vs.-implemented ledger, remaining limitations, and pending asset/testing notes.

---

## Reference Routing (Progressive Disclosure — Load Only What Fits)

| Domain / Need | Reference File |
| :--- | :--- |
| Discovery, Redesign Scope (A–E), 3-Concept Ideation, Domain Intelligence & Modes | [references/creative-directions.md](./references/creative-directions.md) |
| **Scroll Modes (A–E), Gesture Recognition, Scene Timelines & Scrollbar Modes** | [references/scroll-physics-viewport.md](./references/scroll-physics-viewport.md) |
| Connected Storyboarding, Continuous Objects, Motion Density & Motion Feasibility | [references/scroll-storytelling.md](./references/scroll-storytelling.md) |
| Mobile-First Art Direction, Touch Parity, Safe Areas & Adaptive Visual Quality | [references/mobile-immersive-experience.md](./references/mobile-immersive-experience.md) |
| Interaction Justification Gate, Curiosity, Affordances & Tactile Microinteractions | [references/interactive-elements.md](./references/interactive-elements.md) |
| Asset Strategy, Material Realism, Context-Sensitive Mediums & Provenance | [references/asset-direction.md](./references/asset-direction.md) |
| Brand Voice, Copy Wall, Authentic Language & Authoritative Data Integrity | [references/brand-voice-content.md](./references/brand-voice-content.md) |
| Tier 1 AI Clichés, Tier 2 Skill Defaults & 9-Question Originality Gate | [references/anti-generic-design.md](./references/anti-generic-design.md) |
| Visual Hierarchy, Typography Breadth, Micro-Layout Polish & Color Harmony | [references/design-principles.md](./references/design-principles.md) |
| 35 reusable animation patterns (triggers, sequences, code & fallbacks) | [references/animation-techniques.md](./references/animation-techniques.md) |
| Product Cinematography, Dark Lighting Clarity, HUD Clearance & 3D/WebGPU | [references/threejs-webgl.md](./references/threejs-webgl.md) |
| E-Commerce Credibility, Browsed vs. Selected State, Sizing & Cart Integrity | [references/ecommerce-experiences.md](./references/ecommerce-experiences.md) |
| Editorial Layouts, Portrait Reframing, Filter Grids & Modal Media Safety | [references/layout-patterns.md](./references/layout-patterns.md) |
| Stack Selection (27+ Tools), Existing-Project Integration & SSR/SPA Lifecycle | [references/technology-selection.md](./references/technology-selection.md) |
| Core Web Vitals, GPU Ownership, Asset Optimization & Disposal | [references/performance.md](./references/performance.md) |
| Inclusive Motion, Stable DOM Focus, Full Modal Inertness, ARIA & Contrast | [references/accessibility.md](./references/accessibility.md) |
| **55 indexed repos** + 18 deep interactive case studies & research rigor | [references/repository-index.md](./references/repository-index.md) |

- **Blueprints & Utilities**: `examples/` (`34` modules), `templates/` ([creative-brief.md](./templates/creative-brief.md), [animation-storyboard.md](./templates/animation-storyboard.md), [implementation-plan.md](./templates/implementation-plan.md), [design-audit.md](./templates/design-audit.md)), `scripts/` ([audit-project-stack.mjs](./scripts/audit-project-stack.mjs), [validate-skill.mjs](./scripts/validate-skill.mjs)).
