# Design Principles, Visual Composition & Motion Art Direction

Exceptional interactive websites succeed on **creative direction, visual truth, and composition first—animation second**. Motion amplifies hierarchy, pacing, and materiality; it never rescues weak art direction.

---

## 1. Visual Hierarchy, Framing & Optical Clarity

- **One Primary Focal Point per Viewport**: Every screen height (`100svh`) should present one unmistakable visual hero, calm supporting context, and a clear path forward.
- **Optical Clearance Around Focal Subjects**: Protect photographs, products, and 3D subjects from accidental collisions with overlapping headlines, floating badges, sticky bars, or specification trays. Where typography intersects imagery intentionally (e.g., editorial spreads), place copy strictly in quiet negative zones with verified contrast.
- **Cinematic Pacing & Resting Moments**: Alternate visual intensity purposefully:
  - *Establishing wide frame* → *calm typographic breathing space* → *tactile detail / macro focus* → *interactive centerpiece* → *clean resting resolution*.
  - Never stack back-to-back dense visual spectacles without quiet negative space to let the eye reset.
- **Squint Test**: Mentally blurring the viewport should reveal intentional massing, asymmetrical balance, and clean reading flow.

---

## 2. Typography Architecture (Beyond Monospace Habits)

Typography establishes cultural voice faster than any animation. Match type systems to the brand's actual world—**do not reflexively add uppercase monospace eyebrows (`01 // ...`) to every project**:

- **Editorial / Botanical / Hospitality / Monographs**: High-contrast serif or calligraphic italic display (`Cormorant Garamond`, `Instrument Serif`, `Newsreader`, `Playfair Display`) paired with warm humanist sans (`Plus Jakarta Sans`, `DM Sans`, `Source Sans 3`). Use natural lowercase or refined italic labels instead of technical monospace.
- **Modern Retail / Culinary / Local Services**: Friendly geometric or humanist grotesque (`Inter`, `Plus Jakarta Sans`, `Outfit`, `Work Sans`) with clear price/hour legibility and warm scale contrast.
- **Hardware / Industrial / Developer Tools**: Precision grotesque (`Space Grotesk`, `Geist`, `Syne`) paired with `JetBrains Mono` / `IBM Plex Mono` strictly where tabular metrics, code, coordinates, or hardware specs genuinely belong.
- **Streetwear / Cultural Campaigns**: Expressive condensed or wide display (`Barlow Condensed`, `Archivo Black`, `Oswald`) paired with understated utilitarian body copy.

### Fluid Scale, Optical Hygiene & Micro-Layout Polish
- Use fluid `clamp()` sizing so headlines command desktop space without breaking mobile `360px` layouts:
  - Display Hero: `clamp(2.4rem, 7vw, 7rem)`, `line-height: 1.0–1.08` *(keep ≥ 1.0 when animating masked line splits to prevent descender clipping!)*, tracking `-0.02em` to `-0.04em`.
  - Body Copy: `clamp(0.98rem, 1.05vw, 1.125rem)`, `line-height: 1.58–1.7`, `max-width: 60ch`; keep supporting metadata legible (`≥ 0.75rem / 12px`) without excessive wide tracking.
- Apply `text-wrap: balance` on display headings (prevents orphaned single words on final lines), `text-wrap: pretty` on prose paragraphs, and `font-variant-numeric: tabular-nums` on prices, financial figures, timers, and counters.
- **Final Micro-Layout Pass**: Validate realistic long product names, multi-digit prices, icon alignment, consistent component padding/section cadence, and browser zoom (`125%–200%`). Preserve intentional negative space that serves composition—never crush whitespace mechanically.

---

## 3. Color Harmony & Cultural Palette Diversity

Break out of repetitive black/off-white/vermilion loops by deriving color tokens from the subject's **real physical environment and materials** (e.g., sage/parchment/amber glass for botanicals; roasted umber/unbleached washi/matcha for Japanese coffee; warm limestone/timber/daylight blue for architecture; crisp daylight studio white for healthcare/local craft):

- **5 Disciplined Semantic Roles**:
  - `--surface-canvas`: Primary background canvas.
  - `--surface-elevated`: Quiet tonal shift (`+3%` to `+6%` lightness delta) rather than heavy drop shadows.
  - `--ink-primary`: High-contrast body/display ink (`≥ 7:1` preferred, `≥ 4.5:1` mandatory).
  - `--ink-muted`: Captions and supporting metadata (`≥ 4.5:1` WCAG AA safe).
  - `--accent-primary`: Single disciplined accent reserved for key actions and focal highlights.
- **OKLCH Surface Transitions**: Interpolate chapter surface shifts in `oklch()` (or synchronized tonal chapters) and verify WCAG AA contrast across **every** surface polarity and header overlap boundary.

---

## 4. Motion Art Direction & Physics Vocabulary

Define a **single coherent motion language** per brand before animating:

| Brand Temperament | Easing / Physics Profile | Typical Durations | Emotional Character |
| :--- | :--- | :--- | :--- |
| **Luxury / Botanical / Editorial / Architecture** | Expo-out / Quint-out (`cubic-bezier(0.19, 1, 0.22, 1)`, GSAP `power4.out`) | `650ms – 1050ms` | Unhurried, tactile, serene deceleration; zero bounce. |
| **Operational / Local Service / Modern Corporate** | Crisp quart-out (`cubic-bezier(0.22, 1, 0.36, 1)`) | `140ms – 260ms` | Trustworthy, instantaneous, zero friction. |
| **Cinematic / Automotive / Hardware Launch** | Scrubbed inertia (`scrub: 0.8–1.1`) + `power3.inOut` transitions | Continuous + `700–1100ms` | Weighted camera momentum, seamless continuity. |
| **Playful / Cultural / Festival** | Tactile springs (`stiffness: 240, damping: 18`) or crisp stepped offsets | `120ms – 550ms` | Direct physicality, responsive snap, opt-in micro-delight. |

### Five Golden Rules of Motion Restraint
1. **Stillness Makes Motion Meaningful**: Keep navigation, forms, and long-form reading calm so hero transitions stand out.
2. **Exit 25–35% Faster Than Entry**: Dismissals and closures should feel immediate.
3. **Direction Encodes Physical Origin**: Drawers enter from their docked edge; shared elements travel cleanly to their destination.
4. **Never Delay First Paint**: Hero LCP content must be legible immediately without blocking curtains.
5. **Every Interaction Must Be Interruptible**: Rapid clicks, hover sweeps, and reverse scrolls must never jam or leave stale states.
