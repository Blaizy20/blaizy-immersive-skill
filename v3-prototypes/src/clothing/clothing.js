import './clothing.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createModalController } from '../shared/modalA11y.js';
import { wireRovingGroup } from '../shared/a11yControls.js';
import { createHeroImageTransitionController } from '../sneaker/heroTransition.js';
import { createAdaptiveQualityController } from '../../../immersive-web-design/examples/scroll-animations/adaptive-quality-controller.js';
import { initTouchProductInspector } from '../../../immersive-web-design/examples/interactive-objects/touch-product-inspector.js';

gsap.registerPlugin(ScrollTrigger);

// Authoritative Centralized Garment Catalog (Single Source of Truth)
const GARMENTS = [
  {
    id: 'selvedge-jacket',
    shortName: 'Indigo Selvedge Jacket',
    title: 'Type II Raw Selvedge Chore Jacket',
    sku: 'KB-AW26-JKT',
    price: 340,
    cloth: '14.5 oz Japanese Selvedge Denim',
    origin: 'Kojima, Okayama',
    img: '/images/kobo-jacket-indigo.jpg',
    dot: '#1b2b47',
    lbBg: '#ece8df',
    lbInk: '#17181b',
    soldOut: ['XL'],
    lookbookDesc:
      'Woven slowly on vintage Toyoda shuttle looms in Kojima, Okayama. Unwashed 14.5 oz rope-dyed cotton breaks in crisp at first, then molds to elbow and shoulder creases.',
    shopDesc:
      'Boxy heritage workwear silhouette with twin lower patch pockets, concealed interior notebook pocket, and matte oxidized copper shanks.',
  },
  {
    id: 'waxed-overshirt',
    shortName: 'Waxed Field Overshirt',
    title: 'Dry-Waxed Field Overshirt',
    sku: 'KB-AW26-OVR',
    price: 265,
    cloth: '11 oz Dry-Waxed Scottish Twill',
    origin: 'Dundee, Scotland',
    img: '/images/kobo-overshirt-rust.jpg',
    dot: '#9e4a2c',
    lbBg: '#2b1e18',
    lbInk: '#f5eee6',
    soldOut: [],
    lookbookDesc:
      'Weather-shedding dry-waxed cotton twill finished in Dundee so it feels matte and breathable indoors while turning away autumn coastal rain outside.',
    shopDesc:
      'Structured mid-layer cut with mitered chest utility pockets, horn buttons, and chalk-mark crease character that deepens with every season.',
  },
  {
    id: 'fisherman-knit',
    shortName: 'Fisherman Merino Knit',
    title: 'Heavyweight Fisherman Crewneck',
    sku: 'KB-AW26-KNT',
    price: 220,
    cloth: '5-Gauge Undyed Merino Wool',
    origin: 'Hawick, Scotland',
    img: '/images/kobo-knit-ecru.jpg',
    dot: '#d9d2c3',
    lbBg: '#e5e2da',
    lbInk: '#1b1d20',
    soldOut: ['XS'],
    lookbookDesc:
      'Knitted whole-garment from raw undyed ecru merino fleece washed in soft Teviot river water for lofty warmth without synthetic blends.',
    shopDesc:
      'Dense 5-gauge half-cardigan rib with saddle shoulders, rolled collar retention, and reinforced cuffs built to layer neatly beneath denim or wax.',
  },
];

const SIZES = ['XS', 'S', 'M', 'L', 'XL'];

const MEASUREMENTS_CM = [
  { size: 'XS', chest: 104, shoulder: 45, length: 65, sleeve: 60 },
  { size: 'S', chest: 110, shoulder: 47, length: 67, sleeve: 61.5 },
  { size: 'M', chest: 116, shoulder: 49, length: 69, sleeve: 63 },
  { size: 'L', chest: 122, shoulder: 51, length: 71, sleeve: 64.5 },
  { size: 'XL', chest: 128, shoulder: 53, length: 73, sleeve: 66 },
];

const PATINA_STAGES = [
  {
    at: 12,
    label: 'Day 0 · Stiff Unwashed Indigo',
    title: 'Deep midnight starch & crisp twill ridge',
    copy: 'Straight off the shuttle loom, the cloth holds a dark blue-black cast with crisp unbroken cotton slub yarns and bright copper hardware ready to map your movement.',
  },
  {
    at: 42,
    label: 'Year 1 · Crease Set & First Wash',
    title: 'Elbows soften and seam roping appears',
    copy: 'After the first cold soak, natural indigo lifts along high-friction sleeve creases while the chain-stitched hem tightens into subtle diagonal roping.',
  },
  {
    at: 72,
    label: 'Year 3 · Electric Cobalt Contrast',
    title: 'White cotton core glows through indigo',
    copy: 'Years of workshop wear abrade the outer rope-dyed indigo shell, exposing bright cobalt highlights beside deep pocket shadows and warm oxidized rivets.',
  },
  {
    at: 94,
    label: 'Year 5 · Full Coastal Patina',
    title: 'One-of-one archival finish',
    copy: 'Soft as brushed flannel yet structurally tough—sky-blue twill grain, verdigris copper patina, and repairable stitch lines uniquely authored by its wearer.',
  },
];

// Normalized Kinza-pattern smoothstep multi-garment handoff math
function computeGarmentHandoff(progress, count) {
  if (count <= 1) return { from: 0, to: 0, blend: 0, progress: 0 };
  const p = Math.max(0, Math.min(1, progress));
  const pos = p * (count - 1);
  const from = Math.floor(pos);
  const to = Math.min(from + 1, count - 1);
  const t = pos - from;
  const blend = t * t * (3 - 2 * t);
  return { from, to, blend, progress: p };
}

const state = {
  garmentIdx: 0,
  size: 'M',
  unit: 'cm',
  patinaPct: 12,
  bag: [],
};

const els = {
  live: document.getElementById('kb-live'),
  header: document.getElementById('kb-header'),
  lookbook: document.getElementById('collection'),
  lbStage: document.getElementById('kb-lookbook-stage'),
  lbVisual: document.getElementById('kb-lb-visual'),
  lbStep: document.getElementById('kb-lb-step'),
  lbTitle: document.getElementById('kb-lb-title'),
  lbDesc: document.getElementById('kb-lb-desc'),
  lbCloth: document.getElementById('kb-lb-cloth'),
  lbOrigin: document.getElementById('kb-lb-origin'),
  lbPrice: document.getElementById('kb-lb-price'),
  lbConfigure: document.getElementById('kb-lb-configure'),
  lbFill: document.getElementById('kb-lb-fill'),
  lbPillsWrap: document.getElementById('kb-lb-pills'),
  lbPills: Array.from(document.querySelectorAll('.kb-lb-pill')),
  lbSlides: Array.from(document.querySelectorAll('[data-lb-slide]')),
  wipeStage: document.getElementById('kb-wipe-stage'),
  wipeAfter: document.getElementById('kb-wipe-after'),
  wipeHandle: document.getElementById('kb-wipe-handle'),
  patinaRange: document.getElementById('kb-patina-range'),
  patinaLabel: document.getElementById('kb-patina-label'),
  patinaTitle: document.getElementById('kb-patina-title'),
  patinaCopy: document.getElementById('kb-patina-copy'),
  yearTabsWrap: document.getElementById('kb-year-tabs'),
  yearBtns: Array.from(document.querySelectorAll('.kb-year-btn')),
  loupeBase: document.getElementById('kb-loupe-base'),
  loupeLens: document.querySelector('[data-inspector-lens]'),
  lensTag: document.getElementById('kb-lens-tag'),
  clothBtns: Array.from(document.querySelectorAll('.kb-cloth-btn')),
  spotCards: Array.from(document.querySelectorAll('[data-spot-info]')),
  shopCurrent: document.getElementById('kb-shop-current'),
  shopNext: document.getElementById('kb-shop-next'),
  imgStatus: document.getElementById('kb-img-status'),
  sku: document.getElementById('kb-sku'),
  shopTitle: document.getElementById('kb-shop-title'),
  price: document.getElementById('kb-price'),
  stock: document.getElementById('kb-stock'),
  shopDesc: document.getElementById('kb-shop-desc'),
  garmentLabel: document.getElementById('kb-garment-label'),
  garmentsWrap: document.getElementById('kb-garments'),
  sizesWrap: document.getElementById('kb-sizes'),
  notifyBox: document.getElementById('kb-notify-box'),
  notifySize: document.getElementById('kb-notify-size'),
  notifyItem: document.getElementById('kb-notify-item'),
  notifyForm: document.getElementById('kb-notify-form'),
  notifyDone: document.getElementById('kb-notify-done'),
  addPrimary: document.getElementById('kb-add-primary'),
  sticky: document.getElementById('kb-sticky'),
  stickyThumb: document.getElementById('kb-sticky-thumb'),
  stickyName: document.getElementById('kb-sticky-name'),
  stickySub: document.getElementById('kb-sticky-sub'),
  stickyPrice: document.getElementById('kb-sticky-price'),
  stickyAdd: document.getElementById('kb-sticky-add'),
  openFit: document.getElementById('kb-open-fit'),
  closeFit: document.getElementById('kb-fit-close'),
  fitBg: document.getElementById('kb-fit-bg'),
  fitDialog: document.querySelector('#kb-fit-bg .kb-modal'),
  fitRows: document.getElementById('kb-fit-rows'),
  unitBtns: Array.from(document.querySelectorAll('.kb-unit-btn')),
  openBag: document.getElementById('kb-open-bag'),
  closeBag: document.getElementById('kb-close-bag'),
  bagBg: document.getElementById('kb-bag-bg'),
  bagDrawer: document.getElementById('kb-bag-drawer'),
  bagBody: document.getElementById('kb-bag-body'),
  bagCount: document.getElementById('kb-bag-count'),
  bagShip: document.getElementById('kb-bag-ship'),
  bagTotal: document.getElementById('kb-bag-total'),
  checkout: document.getElementById('kb-checkout'),
};

// V3.3 Adaptive Visual Quality Controller (Respects live prefers-reduced-motion & capabilities)
let lenis = null;
let lenisTick = null;
const qualityCtrl = createAdaptiveQualityController({
  onChange: () => syncSmoothScroll(),
});
const isReduced = () => qualityCtrl.getTier() === 'reduced';

function announce(msg) {
  if (els.live) els.live.textContent = msg;
}
function activeGarment() {
  return GARMENTS[state.garmentIdx];
}
function isSoldOut(g, size) {
  return g.soldOut.includes(size);
}

// =========================================================================
// SCENE 02: Coordinated Multi-Garment Lookbook Handoff (Scroll + Touch Swipe + Pills)
// =========================================================================
let lookbookIndex = 0;
let lbScrollTrigger = null;

function renderLookbookState({ from, to, blend, progress }) {
  const reduced = isReduced();
  els.lbSlides.forEach((slide, idx) => {
    if (idx === from && from === to) {
      slide.style.opacity = '1';
      slide.style.transform = 'translate3d(0,0,0) scale(1)';
    } else if (idx === from) {
      slide.style.opacity = String((1 - blend).toFixed(3));
      slide.style.transform = reduced
        ? 'none'
        : `translate3d(${(-blend * 10).toFixed(2)}%, 0, 0) scale(${(1 - blend * 0.05).toFixed(3)})`;
    } else if (idx === to) {
      slide.style.opacity = String(blend.toFixed(3));
      slide.style.transform = reduced
        ? 'none'
        : `translate3d(${((1 - blend) * 10).toFixed(2)}%, 0, 0) scale(${(0.95 + blend * 0.05).toFixed(3)})`;
    } else {
      slide.style.opacity = '0';
    }
  });

  if (els.lbFill) els.lbFill.style.width = `${Math.round(progress * 100)}%`;

  const displayIdx = blend >= 0.5 ? to : from;
  if (displayIdx !== lookbookIndex || els.lbStep.textContent === '') {
    lookbookIndex = displayIdx;
    const g = GARMENTS[displayIdx];
    els.lookbook.style.setProperty('--lb-bg', g.lbBg);
    els.lookbook.style.setProperty('--lb-ink', g.lbInk);
    els.lbStep.textContent = `Garment 0${displayIdx + 1} of 0${GARMENTS.length}`;
    els.lbTitle.textContent = g.title;
    els.lbDesc.textContent = g.lookbookDesc;
    els.lbCloth.textContent = g.cloth;
    els.lbOrigin.textContent = g.origin;
    els.lbPrice.textContent = `$${g.price}`;
    els.lbConfigure.textContent = `Select Size & Acquire — $${g.price}`;

    els.lbPills.forEach((pill, i) => {
      const active = i === displayIdx;
      pill.classList.toggle('is-active', active);
      pill.setAttribute('aria-selected', String(active));
    });
    lbPillRoving?.syncTabStops();
  }
}

function jumpLookbookTo(idx) {
  const clamped = Math.max(0, Math.min(GARMENTS.length - 1, idx));
  const targetP = clamped / (GARMENTS.length - 1);
  if (lbScrollTrigger && !isReduced() && window.innerHeight > 520) {
    const targetY = lbScrollTrigger.start + (lbScrollTrigger.end - lbScrollTrigger.start) * targetP;
    if (lenis) lenis.scrollTo(targetY, { duration: 0.75 });
    else window.scrollTo({ top: targetY, behavior: 'smooth' });
  } else {
    renderLookbookState(computeGarmentHandoff(targetP, GARMENTS.length));
  }
  announce(`Viewing ${GARMENTS[clamped].title}`);
}

const lbPillRoving = wireRovingGroup({
  container: els.lbPillsWrap,
  getItems: () => els.lbPills,
  getSelectedIndex: () => lookbookIndex,
  onSelect: (idx) => jumpLookbookTo(idx),
  orientation: 'horizontal',
});

els.lbPills.forEach((btn, idx) => btn.addEventListener('click', () => jumpLookbookTo(idx)));

// Horizontal-only swipe on lookbook visual stage (preserves vertical page scroll via pan-y!)
if (els.lbVisual) {
  let startX = 0;
  let startY = 0;
  let swiping = false;
  els.lbVisual.addEventListener('pointerdown', (e) => {
    swiping = true;
    startX = e.clientX;
    startY = e.clientY;
  });
  window.addEventListener('pointerup', (e) => {
    if (!swiping) return;
    swiping = false;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      jumpLookbookTo(lookbookIndex + (dx < 0 ? 1 : -1));
    }
  });
}

// Bridge Scene 02 -> Scene 05 Shop with exact garment pre-selected!
els.lbConfigure.addEventListener('click', () => {
  selectGarment(lookbookIndex);
  const shopEl = document.getElementById('shop');
  if (lenis) lenis.scrollTo(shopEl, { offset: -64, duration: 0.85 });
  else shopEl?.scrollIntoView({ behavior: isReduced() ? 'auto' : 'smooth' });
});

// =========================================================================
// SCENE 03: 5-Year Indigo Patina Timeline & Before/After Curtain Wipe
// =========================================================================
let patinaTween = null;
let activeYearIdx = 0;
let draggingWipe = false;
let patinaManualLock = false;

function setPatinaProgress(rawPct) {
  const pct = Math.max(0, Math.min(100, Number(rawPct)));
  state.patinaPct = Math.round(pct);
  els.patinaRange.value = String(state.patinaPct);

  els.wipeAfter.style.clipPath = `inset(0 ${(100 - pct).toFixed(1)}% 0 0)`;
  els.wipeHandle.style.left = `${pct.toFixed(1)}%`;
  els.wipeStage.setAttribute('aria-valuenow', String(state.patinaPct));

  const idx = pct < 26 ? 0 : pct < 56 ? 1 : pct < 84 ? 2 : 3;
  activeYearIdx = idx;
  const stage = PATINA_STAGES[idx];
  els.patinaLabel.textContent = stage.label;
  els.patinaTitle.textContent = stage.title;
  els.patinaCopy.textContent = stage.copy;
  els.wipeStage.setAttribute('aria-valuetext', stage.label);

  els.yearBtns.forEach((btn, i) => {
    const active = i === idx;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  yearRoving?.syncTabStops();
}

const yearRoving = wireRovingGroup({
  container: els.yearTabsWrap,
  getItems: () => els.yearBtns,
  getSelectedIndex: () => activeYearIdx,
  onSelect: (idx) => animatePatinaTo(Number(els.yearBtns[idx].dataset.yearPct)),
  orientation: 'both',
});

function animatePatinaTo(targetPct) {
  patinaTween?.kill();
  if (isReduced()) {
    setPatinaProgress(targetPct);
  } else {
    const proxy = { v: state.patinaPct };
    patinaTween = gsap.to(proxy, {
      v: targetPct,
      duration: 0.55,
      ease: 'power2.out',
      onUpdate: () => setPatinaProgress(proxy.v),
    });
  }
}

els.yearBtns.forEach((btn) =>
  btn.addEventListener('click', () => {
    patinaManualLock = true;
    animatePatinaTo(Number(btn.dataset.yearPct));
  })
);
els.patinaRange.addEventListener('input', (e) => {
  patinaManualLock = true;
  patinaTween?.kill();
  setPatinaProgress(e.target.value);
});

// Direct horizontal pointer/touch drag + keyboard arrows on curtain stage (pan-y safe!)
if (els.wipeStage) {
  const updateFromClientX = (clientX) => {
    const r = els.wipeStage.getBoundingClientRect();
    if (!r.width) return;
    patinaManualLock = true;
    patinaTween?.kill();
    setPatinaProgress(((clientX - r.left) / r.width) * 100);
  };
  els.wipeStage.addEventListener('pointerdown', (e) => {
    draggingWipe = true;
    updateFromClientX(e.clientX);
  });
  window.addEventListener('pointermove', (e) => {
    if (!draggingWipe) return;
    updateFromClientX(e.clientX);
  });
  window.addEventListener('pointerup', () => {
    draggingWipe = false;
  });
  els.wipeStage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); patinaManualLock = true; setPatinaProgress(state.patinaPct - 6); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); patinaManualLock = true; setPatinaProgress(state.patinaPct + 6); }
    else if (e.key === 'Home') { e.preventDefault(); patinaManualLock = true; setPatinaProgress(0); }
    else if (e.key === 'End') { e.preventDefault(); patinaManualLock = true; setPatinaProgress(100); }
  });
}

// =========================================================================
// SCENE 04: V3.3 Touch / Pointer / Keyboard Macro Selvedge Loom Inspector
// =========================================================================
initTouchProductInspector({
  stageSelector: '[data-inspector-stage]',
  lensSelector: '[data-inspector-lens]',
  hotspotSelector: '[data-inspector-spot]',
  statusSelector: '#kb-lens-tag',
  onInspect: ({ xPct, yPct, spotId }) => {
    const resolvedSpot =
      spotId || (yPct > 65 ? (xPct > 50 ? 'rivet' : 'selvedge') : 'twill');
    els.spotCards.forEach((c) => c.classList.toggle('is-active', c.dataset.spotInfo === resolvedSpot));
    if (!spotId && els.lensTag) {
      els.lensTag.textContent =
        resolvedSpot === 'selvedge'
          ? '2.4× · RED-LINE SELVEDGE ID'
          : resolvedSpot === 'rivet'
          ? '2.4× · CHAIN-STITCH & COPPER'
          : '2.4× · 14.5 OZ SLUB TWILL';
    }
  },
});

// Toggle Raw Day 0 vs. Year 5 Faded Cloth inside the 2.4x optical loupe
els.clothBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const isAged = btn.dataset.cloth === 'aged';
    const src = isAged ? '/images/kobo-denim-aged.jpg' : '/images/kobo-denim-raw.jpg';
    els.loupeBase.src = src;
    if (els.loupeLens) els.loupeLens.style.backgroundImage = `url('${src}')`;
    els.clothBtns.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    announce(`Switched macro loom cloth to ${isAged ? 'Year 5 faded denim' : 'Day 0 raw denim'}`);
  });
});

// =========================================================================
// SCENE 05: Race-Free Storefront + Stable DOM Radio Groups + Keyed Bag
// =========================================================================
const shopTransition = createHeroImageTransitionController({
  currentImg: els.shopCurrent,
  nextImg: els.shopNext,
  statusEl: els.imgStatus,
  isReducedMotion: isReduced,
  animateWipe: ({ nextImg, onComplete }) => {
    gsap.killTweensOf(nextImg);
    const tween = gsap.fromTo(
      nextImg,
      { clipPath: 'inset(0 0 0 100%)' },
      { clipPath: 'inset(0 0 0 0%)', duration: 0.48, ease: 'power3.inOut', onComplete }
    );
    return () => tween.kill();
  },
});

const garmentBtns = [];
const sizeBtns = [];
let garmentRoving = null;
let sizeRoving = null;

function initShopControls() {
  els.garmentsWrap.innerHTML = '';
  GARMENTS.forEach((g, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'kb-garment-btn';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(idx === state.garmentIdx));
    const dot = document.createElement('span');
    dot.className = 'kb-swatch';
    dot.style.background = g.dot;
    dot.setAttribute('aria-hidden', 'true');
    btn.append(dot, document.createTextNode(g.shortName));
    btn.addEventListener('click', () => selectGarment(idx));
    garmentBtns.push(btn);
    els.garmentsWrap.appendChild(btn);
  });

  garmentRoving = wireRovingGroup({
    container: els.garmentsWrap,
    getItems: () => garmentBtns,
    getSelectedIndex: () => state.garmentIdx,
    onSelect: (idx) => selectGarment(idx),
    orientation: 'both',
  });

  els.sizesWrap.innerHTML = '';
  SIZES.forEach((sz) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'kb-size-btn';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(sz === state.size));
    btn.textContent = sz;
    btn.addEventListener('click', () => selectSize(sz));
    sizeBtns.push(btn);
    els.sizesWrap.appendChild(btn);
  });

  sizeRoving = wireRovingGroup({
    container: els.sizesWrap,
    getItems: () => sizeBtns,
    getSelectedIndex: () => Math.max(0, SIZES.indexOf(state.size)),
    onSelect: (idx) => selectSize(SIZES[idx]),
    orientation: 'both',
  });
}

function selectGarment(idx) {
  const prev = state.garmentIdx;
  state.garmentIdx = idx;
  renderShop({ garmentChanged: idx !== prev || shopTransition.getState().isTransitioning });
  announce(`Selected ${GARMENTS[idx].title}`);
}

function selectSize(sz) {
  if (state.size === sz) return;
  state.size = sz;
  renderShop({ garmentChanged: false });
  const out = isSoldOut(activeGarment(), sz);
  announce(`Selected size ${sz}${out ? ', sold out' : ''}`);
}

function renderShop({ garmentChanged = true } = {}) {
  const g = activeGarment();
  const out = isSoldOut(g, state.size);

  if (garmentChanged) {
    shopTransition.transition(g.img, g.title);
  }
  els.sku.textContent = `Style ${g.sku} · ${g.cloth} (${g.origin})`;
  els.shopTitle.textContent = g.title;
  els.price.textContent = `$${g.price}`;
  els.shopDesc.textContent = g.shopDesc;
  els.garmentLabel.textContent = g.shortName;

  els.stickyThumb.src = g.img;
  els.stickyName.textContent = g.shortName;
  els.stickySub.textContent = `Size ${state.size}${out ? ' · Sold Out' : ' · In stock'}`;
  els.stickyPrice.textContent = `$${g.price}`;

  if (out) {
    els.stock.textContent = `Size ${state.size} temporarily sold out`;
    els.stock.style.color = '#9e4a2c';
    els.notifyBox.hidden = false;
    els.notifySize.textContent = state.size;
    els.notifyItem.textContent = g.shortName;
    els.addPrimary.disabled = true;
    els.addPrimary.textContent = `Size ${state.size} Sold Out`;
    els.stickyAdd.disabled = true;
  } else {
    els.stock.textContent = 'In stock — ships in 1–2 business days';
    els.stock.style.color = '#20633e';
    els.notifyBox.hidden = true;
    els.notifyDone.hidden = true;
    els.addPrimary.disabled = false;
    els.addPrimary.textContent = `Add to Bag — $${g.price}`;
    els.stickyAdd.disabled = false;
  }

  garmentBtns.forEach((btn, i) => btn.setAttribute('aria-checked', String(i === state.garmentIdx)));
  garmentRoving?.syncTabStops();

  sizeBtns.forEach((btn, i) => {
    const sz = SIZES[i];
    const sold = isSoldOut(g, sz);
    btn.classList.toggle('is-soldout', sold);
    btn.setAttribute('aria-checked', String(sz === state.size));
    btn.setAttribute('aria-label', sold ? `Size ${sz}, sold out` : `Size ${sz}`);
  });
  sizeRoving?.syncTabStops();
}

// Measurements Table with cm <-> inches toggle
function renderFitTable() {
  const toIn = (cm) => (cm / 2.54).toFixed(1);
  els.fitRows.innerHTML = MEASUREMENTS_CM.map((r) => {
    const fmt = (v) => (state.unit === 'cm' ? `${v} cm` : `${toIn(v)}"`);
    return `<tr><td><strong>${r.size}</strong></td><td>${fmt(r.chest)}</td><td>${fmt(r.shoulder)}</td><td>${fmt(r.length)}</td><td>${fmt(r.sleeve)}</td></tr>`;
  }).join('');
  els.unitBtns.forEach((b) => {
    const active = b.dataset.unit === state.unit;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-pressed', String(active));
  });
}
els.unitBtns.forEach((b) =>
  b.addEventListener('click', () => {
    state.unit = b.dataset.unit;
    renderFitTable();
  })
);

// Keyed Focus-Preserving Bag
const bagMap = new Map();
let emptyEl = null;
const bagKey = (item) => `${item.id}::${item.size}`;

function showEmpty(html) {
  if (!emptyEl) {
    emptyEl = document.createElement('p');
    emptyEl.className = 'kb-bag-empty';
  }
  emptyEl.innerHTML = html;
  if (!emptyEl.isConnected) els.bagBody.appendChild(emptyEl);
}

function syncBagTotals() {
  const count = state.bag.reduce((s, i) => s + i.qty, 0);
  const total = state.bag.reduce((s, i) => s + i.price * i.qty, 0);
  els.bagCount.textContent = String(count);
  els.bagTotal.textContent = `$${total}`;
  els.bagShip.textContent = total === 0 ? '—' : total >= 200 ? 'Complimentary' : '$15';
  els.checkout.disabled = state.bag.length === 0;
}

function makeBagRow(item) {
  const key = bagKey(item);
  const row = document.createElement('div');
  row.className = 'kb-bag-item';
  const img = document.createElement('img');
  img.src = item.img;
  img.alt = item.shortName;

  const info = document.createElement('div');
  const strong = document.createElement('strong');
  strong.textContent = item.shortName;
  const meta = document.createElement('div');
  meta.className = 'kb-bag-meta';
  meta.textContent = `Size ${item.size} · $${item.price}`;

  const qtyWrap = document.createElement('div');
  qtyWrap.className = 'kb-qty';
  const dec = document.createElement('button');
  dec.type = 'button';
  dec.textContent = '−';
  dec.setAttribute('aria-label', `Decrease quantity of ${item.shortName} size ${item.size}`);
  const qtyEl = document.createElement('span');
  qtyEl.textContent = String(item.qty);
  const inc = document.createElement('button');
  inc.type = 'button';
  inc.textContent = '+';
  inc.setAttribute('aria-label', `Increase quantity of ${item.shortName} size ${item.size}`);
  qtyWrap.append(dec, qtyEl, inc);
  info.append(strong, meta, qtyWrap);

  const lineTotal = document.createElement('strong');
  lineTotal.className = 'kb-num';
  lineTotal.textContent = `$${item.price * item.qty}`;
  row.append(img, info, lineTotal);

  dec.addEventListener('click', () => {
    const idx = state.bag.findIndex((i) => bagKey(i) === key);
    if (idx === -1) return;
    state.bag[idx].qty -= 1;
    if (state.bag[idx].qty <= 0) {
      state.bag.splice(idx, 1);
      renderBag({ removedIndex: idx });
    } else renderBag();
  });
  inc.addEventListener('click', () => {
    const entry = state.bag.find((i) => bagKey(i) === key);
    if (!entry) return;
    entry.qty += 1;
    renderBag();
  });

  return { row, qtyEl, lineTotal, dec };
}

function renderBag({ removedIndex = -1 } = {}) {
  syncBagTotals();
  const keys = new Set(state.bag.map(bagKey));
  for (const [k, entry] of bagMap.entries()) {
    if (!keys.has(k)) {
      entry.row.remove();
      bagMap.delete(k);
    }
  }
  if (!state.bag.length) {
    showEmpty('Your atelier bag is empty.');
    if (removedIndex !== -1) els.closeBag.focus({ preventScroll: true });
    return;
  }
  if (emptyEl?.isConnected) emptyEl.remove();

  state.bag.forEach((item) => {
    const k = bagKey(item);
    let entry = bagMap.get(k);
    if (!entry) {
      entry = makeBagRow(item);
      bagMap.set(k, entry);
      els.bagBody.appendChild(entry.row);
    } else {
      entry.qtyEl.textContent = String(item.qty);
      entry.lineTotal.textContent = `$${item.price * item.qty}`;
    }
  });
  if (removedIndex !== -1 && state.bag.length > 0) {
    const targetIdx = Math.min(removedIndex, state.bag.length - 1);
    bagMap.get(bagKey(state.bag[targetIdx]))?.dec?.focus({ preventScroll: true });
  }
}

// Complete Accessible Modals (Inerts ALL top-level siblings including header & sticky bar!)
const bagModal = createModalController({
  backdropEl: els.bagBg,
  dialogEl: els.bagDrawer,
  initialFocusEl: els.closeBag,
  getLenis: () => lenis,
  onClose: () => els.openBag.setAttribute('aria-expanded', 'false'),
});
const fitModal = createModalController({
  backdropEl: els.fitBg,
  dialogEl: els.fitDialog,
  initialFocusEl: els.closeFit,
  getLenis: () => lenis,
});

function addToBag(triggerEl) {
  const g = activeGarment();
  if (isSoldOut(g, state.size)) return;
  const existing = state.bag.find((i) => i.id === g.id && i.size === state.size);
  if (existing) existing.qty += 1;
  else {
    state.bag.push({
      id: g.id,
      shortName: g.shortName,
      img: g.img,
      price: g.price,
      size: state.size,
      qty: 1,
    });
  }
  renderBag();
  els.openBag.setAttribute('aria-expanded', 'true');
  bagModal.open(triggerEl);
  announce(`Added ${g.shortName} size ${state.size} to bag`);
}

// =========================================================================
// Coordinated Scroll Choreography + Smooth Scroll + Truly Inert Sticky Bar
// =========================================================================
function setStickyVisible(visible) {
  els.sticky.classList.toggle('is-visible', visible);
  els.sticky.setAttribute('aria-hidden', String(!visible));
  if (!bagModal.isOpen() && !fitModal.isOpen()) {
    els.sticky.inert = !visible;
  }
}

function syncSmoothScroll() {
  if (isReduced()) {
    if (lenisTick) {
      gsap.ticker.remove(lenisTick);
      lenisTick = null;
    }
    if (lenis) {
      lenis.destroy();
      lenis = null;
    }
    return;
  }
  if (!lenis) {
    lenis = new Lenis({ duration: 1.05, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    lenisTick = (t) => lenis?.raf(t * 1000);
    gsap.ticker.add(lenisTick);
    gsap.ticker.lagSmoothing(0);
  }
}

function initScrollExperience() {
  syncSmoothScroll();
  renderLookbookState(computeGarmentHandoff(0, GARMENTS.length));

  const mm = gsap.matchMedia();
  mm.add(
    {
      canScrub: '(min-height: 521px) and (prefers-reduced-motion: no-preference)',
    },
    (context) => {
      if (!context.conditions.canScrub) {
        lbScrollTrigger = null;
        return;
      }

      // Scene 02: Unified Lookbook Scroll Handoff (0 -> 1 across 3 garments)
      lbScrollTrigger = ScrollTrigger.create({
        trigger: '#collection',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.4,
        onUpdate: (self) => renderLookbookState(computeGarmentHandoff(self.progress, GARMENTS.length)),
      });

      // Scene 03: Scroll-Driven 5-Year Patina Curtain Wipe (Yields cleanly to direct drag/slider/tabs)
      ScrollTrigger.create({
        trigger: '#patina',
        start: 'top 62%',
        end: 'bottom 45%',
        scrub: 0.5,
        onLeave: () => { patinaManualLock = false; },
        onLeaveBack: () => { patinaManualLock = false; },
        onUpdate: (self) => {
          if (
            !draggingWipe &&
            !patinaManualLock &&
            document.activeElement !== els.patinaRange &&
            document.activeElement !== els.wipeStage
          ) {
            setPatinaProgress(10 + self.progress * 84);
          }
        },
      });
    }
  );

  // Header dark polarity over Patina indigo section
  ScrollTrigger.create({
    trigger: '#patina',
    start: 'top 56px',
    end: 'bottom 56px',
    onEnter: () => els.header.classList.add('is-dark'),
    onLeave: () => els.header.classList.remove('is-dark'),
    onEnterBack: () => els.header.classList.add('is-dark'),
    onLeaveBack: () => els.header.classList.remove('is-dark'),
  });

  // Sticky safe-area buy bar visible once user scrolls past Opening Hero (until Shop itself is in view)
  setStickyVisible(false);
  ScrollTrigger.create({
    trigger: '#collection',
    start: 'top 70%',
    endTrigger: '#shop',
    end: 'top 55%',
    onEnter: () => setStickyVisible(true),
    onLeave: () => setStickyVisible(false),
    onEnterBack: () => setStickyVisible(true),
    onLeaveBack: () => setStickyVisible(false),
  });
}

// Wire buttons & dialogs
els.addPrimary.addEventListener('click', () => addToBag(els.addPrimary));
els.stickyAdd.addEventListener('click', () => addToBag(els.stickyAdd));
els.openBag.addEventListener('click', () => {
  els.openBag.setAttribute('aria-expanded', 'true');
  bagModal.open(els.openBag);
});
els.closeBag.addEventListener('click', () => bagModal.close());
els.bagBg.addEventListener('click', (e) => { if (e.target === els.bagBg) bagModal.close(); });
els.checkout.addEventListener('click', () => {
  if (!state.bag.length) return;
  state.bag = [];
  for (const e of bagMap.values()) e.row.remove();
  bagMap.clear();
  syncBagTotals();
  showEmpty('<strong>Sample checkout preview complete.</strong><br/>No payment was processed.');
  els.closeBag.focus({ preventScroll: true });
  announce('Sample checkout complete.');
});

els.openFit.addEventListener('click', () => fitModal.open(els.openFit));
els.closeFit.addEventListener('click', () => fitModal.close());
els.fitBg.addEventListener('click', (e) => { if (e.target === els.fitBg) fitModal.close(); });

els.notifyForm.addEventListener('submit', (e) => {
  e.preventDefault();
  els.notifyDone.hidden = false;
  announce('Restock alert saved.');
});

initShopControls();
renderShop({ garmentChanged: false });
renderFitTable();
renderBag();
setPatinaProgress(12);
initScrollExperience();
