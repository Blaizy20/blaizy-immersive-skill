# Rendered Visual QA, Intermediate States & Regression Audit (v3.1)

**Mandatory Rule**: Never declare a design complete solely because code compiles or builds succeed. Whenever browser tools are available, inspect rendered pixels and live interactions across representative devices. **Never claim visual verification that was not performed**—document tooling blocks transparently.

---

## 1. Verification Evidence & Baseline Regression Log

- **Verification Mode** *(Never claim physical mobile testing based solely on desktop viewport resizing!)*:
  `[ ] Physical iOS / Android Device` · `[ ] Desktop Browser Emulation (Screenshots + Motion)` · `[ ] Manual User Visual Review` · `[ ] Blocked / Static Build Only (state exact cause)`
- **Browser Engines Tested**: `[ ] Chromium` · `[ ] WebKit / Safari` · `[ ] Firefox`
- **Representative Viewports Checked** *(testing dimensions, not mandatory CSS breakpoints)*:
  `[ ] 320px` · `[ ] 360px` · `[ ] 390px` · `[ ] 430px` · `[ ] 768px` · `[ ] 1024px` · `[ ] 1366px` · `[ ] 1440px` · `[ ] 1920px` · `[ ] Portrait & Landscape Orientation`
- **Console / Runtime Errors**: `[Count]` · **Horizontal Overflow (`scrollWidth <= innerWidth`)**: `[Pass/Fail]` · **Browser Zoom (`125%–200%`)**: `[Pass/Fail]`
- **Touch, Mobile & Fallback Parity**: `[ ] Vertical scroll past canvases/viewers` · `[ ] Sticky bar safe-area clearance` · `[ ] WebGL-off & slow/missing asset fallback` · `[ ] Reduced-motion zero-loop static parity`
- **Prior Baseline Regression Comparison** *(Substantial Redesigns / Upgrades)*:
  - `[ ]` Preserved visual identity & strongest interactions (no overcorrection regression)
  - `[ ]` Preserved authoritative product/business specs, prices, variants & policies
  - `[ ]` Previously resolved visual/layout defects confirmed absent
  - `[ ]` Changing product variant AFTER adding to bag keeps prior bag line items intact

---

## 2. Intermediate Animation State & Stress Testing

Inspect major scroll, filter, and interactive transitions at:
- `[ ]` **0%** (Initial paint — instant-LCP fallback visible, zero invisible hero or FOUC)
- `[ ]` **10%** (Clean onset — no jump cuts or sudden clipping)
- `[ ]` **25%** (Quarter progress — no collapsing containers or text overlap)
- `[ ]` **50%** (Midpoint — focal subject clear, ground/lighting physically coherent)
- `[ ]` **75%** (Three-quarter peak — mechanism/detail visible without foreground occlusion)
- `[ ]` **90%** (Deceleration settle — smooth convergence, zero jitter)
- `[ ]` **100%** (Final resting state — crisp lock, clean height/padding)

### Interactive & Edge Stress Checks
- `[ ]` Rapid repeated clicks & multiple consecutive filter selections (zero overlap / duplicate tweens)
- `[ ]` Interrupted mid-flight animations, reverse scrolling & rapid direction flips
- `[ ]` Resizing browser mid-animation, navigating mid-animation & returning to visited sections
- `[ ]` Slow asset loading / immediate scrolling / asset-failure & WebGL-unavailable fallbacks

---

## 3. Silent Visual Experience Test *(Complementing Standard Usability Review)*

Temporarily disregard all explanatory marketing text, numbers, and technical captions, then verify purely through rendered visuals and motion:
1. Can a visitor tell what the product does or demonstrates without reading an explanation?
2. Is the focal product/mechanism clearly lit, separated from dark backgrounds, and unobstructed?
3. Can a portfolio visitor appreciate real craft through the previews themselves?
4. Is the currently selected variant/option immediately obvious across every visible section?
5. Is the primary commercial or navigation action unmistakable at a glance?

---

## 4. Comprehensive Defect Scan (`Critical / Major / Minor`)

- `[ ]` Visible rectangular image boundaries, rotating studio backgrounds, or fake whole-photo deformation
- `[ ]` Overlapping text, collapsing grid/filter heights, or persistent HUD/chapter bars covering content
- `[ ]` Dark-on-dark loss of product/dial detail or excessive foreground occlusion in exploded views
- `[ ]` Internal skill terminology, cinematography shot labels, or audit phrasing leaking into public copy
- `[ ]` Silent contradictions between selected colorway/variant and macro photography, diagrams, or bag items
- `[ ]` Micro-layout blemishes (awkward widows, clipped transitions, uneven padding, weak contrast `< 4.5:1`)
- `[ ]` Missing keyboard focus restoration after closing dialogs, missing touch parity, or broken reduced-motion states
- `[ ]` Off-screen canvas/WebGL loops burning GPU when scrolled out of view or background-tabbed

---

## 5. Corrective Iteration & Documented Limitations Log

| Iteration | Observed Issue (Visual Evidence) | Severity | Root Cause (Skill vs. Build) | Fix Applied / Remaining Limitation |
| :-: | :--- | :---: | :--- | :--- |
| 1 | | | | |
