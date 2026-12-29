import './clothing-v4.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createModalController } from '../shared/modalA11y.js';
import { wireRovingGroup } from '../shared/a11yControls.js';
import { createHeroImageTransitionController } from '../sneaker/heroTransition.js';
import { createAdaptiveQualityController } from '../../../immersive-web-design/examples/scroll-animations/adaptive-quality-controller.js';
import { initTouchProductInspector } from '../../../immersive-web-design/examples/interactive-objects/touch-product-inspector.js';
import { createDiscreteChapterSettler } from '../../../immersive-web-design/examples/scroll-animations/discrete-chapter-settler.js';

gsap.registerPlugin(ScrollTrigger);

// Authoritative Centralized Garment Catalog (Preserved Intact From V3.3)
const GARMENTS = [
  {
    id: 'selvedge-jacket',
    shortName: 'Indigo Selvedge Jacket',
    title: 'Type II Raw Selvedge Chore Jacket',
    sku: 'KB-AW26-JKT',
    price: 340,
    cloth: '14.5 oz Japanese Selvedge Denim',
    origin: 'Kojima, Okayama',
    fitNote: 'Relaxed boxy · Take regular size',
    img: '/images/kobo-jacket-indigo.jpg',
    collectionImg: '/images/kobo-jacket-indigo.jpg',
    altViewImg: '/images/kobo-denim-raw.jpg',
    altViewLabel: 'Raw Selvedge Macro',
    altViewAlt: '100mm macro weave of Type II Raw Selvedge Chore Jacket cloth',
    stageCaption: 'Full Silhouette · Studio Hang',
    dot: '#1b2b47',
    colBg: '#ece8df',
    colInk: '#17181b',
    soldOut: ['XL'],
    collectionDesc:
      'Cut from the exact Kojima shuttle-loom denim examined above—boxy heritage proportions with pleated front expansion and matte oxidized copper shanks.',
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
    fitNote: 'Structured mid-layer · True to size',
    img: '/images/kobo-overshirt-rust.jpg',
    collectionImg: '/images/kobo-v4-worn-overshirt.jpg',
    altViewImg: '/images/kobo-v4-worn-overshirt.jpg',
    altViewLabel: 'On-Body Fit',
    altViewAlt: 'Dry-Waxed Field Overshirt worn in natural studio daylight over ecru shirt',
    stageCaption: 'On-Body Fit · Natural Daylight',
    dot: '#9e4a2c',
    colBg: '#2a1d17',
    colInk: '#f5eee6',
    soldOut: [],
    collectionDesc:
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
    fitNote: 'Lofty saddle shoulder · Layering fit',
    img: '/images/kobo-knit-ecru.jpg',
    collectionImg: '/images/kobo-knit-ecru.jpg',
    altViewImg: null,
    altViewLabel: '',
    altViewAlt: '',
    stageCaption: 'Full Silhouette · Studio Hang',
    dot: '#d9d2c3',
    colBg: '#e4e0d8',
    colInk: '#1b1d20',
    soldOut: ['XS'],
    collectionDesc:
      'Knitted whole-garment from raw undyed ecru merino fleece washed in soft Teviot river water for lofty warmth without synthetic blends.',
    shopDesc:
      'Dense 5-gauge half-cardigan rib with saddle shoulders, rolled collar retention, and reinforced cuffs built to layer neatly beneath denim or wax.',
  },
];

const HERO_PINS = {
  cloth: {
    title: '14.5 oz Rope-Dyed Selvedge',
    body: 'Shuttle-woven slowly in Kojima, Okayama. Unwashed cotton twill with white yarn core.',
    scale: 'scale(1.0)',
  },
  shanks: {
    title: 'Matte Oxidized Copper Shanks',
    body: 'Unbranded custom-cast tack buttons that darken gently alongside the raw indigo cloth.',
    scale: 'scale(1.06)',
  },
  pockets: {
    title: 'Twin Workwear Patch Pockets',
    body: 'Bar-tacked stress corners paired with a concealed interior notebook pocket.',
    scale: 'scale(1.04)',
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

// Separated Browsed vs. Customer-Selected State (V4 Commercial Honesty Rule!)
const state = {
  viewedIdx: 0,
  selectedIdx: 0,
  hasCustomerSelection: false,
  size: null, // Unselected by default — shopper chooses fit deliberately!
  shopView: 'full',
  unit: 'cm',
  wipePct: 24,
  bag: [],
};

const els = {
  live: document.getElementById('kv4-live'),
  header: document.getElementById('kv4-header'),
  rail: document.getElementById('kv4-chapter-rail'),
  railDots: Array.from(document.querySelectorAll('.kv4-rail-dot')),
  heroMedia: document.getElementById('kv4-hero-media'),
  heroImg: document.getElementById('kv4-hero-img'),
  heroPins: Array.from(document.querySelectorAll('[data-hero-pin]')),
  pinTitle: document.getElementById('kv4-pin-title'),
  pinBody: document.getElementById('kv4-pin-body'),
  wipeStage: document.getElementById('kv4-wipe-stage'),
  wipeAfter: document.getElementById('kv4-wipe-after'),
  wipeHandle: document.getElementById('kv4-wipe-handle'),
  wipeRange: document.getElementById('kv4-wipe-range'),
  wipeReadout: document.getElementById('kv4-wipe-readout'),
  presetBtns: Array.from(document.querySelectorAll('[data-wipe-preset]')),
  loupeBase: document.getElementById('kv4-loupe-base'),
  loupeLens: document.querySelector('[data-inspector-lens]'),
  lensTag: document.getElementById('kv4-lens-tag'),
  clothBtns: Array.from(document.querySelectorAll('.kv4-cloth-btn')),
  spotCards: Array.from(document.querySelectorAll('[data-spot-info]')),
  collection: document.getElementById('collection'),
  colDesktop: document.getElementById('kv4-col-desktop'),
  colStep: document.getElementById('kv4-col-step'),
  colTabsWrap: document.getElementById('kv4-col-tabs'),
  colTabs: Array.from(document.querySelectorAll('.kv4-col-tab')),
  colTitle: document.getElementById('kv4-col-title'),
  colDesc: document.getElementById('kv4-col-desc'),
  colCloth: document.getElementById('kv4-col-cloth'),
  colOrigin: document.getElementById('kv4-col-origin'),
  colFit: document.getElementById('kv4-col-fit'),
  colPrice: document.getElementById('kv4-col-price'),
  colChoose: document.getElementById('kv4-col-choose'),
  colZoomToggle: document.getElementById('kv4-col-zoom-toggle'),
  colStage: document.getElementById('kv4-col-stage'),
  stageBadge: document.getElementById('kv4-stage-badge'),
  colFill: document.getElementById('kv4-col-fill'),
  colPlates: Array.from(document.querySelectorAll('[data-col-plate]')),
  mobTrack: document.getElementById('kv4-mob-track'),
  mobDots: document.getElementById('kv4-mob-dots'),
  shopFrame: document.getElementById('kv4-shop-frame'),
  shopCurrent: document.getElementById('kv4-shop-current'),
  shopNext: document.getElementById('kv4-shop-next'),
  imgStatus: document.getElementById('kv4-img-status'),
  shopViews: Array.from(document.querySelectorAll('[data-view]')),
  viewAltBtn: document.getElementById('kv4-view-alt'),
  sku: document.getElementById('kv4-sku'),
  shopTitle: document.getElementById('kv4-shop-title'),
  price: document.getElementById('kv4-price'),
  stock: document.getElementById('kv4-stock'),
  shopDesc: document.getElementById('kv4-shop-desc'),
  garmentLabel: document.getElementById('kv4-garment-label'),
  garmentsWrap: document.getElementById('kv4-garments'),
  sizesWrap: document.getElementById('kv4-sizes'),
  sizeHint: document.getElementById('kv4-size-hint'),
  sizeError: document.getElementById('kv4-size-error'),
  notifyBox: document.getElementById('kv4-notify-box'),
  notifySize: document.getElementById('kv4-notify-size'),
  notifyItem: document.getElementById('kv4-notify-item'),
  notifyForm: document.getElementById('kv4-notify-form'),
  notifyDone: document.getElementById('kv4-notify-done'),
  addPrimary: document.getElementById('kv4-add-primary'),
  sticky: document.getElementById('kv4-sticky'),
  stickyThumb: document.getElementById('kv4-sticky-thumb'),
  stickyKicker: document.getElementById('kv4-sticky-kicker'),
  stickyName: document.getElementById('kv4-sticky-name'),
  stickySub: document.getElementById('kv4-sticky-sub'),
  stickyPrice: document.getElementById('kv4-sticky-price'),
  stickySwitch: document.getElementById('kv4-sticky-switch'),
  stickyCta: document.getElementById('kv4-sticky-cta'),
  openFit: document.getElementById('kv4-open-fit'),
  footFit: document.getElementById('kv4-foot-fit'),
  closeFit: document.getElementById('kv4-fit-close'),
  fitBg: document.getElementById('kv4-fit-bg'),
  fitDialog: document.querySelector('#kv4-fit-bg .kv4-modal'),
  fitRows: document.getElementById('kv4-fit-rows'),
  unitBtns: Array.from(document.querySelectorAll('.kv4-unit-btn')),
  openBag: document.getElementById('kv4-open-bag'),
  closeBag: document.getElementById('kv4-close-bag'),
  bagBg: document.getElementById('kv4-bag-bg'),
  bagDrawer: document.getElementById('kv4-bag-drawer'),
  bagBody: document.getElementById('kv4-bag-body'),
  bagCount: document.getElementById('kv4-bag-count'),
  bagShip: document.getElementById('kv4-bag-ship'),
  bagTotal: document.getElementById('kv4-bag-total'),
  checkout: document.getElementById('kv4-checkout'),
};

// V4 Adaptive Visual Quality & Smooth Scroll Setup (TDZ-Safe Ordering)
let lenis = null;
let lenisTick = null;
const qualityCtrl = createAdaptiveQualityController({
  onChange: () => syncSmoothScroll(),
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
// ACT I: Responsive Daylight Studio Light & Interactive Focus Pins
// =========================================================================
if (els.heroMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  els.heroMedia.addEventListener(
    'pointermove',
    (e) => {
      if (isReduced()) return;
      const r = els.heroMedia.getBoundingClientRect();
      const x = Math.max(20, Math.min(92, ((e.clientX - r.left) / r.width) * 100));
      const y = Math.max(12, Math.min(84, ((e.clientY - r.top) / r.height) * 100));
      document.documentElement.style.setProperty('--light-x', `${x.toFixed(1)}%`);
      document.documentElement.style.setProperty('--light-y', `${y.toFixed(1)}%`);
    },
    { passive: true }
  );
}

els.heroPins.forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.heroPin;
    const info = HERO_PINS[key];
    if (!info) return;
    els.heroPins.forEach((p) => {
      const active = p === btn;
      p.classList.toggle('is-active', active);
      p.setAttribute('aria-pressed', String(active));
    });
    els.pinTitle.textContent = info.title;
    els.pinBody.textContent = info.body;
    if (!isReduced() && els.heroImg) {
      els.heroImg.style.transform = info.scale;
    }
    announce(`${info.title}: ${info.body}`);
  });
});

// =========================================================================
// ACT II: Honest Two-State Before/After Textile Curtain + 2.4x Weave Loupe
// =========================================================================
let wipeTween = null;
let draggingWipe = false;
let wipeManualLock = false;

function setWipePct(raw) {
  const pct = Math.max(0, Math.min(100, Math.round(Number(raw))));
  state.wipePct = pct;
  els.wipeRange.value = String(pct);
  els.wipeAfter.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
  els.wipeHandle.style.left = `${pct}%`;
  els.wipeStage.setAttribute('aria-valuenow', String(pct));

  const label =
    pct <= 5
      ? 'Day 0 Raw Loom (100%)'
      : pct >= 95
      ? 'Year 5 Coastal Fade (100%)'
      : `${pct}% Aged · ${100 - pct}% Raw`;
  els.wipeReadout.textContent = label;
  els.wipeStage.setAttribute('aria-valuetext', label);

  els.presetBtns.forEach((b) => {
    const target = Number(b.dataset.wipePreset);
    const active = Math.abs(pct - target) <= 6;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-pressed', String(active));
  });
}

function animateWipeTo(target) {
  wipeManualLock = true;
  wipeTween?.kill();
  if (isReduced()) {
    setWipePct(target);
    return;
  }
  const proxy = { v: state.wipePct };
  wipeTween = gsap.to(proxy, {
    v: target,
    duration: 0.45,
    ease: 'power2.out',
    onUpdate: () => setWipePct(proxy.v),
  });
}

els.presetBtns.forEach((btn) =>
  btn.addEventListener('click', () => animateWipeTo(Number(btn.dataset.wipePreset)))
);
els.wipeRange.addEventListener('input', (e) => {
  wipeManualLock = true;
  wipeTween?.kill();
  setWipePct(e.target.value);
});

if (els.wipeStage) {
  const updateFromClientX = (clientX) => {
    const r = els.wipeStage.getBoundingClientRect();
    if (!r.width) return;
    wipeManualLock = true;
    wipeTween?.kill();
    setWipePct(((clientX - r.left) / r.width) * 100);
  };
  els.wipeStage.addEventListener('pointerdown', (e) => {
    draggingWipe = true;
    updateFromClientX(e.clientX);
  });
  window.addEventListener('pointermove', (e) => {
    if (draggingWipe) updateFromClientX(e.clientX);
  });
  window.addEventListener('pointerup', () => {
    draggingWipe = false;
  });
  els.wipeStage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); wipeManualLock = true; setWipePct(state.wipePct - 8); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); wipeManualLock = true; setWipePct(state.wipePct + 8); }
    else if (e.key === 'Home') { e.preventDefault(); wipeManualLock = true; setWipePct(0); }
    else if (e.key === 'End') { e.preventDefault(); wipeManualLock = true; setWipePct(100); }
  });
}

// Unified 2.4x Optical Weave Loupe
initTouchProductInspector({
  stageSelector: '[data-inspector-stage]',
  lensSelector: '[data-inspector-lens]',
  hotspotSelector: '[data-inspector-spot]',
  statusSelector: '#kv4-lens-tag',
  onInspect: ({ xPct, yPct, spotId }) => {
    const resolved = spotId || (yPct > 65 ? (xPct > 50 ? 'rivet' : 'selvedge') : 'twill');
    els.spotCards.forEach((c) => c.classList.toggle('is-active', c.dataset.spotInfo === resolved));
    if (!spotId && els.lensTag) {
      els.lensTag.textContent =
        resolved === 'selvedge'
          ? '2.4× · RED-LINE SELVEDGE'
          : resolved === 'rivet'
          ? '2.4× · CHAIN-STITCH & RIVET'
          : '2.4× · 14.5 OZ SLUB TWILL';
    }
  },
});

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
    announce(`Loupe switched to ${isAged ? 'Year 5 faded denim sample' : 'Day 0 raw denim sample'}`);
  });
});

// =========================================================================
// ACT III: Discrete Settled Curtain-Mask Collection (Desktop) + Snap Cards (Mobile)
// =========================================================================
let colScrollTrigger = null;
let colSettler = null;

function applyCollectionProgress(rawProgress) {
  const p = Math.max(0, Math.min(1, rawProgress));
  const seg = p * (GARMENTS.length - 1); // 0 .. 2

  // Crisp architectural curtain wipes (NEVER semi-transparent ghost double-exposures!)
  els.colPlates.forEach((plate, idx) => {
    plate.style.zIndex = String(idx + 1);
    if (idx === 0) {
      plate.style.clipPath = 'inset(0 0 0 0)';
    } else {
      const local = Math.max(0, Math.min(1, seg - (idx - 1)));
      const hiddenLeft = (1 - local) * 100;
      plate.style.clipPath = `inset(0 0 0 ${hiddenLeft.toFixed(2)}%)`;
    }
  });

  if (els.colFill) els.colFill.style.width = `${Math.round(p * 100)}%`;

  const displayIdx = Math.min(GARMENTS.length - 1, Math.max(0, Math.round(seg)));
  syncViewedGarment(displayIdx);
}

function syncViewedGarment(idx) {
  const changed = idx !== state.viewedIdx || !els.colStep.textContent;
  state.viewedIdx = idx;
  if (!changed) return;

  const g = GARMENTS[idx];
  els.collection.style.setProperty('--col-bg', g.colBg);
  els.collection.style.setProperty('--col-ink', g.colInk);
  els.colStep.textContent = `Piece 0${idx + 1} of 0${GARMENTS.length}`;
  els.colTitle.textContent = g.title;
  els.colDesc.textContent = g.collectionDesc;
  els.colCloth.textContent = g.cloth;
  els.colOrigin.textContent = g.origin;
  els.colFit.textContent = g.fitNote;
  els.colPrice.textContent = `$${g.price}`;
  els.colChoose.textContent = `Choose Size — $${g.price}`;
  if (!els.colStage.classList.contains('is-zoomed')) {
    els.stageBadge.textContent = g.stageCaption;
  }

  els.colTabs.forEach((tab, i) => {
    const active = i === idx;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
  });
  colTabRoving?.syncTabStops();
  renderStickyBar();
}

function jumpCollectionTo(idx) {
  const clamped = Math.max(0, Math.min(GARMENTS.length - 1, idx));
  const targetP = clamped / (GARMENTS.length - 1);
  colSettler?.cancel();
  if (colScrollTrigger && !isReduced() && window.innerWidth > 920 && window.innerHeight > 520) {
    const targetY = colScrollTrigger.start + (colScrollTrigger.end - colScrollTrigger.start) * targetP;
    if (lenis) lenis.scrollTo(targetY, { duration: 0.6 });
    else window.scrollTo({ top: targetY, behavior: 'smooth' });
  } else {
    applyCollectionProgress(targetP);
  }
  announce(`Viewing ${GARMENTS[clamped].title}`);
}

const colTabRoving = wireRovingGroup({
  container: els.colTabsWrap,
  getItems: () => els.colTabs,
  getSelectedIndex: () => state.viewedIdx,
  onSelect: (idx) => jumpCollectionTo(idx),
  orientation: 'horizontal',
});

els.colTabs.forEach((tab, idx) => tab.addEventListener('click', () => jumpCollectionTo(idx)));

els.colZoomToggle.addEventListener('click', () => {
  const next = !els.colStage.classList.contains('is-zoomed');
  els.colStage.classList.toggle('is-zoomed', next);
  els.colZoomToggle.setAttribute('aria-pressed', String(next));
  els.colZoomToggle.textContent = next ? 'Full Silhouette' : 'Detail Crop';
  els.stageBadge.textContent = next
    ? '1.5× Tailored Fabric & Collar Crop'
    : GARMENTS[state.viewedIdx].stageCaption;
});

function jumpToShopForGarment(idx) {
  selectGarment(idx, { explicit: true });
  const shopEl = document.getElementById('shop');
  if (lenis) lenis.scrollTo(shopEl, { offset: -64, duration: 0.7 });
  else shopEl?.scrollIntoView({ behavior: isReduced() ? 'auto' : 'smooth' });
}

els.colChoose.addEventListener('click', () => jumpToShopForGarment(state.viewedIdx));

// Mobile Native Horizontal Swipe Lookbook Cards (Zero Tall Pinned Fatigue!)
function buildMobileCollection() {
  if (!els.mobTrack || !els.mobDots) return;
  els.mobTrack.innerHTML = '';
  els.mobDots.innerHTML = '';

  const cards = [];
  const dots = [];

  GARMENTS.forEach((g, idx) => {
    const card = document.createElement('article');
    card.className = 'kv4-mob-card';
    card.innerHTML = `
      <div class="kv4-mob-img-wrap">
        <img src="${g.collectionImg}" alt="${g.title}" loading="lazy" />
      </div>
      <div class="kv4-mob-body">
        <span class="kv4-mob-meta">Piece 0${idx + 1} · ${g.origin}</span>
        <h3>${g.title}</h3>
        <p>${g.collectionDesc}</p>
        <div class="kv4-mob-foot">
          <strong class="kv4-num">$${g.price}</strong>
          <button type="button" class="kv4-btn-primary kv4-btn-sm">Choose Size</button>
        </div>
      </div>
    `;
    card.querySelector('button').addEventListener('click', () => jumpToShopForGarment(idx));
    cards.push(card);
    els.mobTrack.appendChild(card);

    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = `kv4-mob-dot${idx === 0 ? ' is-active' : ''}`;
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Show ${g.shortName}`);
    dot.setAttribute('aria-selected', String(idx === 0));
    dot.addEventListener('click', () => {
      card.scrollIntoView({ behavior: isReduced() ? 'auto' : 'smooth', inline: 'start', block: 'nearest' });
    });
    dots.push(dot);
    els.mobDots.appendChild(dot);
  });

  if (typeof IntersectionObserver !== 'undefined') {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const idx = cards.indexOf(entry.target);
          if (idx === -1) return;
          state.viewedIdx = idx;
          dots.forEach((d, i) => {
            d.classList.toggle('is-active', i === idx);
            d.setAttribute('aria-selected', String(i === idx));
          });
          renderStickyBar();
        });
      },
      { root: els.mobTrack, threshold: 0.6 }
    );
    cards.forEach((c) => io.observe(c));
  }
}

// =========================================================================
// ACT IV: Practical Storefront (Race-Free Swaps, Unselected Default Size, Honest Sticky Bar)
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
      { clipPath: 'inset(0 0 0 0%)', duration: 0.44, ease: 'power3.inOut', onComplete }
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
    btn.className = 'kv4-garment-btn';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(idx === state.selectedIdx));
    const dot = document.createElement('span');
    dot.className = 'kv4-swatch';
    dot.style.background = g.dot;
    dot.setAttribute('aria-hidden', 'true');
    btn.append(dot, document.createTextNode(g.shortName));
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
    btn.className = 'kv4-size-btn';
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
  const prev = state.selectedIdx;
  state.selectedIdx = idx;
  if (explicit) state.hasCustomerSelection = true;
  if (state.shopView === 'alt' && !GARMENTS[idx].altViewImg) {
    state.shopView = 'full';
  }
  els.sizeError.hidden = true;
  renderShop({ imageChanged: idx !== prev || shopTransition.getState().isTransitioning });
  announce(`Selected ${GARMENTS[idx].title}`);
}

function selectSize(sz) {
  state.size = sz;
  state.hasCustomerSelection = true;
  els.sizeError.hidden = true;
  renderShop({ imageChanged: false });
  const out = isSoldOut(selectedGarment(), sz);
  announce(`Selected size ${sz}${out ? ', sold out' : ''}`);
}

function setShopView(view) {
  const g = selectedGarment();
  if (view === 'alt' && !g.altViewImg) return;
  const prevView = state.shopView;
  state.shopView = view;
  const srcChanged = (prevView === 'alt') !== (view === 'alt');
  renderShop({ imageChanged: srcChanged });
}

els.shopViews.forEach((b) => b.addEventListener('click', () => setShopView(b.dataset.view)));

function renderShop({ imageChanged = true } = {}) {
  const g = selectedGarment();
  const out = isSoldOut(g, state.size);

  const imgSrc = state.shopView === 'alt' && g.altViewImg ? g.altViewImg : g.img;
  const imgAlt =
    state.shopView === 'alt' && g.altViewImg
      ? g.altViewAlt
      : state.shopView === 'detail'
      ? `Fabric and stitch detail view of ${g.title}`
      : g.title;

  if (imageChanged) {
    shopTransition.transition(imgSrc, imgAlt);
  } else {
    els.shopCurrent.alt = imgAlt;
  }

  els.shopFrame.classList.toggle('is-detail', state.shopView === 'detail');
  els.viewAltBtn.hidden = !g.altViewImg;
  if (g.altViewLabel) els.viewAltBtn.textContent = g.altViewLabel;
  els.shopViews.forEach((b) => {
    const active = b.dataset.view === state.shopView;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-pressed', String(active));
  });

  els.sku.textContent = `Style ${g.sku} · ${g.cloth} · ${g.origin}`;
  els.shopTitle.textContent = g.title;
  els.price.textContent = `$${g.price}`;
  els.shopDesc.textContent = g.shopDesc;
  els.garmentLabel.textContent = g.shortName;

  if (!state.size) {
    els.sizeHint.textContent = 'Select your fit';
    els.stock.textContent = 'In stock — ships in 1–2 business days';
    els.stock.style.color = '#1d5e3b';
    els.notifyBox.hidden = true;
    els.notifyDone.hidden = true;
    els.addPrimary.disabled = false;
    els.addPrimary.textContent = `Select a Size — $${g.price}`;
  } else if (out) {
    els.sizeHint.textContent = `Size ${state.size} · Sold out`;
    els.stock.textContent = `Size ${state.size} temporarily sold out`;
    els.stock.style.color = '#9e4a2c';
    els.notifyBox.hidden = false;
    els.notifySize.textContent = state.size;
    els.notifyItem.textContent = g.shortName;
    els.addPrimary.disabled = true;
    els.addPrimary.textContent = `Size ${state.size} Sold Out`;
  } else {
    els.sizeHint.textContent = `Size ${state.size} selected`;
    els.stock.textContent = 'In stock — ships in 1–2 business days';
    els.stock.style.color = '#1d5e3b';
    els.notifyBox.hidden = true;
    els.notifyDone.hidden = true;
    els.addPrimary.disabled = false;
    els.addPrimary.textContent = `Add to Bag — $${g.price}`;
  }

  garmentBtns.forEach((btn, i) => btn.setAttribute('aria-checked', String(i === state.selectedIdx)));
  garmentRoving?.syncTabStops();

  sizeBtns.forEach((btn, i) => {
    const sz = SIZES[i];
    const sold = isSoldOut(g, sz);
    btn.classList.toggle('is-soldout', sold);
    btn.setAttribute('aria-checked', String(sz === state.size));
    btn.setAttribute('aria-label', sold ? `Size ${sz}, sold out` : `Size ${sz}`);
  });
  sizeRoving?.syncTabStops();
  renderStickyBar();
}

// Honest Sticky Purchase Bar: Distinguishes "Viewing" vs. Explicit Customer "Selected"
function renderStickyBar() {
  const showSelected = state.hasCustomerSelection;
  const idx = showSelected ? state.selectedIdx : state.viewedIdx;
  const g = GARMENTS[idx];
  const out = showSelected && isSoldOut(g, state.size);

  els.stickyThumb.src = g.img;
  els.stickyName.textContent = g.shortName;
  els.stickyPrice.textContent = `$${g.price}`;

  if (showSelected) {
    els.stickyKicker.textContent = 'Your Selection';
    els.stickySub.textContent = state.size
      ? `Size ${state.size}${out ? ' · Sold out' : ' · Ready to add'}`
      : 'Choose size to add';
    els.stickyCta.disabled = out;
    els.stickyCta.textContent = out
      ? `Size ${state.size} Sold Out`
      : state.size
      ? 'Add to Bag'
      : 'Choose Size';

    const viewingDifferent = state.viewedIdx !== state.selectedIdx;
    els.stickySwitch.hidden = !viewingDifferent;
    if (viewingDifferent) {
      els.stickySwitch.textContent = `Switch to ${GARMENTS[state.viewedIdx].shortName.split(' ')[0]}`;
    }
  } else {
    els.stickyKicker.textContent = 'Currently Viewing';
    els.stickySub.textContent = `${g.origin} · Choose size in shop`;
    els.stickyCta.disabled = false;
    els.stickyCta.textContent = 'Choose Size';
    els.stickySwitch.hidden = true;
  }
}

els.stickySwitch.addEventListener('click', () => {
  selectGarment(state.viewedIdx, { explicit: true });
});

// Measurements Table with cm / in Toggle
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

// Keyed Focus-Preserving Shopping Bag
const bagMap = new Map();
let emptyEl = null;
const bagKey = (item) => `${item.id}::${item.size}`;

function showEmpty(html) {
  if (!emptyEl) {
    emptyEl = document.createElement('p');
    emptyEl.className = 'kv4-bag-empty';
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
  row.className = 'kv4-bag-item';
  const img = document.createElement('img');
  img.src = item.img;
  img.alt = item.shortName;

  const info = document.createElement('div');
  const strong = document.createElement('strong');
  strong.textContent = item.shortName;
  const meta = document.createElement('div');
  meta.className = 'kv4-bag-meta';
  meta.textContent = `Size ${item.size} · $${item.price}`;

  const qtyWrap = document.createElement('div');
  qtyWrap.className = 'kv4-qty';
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
  lineTotal.className = 'kv4-num';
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
const fitModal = createModalController({
  backdropEl: els.fitBg,
  dialogEl: els.fitDialog,
  initialFocusEl: els.closeFit,
  getLenis: () => lenis,
});

function attemptAddToBag(triggerEl) {
  const g = selectedGarment();
  if (!state.size) {
    els.sizeError.hidden = false;
    sizeBtns[2]?.focus({ preventScroll: false }); // focus M cleanly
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
      price: g.price,
      size: state.size,
      qty: 1,
    });
  }
  renderBag();
  els.openBag.setAttribute('aria-expanded', 'true');
  bagModal.open(triggerEl);
  announce(`Added ${g.shortName} size ${state.size} to shopping bag`);
}

// =========================================================================
// Hybrid Scroll Experience + Discrete Settler + Progress Rail + Polarity Sync
// =========================================================================
function setStickyVisible(visible) {
  els.sticky.classList.toggle('is-visible', visible);
  els.sticky.setAttribute('aria-hidden', String(!visible));
  if (!bagModal.isOpen() && !fitModal.isOpen()) {
    els.sticky.inert = !visible;
  }
}

function syncSmoothScroll() {
  // Prefer native touch momentum on touchscreens and zero smooth scroll under reduced motion!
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

function updateGlobalProgressRail() {
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));
  document.documentElement.style.setProperty('--scroll-progress', p.toFixed(4));
}

function initScrollExperience() {
  syncSmoothScroll();
  applyCollectionProgress(0);
  updateGlobalProgressRail();
  window.addEventListener('scroll', updateGlobalProgressRail, { passive: true });
  window.addEventListener('resize', updateGlobalProgressRail, { passive: true });

  const mm = gsap.matchMedia();
  mm.add(
    {
      desktopSettled: '(min-width: 921px) and (min-height: 521px) and (prefers-reduced-motion: no-preference)',
      canScrubPatina: '(prefers-reduced-motion: no-preference)',
    },
    (ctx) => {
      // Act I -> Act II Subtle Pull-In on Opening Container (Zero conflict with pin click zoom on heroImg!)
      if (ctx.conditions.desktopSettled && els.heroMedia) {
        gsap.to(els.heroMedia, {
          scale: 1.07,
          ease: 'none',
          scrollTrigger: {
            trigger: '#opening',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.35,
          },
        });
      }

      // Act II: Smooth Continuous Scrub on Honest Day 0 <-> Year 5 Curtain (Yields immediately to drag/slider)
      if (ctx.conditions.canScrubPatina) {
        ScrollTrigger.create({
          trigger: '#cloth',
          start: 'top 65%',
          end: 'top 5%',
          scrub: 0.4,
          onLeave: () => { wipeManualLock = false; },
          onLeaveBack: () => { wipeManualLock = false; },
          onUpdate: (self) => {
            if (
              !draggingWipe &&
              !wipeManualLock &&
              document.activeElement !== els.wipeRange &&
              document.activeElement !== els.wipeStage
            ) {
              setWipePct(12 + self.progress * 74);
            }
          },
        });
      }

      // Act III: Desktop Discrete Settled Curtain-Mask Collection (ZERO Ghosting!)
      if (ctx.conditions.desktopSettled) {
        colScrollTrigger = ScrollTrigger.create({
          trigger: '#kv4-col-desktop',
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.25,
          onUpdate: (self) => applyCollectionProgress(self.progress),
        });

        colSettler = createDiscreteChapterSettler({
          getRange: () =>
            colScrollTrigger ? { start: colScrollTrigger.start, end: colScrollTrigger.end } : null,
          count: GARMENTS.length,
          idleMs: 145,
          commitThreshold: 0.22,
          isDisabled: () => isReduced() || bagModal.isOpen() || fitModal.isOpen(),
          scrollToY: (targetY, done) => {
            if (lenis) {
              lenis.scrollTo(targetY, { duration: 0.44, lock: false, onComplete: done });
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
          colSettler?.destroy();
          colSettler = null;
          colScrollTrigger = null;
        };
      }
      return undefined;
    }
  );

  // Header & Chapter Rail Polarity Over Indigo Cloth Section (Synced Immediately on Page Reload!)
  const clothPolarity = ScrollTrigger.create({
    trigger: '#cloth',
    start: 'top 56px',
    end: 'bottom 56px',
    onEnter: () => { els.header.classList.add('is-dark'); els.rail.classList.add('is-dark'); },
    onLeave: () => { els.header.classList.remove('is-dark'); els.rail.classList.remove('is-dark'); },
    onEnterBack: () => { els.header.classList.add('is-dark'); els.rail.classList.add('is-dark'); },
    onLeaveBack: () => { els.header.classList.remove('is-dark'); els.rail.classList.remove('is-dark'); },
  });
  els.header.classList.toggle('is-dark', clothPolarity.isActive);
  els.rail.classList.toggle('is-dark', clothPolarity.isActive);

  // Active Chapter Rail Indicator
  ['opening', 'cloth', 'collection', 'shop'].forEach((id) => {
    const chTrigger = ScrollTrigger.create({
      trigger: `#${id}`,
      start: 'top 45%',
      end: 'bottom 45%',
      onEnter: () => setActiveChapter(id),
      onEnterBack: () => setActiveChapter(id),
    });
    if (chTrigger.isActive) setActiveChapter(id);
  });

  // Sticky Purchase Bar Visibility (Synced Immediately on Reload / Direct Anchor Navigation!)
  const stickyTrigger = ScrollTrigger.create({
    trigger: '#cloth',
    start: 'top 65%',
    endTrigger: '#shop',
    end: 'top 60%',
    onEnter: () => setStickyVisible(true),
    onLeave: () => setStickyVisible(false),
    onEnterBack: () => setStickyVisible(true),
    onLeaveBack: () => setStickyVisible(false),
  });
  setStickyVisible(stickyTrigger.isActive);

  // Recalculate after fonts settle and immediately sync reload/restored scroll positions
  document.fonts?.ready?.then(() => {
    ScrollTrigger.refresh();
    updateGlobalProgressRail();
  });
}

function setActiveChapter(id) {
  els.railDots.forEach((dot) => dot.classList.toggle('is-active', dot.dataset.chapter === id));
}

// Wire Buttons & Dialogs
els.addPrimary.addEventListener('click', () => attemptAddToBag(els.addPrimary));
els.stickyCta.addEventListener('click', () => {
  if (state.hasCustomerSelection && state.size) {
    attemptAddToBag(els.stickyCta);
  } else {
    jumpToShopForGarment(state.hasCustomerSelection ? state.selectedIdx : state.viewedIdx);
  }
});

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

els.openFit.addEventListener('click', () => fitModal.open(els.openFit));
els.footFit.addEventListener('click', () => fitModal.open(els.footFit));
els.closeFit.addEventListener('click', () => fitModal.close());
els.fitBg.addEventListener('click', (e) => { if (e.target === els.fitBg) fitModal.close(); });

els.notifyForm.addEventListener('submit', (e) => {
  e.preventDefault();
  els.notifyDone.hidden = false;
  announce('Restock request saved.');
});

buildMobileCollection();
initShopControls();
renderShop({ imageChanged: false });
renderFitTable();
renderBag();
setWipePct(24);
initScrollExperience();
