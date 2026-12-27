import './fragrance.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createModalController } from '../shared/modalA11y.js';
import { wireRovingGroup } from '../shared/a11yControls.js';

gsap.registerPlugin(ScrollTrigger);

const reducedMotionMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
let prefersReduced = reducedMotionMQ.matches;

const FORMATS = [
  { id: '50ml', label: '50 ml', subtitle: 'Eau de Parfum', price: 185, engravable: true },
  { id: '100ml', label: '100 ml', subtitle: 'Refillable Flacon', price: 260, engravable: true },
  { id: '2ml', label: '2 ml Vial', subtitle: 'Skin Discovery', price: 18, engravable: false },
];

const DRYDOWN_STAGES = [
  {
    at: 0,
    time: '00:05 · Bright & Mineral',
    title: 'Sharp rain-cooled rind & green needle',
    desc: 'The opening settles close and translucent: brisk Calabrian bergamot oil cuts through cool mineral vapor while snapped hinoki foliage introduces an airy cedarwood edge.',
    sillage: "Crisp arm's length",
    character: 'Green · Mineral · Cool',
    bg: '#1c2620',
    img: 'top',
    cap: '00:05 · Cold-pressed Calabrian bergamot rind & damp hinoki needles',
  },
  {
    at: 34,
    time: '01:45 · Quiet Forest Heart',
    title: 'Wet limestone moss & crushed hinoki heart',
    desc: 'Bright citrus yields gracefully to cool damp stone and velvet oakmoss. Crushed Japanese cypress releases a calm, meditative timber note reminiscent of rain mist under cedar eaves.',
    sillage: 'Intimate architectural aura',
    character: 'Woody · Mossy · Serene',
    bg: '#1f2822',
    img: 'heart',
    cap: '01:45 · Cool limestone mineral heart & fluted olive-amber essence',
  },
  {
    at: 68,
    time: '05:00 · Sunlit Driftwood Cedar',
    title: 'Dry aged cedar & earthy vetiver root',
    desc: 'Body warmth awakens the heart of the woods: weathered cedarwood meets dry Haitian vetiver root, replacing damp rain coolness with crisp late-afternoon clarity.',
    sillage: 'Close skin trail',
    character: 'Dry Wood · Root · Warm',
    bg: '#2a241d',
    img: 'base',
    cap: '05:00 · Aged driftwood cedar & fine dried vetiver roots',
  },
  {
    at: 100,
    time: '08:00 · Golden Amber Skin Resin',
    title: 'Lingering labdanum tear & quiet warmth',
    desc: 'In its final hours, only resinous Andalusian labdanum and subtle cedar husk remain—an understated golden amber veil that stays close to collar and wrist well past dusk.',
    sillage: 'Personal skin scent',
    character: 'Amber Resin · Quiet · Velvet',
    bg: '#31261b',
    img: 'base',
    cap: '08:00 · Sun-warmed translucent amber labdanum tears on plaster',
  },
];

const state = {
  formatIndex: 0,
  monogram: '',
  bag: [],
};

const els = {
  live: document.getElementById('or-live'),
  header: document.getElementById('or-header'),
  spine: document.querySelector('.or-spine'),
  spineTime: document.getElementById('or-spine-time'),
  spineStage: document.getElementById('or-spine-stage'),
  spineFill: document.getElementById('or-spine-fill'),
  drySection: document.getElementById('drydown'),
  hourRange: document.getElementById('or-hour-range'),
  hourReadout: document.getElementById('or-hour-readout'),
  stageTitle: document.getElementById('or-stage-title'),
  stageDesc: document.getElementById('or-stage-desc'),
  sillageVal: document.getElementById('or-sillage-val'),
  charVal: document.getElementById('or-char-val'),
  visualCap: document.getElementById('or-visual-cap'),
  curveCursor: document.getElementById('or-curve-cursor'),
  dotTop: document.getElementById('or-dot-top'),
  dotHeart: document.getElementById('or-dot-heart'),
  dotBase: document.getElementById('or-dot-base'),
  valTop: document.getElementById('or-val-top'),
  valHeart: document.getElementById('or-val-heart'),
  valBase: document.getElementById('or-val-base'),
  imgTop: document.getElementById('or-dry-img-top'),
  imgHeart: document.getElementById('or-dry-img-heart'),
  imgBase: document.getElementById('or-dry-img-base'),
  vols: document.getElementById('or-vols'),
  price: document.getElementById('or-price'),
  shipNote: document.getElementById('or-shipping-note'),
  monoWrap: document.getElementById('or-mono-wrap'),
  monoInput: document.getElementById('or-mono-input'),
  lpVol: document.getElementById('or-lp-vol'),
  lpMono: document.getElementById('or-lp-mono'),
  addBag: document.getElementById('or-add-bag'),
  bagCount: document.getElementById('or-bag-count'),
  openBag: document.getElementById('or-open-bag'),
  closeBag: document.getElementById('or-close-bag'),
  bagBg: document.getElementById('or-bag-bg'),
  bagDrawer: document.getElementById('or-bag-drawer'),
  bagBody: document.getElementById('or-bag-body'),
  bagTotal: document.getElementById('or-bag-total'),
  checkout: document.getElementById('or-checkout'),
};

let lenis = null;
let addFeedbackTimer = 0;

function announce(msg) {
  if (els.live) els.live.textContent = msg;
}

// =========================================================================
// SCENE 01: Subtle Ambient Rain-Mist Veil (Pauses cleanly off-screen & reduced)
// =========================================================================
function initMistVeil() {
  const canvas = document.getElementById('or-mist-canvas');
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  let w = 0;
  let h = 0;
  let pointerX = 0.3;
  let pointerY = 0.5;
  const orbs = Array.from({ length: 7 }, (_, i) => ({
    x: 0.1 + (i / 7) * 0.7,
    y: 0.18 + ((i * 37) % 62) / 100,
    r: 180 + (i % 3) * 95,
    vx: 0.00018 + (i % 4) * 0.00006,
    phase: i * 1.1,
  }));

  const ac = new AbortController();
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize, { signal: ac.signal });
  window.addEventListener(
    'pointermove',
    (e) => {
      if (prefersReduced) return;
      pointerX = e.clientX / Math.max(1, window.innerWidth);
      pointerY = e.clientY / Math.max(1, window.innerHeight);
    },
    { passive: true, signal: ac.signal }
  );

  let raf = 0;
  let running = false;
  let heroInView = true;
  let t = 0;

  const draw = () => {
    if (prefersReduced || !heroInView || document.hidden) {
      running = false;
      return;
    }
    raf = requestAnimationFrame(draw);
    t += 0.008;
    ctx.clearRect(0, 0, w, h);

    orbs.forEach((o) => {
      o.x = (o.x + o.vx) % 1.15;
      const ox = (o.x - 0.08 + (pointerX - 0.5) * 0.04) * w;
      const oy = (o.y + Math.sin(t + o.phase) * 0.03 + (pointerY - 0.5) * 0.03) * h;
      const grad = ctx.createRadialGradient(ox, oy, 10, ox, oy, o.r);
      grad.addColorStop(0, 'rgba(255, 252, 244, 0.24)');
      grad.addColorStop(0.55, 'rgba(225, 231, 220, 0.08)');
      grad.addColorStop(1, 'rgba(225, 231, 220, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(ox, oy, o.r, 0, Math.PI * 2);
      ctx.fill();
    });
  };

  const syncLoop = () => {
    if (prefersReduced) {
      cancelAnimationFrame(raf);
      running = false;
      ctx.clearRect(0, 0, w, h);
      return;
    }
    if (!running && heroInView && !document.hidden) {
      running = true;
      raf = requestAnimationFrame(draw);
    }
  };

  const heroSec = document.getElementById('opening');
  let io = null;
  if (heroSec && 'IntersectionObserver' in window) {
    io = new IntersectionObserver((entries) => {
      heroInView = entries[0]?.isIntersecting ?? true;
      syncLoop();
    });
    io.observe(heroSec);
  }
  document.addEventListener('visibilitychange', syncLoop, { signal: ac.signal });
  reducedMotionMQ.addEventListener('change', syncLoop, { signal: ac.signal });
  syncLoop();

  return () => {
    ac.abort();
    io?.disconnect();
    cancelAnimationFrame(raf);
  };
}

// =========================================================================
// SCENE 03: Interactive 8-Hour Olfactory Dry-Down Explorer (Full Tablist A11y)
// =========================================================================
function initDryDownExplorer() {
  const tabList = document.querySelector('.or-stage-tabs');
  const tabs = Array.from(document.querySelectorAll('.or-stage-tab'));
  if (!els.hourRange) return;

  let activeStageIdx = 0;
  let scrubTween = null;

  const updateDryDown = (raw) => {
    const p = Math.max(0, Math.min(100, Number(raw))) / 100;
    els.hourRange.value = String(Math.round(p * 100));

    const topW = Math.max(4, Math.round(90 * Math.exp(-3.2 * p)));
    const heartW = Math.max(12, Math.round(86 * Math.exp(-Math.pow((p - 0.42) / 0.34, 2))));
    const baseW = Math.max(10, Math.round(12 + 80 * (1 / (1 + Math.exp(-6.5 * (p - 0.52))))));

    els.valTop.textContent = `${topW}%`;
    els.valHeart.textContent = `${heartW}%`;
    els.valBase.textContent = `${baseW}%`;

    const cx = 20 + p * 520;
    els.curveCursor.setAttribute('x1', cx.toFixed(1));
    els.curveCursor.setAttribute('x2', cx.toFixed(1));
    els.dotTop.setAttribute('cx', cx.toFixed(1));
    els.dotTop.setAttribute('cy', (162 - topW * 1.38).toFixed(1));
    els.dotHeart.setAttribute('cx', cx.toFixed(1));
    els.dotHeart.setAttribute('cy', (162 - heartW * 1.32).toFixed(1));
    els.dotBase.setAttribute('cx', cx.toFixed(1));
    els.dotBase.setAttribute('cy', (162 - baseW * 1.28).toFixed(1));

    const stageIdx = p < 0.22 ? 0 : p < 0.56 ? 1 : p < 0.85 ? 2 : 3;
    activeStageIdx = stageIdx;
    const st = DRYDOWN_STAGES[stageIdx];
    els.hourReadout.textContent = st.time;
    els.stageTitle.textContent = st.title;
    els.stageDesc.textContent = st.desc;
    els.sillageVal.textContent = st.sillage;
    els.charVal.textContent = st.character;
    els.visualCap.textContent = st.cap;
    els.drySection.style.backgroundColor = st.bg;

    els.imgTop.classList.toggle('is-visible', st.img === 'top');
    els.imgHeart.classList.toggle('is-visible', st.img === 'heart');
    els.imgBase.classList.toggle('is-visible', st.img === 'base');

    tabs.forEach((tab, idx) => {
      const active = idx === stageIdx;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    tabRoving?.syncTabStops();
  };

  const selectStageTab = (idx) => {
    const tab = tabs[idx];
    if (!tab) return;
    const target = Number(tab.dataset.hour);
    scrubTween?.kill();
    if (prefersReduced) {
      updateDryDown(target);
    } else {
      const proxy = { v: Number(els.hourRange.value) };
      scrubTween = gsap.to(proxy, {
        v: target,
        duration: 0.6,
        ease: 'power2.out',
        onUpdate: () => updateDryDown(proxy.v),
      });
    }
  };

  const tabRoving = wireRovingGroup({
    container: tabList,
    getItems: () => tabs,
    getSelectedIndex: () => activeStageIdx,
    onSelect: (idx) => selectStageTab(idx),
    orientation: 'horizontal',
  });

  els.hourRange.addEventListener('input', (e) => {
    scrubTween?.kill();
    updateDryDown(e.target.value);
  });
  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => selectStageTab(idx));
  });

  updateDryDown(0);
}

// =========================================================================
// SCENE 05: Stable-DOM Format Radio Group + Keyed Acquisition Bag
// =========================================================================
const volButtons = [];
let volRoving = null;

function initFormatControls() {
  els.vols.innerHTML = '';
  FORMATS.forEach((f, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'or-vol-btn';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(idx === state.formatIndex));
    const strong = document.createElement('strong');
    strong.textContent = `${f.label} — $${f.price}`;
    const span = document.createElement('span');
    span.textContent = f.subtitle;
    btn.append(strong, span);
    btn.addEventListener('click', () => selectFormat(idx));
    volButtons.push(btn);
    els.vols.appendChild(btn);
  });

  volRoving = wireRovingGroup({
    container: els.vols,
    getItems: () => volButtons,
    getSelectedIndex: () => state.formatIndex,
    onSelect: (idx) => selectFormat(idx),
    orientation: 'both',
  });
}

function selectFormat(idx) {
  state.formatIndex = idx;
  renderCommerce();
  announce(`Selected ${FORMATS[idx].label} format`);
}

function renderCommerce() {
  const fmt = FORMATS[state.formatIndex];
  clearTimeout(addFeedbackTimer);
  els.price.textContent = `$${fmt.price}`;
  els.addBag.textContent = `Add to Bag — $${fmt.price}`;
  els.lpVol.textContent = `${fmt.label} · ${fmt.subtitle}`;
  els.shipNote.textContent =
    fmt.id === '2ml'
      ? 'Includes $18 credit toward any future 50 ml or 100 ml flacon'
      : 'Complimentary express delivery & external 2 ml skin trial vial included';
  els.monoWrap.hidden = !fmt.engravable;

  const cleanMono = state.monogram.trim().toUpperCase();
  if (fmt.engravable && cleanMono) {
    els.lpMono.hidden = false;
    els.lpMono.textContent = cleanMono;
  } else {
    els.lpMono.hidden = true;
  }

  // Targeted attribute update on stable DOM radio buttons (never destroys keyboard focus!)
  volButtons.forEach((btn, idx) => {
    btn.setAttribute('aria-checked', String(idx === state.formatIndex));
  });
  volRoving?.syncTabStops();
}

// Keyed Bag DOM (Preserves focus during +/- quantity updates & transfers focus on deletion)
const bagRowMap = new Map();
let emptyBagEl = null;

function bagItemKey(item) {
  return `${item.id}::${item.monogram}`;
}

function showEmptyBag(html) {
  if (!emptyBagEl) {
    emptyBagEl = document.createElement('p');
    emptyBagEl.className = 'or-empty';
  }
  emptyBagEl.innerHTML = html;
  if (!emptyBagEl.isConnected) els.bagBody.appendChild(emptyBagEl);
}

function syncBagTotals() {
  const count = state.bag.reduce((sum, i) => sum + i.qty, 0);
  const total = state.bag.reduce((sum, i) => sum + i.price * i.qty, 0);
  els.bagCount.textContent = String(count);
  els.bagTotal.textContent = `$${total}`;
  els.checkout.disabled = state.bag.length === 0;
}

function createBagRow(item) {
  const key = bagItemKey(item);
  const row = document.createElement('div');
  row.className = 'or-bag-item';
  row.dataset.key = key;

  const img = document.createElement('img');
  img.src = '/images/oree-hero.jpg';
  img.alt = 'ORÉE Bois de Pluie';

  const info = document.createElement('div');
  const title = document.createElement('strong');
  title.textContent = `Bois de Pluie · ${item.label}`;
  const sub = document.createElement('div');
  sub.className = 'or-bag-sub';
  sub.textContent = `${item.monogram ? `Monogram: ${item.monogram} · ` : ''}$${item.price}`;

  const qtyWrap = document.createElement('div');
  qtyWrap.className = 'or-qty';
  const decBtn = document.createElement('button');
  decBtn.type = 'button';
  decBtn.dataset.act = 'dec';
  decBtn.setAttribute('aria-label', `Decrease quantity of Bois de Pluie ${item.label}`);
  decBtn.textContent = '−';

  const qtyEl = document.createElement('span');
  qtyEl.textContent = String(item.qty);

  const incBtn = document.createElement('button');
  incBtn.type = 'button';
  incBtn.dataset.act = 'inc';
  incBtn.setAttribute('aria-label', `Increase quantity of Bois de Pluie ${item.label}`);
  incBtn.textContent = '+';

  qtyWrap.append(decBtn, qtyEl, incBtn);
  info.append(title, sub, qtyWrap);

  const lineTotalEl = document.createElement('strong');
  lineTotalEl.textContent = `$${item.price * item.qty}`;
  row.append(img, info, lineTotalEl);

  decBtn.addEventListener('click', () => {
    const idx = state.bag.findIndex((i) => bagItemKey(i) === key);
    if (idx === -1) return;
    state.bag[idx].qty -= 1;
    if (state.bag[idx].qty <= 0) {
      const removedLabel = state.bag[idx].label;
      state.bag.splice(idx, 1);
      renderBag({ removedIndex: idx });
      announce(`Removed Bois de Pluie ${removedLabel} from bag`);
    } else {
      renderBag();
      announce(`Updated Bois de Pluie ${state.bag[idx].label} quantity to ${state.bag[idx].qty}`);
    }
  });

  incBtn.addEventListener('click', () => {
    const entry = state.bag.find((i) => bagItemKey(i) === key);
    if (!entry) return;
    entry.qty += 1;
    renderBag();
    announce(`Updated Bois de Pluie ${entry.label} quantity to ${entry.qty}`);
  });

  return { row, qtyEl, lineTotalEl, decBtn, incBtn };
}

function renderBag({ removedIndex = -1 } = {}) {
  syncBagTotals();
  const activeKeys = new Set(state.bag.map(bagItemKey));

  for (const [key, entry] of bagRowMap.entries()) {
    if (!activeKeys.has(key)) {
      entry.row.remove();
      bagRowMap.delete(key);
    }
  }

  if (!state.bag.length) {
    showEmptyBag('Your selection is currently empty.');
    if (removedIndex !== -1) els.closeBag.focus({ preventScroll: true });
    return;
  }

  if (emptyBagEl?.isConnected) emptyBagEl.remove();

  state.bag.forEach((item) => {
    const key = bagItemKey(item);
    let entry = bagRowMap.get(key);
    if (!entry) {
      entry = createBagRow(item);
      bagRowMap.set(key, entry);
      els.bagBody.appendChild(entry.row);
    } else {
      entry.qtyEl.textContent = String(item.qty);
      entry.lineTotalEl.textContent = `$${item.price * item.qty}`;
    }
  });

  if (removedIndex !== -1 && state.bag.length > 0) {
    const targetIdx = Math.min(removedIndex, state.bag.length - 1);
    const nextEntry = bagRowMap.get(bagItemKey(state.bag[targetIdx]));
    nextEntry?.decBtn?.focus({ preventScroll: true });
  }
}

const bagModal = createModalController({
  backdropEl: els.bagBg,
  dialogEl: els.bagDrawer,
  initialFocusEl: els.closeBag,
  getLenis: () => lenis,
  onClose: () => els.openBag.setAttribute('aria-expanded', 'false'),
});

els.monoInput.addEventListener('input', (e) => {
  state.monogram = e.target.value.replace(/[^a-zA-Z. ]/g, '').slice(0, 3);
  renderCommerce();
});

els.addBag.addEventListener('click', () => {
  const fmt = FORMATS[state.formatIndex];
  const mono = fmt.engravable ? state.monogram.trim().toUpperCase() : '';
  const existing = state.bag.find((i) => i.id === fmt.id && i.monogram === mono);
  if (existing) existing.qty += 1;
  else state.bag.push({ id: fmt.id, label: fmt.label, price: fmt.price, monogram: mono, qty: 1 });
  renderBag();

  clearTimeout(addFeedbackTimer);
  els.addBag.textContent = 'Added to Bag ✓';
  addFeedbackTimer = window.setTimeout(() => {
    const currentFmt = FORMATS[state.formatIndex];
    els.addBag.textContent = `Add to Bag — $${currentFmt.price}`;
  }, 1100);

  els.openBag.setAttribute('aria-expanded', 'true');
  bagModal.open(els.addBag);
  announce(`Added Bois de Pluie ${fmt.label} to bag`);
});

els.openBag.addEventListener('click', () => {
  els.openBag.setAttribute('aria-expanded', 'true');
  bagModal.open(els.openBag);
});
els.closeBag.addEventListener('click', () => bagModal.close());
els.bagBg.addEventListener('click', (e) => {
  if (e.target === els.bagBg) bagModal.close();
});
els.checkout.addEventListener('click', () => {
  if (!state.bag.length) return;
  state.bag = [];
  for (const entry of bagRowMap.values()) entry.row.remove();
  bagRowMap.clear();
  syncBagTotals();
  showEmptyBag('<strong>Sample order recorded.</strong><br/>This is a concept fragrance showcase—no payment was processed.');
  els.closeBag.focus({ preventScroll: true });
  announce('Sample checkout recorded.');
});

// =========================================================================
// Continuous Scroll-Driven Atmospheric Transitions & Spine Progress
// =========================================================================
function initScrollJourney() {
  if (!prefersReduced) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis?.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);

    ['#or-rain-clip img', '#or-dusk-clip img'].forEach((sel) => {
      gsap.fromTo(
        sel,
        { scale: 1.08 },
        {
          scale: 1.0,
          ease: 'none',
          scrollTrigger: { trigger: sel, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
        }
      );
    });
  }

  const sections = Array.from(document.querySelectorAll('section[data-theme]'));
  sections.forEach((sec) => {
    const isDark = sec.dataset.theme === 'slate' || sec.dataset.theme === 'moss';
    const activate = () => {
      els.header.classList.toggle('is-dark', isDark);
      if (els.spine) els.spine.classList.toggle('is-dark', isDark);
      if (els.spineTime) els.spineTime.textContent = sec.dataset.time;
      if (els.spineStage) els.spineStage.textContent = sec.dataset.stage;
    };
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 45%',
      end: 'bottom 45%',
      onEnter: activate,
      onEnterBack: activate,
    });
  });

  ScrollTrigger.create({
    trigger: document.body,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      if (els.spineFill) els.spineFill.style.height = `${Math.round(self.progress * 100)}%`;
    },
  });
}

reducedMotionMQ.addEventListener('change', (e) => {
  prefersReduced = e.matches;
  if (prefersReduced && lenis) {
    lenis.destroy();
    lenis = null;
  }
});

initMistVeil();
initDryDownExplorer();
initFormatControls();
renderCommerce();
renderBag();
initScrollJourney();
