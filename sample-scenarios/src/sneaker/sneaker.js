import './sneaker.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COLORWAYS, CATALOG, EXPLODED_LAYERS, renderSneakerLateralSVG, renderSneakerTopSVG } from './sneakerArt.js';

gsap.registerPlugin(ScrollTrigger);

const SIZES = ['8', '8.5', '9', '9.5', '10', '11'];
let selectedColorway = COLORWAYS[0];
let selectedSize = '10';
const bag = [];

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const liveRegion = document.querySelector('[data-cart-live]');
const stageEl = document.querySelector('[data-colorway-stage]');
const currentShoe = document.querySelector('#shoe-current');
const incomingShoe = document.querySelector('#shoe-incoming');
const colorwayName = document.querySelector('[data-colorway-name]');
const heroPrice = document.querySelector('[data-hero-price]');
const stageSku = document.querySelector('[data-stage-sku]');
const stickyVariant = document.querySelector('[data-sticky-variant]');
const stickyPrice = document.querySelector('.snk-sticky-price');

function applyColorwayTheme(cw) {
  const t = cw.theme;
  stageEl.style.setProperty('--stage-bg', t.bg);
  stageEl.style.setProperty('--stage-surface', t.surface);
  stageEl.style.setProperty('--stage-ink', t.ink);
  stageEl.style.setProperty('--stage-muted', t.muted);
  stageEl.style.setProperty('--stage-line', t.line);
  stageEl.style.setProperty('--stage-accent', t.accent);
  stageEl.style.setProperty('--stage-accent-ink', t.accentInk);
  colorwayName.textContent = cw.name;
  heroPrice.textContent = `$${cw.price}`;
  stageSku.textContent = cw.sku;
  stickyPrice.textContent = `$${cw.price}`;
  updateStickyText();
}

function updateStickyText() {
  stickyVariant.textContent = `${selectedColorway.shortName} · US ${selectedSize}`;
}

let wiping = false;
function selectColorway(cw) {
  if (wiping || cw.id === selectedColorway.id) return;
  selectedColorway = cw;
  document.querySelectorAll('.snk-swatch').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.cwId === cw.id)));
  applyColorwayTheme(cw);

  if (reduced) {
    currentShoe.innerHTML = renderSneakerLateralSVG(cw.palette, cw.name);
    return;
  }

  wiping = true;
  incomingShoe.innerHTML = renderSneakerLateralSVG(cw.palette, cw.name);
  gsap.set(incomingShoe, { opacity: 1, clipPath: 'inset(0% 100% 0% 0%)', scale: 1.05 });
  gsap.to(incomingShoe, {
    clipPath: 'inset(0% 0% 0% 0%)',
    scale: 1,
    duration: 0.62,
    ease: 'power3.inOut',
    onComplete: () => {
      currentShoe.innerHTML = incomingShoe.innerHTML;
      gsap.set(incomingShoe, { opacity: 0, clearProps: 'clipPath,transform' });
      wiping = false;
    },
  });
}

// 1. Render Swatches, Sizes & Initial Hero Shoe
const swatchHost = document.querySelector('#hero-swatches');
COLORWAYS.forEach((cw, i) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'snk-swatch';
  btn.role = 'radio';
  btn.dataset.cwId = cw.id;
  btn.setAttribute('aria-checked', String(i === 0));
  btn.innerHTML = `<span class="snk-swatch-chip" style="background:${cw.chip}"></span><span>${cw.shortName}</span>`;
  btn.addEventListener('click', () => selectColorway(cw));
  swatchHost.appendChild(btn);
});

const sizeHost = document.querySelector('#hero-sizes');
SIZES.forEach((sz) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'snk-size-btn';
  btn.role = 'radio';
  btn.setAttribute('aria-checked', String(sz === selectedSize));
  btn.textContent = sz;
  btn.addEventListener('click', () => {
    selectedSize = sz;
    sizeHost.querySelectorAll('.snk-size-btn').forEach((b) => b.setAttribute('aria-checked', String(b === btn)));
    updateStickyText();
  });
  sizeHost.appendChild(btn);
});

currentShoe.innerHTML = renderSneakerLateralSVG(selectedColorway.palette, selectedColorway.name);
applyColorwayTheme(selectedColorway);

// 2. Exploded Sneaker Anatomy Cutaway (Pattern 12)
document.querySelector('#layer-upper').innerHTML = EXPLODED_LAYERS.upper;
document.querySelector('#layer-foam').innerHTML = EXPLODED_LAYERS.foam;
document.querySelector('#layer-carbon').innerHTML = EXPLODED_LAYERS.carbon;
document.querySelector('#layer-outsole').innerHTML = EXPLODED_LAYERS.outsole;

const explodeLayers = gsap.utils.toArray('[data-explode-layer]');
const explodeCallouts = gsap.utils.toArray('[data-explode-callout]');
const explodeBtn = document.querySelector('[data-explode-toggle]');
let explodedManual = false;

explodeBtn.addEventListener('click', () => {
  explodedManual = !explodedManual;
  explodeBtn.setAttribute('aria-pressed', String(explodedManual));
  explodeLayers.forEach((el) => {
    gsap.to(el, {
      y: explodedManual ? parseFloat(el.dataset.explodeY) : 0,
      rotate: explodedManual ? parseFloat(el.dataset.explodeRot) : 0,
      duration: reduced ? 0.01 : 0.65,
      ease: 'power3.out',
    });
  });
});

const mm = gsap.matchMedia();
mm.add({ isDesktop: '(min-width: 900px)', reduce: '(prefers-reduced-motion: reduce)' }, (ctx) => {
  const { isDesktop, reduce } = ctx.conditions;
  if (reduce) return;

  gsap.set(explodeCallouts, { opacity: 0.35, y: 12 });
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '#anatomy',
      start: isDesktop ? 'top top' : 'top 25%',
      end: isDesktop ? '+=1300' : '+=600',
      pin: isDesktop,
      scrub: 0.75,
      anticipatePin: 1,
    },
  });

  explodeLayers.forEach((el) => {
    const f = isDesktop ? 1 : 0.62;
    tl.to(el, { y: parseFloat(el.dataset.explodeY) * f, rotate: parseFloat(el.dataset.explodeRot) * f, ease: 'power2.inOut', duration: 1 }, 0);
  });
  tl.to(explodeCallouts, { opacity: 1, y: 0, stagger: 0.14, duration: 0.45 }, 0.35);
});

// 3. Sticky Buy Bar Visibility
const stickyBar = document.querySelector('#sticky-buy-bar');
ScrollTrigger.create({
  trigger: '#hero-drop',
  start: 'bottom 80%',
  onEnter: () => { stickyBar.dataset.visible = 'true'; stickyBar.setAttribute('aria-hidden', 'false'); },
  onLeaveBack: () => { delete stickyBar.dataset.visible; stickyBar.setAttribute('aria-hidden', 'true'); },
});

// 4. Interactive Collection Product Cards (Pattern 20)
const catalogHost = document.querySelector('#catalog-grid');
CATALOG.forEach((item) => {
  const card = document.createElement('article');
  card.className = 'snk-product-card';
  card.innerHTML = `
    <div class="snk-card-media">
      <div class="snk-card-angle">${renderSneakerLateralSVG(item.palette, item.name)}</div>
      <div class="snk-card-angle snk-card-angle--alt" aria-hidden="true">${renderSneakerTopSVG(item.palette, item.name)}</div>
      <div class="snk-quick-tray">
        <span class="mono" style="font-size:0.68rem">QUICK ADD US</span>
        <div style="display:flex;gap:0.25rem">
          ${['8', '9', '10', '11'].map((s) => `<button type="button" class="snk-quick-size" data-qsize="${s}">${s}</button>`).join('')}
        </div>
      </div>
    </div>
    <div class="snk-card-info">
      <div class="snk-card-top"><span>${item.name}</span><span class="mono">$${item.price}</span></div>
      <div class="snk-card-sub">${item.subtitle}</div>
      <button type="button" class="snk-mobile-add">Quick Add (US 10) +</button>
    </div>
  `;

  card.querySelectorAll('[data-qsize]').forEach((b) => {
    b.addEventListener('click', () => {
      addToBag(item.name, b.dataset.qsize, item.price);
      const orig = b.textContent;
      b.textContent = '✓';
      setTimeout(() => (b.textContent = orig), 900);
    });
  });

  card.querySelector('.snk-mobile-add').addEventListener('click', (e) => {
    addToBag(item.name, '10', item.price);
    e.currentTarget.textContent = 'Added to Bag ✓';
    setTimeout(() => (e.currentTarget.textContent = 'Quick Add (US 10) +'), 1100);
  });

  catalogHost.appendChild(card);
});

// 5. Shopping Bag State & Accessible Drawer
const bagBackdrop = document.querySelector('#bag-backdrop');
const bagItemsHost = document.querySelector('#bag-items');
const bagSubtotal = document.querySelector('#bag-subtotal');
const bagCounts = document.querySelectorAll('[data-bag-count]');
const mainEl = document.querySelector('main');

function renderBag() {
  const totalQty = bag.reduce((sum, i) => sum + i.qty, 0);
  const totalCost = bag.reduce((sum, i) => sum + i.qty * i.price, 0);
  bagCounts.forEach((c) => (c.textContent = String(totalQty)));
  bagSubtotal.textContent = `$${totalCost.toLocaleString()}`;

  if (!bag.length) {
    bagItemsHost.innerHTML = `<p class="bag-empty">Your bag is currently empty. Select a colorway and US size to begin.</p>`;
    return;
  }

  bagItemsHost.innerHTML = bag
    .map(
      (item, idx) => `
      <div class="bag-row">
        <div>
          <div class="bag-row-title">${item.name}</div>
          <div class="bag-row-meta mono">US ${item.size} · $${item.price}</div>
        </div>
        <div class="bag-qty">
          <button type="button" data-dec="${idx}" aria-label="Decrease quantity">−</button>
          <span class="mono">${item.qty}</span>
          <button type="button" data-inc="${idx}" aria-label="Increase quantity">+</button>
        </div>
      </div>
    `
    )
    .join('');

  bagItemsHost.querySelectorAll('[data-inc]').forEach((b) =>
    b.addEventListener('click', () => { bag[b.dataset.inc].qty++; renderBag(); })
  );
  bagItemsHost.querySelectorAll('[data-dec]').forEach((b) =>
    b.addEventListener('click', () => {
      const i = Number(b.dataset.dec);
      if (bag[i].qty > 1) bag[i].qty--;
      else bag.splice(i, 1);
      renderBag();
    })
  );
}

function addToBag(name, size, price) {
  const existing = bag.find((i) => i.name === name && i.size === size);
  if (existing) existing.qty++;
  else bag.push({ name, size, price, qty: 1 });
  renderBag();
  liveRegion.textContent = `Added ${name}, US size ${size} to bag.`;
  setBagOpen(true);
}

function setBagOpen(open) {
  bagBackdrop.hidden = !open;
  document.querySelector('[data-open-bag]').setAttribute('aria-expanded', String(open));
  if (mainEl) mainEl.inert = open;
  document.documentElement.style.overflow = open ? 'hidden' : '';
  if (open) document.querySelector('[data-close-bag]').focus();
}

document.querySelectorAll('[data-hero-add]').forEach((btn) =>
  btn.addEventListener('click', () => addToBag(`VELOX 01 Carbon — ${selectedColorway.shortName}`, selectedSize, selectedColorway.price))
);
document.querySelector('[data-open-bag]').addEventListener('click', () => setBagOpen(true));
document.querySelector('[data-close-bag]').addEventListener('click', () => setBagOpen(false));
bagBackdrop.addEventListener('click', (e) => { if (e.target === bagBackdrop) setBagOpen(false); });
window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !bagBackdrop.hidden) setBagOpen(false); });
document.querySelector('#checkout-btn').addEventListener('click', () => {
  if (!bag.length) return;
  liveRegion.textContent = 'Express checkout demo triggered.';
  document.querySelector('#checkout-btn').textContent = 'Order Confirmed (Demo) ✓';
  setTimeout(() => { document.querySelector('#checkout-btn').textContent = 'Proceed to Express Checkout →'; }, 1600);
});

renderBag();
