import './clothing-exp.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createModalController } from '../shared/modalA11y.js';
import { wireRovingGroup } from '../shared/a11yControls.js';
import { createAdaptiveQualityController } from '../../../immersive-web-design/examples/scroll-animations/adaptive-quality-controller.js';
import { createDiscreteChapterSettler } from '../../../immersive-web-design/examples/scroll-animations/discrete-chapter-settler.js';
import { createAtelierSpatialStage, computeStageChoreography } from './atelierStage.js';

gsap.registerPlugin(ScrollTrigger);

// Centralized Authoritative Garment Data + Explicit Per-Image Crop Focuses (Zero Broken Thumbnails!)
const GARMENTS = [
  {
    id: 'selvedge-jacket',
    shortName: 'Indigo Selvedge Jacket',
    title: 'Type II Raw Selvedge Chore Jacket',
    sku: 'KB-AW26-JKT',
    price: 340,
    cloth: '14.5 oz Japanese Selvedge',
    origin: 'Kojima, Okayama',
    img: '/images/kobo-jacket-indigo.jpg',
    wardrobeImg: '/images/kobo-jacket-indigo.jpg',
    focus: [0.70, 0.49],
    thumbPos: '70% 48%',
    thumbScale: 2.05,
    tone: '#ece8df',
    darkWardrobe: false,
    badge: 'Studio Hang · Natural Daylight',
    altViewImg: '/images/kobo-denim-raw.jpg',
    altViewFocus: [0.50, 0.50],
    altViewLabel: 'Raw Selvedge Macro',
    soldOut: ['XL'],
    wardrobeDesc:
      'Cut from the exact Kojima shuttle-loom denim just explored—relaxed boxy workwear silhouette with matte oxidized copper shanks and concealed interior notebook pocket.',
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
    wardrobeImg: '/images/kobo-v4-worn-overshirt.jpg',
    focus: [0.66, 0.46],
    hangFocus: [0.73, 0.48],
    thumbPos: '73% 52%',
    thumbScale: 2.1,
    tone: '#261a14',
    darkWardrobe: true,
    badge: 'On-Body Fit · Natural Daylight',
    altViewImg: '/images/kobo-v4-worn-overshirt.jpg',
    altViewFocus: [0.66, 0.46],
    altViewLabel: 'On-Body Fit',
    soldOut: [],
    wardrobeDesc:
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
    wardrobeImg: '/images/kobo-knit-ecru.jpg',
    focus: [0.70, 0.50],
    thumbPos: '70% 50%',
    thumbScale: 2.0,
    tone: '#e5e0d7',
    darkWardrobe: false,
    badge: 'Studio Hang · Natural Daylight',
    altViewImg: null,
    altViewFocus: [0.50, 0.50],
    altViewLabel: '',
    soldOut: ['XS'],
    wardrobeDesc:
      'Knitted whole-garment from raw undyed ecru merino fleece washed in soft Teviot river water for lofty warmth without synthetic blends.',
    shopDesc:
      'Dense 5-gauge half-cardigan rib with saddle shoulders, rolled collar retention, and reinforced cuffs built to layer neatly beneath denim or wax.',
  },
];

const LOOM_DETAILS = {
  twill: {
    x: 0.25,
    y: 0.36,
    title: '14.5 oz Right-Hand Slub Twill',
    desc: 'Irregular ring-spun Japanese yarns woven under low loom tension create an expressive diagonal handfeel that softens fast while holding boxy structure.',
  },
  selvedge: {
    x: 0.47,
    y: 0.75,
    title: 'Red-Line Shuttle Selvedge ID',
    desc: 'A continuous shuttle weft loops cleanly back along the outseam on vintage Toyoda looms in Kojima—move your pointer or tap the cloth to inspect the raised cotton slub through raking studio light.',
  },
  rivet: {
    x: 0.54,
    y: 0.61,
    title: 'Chain-Stitch Hem & Oxidized Copper',
    desc: 'Union Special 43200G chain-stitching pulls natural diagonal hem roping beside solid unbranded copper rivets that oxidize alongside the indigo.',
  },
};

const SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const MEASUREMENTS_CM = [
  { size: 'XS', chest: 104, shoulder: 45, length: 65, sleeve: 60 },
  { size: 'S', chest: 110, shoulder: 47, length: 67, sleeve: 61.5 },
  { size: 'M', chest: 116, shoulder: 49, length: 69, sleeve: 63 },
  { size: 'L', chest: 122, shoulder: 51, length: 71, sleeve: 64.5 },
  { size: 'XL', chest: 128, shoulder: 53, length: 73, sleeve: 66 },
];

const state = {
  actIndex: 0,
  wardrobeIdx: 0,
  selectedIdx: 0,
  hasCustomerSelection: false,
  size: null,
  stageView: 'full', // 'full' | 'detail' | 'alt'
  unit: 'cm',
  manualPatina: null,
  bag: [],
};

const els = {
  live: document.getElementById('ke-live'),
  viewport: document.querySelector('.ke-viewport'),
  staticBg: document.getElementById('ke-static-bg'),
  canvas: document.getElementById('ke-canvas'),
  scrim: document.getElementById('ke-scrim'),
  stageError: document.getElementById('ke-stage-error'),
  header: document.getElementById('ke-header'),
  rail: document.getElementById('ke-act-rail'),
  railDots: Array.from(document.querySelectorAll('.ke-act-dot')),
  openingCopy: document.querySelector('.ke-opening-copy'),
  scrollCue: document.getElementById('ke-scroll-cue'),
  loomStage: document.getElementById('ke-loom-overlay'),
  loomPins: Array.from(document.querySelectorAll('[data-loom-pin]')),
  loomTabs: Array.from(document.querySelectorAll('[data-loom-tab]')),
  loomTitle: document.getElementById('ke-loom-title'),
  loomDesc: document.getElementById('ke-loom-desc'),
  patinaStage: document.getElementById('ke-patina-overlay'),
  patinaRange: document.getElementById('ke-patina-range'),
  patinaReadout: document.getElementById('ke-patina-readout'),
  patinaPresets: Array.from(document.querySelectorAll('[data-patina-set]')),
  patinaSyncBtn: document.getElementById('ke-patina-sync'),
  wardrobeSection: document.getElementById('act-wardrobe'),
  wardrobeSticky: document.getElementById('ke-wardrobe-overlay'),
  wardrobePanel: document.getElementById('ke-wardrobe-panel'),
  wCount: document.getElementById('ke-w-count'),
  wTabsWrap: document.getElementById('ke-w-tabs'),
  wTabs: Array.from(document.querySelectorAll('.ke-w-tab')),
  wTitle: document.getElementById('ke-w-title'),
  wDesc: document.getElementById('ke-w-desc'),
  wCloth: document.getElementById('ke-w-cloth'),
  wOrigin: document.getElementById('ke-w-origin'),
  wPrice: document.getElementById('ke-w-price'),
  wBadge: document.getElementById('ke-w-badge'),
  wFitBtn: document.getElementById('ke-w-fit-btn'),
  stageViewBtns: Array.from(document.querySelectorAll('[data-stage-view]')),
  stageAltBtn: document.getElementById('ke-stage-alt'),
  shopTitle: document.getElementById('ke-shop-title'),
  shopPrice: document.getElementById('ke-shop-price'),
  shopStock: document.getElementById('ke-shop-stock'),
  shopDesc: document.getElementById('ke-shop-desc'),
  shopSku: document.getElementById('ke-shop-sku'),
  shopGarmentName: document.getElementById('ke-shop-garment-name'),
  garmentsWrap: document.getElementById('ke-garments'),
  sizesWrap: document.getElementById('ke-sizes'),
  sizeHint: document.getElementById('ke-size-hint'),
  sizeErr: document.getElementById('ke-size-err'),
  notifyBox: document.getElementById('ke-notify-box'),
  notifySize: document.getElementById('ke-notify-size'),
  notifyItem: document.getElementById('ke-notify-item'),
  notifyForm: document.getElementById('ke-notify-form'),
  notifyDone: document.getElementById('ke-notify-done'),
  addBagBtn: document.getElementById('ke-add-bag'),
  openMeasure: document.getElementById('ke-open-measure'),
  footMeasure: document.getElementById('ke-foot-measure'),
  closeMeasure: document.getElementById('ke-measure-close'),
  measureBg: document.getElementById('ke-measure-bg'),
  measureDialog: document.querySelector('#ke-measure-bg .ke-modal'),
  measureRows: document.getElementById('ke-measure-rows'),
  unitBtns: Array.from(document.querySelectorAll('.ke-unit-btn')),
  openBag: document.getElementById('ke-open-bag'),
  closeBag: document.getElementById('ke-close-bag'),
  bagBg: document.getElementById('ke-bag-bg'),
  bagDrawer: document.getElementById('ke-bag-drawer'),
  bagBody: document.getElementById('ke-bag-body'),
  bagCount: document.getElementById('ke-bag-count'),
  bagShip: document.getElementById('ke-bag-ship'),
  bagTotal: document.getElementById('ke-bag-total'),
  checkout: document.getElementById('ke-checkout'),
};

const ACTS = [
  document.getElementById('act-opening'),
  document.getElementById('act-loom'),
  document.getElementById('act-patina'),
  document.getElementById('act-wardrobe'),
  document.getElementById('act-fitting'),
];

let lenis = null;
let lenisTick = null;
let stage = null;
const qualityCtrl = createAdaptiveQualityController({
  onChange: () => {
    syncSmoothScroll();
    stage?.updateDpr();
  },
});
const isReduced = () => qualityCtrl.getTier() === 'reduced';
const isCoarsePointer = () => window.matchMedia('(pointer: coarse)').matches;

function announce(msg) {
  if (els.live) els.live.textContent = msg;
}
function selectedGarment() {
  return GARMENTS[state.selectedIdx];
}
function isSoldOut(g, size) {
  return Boolean(size) && g.soldOut.includes(size);
}

// =========================================================================
// INITIALIZE SIGNATURE FULL-VIEWPORT WEBGL SPATIAL STAGE
// =========================================================================
stage = createAtelierSpatialStage({
  canvas: els.canvas,
  assets: {
    hero: '/images/kobo-jacket-indigo.jpg',
    raw: '/images/kobo-denim-raw.jpg',
    aged: '/images/kobo-denim-aged.jpg',
  },
  getDpr: () => {
    const tier = qualityCtrl.getTier();
    const maxDpr = tier === 'high' ? 2 : tier === 'medium' ? 1.4 : 1;
    return Math.min(window.devicePixelRatio || 1, maxDpr);
  },
  isReducedMotion: isReduced,
  onTextureState: ({ status, label }) => {
    if (status === 'error') {
      els.stageError.textContent = `Preview unavailable for ${label || 'selected garment'}.`;
      els.stageError.hidden = false;
    } else if (status === 'contextlost') {
      els.viewport.classList.remove('has-webgl');
    } else {
      els.stageError.hidden = true;
    }
  },
});

if (stage) {
  els.viewport.classList.add('has-webgl');
  stage.preload(GARMENTS.flatMap((g) => [g.img, g.wardrobeImg, g.altViewImg]).filter(Boolean));
}

// Pointer daylight tracking across the viewport
window.addEventListener(
  'pointermove',
  (e) => {
    if (!stage || isReduced()) return;
    const nx = e.clientX / Math.max(1, window.innerWidth);
    const ny = e.clientY / Math.max(1, window.innerHeight);
    stage.setPointer(nx, ny);
    if (state.actIndex === 1) {
      stage.setLoupe(nx, ny);
    }
  },
  { passive: true }
);

// =========================================================================
// ACT 02: Full-Viewport Loom Inspection (Spatial Pins + Tap-to-Inspect)
// =========================================================================
function focusLoomDetail(key) {
  const d = LOOM_DETAILS[key];
  if (!d) return;
  els.loomTitle.textContent = d.title;
  els.loomDesc.textContent = d.desc;
  stage?.setLoupe(d.x, d.y);
  els.loomPins.forEach((p) => {
    const active = p.dataset.loomPin === key;
    p.classList.toggle('is-active', active);
    p.setAttribute('aria-pressed', String(active));
  });
  els.loomTabs.forEach((t) => {
    const active = t.dataset.loomTab === key;
    t.classList.toggle('is-active', active);
    t.setAttribute('aria-selected', String(active));
  });
  announce(`Inspecting ${d.title}`);
}

els.loomPins.forEach((p) => p.addEventListener('click', () => focusLoomDetail(p.dataset.loomPin)));
els.loomTabs.forEach((t) => t.addEventListener('click', () => focusLoomDetail(t.dataset.loomTab)));

els.loomStage?.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button')) return;
  const nx = e.clientX / Math.max(1, window.innerWidth);
  const ny = e.clientY / Math.max(1, window.innerHeight);
  stage?.setLoupe(nx, ny);
});

// =========================================================================
// ACT 03: Full-Viewport Organic Diagonal-Twill Patina (Scroll OR Direct Cloth Drag!)
// =========================================================================
function updatePatinaUI(mix01) {
  const pct = Math.round(mix01 * 100);
  els.patinaRange.value = String(pct);
  els.patinaReadout.textContent =
    pct <= 6
      ? 'Day 0 · Raw Loom Starch'
      : pct >= 94
      ? 'Year 5 · Full Coastal Fade'
      : `${pct}% Coastal Patina Blend`;
  els.patinaPresets.forEach((b) => {
    b.classList.toggle('is-active', Math.abs(pct - Number(b.dataset.patinaSet)) <= 10);
  });
}

function setManualPatina(pct) {
  const mix = Math.max(0, Math.min(1, pct / 100));
  state.manualPatina = mix;
  els.patinaSyncBtn.hidden = false;
  stage?.setManualPatina(mix);
  updatePatinaUI(mix);
}

els.patinaRange.addEventListener('input', (e) => setManualPatina(Number(e.target.value)));
els.patinaPresets.forEach((b) =>
  b.addEventListener('click', () => setManualPatina(Number(b.dataset.patinaSet)))
);
els.patinaSyncBtn.addEventListener('click', () => {
  state.manualPatina = null;
  els.patinaSyncBtn.hidden = true;
  stage?.setManualPatina(null);
  syncFromScroll();
});

// Direct horizontal cloth drag across Act 03 viewport (pan-y vertical scroll preserved!)
if (els.patinaStage) {
  let dragStartX = 0;
  let dragStartY = 0;
  let draggingPatina = false;
  let startMix = 0;

  els.patinaStage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, input')) return;
    draggingPatina = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    startMix = Number(els.patinaRange.value) / 100;
  });
  window.addEventListener('pointermove', (e) => {
    if (!draggingPatina) return;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    if (Math.abs(dx) > Math.abs(dy) * 1.15 && Math.abs(dx) > 8) {
      const nextPct = Math.max(0, Math.min(100, (startMix + dx / (window.innerWidth * 0.55)) * 100));
      setManualPatina(nextPct);
    }
  });
  window.addEventListener('pointerup', () => {
    draggingPatina = false;
  });
}

// =========================================================================
// ACT 04: Full-Viewport Wardrobe + Settled Transitions + Mobile Horizontal Swipe
// =========================================================================
let wardrobeTrigger = null;
let wardrobeSettler = null;

function pushStageGarment(idx, { view = 'full', useWardrobeShot = false } = {}) {
  const g = GARMENTS[idx];
  if (!g) return;
  let url = useWardrobeShot ? g.wardrobeImg : g.img;
  let focus = useWardrobeShot ? g.focus : g.hangFocus || g.focus;

  if (view === 'alt' && g.altViewImg) {
    url = g.altViewImg;
    focus = g.altViewFocus;
  }

  stage?.setWardrobeImage({ url, focus, tone: g.tone, label: g.title });
  stage?.setShopZoom(view === 'detail' ? 1.52 : 1.0);

  // Sync static fallback image too (for reduced motion or no-WebGL!)
  if (els.staticBg && state.actIndex >= 3) {
    els.staticBg.src = url;
  }
}

function setWardrobeIdx(idx, { pushToCanvas = true } = {}) {
  const clamped = Math.max(0, Math.min(GARMENTS.length - 1, idx));
  const changed = clamped !== state.wardrobeIdx || !els.wCount.textContent;
  state.wardrobeIdx = clamped;
  const g = GARMENTS[clamped];

  if (changed) {
    els.wCount.textContent = `Piece 0${clamped + 1} of 0${GARMENTS.length}`;
    els.wTitle.textContent = g.title;
    els.wDesc.textContent = g.wardrobeDesc;
    els.wCloth.textContent = g.cloth;
    els.wOrigin.textContent = g.origin;
    els.wPrice.textContent = `$${g.price}`;
    els.wBadge.textContent = g.badge;
    els.wFitBtn.textContent = `Select Size & Fit — $${g.price}`;
    els.wardrobePanel.classList.toggle('is-light', g.darkWardrobe);

    els.wTabs.forEach((tab, i) => {
      const active = i === clamped;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    wTabRoving?.syncTabStops();
  }

  if (pushToCanvas && state.actIndex === 3) {
    pushStageGarment(clamped, { view: 'full', useWardrobeShot: true });
    updateThemePolarity();
  }
}

function jumpWardrobeTo(idx) {
  const clamped = Math.max(0, Math.min(GARMENTS.length - 1, idx));
  wardrobeSettler?.cancel();
  setWardrobeIdx(clamped, { pushToCanvas: true });
  if (wardrobeTrigger && !isReduced() && window.innerWidth > 900) {
    const p = clamped / (GARMENTS.length - 1);
    const targetY = wardrobeTrigger.start + (wardrobeTrigger.end - wardrobeTrigger.start) * p;
    scrollSmoothTo(targetY, 0.55);
  }
  announce(`Viewing ${GARMENTS[clamped].title}`);
}

const wTabRoving = wireRovingGroup({
  container: els.wTabsWrap,
  getItems: () => els.wTabs,
  getSelectedIndex: () => state.wardrobeIdx,
  onSelect: (idx) => jumpWardrobeTo(idx),
  orientation: 'horizontal',
});

els.wTabs.forEach((tab, idx) => tab.addEventListener('click', () => jumpWardrobeTo(idx)));

// Horizontal touch swipe inside Act 04 Wardrobe (great on phones while preserving pan-y scroll!)
if (els.wardrobeSticky) {
  let sx = 0;
  let sy = 0;
  let swiping = false;
  els.wardrobeSticky.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    swiping = true;
    sx = e.clientX;
    sy = e.clientY;
  });
  window.addEventListener('pointerup', (e) => {
    if (!swiping) return;
    swiping = false;
    const dx = e.clientX - sx;
    const dy = e.clientY - sy;
    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      jumpWardrobeTo(state.wardrobeIdx + (dx < 0 ? 1 : -1));
    }
  });
}

els.wFitBtn.addEventListener('click', () => {
  selectGarment(state.wardrobeIdx, { explicit: true });
  jumpToAct(4);
});

// =========================================================================
// ACT 05: Atelier Fitting Table (Zero Broken Thumbnails, Honest Views, Unselected Sizing)
// =========================================================================
const garmentBtns = [];
const sizeBtns = [];
let garmentRoving = null;
let sizeRoving = null;

function initFittingControls() {
  els.garmentsWrap.innerHTML = '';
  GARMENTS.forEach((g, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ke-g-btn';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(idx === state.selectedIdx));

    const thumbBox = document.createElement('div');
    thumbBox.className = 'ke-g-thumb';
    const img = document.createElement('img');
    img.src = g.img;
    img.alt = '';
    img.style.objectPosition = g.thumbPos;
    img.style.transformOrigin = g.thumbPos;
    img.style.transform = `scale(${g.thumbScale})`;
    thumbBox.appendChild(img);

    const lbl = document.createElement('span');
    lbl.className = 'ke-g-label';
    lbl.textContent = g.shortName;
    const pr = document.createElement('span');
    pr.className = 'ke-g-price ke-num';
    pr.textContent = `$${g.price}`;

    btn.append(thumbBox, lbl, pr);
    btn.addEventListener('click', () => selectGarment(idx, { explicit: true }));
    garmentBtns.push(btn);
    els.garmentsWrap.appendChild(btn);
  });

  garmentRoving = wireRovingGroup({
    container: els.garmentsWrap,
    getItems: () => garmentBtns,
    getSelectedIndex: () => state.selectedIdx,
    onSelect: (idx) => selectGarment(idx, { explicit: true }),
    orientation: 'both',
  });

  els.sizesWrap.innerHTML = '';
  SIZES.forEach((sz) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ke-size-btn';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', 'false');
    btn.textContent = sz;
    btn.addEventListener('click', () => selectSize(sz));
    sizeBtns.push(btn);
    els.sizesWrap.appendChild(btn);
  });

  sizeRoving = wireRovingGroup({
    container: els.sizesWrap,
    getItems: () => sizeBtns,
    getSelectedIndex: () => Math.max(0, SIZES.indexOf(state.size || 'M')),
    onSelect: (idx) => selectSize(SIZES[idx]),
    orientation: 'both',
  });
}

function selectGarment(idx, { explicit = false } = {}) {
  state.selectedIdx = Math.max(0, Math.min(GARMENTS.length - 1, idx));
  if (explicit) state.hasCustomerSelection = true;
  if (state.stageView === 'alt' && !GARMENTS[state.selectedIdx].altViewImg) {
    state.stageView = 'full';
  }
  els.sizeErr.hidden = true;
  renderFitting({ syncStage: true });
  announce(`Selected ${GARMENTS[state.selectedIdx].title}`);
}

function selectSize(sz) {
  state.size = sz;
  state.hasCustomerSelection = true;
  els.sizeErr.hidden = true;
  renderFitting({ syncStage: false });
  const out = isSoldOut(selectedGarment(), sz);
  announce(`Selected size ${sz}${out ? ', sold out' : ''}`);
}

els.stageViewBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const view = btn.dataset.stageView;
    if (view === 'alt' && !selectedGarment().altViewImg) return;
    state.stageView = view;
    renderFitting({ syncStage: true });
  });
});

function renderFitting({ syncStage = true } = {}) {
  const g = selectedGarment();
  const out = isSoldOut(g, state.size);

  els.shopTitle.textContent = g.title;
  els.shopPrice.textContent = `$${g.price}`;
  els.shopDesc.textContent = g.shopDesc;
  els.shopSku.textContent = `Style ${g.sku} · ${g.cloth} · ${g.origin}`;
  els.shopGarmentName.textContent = g.shortName;

  els.stageAltBtn.hidden = !g.altViewImg;
  if (g.altViewLabel) els.stageAltBtn.textContent = g.altViewLabel;
  els.stageViewBtns.forEach((b) => {
    const active = b.dataset.stageView === state.stageView;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-pressed', String(active));
  });

  if (!state.size) {
    els.sizeHint.textContent = 'Select your fit';
    els.shopStock.textContent = 'In stock · Ships in 1–2 business days';
    els.shopStock.style.color = '#1b5c39';
    els.notifyBox.hidden = true;
    els.notifyDone.hidden = true;
    els.addBagBtn.disabled = false;
    els.addBagBtn.textContent = `Select a Size — $${g.price}`;
  } else if (out) {
    els.sizeHint.textContent = `Size ${state.size} · Sold out`;
    els.shopStock.textContent = `Size ${state.size} temporarily sold out`;
    els.shopStock.style.color = '#a34d2e';
    els.notifyBox.hidden = false;
    els.notifySize.textContent = state.size;
    els.notifyItem.textContent = g.shortName;
    els.addBagBtn.disabled = true;
    els.addBagBtn.textContent = `Size ${state.size} Sold Out`;
  } else {
    els.sizeHint.textContent = `Size ${state.size} selected`;
    els.shopStock.textContent = 'In stock · Ships in 1–2 business days';
    els.shopStock.style.color = '#1b5c39';
    els.notifyBox.hidden = true;
    els.notifyDone.hidden = true;
    els.addBagBtn.disabled = false;
    els.addBagBtn.textContent = `Add to Bag — $${g.price}`;
  }

  garmentBtns.forEach((b, i) => b.setAttribute('aria-checked', String(i === state.selectedIdx)));
  garmentRoving?.syncTabStops();

  sizeBtns.forEach((b, i) => {
    const sz = SIZES[i];
    const sold = isSoldOut(g, sz);
    b.classList.toggle('is-soldout', sold);
    b.setAttribute('aria-checked', String(sz === state.size));
    b.setAttribute('aria-label', sold ? `Size ${sz}, sold out` : `Size ${sz}`);
  });
  sizeRoving?.syncTabStops();

  if (syncStage && state.actIndex === 4) {
    pushStageGarment(state.selectedIdx, { view: state.stageView, useWardrobeShot: false });
  }
}

// Measurements Modal (cm / in)
function renderMeasurements() {
  const toIn = (cm) => (cm / 2.54).toFixed(1);
  els.measureRows.innerHTML = MEASUREMENTS_CM.map((r) => {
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
    renderMeasurements();
  })
);

// Keyed Focus-Preserving Shopping Bag (Properly Cropped Square Garment Thumbnails!)
const bagMap = new Map();
let emptyEl = null;
const bagKey = (i) => `${i.id}::${i.size}`;

function showEmpty(html) {
  if (!emptyEl) {
    emptyEl = document.createElement('p');
    emptyEl.className = 'ke-bag-empty';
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
  row.className = 'ke-bag-item';

  const thumbWrap = document.createElement('div');
  thumbWrap.className = 'ke-bag-thumb';
  const img = document.createElement('img');
  img.src = item.img;
  img.alt = item.shortName;
  img.style.objectPosition = item.thumbPos;
  img.style.transformOrigin = item.thumbPos;
  img.style.transform = `scale(${item.thumbScale})`;
  thumbWrap.appendChild(img);

  const info = document.createElement('div');
  const strong = document.createElement('strong');
  strong.textContent = item.shortName;
  const meta = document.createElement('div');
  meta.className = 'ke-bag-meta';
  meta.textContent = `Size ${item.size} · $${item.price}`;

  const qtyWrap = document.createElement('div');
  qtyWrap.className = 'ke-qty';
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
  lineTotal.className = 'ke-num';
  lineTotal.textContent = `$${item.price * item.qty}`;
  row.append(thumbWrap, info, lineTotal);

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
    showEmpty('Your shopping bag is empty.');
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

const bagModal = createModalController({
  backdropEl: els.bagBg,
  dialogEl: els.bagDrawer,
  initialFocusEl: els.closeBag,
  getLenis: () => lenis,
  onClose: () => els.openBag.setAttribute('aria-expanded', 'false'),
});
const measureModal = createModalController({
  backdropEl: els.measureBg,
  dialogEl: els.measureDialog,
  initialFocusEl: els.closeMeasure,
  getLenis: () => lenis,
});

els.addBagBtn.addEventListener('click', () => {
  const g = selectedGarment();
  if (!state.size) {
    els.sizeErr.hidden = false;
    sizeBtns[2]?.focus({ preventScroll: false });
    announce('Please select an available size first.');
    return;
  }
  if (isSoldOut(g, state.size)) return;
  const existing = state.bag.find((i) => i.id === g.id && i.size === state.size);
  if (existing) existing.qty += 1;
  else {
    state.bag.push({
      id: g.id,
      shortName: g.shortName,
      img: g.img,
      thumbPos: g.thumbPos,
      thumbScale: g.thumbScale,
      price: g.price,
      size: state.size,
      qty: 1,
    });
  }
  renderBag();
  els.openBag.setAttribute('aria-expanded', 'true');
  bagModal.open(els.addBagBtn);
  announce(`Added ${g.shortName} size ${state.size} to shopping bag`);
});

// =========================================================================
// CONTINUOUS 5-ACT SCROLL ORCHESTRATION & POLARITY ENGINE
// =========================================================================
function scrollSmoothTo(targetY, duration = 0.7) {
  if (lenis) lenis.scrollTo(targetY, { duration, lock: false });
  else window.scrollTo({ top: targetY, behavior: isReduced() ? 'auto' : 'smooth' });
}

function jumpToAct(actIdx) {
  const el = ACTS[actIdx];
  if (!el) return;
  wardrobeSettler?.cancel();
  scrollSmoothTo(el.offsetTop, 0.8);
}

document.querySelectorAll('[data-jump-act]').forEach((btn) =>
  btn.addEventListener('click', () => jumpToAct(Number(btn.dataset.jumpAct)))
);
document.getElementById('ke-nav-shop')?.addEventListener('click', () => jumpToAct(4));
document.getElementById('ke-skip-to-shop')?.addEventListener('click', () => jumpToAct(4));

function updateThemePolarity() {
  const act = state.actIndex;
  const darkWardrobe = act === 3 && GARMENTS[state.wardrobeIdx].darkWardrobe;
  const isLightChrome = act === 1 || act === 2 || darkWardrobe;

  els.header.classList.toggle('is-light', isLightChrome);
  els.rail.classList.toggle('is-light', isLightChrome);

  const scrimMode =
    act === 1
      ? 'loom'
      : act === 2
      ? 'patina'
      : act === 4
      ? 'fitting'
      : darkWardrobe
      ? 'wardrobe-dark'
      : 'opening';
  els.scrim.dataset.mode = scrimMode;

  els.railDots.forEach((dot, i) => {
    const active = i === act;
    dot.classList.toggle('is-active', active);
    if (active) dot.setAttribute('aria-current', 'step');
    else dot.removeAttribute('aria-current');
  });
}

// Piecewise-exact normalized progress from REAL DOM section boundaries (zero drift on any viewport!)
function computeNormalizedActProgress() {
  const y = window.scrollY;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const stops = [
    0,
    ACTS[1]?.offsetTop ?? maxScroll * 0.2,
    ACTS[2]?.offsetTop ?? maxScroll * 0.4,
    ACTS[3]?.offsetTop ?? maxScroll * 0.6,
    ACTS[4]?.offsetTop ?? maxScroll * 0.8,
    maxScroll,
  ];
  for (let i = 0; i < 5; i++) {
    const start = stops[i];
    const end = Math.max(start + 1, stops[i + 1]);
    if (y <= end || i === 4) {
      const local = Math.max(0, Math.min(1, (y - start) / (end - start)));
      return (i + local) / 5;
    }
  }
  return 1;
}

function syncFromScroll() {
  const p = computeNormalizedActProgress();
  document.documentElement.style.setProperty('--scroll-progress', p.toFixed(4));

  stage?.setProgress(p);
  const c = computeStageChoreography(p, {
    manualPatina: state.manualPatina,
    isPortrait: window.innerHeight > window.innerWidth,
  });

  // Opening typography glides softly away on the VERY FIRST scroll dolly!
  if (els.openingCopy && !isReduced()) {
    const fadeOut = Math.max(0, 1 - c.dollyIn * 1.65);
    els.openingCopy.style.opacity = fadeOut.toFixed(3);
    els.openingCopy.style.transform = `translate3d(0, ${(-c.dollyIn * 44).toFixed(1)}px, 0)`;
    if (els.scrollCue) els.scrollCue.style.opacity = Math.max(0, 0.72 - c.dollyIn * 2.2).toFixed(3);
  }

  if (state.manualPatina === null) {
    updatePatinaUI(c.patinaMix);
  }

  // Track active act transitions cleanly
  if (c.actIndex !== state.actIndex) {
    const prevAct = state.actIndex;
    state.actIndex = c.actIndex;

    if (c.actIndex === 3) {
      pushStageGarment(state.wardrobeIdx, { view: 'full', useWardrobeShot: true });
    } else if (c.actIndex === 4) {
      // If user hasn't picked a different garment yet, sync fitting table to the garment they just finished viewing!
      if (!state.hasCustomerSelection && state.selectedIdx !== state.wardrobeIdx) {
        state.selectedIdx = state.wardrobeIdx;
        renderFitting({ syncStage: false });
      }
      pushStageGarment(state.selectedIdx, { view: state.stageView, useWardrobeShot: false });
    } else if (c.actIndex === 0 && els.staticBg) {
      els.staticBg.src = '/images/kobo-jacket-indigo.jpg';
    } else if ((c.actIndex === 1 || c.actIndex === 2) && els.staticBg) {
      els.staticBg.src = c.patinaMix > 0.5 ? '/images/kobo-denim-aged.jpg' : '/images/kobo-denim-raw.jpg';
    }

    if (prevAct === 2 && c.actIndex !== 2 && state.manualPatina !== null) {
      state.manualPatina = null;
      els.patinaSyncBtn.hidden = true;
      stage?.setManualPatina(null);
    }

    updateThemePolarity();
  }
}

function syncSmoothScroll() {
  if (isReduced() || isCoarsePointer()) {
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
    lenis = new Lenis({ duration: 0.95, smoothWheel: true, syncTouch: false });
    lenis.on('scroll', ScrollTrigger.update);
    lenisTick = (t) => lenis?.raf(t * 1000);
    gsap.ticker.add(lenisTick);
    gsap.ticker.lagSmoothing(0);
  }
}

function initScrollOrchestration() {
  syncSmoothScroll();
  window.addEventListener('scroll', syncFromScroll, { passive: true });
  window.addEventListener('resize', syncFromScroll, { passive: true });

  const mm = gsap.matchMedia();
  mm.add(
    {
      desktopSettled: '(min-width: 901px) and (min-height: 521px) and (prefers-reduced-motion: no-preference)',
    },
    (ctx) => {
      if (!ctx.conditions.desktopSettled) return undefined;

      wardrobeTrigger = ScrollTrigger.create({
        trigger: '#act-wardrobe',
        start: 'top top',
        end: 'bottom bottom',
        scrub: false,
        onUpdate: (self) => {
          const idx = Math.min(GARMENTS.length - 1, Math.max(0, Math.round(self.progress * (GARMENTS.length - 1))));
          setWardrobeIdx(idx, { pushToCanvas: true });
        },
      });

      wardrobeSettler = createDiscreteChapterSettler({
        getRange: () =>
          wardrobeTrigger ? { start: wardrobeTrigger.start, end: wardrobeTrigger.end } : null,
        count: GARMENTS.length,
        idleMs: 145,
        commitThreshold: 0.22,
        isDisabled: () => isReduced() || bagModal.isOpen() || measureModal.isOpen(),
        scrollToY: (targetY, done) => {
          if (lenis) {
            lenis.scrollTo(targetY, { duration: 0.45, lock: false, onComplete: done });
            return () => lenis?.scrollTo(window.scrollY, { immediate: true });
          }
          const proxy = { y: window.scrollY };
          const tween = gsap.to(proxy, {
            y: targetY,
            duration: 0.44,
            ease: 'power2.out',
            onUpdate: () => window.scrollTo(0, proxy.y),
            onComplete: done,
          });
          return () => tween.kill();
        },
      });

      return () => {
        wardrobeSettler?.destroy();
        wardrobeSettler = null;
        wardrobeTrigger = null;
      };
    }
  );

  document.fonts?.ready?.then(() => {
    ScrollTrigger.refresh();
    syncFromScroll();
  });
}

// Wire Modals & Forms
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
  announce('Sample checkout preview complete.');
});

els.openMeasure.addEventListener('click', () => measureModal.open(els.openMeasure));
els.footMeasure.addEventListener('click', () => measureModal.open(els.footMeasure));
els.closeMeasure.addEventListener('click', () => measureModal.close());
els.measureBg.addEventListener('click', (e) => { if (e.target === els.measureBg) measureModal.close(); });

els.notifyForm.addEventListener('submit', (e) => {
  e.preventDefault();
  els.notifyDone.hidden = false;
  announce('Restock request saved.');
});

// Boot Sequence
initFittingControls();
setWardrobeIdx(0, { pushToCanvas: false });
renderFitting({ syncStage: false });
renderMeasurements();
renderBag();
updateThemePolarity();
initScrollOrchestration();
syncFromScroll();
