# Creative Layouts & Independent Responsive Art Direction

Original layouts break free from repetitive "centered heading + 3 equal cards" stacks through deliberate grid geometry, scale contrast, negative space, and **independently composed desktop, tablet, and mobile art direction**.

---

## 1. Breaking Away From Rectangular Component Thinking & Layout Archetypes

**Anti-Widget-Box Principle**: Conventional templates trap every interactive element inside a `1px`-bordered `16:10` rectangular box next to a text column, turning an "immersive" launch into stacked demo widgets. For `Immersive` and `Experimental` builds, treat the **entire `100vw × 100svh` viewport as a single living spatial canvas**—using full-bleed environments, subjects extending beyond frames, shared visual surfaces across scenes, continuous camera push-ins, layered foreground/background depth, and floating contextual typography positioned around the subject. Retain crisp conventional containers strictly where they improve scanning, forms, tables, or operational clarity.

| Layout Pattern | Structural Signature | Best Fit | Pitfalls to Avoid |
| :--- | :--- | :--- | :--- |
| **Editorial Asymmetric Spread (12-col CSS Grid)** | Offset plate proportions (`cols 1–7` + `cols 9–12`), deliberate empty breathing columns, subtle rhythm alternation. | Luxury monographs, photography, architecture, botanical/culinary storytelling, fashion. | Never reuse the exact same column offsets on every page; redefine vertical cadence intentionally below `768px`. |
| **Full-Bleed Atmospheric Immersion** | Edge-to-edge `100svh` photography or film with corner-anchored calm typography and minimal navigation. | Hospitality, fragrance, automotive, luxury launches, architecture hero moments. | Always use `100svh` / `100dvh` (not raw `100vh`) so mobile address bars never clip CTAs. |
| **Borderless Open-Canvas Flow** | Content organized purely through spatial proximity, scale contrast, and tonal surface bands—zero boxes or borders. | Botanical skincare, minimalist photography, artisan food/coffee, calm editorial narratives. | Don't add decorative `1px` rectangular boxes when whitespace already creates clear grouping! |
| **Monumental Typographic Poster** | Oversized display type acting as graphic structure paired with concise body measures (`42–56ch`). | Cultural festivals, brutalist/neo-brutalist brands, streetwear drops, creative agencies. | Guard against horizontal overflow with `overflow-x: clip` (never `overflow-x: hidden` on sticky ancestors). |
| **Sticky Split-Screen Narrative** | One column stays anchored (`position: sticky; top: 0; height: 100svh`) while the adjacent editorial column advances. | Product detail walkthroughs, case studies, SaaS feature narratives. | Keep ancestors free of `overflow: hidden` (use `overflow: clip`). |
| **Operational Utility Grid** | Persistent sidebar/topbar, dense scannable KPIs, filterable tables, crisp slide-over inspector drawers. | Business dashboards, admin consoles, SaaS applications, local booking portals. | Zero scroll hijacking, zero decorative parallax, clear density balance. |
| **Purposeful Bento Layout** *(Use Sparingly)* | Asymmetric `grid-template-areas` uniting genuinely heterogeneous visual artifacts (live widget, key metric, macro visual). | Hardware specs, technical SaaS capability overviews. | Reject generic icon-and-blurb bento grids. |

---

## 2. Independent Responsive Art Direction & Real-World Device Polish

Treat **mobile portrait**, **mobile landscape**, **tablet**, **laptop**, and **desktop** as independently considered compositions that preserve the brand's creative identity rather than crushing desktop geometry or stripping every interaction away. *(For deep portrait scroll choreography, mouse-to-touch gesture parity, 4-tier adaptive graphical quality, and mobile asset pipelines, load `references/mobile-immersive-experience.md`.)*

### Representative Testing Viewports *(Testing Dimensions — NOT Mandatory CSS Breakpoints)*
Validate layouts and motion across representative device widths: **`320px`** (narrow resilience), **`360px`**, **`390px`**, **`430px`** (mobile portrait) · **`768px`**, **`1024px`** (tablet / small laptop) · **`1366px`**, **`1440px`**, **`1920px`** (laptop / desktop) · **ultrawide** (cap max measure cleanly). Verify portrait/landscape orientation flips, dynamic mobile address bar resizing (`100svh`/`100dvh`), safe-area insets (`env(safe-area-inset-bottom)`), text zoom (`125%–200%`), mobile virtual keyboard behavior, and `0px` horizontal overflow (`scrollWidth <= innerWidth`). Distinguish desktop browser emulation honestly from physical iOS/Android device testing.

### Portrait Composition & Interaction Guidelines
1. **Portrait-First Framing**:
   - Serve vertical/portrait image crops (`4:5`, `3:4`) or full-bleed `100svh` portrait plates on mobile instead of tiny wide `16:9` strips lost in empty space.
   - For 3D / WebGL scenes, author a **separate mobile camera rig** (pulled-back distance / adjusted `fov` / dedicated top-stage-above-copy vertical framing) so the 3D subject never sits awkwardly behind unreadable mobile paragraphs!
2. **Preserve Creative Spirit With Touch-Native Interactions**:
   - Replace desktop vertical-to-horizontal scroll pinning with **tactile native horizontal swipe carousels** (`overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-inline: var(--pad)`) complete with crisp progress dots or swipe affordances—never turn a gallery into a lifeless 12-screen vertical slog unless vertical editorial pacing fits better.
   - Replace hover-only reveals with crisp tap-to-toggle cards, inline angle switchers, or swipeable before/after sliders.
3. **Shorter Mobile Scroll Budgets**:
   - Condense scrubbed scroll spans (`50%–65%` of desktop pixel travel) so thumb scrolling feels energetic and rewarding rather than exhausting.
4. **Thumb-Zone Ergonomics & Target Sizes**:
   - Anchor key actions (sticky purchase bars, drawer triggers, swatch pickers, next/prev gallery buttons) comfortably within natural thumb reach (`≥ 44×44px` tap targets, clear spacing between adjacent buttons).
5. **Tablet (`768×1024`) Deliberation**:
   - Audit `768px` explicitly—avoid awkward half-crushed 12-column grids or orphaned single cards on the last row. Switch gracefully to 2-column editorial ratios or intentional portrait chapters.

---

## 3. Structural CSS Craft & Live-Tested Layout Safeguards

1. **Use `overflow-x: clip` Instead of `overflow-x: hidden`**: Prevents horizontal overflow without breaking `position: sticky` or GSAP pinning.
2. **Scrollable Modal Media Safety (Live-Tested Fix)**:
   - **NEVER** combine `display: grid; grid-template-rows: auto auto 1fr` + `max-height: 90svh` + an `aspect-ratio` SVG/media child inside a scrollable modal—CSS Grid can compress the media track while the child bleeds over the modal text body!
   - **Always** build media-rich modals as `display: flex; flex-direction: column; max-height: 90svh; overflow-y: auto;` with `flex: 0 0 auto` on a sticky header bar (`position: sticky; top: 0; z-index: 4`) and an explicitly sized media frame (`height: clamp(200px, 36vh, 360px); overflow: hidden;`) above `flex: 1 0 auto` body content.
3. **Dynamic Filter Grid Alignment**:
   - When combining asymmetric `:nth-child()` editorial grid spans with category filters (`GSAP Flip` / `display: none`), toggle a `data-filtered="true"` state that switches visible cards to clean balanced spans (`grid-column: span 6; margin-top: 0`) so filtered views never leave orphaned gaps!
4. **Seamless Route & Layout Transitions**:
   - Prefer native **CSS View Transitions API** (`document.startViewTransition`) for shared-element card/lightbox morphs and Monograph ↔ Index toggles; use **GSAP Flip** for complex multi-node filter re-ordering; keep MPA curtain wipes `≤ 500ms` with focus management and `aria-live` route announcements.
