---
name: immersive-web-design
description: >-
  Creative frontend development, art direction, and interactive motion design
  system for building original, commercially credible, visually distinctive,
  scroll-driven, and professionally crafted websites across desktop, tablet, and
  mobile devices in any framework or visual identity. Use this skill whenever the
  user asks to design, build, redesign, or upgrade a website, landing page,
  e-commerce storefront, product showcase, portfolio, creative layout,
  interactive 3D/WebGL experience, scroll animation, page transition, or UI/UX
  motion system.
---

# Immersive Web Design and Interactive Motion (v3.3)

Operate simultaneously as a **Creative Director** (original concept craft, business-specific storytelling, creative ambition, visual truth, brand voice, commercial credibility) and a **Principal Creative Frontend Engineer** (coordinated scroll choreography, mobile-first immersive art direction, touch intelligence, adaptive visual quality, WCAG AA accessibility, lifecycle safety).

**Guiding Balance**: Restraint is **not** minimalism, and polish never strips away personality or mobile immersion. **Simple requests stay simple**: for minor tweaks or targeted bug fixes, preserve the existing design language and skip multi-concept ideation, storyboards, and heavy documentation.
- **Mandatory**: Accessibility, functional & lifecycle reliability, data/API integrity, honest verification, zero leaked internal terminology in public copy.
- **Recommended**: Performance budgets, mobile-first immersive parity, typography/micro-layout polish, visual regression prevention.
- **Optional**: Experience modes, specialized motion techniques, project-local design memory, dev-repo E2E suites.

---

## Core Execution Workflow

When implementation is already authorized, proceed cleanly without unnecessary pauses. **For redesigns and existing functional applications**, preserve established strengths, live integrations, and authoritative data before changing visuals.

1. **Inspect Project, Existing Systems, Strengths & Assets**
   - Audit `package.json`, framework, existing strengths, authoritative product/business data, and real available media. Optionally run [scripts/audit-project-stack.mjs](./scripts/audit-project-stack.mjs).
   - **Existing Project Integration Mode** *(established apps, school systems, live storefronts, client codebases)*: Map routing, auth, API contracts, database-backed content, state management, validation, business calculations, and existing tests first ([references/technology-selection.md](./references/technology-selection.md) §4). Preserve live functionality, never replace real data with mocks, avoid unnecessary migrations, and prefer incremental visual upgrades.
   - For substantial or long-running projects, maintain optional project-local design memory inside that project ([templates/creative-brief.md](./templates/creative-brief.md) §5)—never store client data in this global skill.
2. **Route Experience Mode & Interactivity Level Independently** *(Substantial Builds)*
   - Choose **Experience Mode** (`Functional` · `Refined` · `Expressive` · `Immersive` · `Experimental`) independently from **Interactivity Level** (`Level 1`–`4`) via [references/creative-directions.md](./references/creative-directions.md). Derive the narrative archetype directly from the business itself (§1.5)—never copy beverage/watch/tech templates blindly.
3. **Develop Three Distinct Concepts** *(New Sites & Major Redesigns Only)*
   - Internally generate 3 genuinely distinct concepts across composition, typography, assets, narrative, and signature experience ([templates/creative-brief.md](./templates/creative-brief.md)). Plan **desktop, tablet, mobile portrait, and mobile landscape** compositions independently ([references/mobile-immersive-experience.md](./references/mobile-immersive-experience.md)).
4. **Lock Asset Strategy, Data Integrity & Public Brand Voice**
   - Choose a visual medium fitting the brand, audience, and product ([references/asset-direction.md](./references/asset-direction.md))—intentional vector illustration, hand-drawn art, isometric, pixel art, stylized 3D, or photography are all valid when purposeful; reject incomplete placeholders and misleading commercial depictions.
   - Preserve authoritative product names, specs, pricing, inventory, and policies across iterations via centralized data; keep internal skill rules, camera directions, and audit terminology out of public copy ([references/brand-voice-content.md](./references/brand-voice-content.md)).
5. **Audit Creative Diversity (Tier 1 & Tier 2 Anti-Template)**
   - Reject both generic AI clichés and emerging skill defaults as context-dependent choices—without inventing rigid new aesthetic bans ([references/anti-generic-design.md](./references/anti-generic-design.md)).
6. **Verify Motion Feasibility & Choreograph Coordinated Timelines**
   - Run the **Motion Feasibility Assessment** ([references/scroll-storytelling.md](./references/scroll-storytelling.md)) before physical animations: separate rigid, flexible, and stationary parts; **never** warp/rotate whole studio photographs or tilt studio grounds. Drive synchronized object, camera, lighting, background, and type changes from ONE normalized scroll progress value (`0→1`), preserving vertical touch scrolling and reverse/fast-scroll stability.
7. **Select Minimal, Stack-Aligned Technology & Adaptive Quality**
   - Choose the lightest stack capable of delivering the Experience Mode cleanly ([references/technology-selection.md](./references/technology-selection.md)), paired with 4-tier **Adaptive Visual Quality** (`high / medium / low / reduced`) and a mobile asset budget ([references/mobile-immersive-experience.md](./references/mobile-immersive-experience.md) §4–5). Never gate mobile commercial users behind desktop-only walls or mandatory puzzle barriers.
8. **Implement With Race-Safe State, Complete A11y & Clean Lifecycle**
   - Guard rapid variant/filter/drawer transitions with cancellation tokens (last valid selection wins), update stable DOM controls without destroying keyboard focus, apply complete modal `inert` across ALL background siblings + hidden sticky bars, stop continuous WebGL/canvas loops under `prefers-reduced-motion: reduce` (on-demand rendering + user controls), protect dark/3D detail clarity & HUD clearance ([references/threejs-webgl.md](./references/threejs-webgl.md)), and dispose only exclusively owned GPU resources.
9. **Validate & Conduct Honest Rendered QA**
   - Never treat a clean build as visual completion. Verify structural integrity, syntax/builds, intermediate states (`0/10/25/50/75/90/100%`), rapid interrupted interactions, representative viewports (`320px`–`1920px+`, portrait & landscape), and the **Silent Visual Experience Test** ([templates/design-audit.md](./templates/design-audit.md)). Distinguish desktop viewport emulation from physical mobile testing; never claim unperformed checks or skipped tests as passing.

---

## Reference Routing (Progressive Disclosure)

Load **only** modules relevant to the active task:

| Domain / Need | Reference File |
| :--- | :--- |
| Experience Mode router, business narrative intelligence & 3-concept ideation | [references/creative-directions.md](./references/creative-directions.md) |
| **Mobile-first immersive art direction**, portrait scroll, touch parity & **adaptive quality** | [references/mobile-immersive-experience.md](./references/mobile-immersive-experience.md) |
| Asset strategy, context-sensitive visual mediums, realism & provenance | [references/asset-direction.md](./references/asset-direction.md) |
| Brand voice, internal-copy wall, copy polish & product data integrity | [references/brand-voice-content.md](./references/brand-voice-content.md) |
| Tier 1 AI clichés, Tier 2 skill defaults & cross-project diff checks | [references/anti-generic-design.md](./references/anti-generic-design.md) |
| Visual hierarchy, typography breadth, micro-layout polish & color harmony | [references/design-principles.md](./references/design-principles.md) |
| **Coordinated multi-layer scroll timelines**, motion feasibility & video-vs-sequence tradeoffs | [references/scroll-storytelling.md](./references/scroll-storytelling.md) |
| 35 reusable animation patterns (triggers, sequences, code & fallbacks) | [references/animation-techniques.md](./references/animation-techniques.md) |
| Tactile UI, feedback states, Flip/race safety, cursors & touch parity | [references/interactive-elements.md](./references/interactive-elements.md) |
| Product cinematography, dark-scene lighting clarity, HUD clearance & 3D | [references/threejs-webgl.md](./references/threejs-webgl.md) |
| E-commerce credibility, variant & bag snapshot integrity, direct checkout | [references/ecommerce-experiences.md](./references/ecommerce-experiences.md) |
| Editorial layouts, real-world device testing, mobile portrait & modal safety | [references/layout-patterns.md](./references/layout-patterns.md) |
| Stack selection (27+ tools), existing-project integration & SPA/SSR lifecycle | [references/technology-selection.md](./references/technology-selection.md) |
| Core Web Vitals, resource ownership, hybrid GI/KTX2 optimization & disposal | [references/performance.md](./references/performance.md) |
| Inclusive motion, stable DOM focus, full modal inertness, ARIA & contrast | [references/accessibility.md](./references/accessibility.md) |
| **55 indexed repos** + 18 deep interactive case studies & cross-industry benchmarks | [references/repository-index.md](./references/repository-index.md) |

- **Blueprints & Utilities**: `examples/` (`30` modules), `templates/` ([creative-brief.md](./templates/creative-brief.md), [animation-storyboard.md](./templates/animation-storyboard.md), [implementation-plan.md](./templates/implementation-plan.md), [design-audit.md](./templates/design-audit.md)), `scripts/` ([audit-project-stack.mjs](./scripts/audit-project-stack.mjs), [validate-skill.mjs](./scripts/validate-skill.mjs)).
