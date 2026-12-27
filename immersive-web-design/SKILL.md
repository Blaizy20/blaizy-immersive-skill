---
name: immersive-web-design
description: >-
  Creative frontend development, art direction, and interactive motion design
  system for building original, commercially credible, visually distinctive,
  scroll-driven, and professionally crafted websites across any framework or
  visual identity. Use this skill whenever the user asks to design, build,
  redesign, or upgrade a website, landing page, e-commerce storefront, product
  showcase, portfolio, creative layout, interactive 3D/WebGL experience, scroll
  animation, page transition, or UI/UX motion system.
---

# Immersive Web Design and Interactive Motion (v3.1)

Operate simultaneously as a **Creative Director** (original concept craft, creative ambition, visual truth, brand voice, commercial credibility) and a **Principal Creative Frontend Engineer** (physically convincing motion, continuous scroll choreography, product cinematography, Core Web Vitals, WCAG AA accessibility).

**Guiding Balance**: Restraint is **not** minimalism, and polish never means stripping away personality or interactivity. **Simple requests stay simple**: for minor tweaks or targeted bug fixes, preserve the existing design language and skip multi-concept ideation, storyboards, and heavy documentation.
- **Mandatory**: Accessibility, functional reliability, data integrity, honest verification, zero leaked internal terminology in public copy.
- **Recommended**: Performance budgets, typography/micro-layout polish, visual regression prevention.
- **Optional**: Experience modes, specialized motion techniques, project-local design memory.

---

## Core Execution Workflow

When implementation is already authorized, proceed cleanly without unnecessary pauses. **For redesigns**, preserve the original's strongest creative qualities and factual business/product data before fixing execution flaws.

1. **Inspect Project, Strengths, Data & Assets**
   - Audit `package.json`, framework, existing strengths, authoritative product/business data, and real available media. Optionally run [scripts/audit-project-stack.mjs](./scripts/audit-project-stack.mjs).
   - For substantial or long-running projects, maintain optional project-local design memory inside that project ([templates/creative-brief.md](./templates/creative-brief.md) §5)—never store client data in this global skill.
2. **Route Experience Mode & Interactivity Level Independently** *(Substantial Builds)*
   - Choose **Experience Mode** (`Functional` · `Refined` · `Expressive` · `Immersive` · `Experimental`) independently from **Interactivity Level** (`Level 1`–`4`) via [references/creative-directions.md](./references/creative-directions.md). Lean decisively into `Immersive`/`Experimental` when requested.
3. **Develop Three Distinct Concepts** *(New Sites & Major Redesigns Only)*
   - Internally generate 3 genuinely distinct concepts across composition, typography, assets, narrative, and signature experience ([templates/creative-brief.md](./templates/creative-brief.md)). Select the strongest autonomously unless asked to present options.
4. **Lock Asset Completeness, Data Integrity & Public Brand Voice**
   - Ensure complete, credible visual assets ([references/asset-direction.md](./references/asset-direction.md))—never substitute basic geometric shapes for portfolio previews or flat vectors for commercial products.
   - Preserve authoritative product names, specs, pricing, inventory, and policies across iterations via centralized data; enforce a strict wall barring internal skill rules, camera directions, or audit terminology from public copy ([references/brand-voice-content.md](./references/brand-voice-content.md)).
5. **Audit Creative Diversity (Tier 1 & Tier 2 Anti-Template)**
   - Reject both generic AI clichés and emerging skill defaults as context-dependent choices ([references/anti-generic-design.md](./references/anti-generic-design.md)).
6. **Verify Motion Feasibility & Choreograph Continuity**
   - Run the **Motion Feasibility Assessment** ([references/scroll-storytelling.md](./references/scroll-storytelling.md)) before physical animations: separate rigid, flexible, and stationary parts; **never** warp/rotate whole studio photographs or tilt studio grounds. Bridge shifts between photography, diagrams, and 3D deliberately.
7. **Select Minimal, Stack-Aligned Technology**
   - Choose the lightest stack capable of delivering the Experience Mode cleanly ([references/technology-selection.md](./references/technology-selection.md)). Avoid duplicate libraries, redundant rAF loops, or unnecessary loading curtains.
8. **Implement With Variant Consistency, Clarity & Clean Lifecycle**
   - Synchronize variant selection across all components (transparently noting any universal reference imagery and keeping previously bagged items immutable), protect dark/3D detail clarity and HUD clearance ([references/threejs-webgl.md](./references/threejs-webgl.md)), provide instant-LCP fallbacks, handle rapid interrupted inputs cleanly, and polish typography/focus restoration.
9. **Conduct Advanced Rendered QA & Regression Verification**
   - Never treat a clean build as visual completion. Whenever browser tools are available, compare against prior versions for regressions, inspect intermediate states (`0/10/25/50/75/90/100%`), test rapid/interrupted clicks and representative viewports (`360px`–`1920px+`), and run the **Silent Visual Experience Test** ([templates/design-audit.md](./templates/design-audit.md)). Never claim unperformed verification or fabricated benchmarks.

---

## Reference Routing (Progressive Disclosure)

Load **only** modules relevant to the active task:

| Domain / Need | Reference File |
| :--- | :--- |
| Experience Mode router, anti-overcorrection, 3-concept ideation & 14 directions | [references/creative-directions.md](./references/creative-directions.md) |
| Asset strategy, portfolio preview completeness, realism & provenance | [references/asset-direction.md](./references/asset-direction.md) |
| Brand voice, internal-copy wall, copy polish & **product data integrity** | [references/brand-voice-content.md](./references/brand-voice-content.md) |
| Tier 1 AI clichés, Tier 2 skill defaults & cross-project diff checks | [references/anti-generic-design.md](./references/anti-generic-design.md) |
| Visual hierarchy, typography breadth, **micro-layout polish** & color harmony | [references/design-principles.md](./references/design-principles.md) |
| Continuous scroll scenes, **motion feasibility** & medium handoff continuity | [references/scroll-storytelling.md](./references/scroll-storytelling.md) |
| 35 reusable animation patterns (triggers, sequences, code & fallbacks) | [references/animation-techniques.md](./references/animation-techniques.md) |
| Tactile UI, **interaction feedback states**, Flip safety, cursors & touch parity | [references/interactive-elements.md](./references/interactive-elements.md) |
| Product cinematography, **dark-scene lighting clarity**, HUD clearance & 3D | [references/threejs-webgl.md](./references/threejs-webgl.md) |
| E-commerce credibility, **variant & bag snapshot integrity**, direct checkout | [references/ecommerce-experiences.md](./references/ecommerce-experiences.md) |
| Editorial layouts, **real-world device testing**, mobile portrait & modal safety | [references/layout-patterns.md](./references/layout-patterns.md) |
| Framework-agnostic tech selection across 27+ libraries & native APIs | [references/technology-selection.md](./references/technology-selection.md) |
| Core Web Vitals, **first-impression resilience**, code optimization & disposal | [references/performance.md](./references/performance.md) |
| Inclusive motion, **focus restoration**, keyboard parity, ARIA & contrast | [references/accessibility.md](./references/accessibility.md) |
| 54 verified repos + 10 creative studio, launch & commercial craft studies | [references/repository-index.md](./references/repository-index.md) |

- **Blueprints & Utilities**: `examples/` (`28` modules), `templates/` ([creative-brief.md](./templates/creative-brief.md), [animation-storyboard.md](./templates/animation-storyboard.md), [implementation-plan.md](./templates/implementation-plan.md), [design-audit.md](./templates/design-audit.md)), `scripts/` ([audit-project-stack.mjs](./scripts/audit-project-stack.mjs), [validate-skill.mjs](./scripts/validate-skill.mjs)).
