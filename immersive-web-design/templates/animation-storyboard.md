# Continuous Experience Storyboard & Scene Choreography (v3)

Use for **Expressive, Immersive, and Experimental** projects to choreograph a continuous sequence of connected visual scenes with shot variety, believable physics, unobstructed safe zones, and independent mobile art direction.

---

## 1. Narrative Spine & Global Continuity

- **Experience Mode & Technical Level**: `[e.g., Immersive · Level 3]`
- **Subject-Derived Signature Interaction**: `[Unique interaction derived from the subject's physical behavior, material, or ritual]`
- **Persistent Connected Element(s)**: `[Subject, light atmosphere, or framing thread uniting scenes]`
- **Direct Functional Bypass**: `[How visitors reach Buy / Book / Contact / Archive immediately without scrolling through every scene]`
- **Initial Fallback Asset** *(if WebGL/video/canvas hero)*: `[Instant-LCP matched static photograph/poster visible before hydration]`

---

## 2. Continuous 14-Field Scene-by-Scene Storyboard

Duplicate the block below for every major scene (`Scene 01 — Opening Hook` through `Final Scene — Resolution & Action`, including deliberate **Resting Moments**):

### Scene `[01]` — `[Scene Title & Role (e.g., Opening Hook / Beauty Shot / Macro / Climax / Rest / Conversion)]`
| Field | Specification |
| :--- | :--- |
| **01. Scroll Progression Range** | `[e.g., 0% – 18% total scroll / 100svh]` |
| **02. Initial Visual State** | `[Exact starting position, framing, opacity, light]` |
| **03. Final Visual State** | `[Exact ending state matching Scene N+1 initial state]` |
| **04. Primary Focal Subject** | `[What owns eye attention — keep completely unobstructed]` |
| **05. Camera Position & Movement** | `[Shot type (Establishing / Telephoto Beauty / Profile / Macro / Oblique Exploded), FOV, motion]` |
| **06. Environmental & Lighting Changes** | `[Surface tone, shadow stability, rim/key shift, atmospheric warmth]` |
| **07. Typography Behavior & Safe Zone** | `[Exact safe band clearing focal subject; entry/exit timing]` |
| **08. Object Transformations** | `[Physically feasible motion only—no tilted photo backgrounds or occluded exploded interiors]` |
| **09. Intended Emotional Response** | `[e.g., Quiet anticipation / tactile amazement / assured trust]` |
| **10. Information Communicated** | `[Single core takeaway readable visually even without heavy explanation]` |
| **11. Transition Into Next Scene** | `[Seamless continuous handoff mechanism]` |
| **12. Reverse-Scroll Behavior** | `[Rewinds smoothly with zero snapped jumps or hidden text]` |
| **13. Independent Mobile Portrait Adaptation** | `[Portrait 360–390px crop, vertical camera path, touch-native controls, condensed scroll]` |
| **14. Reduced-Motion Alternative** | `[Static crisp frame + accessible buttons/tabs/sliders, ≤150ms crossfade]` |

---

## 3. Physical Realism & State Integrity Pre-Flight

- `[ ]` Every camera change reveals genuinely distinct information (not merely sliding one static view left ↔ right).
- `[ ]` Any exploded view uses an unobstructed oblique angle with wide spacing, zero dial/shell occlusion, and a follow-up macro detail view.
- `[ ]` Single source of truth syncs selected product variant/colorway/size across EVERY scene, viewer, sticky bar, and cart.
- `[ ]` Zero `clip-path` or `transform` placed on ancestors of GSAP `pin: true` sections.
- `[ ]` Slow scroll, fast flick scroll, reverse scroll, interrupted clicks, keyboard `Tab`/`PageDown`, and `#anchor` links work flawlessly.
