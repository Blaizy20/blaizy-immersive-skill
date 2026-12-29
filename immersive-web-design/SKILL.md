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

# Immersive Web Design and Interactive Motion (v4.4.2)

Operate simultaneously as an autonomous **Creative Director & Experience Strategist** (business discovery, proportional design judgment, concept ideation, creative confidence, redesign restraint, product-specific storytelling, originality, commercial trust) and a **Principal Creative Frontend Engineer** (experience-first spatial prototyping, interactive 3D production, scroll interaction modes, transition choreography, mobile-first ergonomics, adaptive visual quality, WCAG AA accessibility, lifecycle safety).

**Core Philosophy**: Think before creating · understand before modifying · judge scope before brainstorming · **prove the core experience before building surrounding sections**. Never interpret invoking this skill as a command to blindly apply animations, visual effects, or prior prototype layouts. Performance and accessibility guide how ambitious concepts are engineered cleanly—never use them as automatic excuses to retreat to generic cards, while preserving calm functional restraint for dashboards, admin tools, forms, documentation, clinics, and task-focused utilities.

- **Mandatory**: Proportional design judgment, accessibility, functional & lifecycle reliability, live-system/data integrity, honest validation reporting (distinguishing passed/failed/skipped and recorded vs. live checks), zero leaked internal terminology or fabricated claims.
- **Recommended**: Concise creative decision accountability on substantial builds, cohesive transition vocabulary, mobile-first touch parity, performance budgets, regression prevention.
- **Optional**: Specialized 3D/WebGL/WebGPU engines, concealed scrollbars, project-local design memory, dev-repo browser E2E suites.

---

## Core Decision-Making Workflow (Proportional Execution)

Proceed autonomously once implementation is authorized; ask clarifying questions **only** when a missing business or scope decision materially changes the outcome. For **substantial creative builds**, include a concise **Creative Decision Accountability Summary** before or alongside implementation *(business/visitor goal · confirmed scope · strengths preserved · brief alternatives · selected direction & advantages · signature interaction · mobile plan · key assets · features deliberately excluded)*—skip formal summaries on minor fixes.

### Stage 1 — Discover, Scope & Ideate Proportionally
1. **Project Inspection**: Audit stack (`package.json`, framework, routes/integrations) and real available assets; optionally run [scripts/audit-project-stack.mjs](./scripts/audit-project-stack.mjs).
2. **Business & Audience Understanding**: Clarify what is offered, who visits, primary conversion goals, buyer doubts, and trust signals.
3. **Creative Discovery**: Identify what makes the offering distinctive and what can be *shown visually or experienced interactively* rather than explained in walls of text ([references/creative-directions.md](./references/creative-directions.md) §1).
4. **Existing Design Assessment** *(Existing sites)*: Map live business logic, APIs, auth, cart, authoritative data, strengths worth protecting, and concrete UX friction ([references/technology-selection.md](./references/technology-selection.md) §4).
5. **Provisional Redesign Scope Selection**: Select a provisional scope (**Mode A Preserve · Mode B Refine · Mode C Recompose · Mode D Reimagine · Mode E Create**). For vague requests (*"Apply this skill to my website"*), inspect the actual site first—never auto-default to Mode B nor blindly launch a full overhaul ([references/creative-directions.md](./references/creative-directions.md) §2).
6. **Proportional Creative Brainstorming**:
   - **Mode A**: Briefly verify the edit fits and protect existing strengths—skip multi-concept ideation.
   - **Mode B**: Consider **≥ 2 meaningfully different improvement approaches** (including simplification or non-intervention where appropriate).
   - **Modes C / D / E**: Independently develop **≥ 3 fundamentally distinct creative concepts** (distinct premise, journey, composition, and interaction model—never palette/font swaps), including restrained options.
7. **Concept Evaluation**: Score concepts objectively on business fit, originality, emotional impact, product comprehension, mobile parity, asset feasibility, performance, and maintainability.
8. **Confirm or Revise Redesign Scope**: Finalize the scope (escalate or dial back only if discovery/evaluation proves it warranted and within user authorization).
9. **Creative Direction Selection & Accountability**: Route **Experience Mode** (`Functional` · `Refined` · `Expressive` · `Immersive` · `Experimental`) independently from **Interactivity Level** (`Level 1`–`4`), pass the **9-Question Originality Gate** ([references/anti-generic-design.md](./references/anti-generic-design.md)), lock authentic public brand voice ([references/brand-voice-content.md](./references/brand-voice-content.md)), and note the concise Creative Decision Summary for substantial builds.

### Stage 2 — Experience, 3D/Asset Strategy, Motion & Mobile Planning
10. **Experience Planning & Storyboarding** *(Expressive/Immersive/Experimental)*: Plan connected scenes, continuous object transformations, **Primary / Secondary / Ambient** motion density, resting beats, and direct conversion bypass ([references/scroll-storytelling.md](./references/scroll-storytelling.md), [templates/animation-storyboard.md](./templates/animation-storyboard.md)).
11. **Interactive 3D Assessment & Asset Production Workflow**: For suitable product sites, evaluate the **8-Question 3D Opportunity Assessment** and **6-Path 3D Asset Workflow (A–F)** ([references/threejs-webgl.md](./references/threejs-webgl.md) §0, [references/asset-direction.md](./references/asset-direction.md))—do not automatically reject 3D solely because no `.glb` exists yet, and never pass off generic placeholders or warped flat photos as real 3D commercial products.
12. **Interaction Justification**: Pass every notable effect through the *Removal Test* ([references/interactive-elements.md](./references/interactive-elements.md) §0); make earned interactions discoverable via visual affordances with full touch and keyboard parity.
13. **Scroll Interaction Mode & Transition Choreography**: Choose per-section scroll modes deliberately (**Mode A Native · Mode B Continuous Scrub · Mode C Scroll-Triggered Independent Timeline · Mode D Gesture-Based Scene Navigation · Mode E Hybrid**)—where for cinematic transitions, **the visitor controls WHEN a transition begins while independent time-based choreography controls HOW it completes**. Build a cohesive, calmed **transition vocabulary** (brand-derived directional curtains, cover-retract, expanding rects, masked reveals, material/camera continuity) rather than repetitive crossfades ([references/scroll-physics-viewport.md](./references/scroll-physics-viewport.md)).
14. **Mobile Experience & Stack Selection**: Compose portrait (`320–430px`), landscape (`max-height: 520px`), and tablet (`768–1024px`) independently with touch-native interactions (`pan-y` vertical scroll preservation), safe-area clearance, 4-tier **Adaptive Visual Quality** ([references/mobile-immersive-experience.md](./references/mobile-immersive-experience.md)), and the lightest stack aligned to existing dependencies ([references/technology-selection.md](./references/technology-selection.md)).

### Stage 3 — Prototype Core Experience, Implement, Validate & Critique
15. **Signature Prototype First → Full Implementation**: For `Immersive` / `Experimental` projects, **never** start with a boilerplate `Hero → Features → Cards → PDP → Footer` skeleton. Prove the **central spatial/interactive signature engine first** (breaking out of rectangular widget boxes onto the full viewport where appropriate, alongside its portrait mobile interpretation), then wrap navigation and commerce organically around it—with race-free atomic commit/rollback (an animation completing never implies navigation or media succeeded; commit destination state only on success or preserve/restore a complete valid state on failure), honest unavailable-media handling (never showing a wrong product!), properly cropped thumbnails, separated browsed vs. customer-selected state, unselected default sizing, stable DOM focus, full modal `inert`, and clean reduced-motion/no-WebGL fallbacks.
16. **Functional, Behavioral & Outcome Validation**: Verify syntax, local assets, automated contract/regression tests, production build, data integrity, and zero leaked copy. Inspect real rendered output where available across viewports (`320px–1920px+`), behavioral gesture tests (`Tests A–K`), and **Promised vs. Actually Implemented Creative Features** ([templates/design-audit.md](./templates/design-audit.md)). Report every optional check honestly as `passed`, `failed`, or `skipped`.
17. **9-Perspective Self-Critique, Refinement & Delivery**: Review honestly through all 9 user/craft perspectives and the 8 Creative Outcome Reality Questions ([templates/design-audit.md](./templates/design-audit.md) §4–5), fix concrete defects, re-verify, and deliver concisely with truthful verification evidence and remaining limitations.

---

## Reference Routing (Progressive Disclosure — Load Only What Fits)

| Domain / Need | Reference File |
| :--- | :--- |
| Discovery, Provisional Scope (A–E), Proportional Ideation, Accountability & Modes | [references/creative-directions.md](./references/creative-directions.md) |
| **Scroll Modes (A–E), Gesture Recognition, Transition Vocabulary & Scrollbar Modes** | [references/scroll-physics-viewport.md](./references/scroll-physics-viewport.md) |
| Connected Storyboarding, Continuous Objects, Motion Density & Motion Feasibility | [references/scroll-storytelling.md](./references/scroll-storytelling.md) |
| **Interactive 3D Opportunity Assessment, 6-Path 3D Asset Workflow & Cinematography** | [references/threejs-webgl.md](./references/threejs-webgl.md) |
| Asset Strategy, Material Realism, 3D Production Paths & Provenance | [references/asset-direction.md](./references/asset-direction.md) |
| Mobile-First Art Direction, Touch Parity, Safe Areas & Adaptive Visual Quality | [references/mobile-immersive-experience.md](./references/mobile-immersive-experience.md) |
| Interaction Justification Gate, Curiosity, Affordances & Tactile Microinteractions | [references/interactive-elements.md](./references/interactive-elements.md) |
| Brand Voice, Copy Wall, Authentic Language & Authoritative Data Integrity | [references/brand-voice-content.md](./references/brand-voice-content.md) |
| Tier 1 AI Clichés, Tier 2 Skill Defaults & 9-Question Originality Gate | [references/anti-generic-design.md](./references/anti-generic-design.md) |
| Visual Hierarchy, Typography Breadth, Micro-Layout Polish & Color Harmony | [references/design-principles.md](./references/design-principles.md) |
| 35 reusable animation patterns (triggers, sequences, code & fallbacks) | [references/animation-techniques.md](./references/animation-techniques.md) |
| E-Commerce Credibility, Browsed vs. Selected State, Sizing & Cart Integrity | [references/ecommerce-experiences.md](./references/ecommerce-experiences.md) |
| Editorial Layouts, Portrait Reframing, Filter Grids & Modal Media Safety | [references/layout-patterns.md](./references/layout-patterns.md) |
| Stack Selection (27+ Tools), Existing-Project Integration & SSR/SPA Lifecycle | [references/technology-selection.md](./references/technology-selection.md) |
| Core Web Vitals, GPU Ownership, Asset Optimization & Disposal | [references/performance.md](./references/performance.md) |
| Inclusive Motion, Stable DOM Focus, Full Modal Inertness, ARIA & Contrast | [references/accessibility.md](./references/accessibility.md) |
| **55 indexed repos** + 18 deep interactive case studies & research rigor | [references/repository-index.md](./references/repository-index.md) |

- **Blueprints & Utilities**: `examples/` (`34` modules), `templates/` ([creative-brief.md](./templates/creative-brief.md), [animation-storyboard.md](./templates/animation-storyboard.md), [implementation-plan.md](./templates/implementation-plan.md), [design-audit.md](./templates/design-audit.md)), `scripts/` ([audit-project-stack.mjs](./scripts/audit-project-stack.mjs), [validate-skill.mjs](./scripts/validate-skill.mjs)).
