# E-Commerce, Commercial Credibility & Product Experience

High-converting e-commerce unites **desire-inducing art direction** with **frictionless commercial trust**. Animations must heighten product confidence and clarity—never obscure pricing, delay purchasing, or break variant state consistency.

---

## 1. Commercial Credibility & Trust Workflow

Grounded in Baymard Institute usability findings and elite retail flagships (Aesop, Polestar, Stripe Press, Rimowa):

### Mandatory Commercial Elements on Product & Storefront Pages
- **Accurate Product Representation**: Real studio photography, multiple viewing angles (hero 3/4, side profile, detail/macro, in-context lifestyle/on-body), and honest material depictions—never silently substitute crude 2D vectors for real commercial products (see `references/asset-direction.md`).
- **Transparent Pricing & Availability**: Price (`tabular-nums`), tax/currency clarity, stock status (*In Stock / Low Stock / Waitlist / Sold Out*), and SKU clearly visible near the primary CTA without hunting.
- **Fit, Sizing & Specifications**: Accessible interactive size guide (measurements in cm/in, fit advice like *True to size*) alongside clear dimensions, materials, and care instructions.
- **Discreet Trust Signals Near Add-to-Bag** *(avoid tacky "100% SECURE" badge clutter!)*:
  - Shipping timeframe & cost threshold (*e.g., Complimentary insured shipping over $150*)
  - Clear returns & exchange policy (*e.g., 30-day complimentary returns*)
  - Clear payment methods & frictionless **guest-first express checkout** (Apple Pay / Shop Pay / card)
  - Authentic seller identity (contact/concierge support, physical studio/salon or business address)
  - Genuine reviews ONLY when supplied by real data—**never fabricate testimonials, customer reviews, certifications, stock scarcity, manufacturing claims, guarantees, shipping policies, scientific/performance claims, or business statistics!** Prototype storefronts must clearly identify illustrative sample content.

---

## 2. Single-Source-of-Truth Variant & Cart Integrity (Critical!)

One of the most common failure modes in animated product sites is **visual or commercial state desynchronization** (e.g., switching colorway in the hero while macro photography, technical diagrams, sticky bar, or cart items contradict the active choice).

- **Centralized Product Data**: Store authoritative product specs, SKUs, pricing, stock, and media maps in ONE data structure consumed by every component.
- **Synchronized Active State**: Switching colorway, finish, or size MUST immediately update:
  1. Hero photography & thumbnails
  2. Macro / material inspection views & technical diagrams / 3D materials *(if a macro or cutaway intentionally uses a single universal representative colorway, state that clearly right on the inspection frame—never leave a silent visual contradiction!)*
  3. Product pricing, SKU & real-time stock/availability notice
  4. Sticky purchase bar controls & disabled state if sold out
- **Browsed Showcase Item vs. Explicit Customer Selection (Critical!)**:
  - Maintain an explicit distinction between the **product currently in view during editorial/lookbook scrolling** and a **configuration intentionally selected by the customer** in the purchase panel.
  - **Never** silently overwrite a customer's intentional garment/variant/size selection just because they scrolled back past another product—and **never** leave a sticky purchase bar displaying Product A (`$340`) without clear context while the visitor is actively viewing Product B (`$265`)!
  - Best practice: Clearly label the sticky bar's relationship (e.g., `"Viewing · Dry-Waxed Field Overshirt"` before the customer configures in the shop, or `"Selected · Indigo Jacket · Size M"` once explicitly chosen, with a one-tap `"Switch to Viewed Item"` or direct jump).
- **Intentional Size Selection**: Do not pre-select an arbitrary or sold-out size on initial load unless restoring a returning customer's saved preference—start unselected (`"Select a size"`) so shoppers consciously choose their fit rather than accidentally adding the wrong size or immediately hitting a sold-out wall.
- **Atomic Async Commit & Rollback (No Partial Product State)**: An animation or transition completing does **not** automatically mean that a requested navigation, variant selection, image replacement, or interactive product demonstration succeeded. Prepare incoming media separately and commit visible product title, description, price, imagery, navigation indicators, URL hash, and ARIA live announcements **only after the operation succeeds**. On timeout, rejection, or resolved failure (`false` / `{ ok: false }`), preserve the last valid committed state (or intentionally commit a complete, internally consistent unavailable-media fallback), protect intentional customer selections, and block delayed responses from overwriting the restored view.
- **Immutable Bag Snapshots**: Test switching colorways or sizes **after** adding an item to the bag—previously added line items MUST retain their original variant, size, price, engraving/options, and thumbnail rather than mutating to match the newly browsed option.

---

## 3. Bypass-Cinema Direct Purchase Path

Cinematic storytelling is for shoppers who *want* to explore; returning or high-intent buyers must NEVER be forced to scroll through 5 pinned acts before buying:
- Keep size/variant selection, price, and **Add to Bag** immediately accessible above the fold (or via a single visible *"Shop / Configure"* jump link in the top header).
- Reveal a clean, unobtrusive **sticky purchase bar** once the hero CTA scrolls out of view—ensuring it never overlaps essential photography or traps keyboard focus.
- Keep animations fast and interruptible so clicking **Add to Bag** triggers immediate feedback (`< 150ms` INP) without waiting on scroll timelines.

---

## 4. Essential E-Commerce Edge States & Cart Recovery

Design and verify ALL real-world operational states—not just the happy path:
- **Loading State**: Explicit `aspect-ratio` skeleton frames (`0.00 CLS`) while swapping high-res variant photos or fetching live inventory.
- **Empty Cart State**: Helpful empty-bag message with direct quick-links back to featured collections.
- **Out-of-Stock / Unavailable Variant State**: Clearly indicate sold-out sizes (crossed styling + `aria-disabled="true"` / explicit *"Sold Out"* text, never color alone) and offer an accessible *"Notify Me"* flow instead of silently failing.
- **Error & Recovery States**: Clear inline feedback if an add-to-cart or checkout action fails, plus undo/quantity controls (`−` / `+` / Remove) inside the bag drawer with `aria-live="polite"` subtotal updates.

---

## 5. Signature Product Motion Patterns (Used With Restraint)

- **Subject-Derived Signature Demo**: Match the motion to what the customer actually cares about (e.g., sole compression for running shoes, focal-length zoom for lenses, macro fabric drape for outerwear, botanical note unfolding for fragrance, mechanical movement cutaway for horology).
- **Colorway & Finish Transformation**: Preload alternate assets on swatch hover/focus; use clean directional `clip-path` wipes or smooth 3D material interpolation synchronized with accessible `role="radiogroup"` controls and visible colorway names.
- **Dual-Angle Product Cards**: Base studio angle → secondary detail/lifestyle angle on `@media (hover: hover)` (mobile cards provide clean swipe/dot controls or tap-through; never hide critical info behind hover).
- **Filter Morphing**: Use GSAP `Flip` or native CSS View Transitions API for category filtering so spatial orientation stays intact.
- **Reduced Motion Parity**: Under `prefers-reduced-motion: reduce`, swap scrubbed spins/explosions for crisp angle/layer toggle buttons and `150ms` crossfades so every shopper inspects every detail effortlessly.
