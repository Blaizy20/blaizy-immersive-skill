import './sneaker.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const COLORWAYS = [
  {
    id: 'chalk-crimson',
    name: 'Chalk Crimson',
    sku: 'VX-01-CHK',
    price: 265,
    img: '/images/chalk-crimson.jpg',
    dot: '#c43127',
    accent: '#c43127',
    soldOut: ['11.5'],
  },
  {
    id: 'moss-alloy',
    name: 'Moss Alloy',
    sku: 'VX-01-MOS',
    price: 265,
    img: '/images/moss-alloy.jpg',
    dot: '#4d5d4b',
    accent: '#3e5340',
    soldOut: ['11.5'],
  },
  {
    id: 'obsidian-clay',
    name: 'Obsidian Clay',
    sku: 'VX-01-OBS',
    price: 275,
    img: '/images/obsidian-clay.jpg',
    dot: '#b85c38',
    accent: '#b85c38',
    soldOut: ['8', '11.5'],
  },
];

const SIZES = ['8', '9', '10', '11', '11.5'];

const SPOTS = {
  upper: { x: 58, y: 26, tag: '2.4× · MONOFILAMENT MESH' },
  carbon: { x: 44, y: 58, tag: '2.4× · WOVEN T800 CARBON' },
  foam: { x: 24, y: 68, tag: '2.4× · NITROGEN PEBAX FOAM' },
};

// Single source of truth for entire storefront
const state = {
  cwIndex: 0,
  size: '10',
  strideProgress: 12,
  bag: [],
};

const els = {
  main: document.getElementById('vx-main'),
  live: document.getElementById('v3-live'),
  imgCurrent: document.getElementById('v3-img-current'),
  imgNext: document.getElementById('v3-img-next'),
  sku: document.getElementById('v3-sku'),
  price: document.getElementById('v3-price'),
  stock: document.getElementById('v3-stock'),
  cwLabel: document.getElementById('v3-cw-label'),
  swatches: document.getElementById('v3-swatches'),
  sizes: document.getElementById('v3-sizes'),
  notifyBox: document.getElementById('v3-notify-box'),
  notifySize: document.getElementById('v3-notify-size'),
  notifyCw: document.getElementById('v3-notify-cw'),
  notifyForm: document.getElementById('v3-notify-form'),
  notifyDone: document.getElementById('v3-notify-done'),
  addPrimary: document.getElementById('v3-add-primary'),
  addFinish: document.getElementById('v3-add-finish'),
  sticky: document.getElementById('v3-sticky'),
  stickyThumb: document.getElementById('v3-sticky-thumb'),
  stickySub: document.getElementById('v3-sticky-sub'),
  stickyPrice: document.getElementById('v3-sticky-price'),
  stickyAdd: document.getElementById('v3-sticky-add'),
  macroCwThumb: document.getElementById('v3-macro-cw-thumb'),
  macroCwName: document.getElementById('v3-macro-cw-name'),
  macroCwNote: document.getElementById('v3-macro-cw-note'),
  cutThumb: document.getElementById('v3-cut-thumb'),
  strideCw: document.getElementById('v3-stride-cw'),
  cutCwDot: document.getElementById('v3-cut-cw-dot'),
  finishThumb: document.getElementById('v3-finish-thumb'),
  finishTitle: document.getElementById('v3-finish-title'),
  finishMeta: document.getElementById('v3-finish-meta'),
  bagCount: document.getElementById('v3-bag-count'),
  openBag: document.getElementById('v3-open-bag'),
  closeBag: document.getElementById('v3-close-bag'),
  bagBg: document.getElementById('v3-bag-bg'),
  bagBody: document.getElementById('v3-bag-body'),
  bagTotal: document.getElementById('v3-bag-total'),
  bagShip: document.getElementById('v3-bag-ship'),
  checkoutBtn: document.getElementById('v3-checkout'),
  openGuide: document.getElementById('v3-open-guide'),
  closeGuide: document.getElementById('v3-guide-close'),
  guideBg: document.getElementById('v3-guide-bg'),
};
let lastDialogTrigger = null;

function currentCw() {
  return COLORWAYS[state.cwIndex];
}

function isSoldOut(cw, size) {
  return cw.soldOut.includes(size);
}

function announce(msg) {
  if (els.live) els.live.textContent = msg;
}

function transitionHeroImage(newSrc, altText) {
  if (els.imgCurrent.getAttribute('src') === newSrc) return;
  if (prefersReduced) {
    els.imgCurrent.src = newSrc;
    els.imgCurrent.alt = altText;
    return;
  }
  els.imgNext.src = newSrc;
  gsap.killTweensOf(els.imgNext);
  gsap.fromTo(
    els.imgNext,
    { clipPath: 'inset(0 0 0 100%)' },
    {
      clipPath: 'inset(0 0 0 0%)',
      duration: 0.55,
      ease: 'power3.inOut',
      onComplete: () => {
        els.imgCurrent.src = newSrc;
        els.imgCurrent.alt = altText;
        gsap.set(els.imgNext, { clipPath: 'inset(0 0 0 100%)' });
      },
    }
  );
}

function renderVariantState() {
  const cw = currentCw();
  const soldOut = isSoldOut(cw, state.size);

  document.documentElement.style.setProperty('--accent', cw.accent);

  transitionHeroImage(cw.img, `VELOX 01 Carbon marathon shoe in ${cw.name}`);
  els.sku.textContent = `Style ${cw.sku} · 188g (Men's US 9)`;
  els.price.textContent = `$${cw.price}`;
  els.cwLabel.textContent = cw.name;
  els.strideCw.textContent = cw.name;
  els.cutCwDot.textContent = `${cw.name} · Cutaway Profile`;
  if (els.cutThumb) els.cutThumb.src = cw.img;
  if (els.macroCwThumb) els.macroCwThumb.src = cw.img;
  if (els.macroCwName) els.macroCwName.textContent = `${cw.name} · $${cw.price}`;
  if (els.macroCwNote) {
    els.macroCwNote.textContent =
      cw.id === 'chalk-crimson'
        ? '105mm studio macro shown in Chalk Crimson — matching your active colorway.'
        : `Construction macro shown in Chalk Crimson reference — identical monofilament weave, Pebax foam, and T800 carbon plate in ${cw.name}.`;
  }

  // Sync finish & sticky bar thumbnails + subtitles
  els.stickyThumb.src = cw.img;
  els.stickySub.textContent = `${cw.name} · US ${state.size}${soldOut ? ' (Sold Out)' : ''}`;
  els.stickyPrice.textContent = `$${cw.price}`;
  els.finishThumb.src = cw.img;
  els.finishTitle.textContent = `VELOX 01 · ${cw.name}`;
  els.finishMeta.textContent = soldOut
    ? `US ${state.size} · Sold out — choose another size`
    : `US ${state.size} · $${cw.price} · Ships in 1–2 days`;

  if (soldOut) {
    els.stock.textContent = `US ${state.size} temporarily sold out`;
    els.stock.style.color = '#a6382e';
    els.notifyBox.hidden = false;
    els.notifySize.textContent = state.size;
    els.notifyCw.textContent = cw.name;
    els.addPrimary.disabled = true;
    els.addPrimary.textContent = `US ${state.size} Sold Out`;
    els.stickyAdd.disabled = true;
    els.addFinish.disabled = true;
  } else {
    els.stock.textContent = 'In stock — ships in 1–2 business days';
    els.stock.style.color = '#246a42';
    els.notifyBox.hidden = true;
    els.notifyDone.hidden = true;
    els.addPrimary.disabled = false;
    els.addPrimary.textContent = `Add to Bag — $${cw.price}`;
    els.stickyAdd.disabled = false;
    els.addFinish.disabled = false;
  }

  // Re-render swatch & size radio states
  els.swatches.innerHTML = '';
  COLORWAYS.forEach((item, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'vx-swatch';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(idx === state.cwIndex));
    btn.innerHTML = `<span class="vx-swatch-dot" style="background:${item.dot}"></span>${item.name}`;
    btn.addEventListener('click', () => {
      state.cwIndex = idx;
      renderVariantState();
      announce(`Selected ${item.name} colorway`);
    });
    els.swatches.appendChild(btn);
  });

  els.sizes.innerHTML = '';
  SIZES.forEach((sz) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const out = isSoldOut(cw, sz);
    btn.className = `vx-size${out ? ' is-soldout' : ''}`;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(sz === state.size));
    btn.textContent = sz;
    btn.addEventListener('click', () => {
      state.size = sz;
      renderVariantState();
      announce(`Selected US size ${sz}${out ? ', sold out' : ''}`);
    });
    els.sizes.appendChild(btn);
  });
}

// Bag management
function renderBag() {
  const totalQty = state.bag.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = state.bag.reduce((sum, item) => sum + item.price * item.qty, 0);
  els.bagCount.textContent = String(totalQty);
  els.bagTotal.textContent = `$${subtotal}`;
  els.bagShip.textContent = subtotal === 0 ? '—' : subtotal >= 150 ? 'Complimentary' : '$12';

  if (state.bag.length === 0) {
    els.bagBody.innerHTML = `<p class="vx-bag-empty">Your bag is empty. Choose a colorway and US size to begin.</p>`;
    return;
  }

  els.bagBody.innerHTML = '';
  state.bag.forEach((item, idx) => {
    const row = document.createElement('div');
    row.className = 'vx-bag-item';
    row.innerHTML = `
      <img src="${item.img}" alt="${item.name}" />
      <div>
        <strong>VELOX 01 · ${item.name}</strong>
        <div class="vx-bag-meta">US ${item.size} · $${item.price}</div>
        <div class="vx-bag-qty">
          <button type="button" data-act="dec" aria-label="Decrease quantity">−</button>
          <span>${item.qty}</span>
          <button type="button" data-act="inc" aria-label="Increase quantity">+</button>
        </div>
      </div>
      <strong>$${item.price * item.qty}</strong>
    `;
    row.querySelector('[data-act="dec"]').addEventListener('click', () => {
      item.qty -= 1;
      if (item.qty <= 0) state.bag.splice(idx, 1);
      renderBag();
    });
    row.querySelector('[data-act="inc"]').addEventListener('click', () => {
      item.qty += 1;
      renderBag();
    });
    els.bagBody.appendChild(row);
  });
}

function addToBag(triggerBtn) {
  const cw = currentCw();
  if (isSoldOut(cw, state.size)) return;
  const existing = state.bag.find((i) => i.id === cw.id && i.size === state.size);
  if (existing) existing.qty += 1;
  else state.bag.push({ id: cw.id, name: cw.name, img: cw.img, price: cw.price, size: state.size, qty: 1 });
  renderBag();
  openBagDrawer(triggerBtn);
  announce(`Added VELOX 01 ${cw.name} US ${state.size} to bag`);
}

function openBagDrawer(triggerEl) {
  lastDialogTrigger = triggerEl || document.activeElement;
  els.bagBg.hidden = false;
  els.openBag.setAttribute('aria-expanded', 'true');
  if (els.main) els.main.inert = true;
  els.closeBag.focus();
}
function closeBagDrawer() {
  if (els.bagBg.hidden) return;
  els.bagBg.hidden = true;
  els.openBag.setAttribute('aria-expanded', 'false');
  if (els.main) els.main.inert = false;
  lastDialogTrigger?.focus?.();
}

// =========================================================================
// SCENE 02: Interactive 2.4x Optical Material Loupe (Pointer + Touch + Keyboard)
// =========================================================================
function initOpticalLoupe() {
  const stage = document.getElementById('v3-loupe-stage');
  const lens = document.getElementById('v3-loupe-lens');
  const tag = document.getElementById('v3-loupe-tag');
  const pins = Array.from(document.querySelectorAll('.vx-pin'));
  const cards = Array.from(document.querySelectorAll('.vx-mcard'));
  if (!stage || !lens) return;

  let curX = 44;
  let curY = 58;

  const labelForZone = (xPct, yPct) =>
    yPct < 42
      ? '2.4× · MONOFILAMENT MESH'
      : xPct > 30 && xPct < 65 && yPct > 45
      ? '2.4× · WOVEN T800 CARBON'
      : '2.4× · NITROGEN PEBAX FOAM';

  const setLoupeAt = (xPct, yPct, labelText) => {
    curX = Math.max(10, Math.min(90, xPct));
    curY = Math.max(14, Math.min(86, yPct));
    lens.style.left = `${curX}%`;
    lens.style.top = `${curY}%`;
    lens.style.backgroundPosition = `${curX}% ${curY}%`;
    if (tag) tag.textContent = labelText || labelForZone(curX, curY);
  };

  const activateSpot = (key) => {
    const spot = SPOTS[key];
    if (!spot) return;
    pins.forEach((p) => p.classList.toggle('is-active', p.dataset.spot === key));
    cards.forEach((c) => {
      const active = c.dataset.spotCard === key;
      c.classList.toggle('is-active', active);
      c.setAttribute('aria-selected', String(active));
    });
    if (prefersReduced) {
      setLoupeAt(spot.x, spot.y, spot.tag);
    } else {
      const proxy = { x: curX, y: curY };
      gsap.to(proxy, {
        x: spot.x,
        y: spot.y,
        duration: 0.5,
        ease: 'power3.out',
        onUpdate: () => setLoupeAt(proxy.x, proxy.y, spot.tag),
      });
    }
    announce(`Inspecting ${spot.tag}`);
  };

  const updateFromPointer = (e) => {
    const rect = stage.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    setLoupeAt(xPct, yPct);
  };

  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' && e.buttons === 0) return;
    updateFromPointer(e);
  });
  // Direct tap-to-inspect support for touch users anywhere on the macro plate
  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.vx-pin')) return;
    updateFromPointer(e);
  });
  // Keyboard arrow-key panning for full non-pointer accessibility
  stage.addEventListener('keydown', (e) => {
    const step = 6;
    if (e.key === 'ArrowLeft') { e.preventDefault(); setLoupeAt(curX - step, curY); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); setLoupeAt(curX + step, curY); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setLoupeAt(curX, curY - step); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setLoupeAt(curX, curY + step); }
    else return;
    announce(`Loupe positioned over ${labelForZone(curX, curY)}`);
  });

  pins.forEach((pin) => pin.addEventListener('click', () => activateSpot(pin.dataset.spot)));
  cards.forEach((card) => card.addEventListener('click', () => activateSpot(card.dataset.spotCard)));
  setLoupeAt(44, 58, SPOTS.carbon.tag);
}

// =========================================================================
// SCENE 03: Grounded Stride-Phase Geometry Cross-Section (Fixed Road Datum)
// =========================================================================
function initStrideCrossSection() {
  const slider = document.getElementById('v3-stride-slider');
  const phaseName = document.getElementById('v3-phase-name');
  const cutLabel = document.getElementById('v3-cut-label');
  const mZone = document.getElementById('v3-m-zone');
  const mComp = document.getElementById('v3-m-comp');
  const mPlate = document.getElementById('v3-m-plate');
  const upperPath = document.getElementById('v3-upper-path');
  const upperKnit = document.getElementById('v3-upper-knit');
  const heelCup = document.getElementById('v3-heel-cup');
  const foamPath = document.getElementById('v3-foam-path');
  const foamCells = document.getElementById('v3-foam-cells-path');
  const foamSeam = document.getElementById('v3-foam-seam');
  const carbonPath = document.getElementById('v3-carbon-path');
  const carbonWeave = document.getElementById('v3-carbon-weave');
  const treadPath = document.getElementById('v3-tread-path');
  const groundShadow = document.getElementById('v3-ground-shadow');
  const contactBand = document.getElementById('v3-contact-band');
  const forceLine = document.getElementById('v3-force-line');
  const forceTip = document.getElementById('v3-force-tip');
  const phaseBtns = Array.from(document.querySelectorAll('.vx-phase-btn'));

  if (!slider || !foamPath) return;

  const updateStride = (rawVal) => {
    const p = Math.max(0, Math.min(100, Number(rawVal))) / 100; // 0..1
    state.strideProgress = Math.round(p * 100);
    slider.value = String(state.strideProgress);

    const midLoad = Math.sin(p * Math.PI);
    const heelLift = Math.max(0, (p - 0.55) / 0.45) * 44;
    const toeDip = Math.max(0, (0.35 - p) / 0.35) * 20;
    const heelSquash = Math.sin(Math.min(1, p * 1.6) * Math.PI) * 14;
    const midSquash = midLoad * 16;

    const heelTopY = 226 + heelSquash - heelLift;
    const heelBotY = Math.min(278, 278 - heelLift);
    const midTopY = 230 + midSquash - heelLift * 0.42;
    const midBotY = Math.min(278, 278 - heelLift * 0.16);
    const toeTopY = 224 - toeDip + (1 - p) * 6;
    const toeBotY = Math.min(278, 278 - toeDip);

    const upperD = `M 142 ${184 + heelSquash - heelLift} C 154 ${134 + heelSquash - heelLift}, 186 ${106 + midSquash * 0.4 - heelLift * 0.72}, 224 ${108 + midSquash * 0.45 - heelLift * 0.6} C 248 ${110 + midSquash * 0.5 - heelLift * 0.52}, 266 ${130 + midSquash * 0.6 - heelLift * 0.44}, 294 ${146 + midSquash * 0.65 - heelLift * 0.34} C 355 ${174 + midSquash * 0.7 - heelLift * 0.18}, 450 ${186 - toeDip * 0.6}, 542 ${200 - toeDip} C 566 ${204 - toeDip}, 570 ${226 - toeDip}, 550 ${toeTopY + 8} L 146 ${heelTopY + 6} C 132 ${heelTopY - 2}, 132 ${202 + heelSquash - heelLift}, 142 ${184 + heelSquash - heelLift} Z`;
    upperPath.setAttribute('d', upperD);
    if (upperKnit) upperKnit.setAttribute('d', upperD);
    if (heelCup) {
      heelCup.setAttribute(
        'd',
        `M 142 ${184 + heelSquash - heelLift} C 148 ${156 + heelSquash - heelLift}, 164 ${136 + heelSquash * 0.7 - heelLift * 0.85}, 184 ${132 + heelSquash * 0.6 - heelLift * 0.8} C 188 ${164 + heelSquash * 0.7 - heelLift * 0.8}, 182 ${204 + heelSquash * 0.8 - heelLift * 0.88}, 168 ${heelTopY + 2} L 146 ${heelTopY + 2} C 134 ${heelTopY - 4}, 134 ${202 + heelSquash - heelLift}, 142 ${184 + heelSquash - heelLift} Z`
      );
    }

    const foamD = `M 136 ${heelTopY} C 230 ${midTopY}, 390 ${midTopY + 2}, 552 ${toeTopY} C 576 ${toeTopY}, 588 ${toeTopY + 20}, 568 ${toeBotY - 12} C 520 ${toeBotY}, 430 ${midBotY}, 320 ${midBotY} L 164 ${heelBotY} C 136 ${heelBotY}, 120 ${heelTopY + 26}, 136 ${heelTopY} Z`;
    foamPath.setAttribute('d', foamD);
    if (foamCells) foamCells.setAttribute('d', foamD);
    if (foamSeam) {
      foamSeam.setAttribute(
        'd',
        `M 144 ${heelTopY + 20} C 246 ${midTopY + 18}, 376 ${midTopY + 22}, 554 ${toeTopY + 18}`
      );
    }

    const plateMidY = 262 + midSquash * 0.55 - heelLift * 0.35;
    const carbonD = `M 152 ${heelTopY + 26} C 250 ${plateMidY}, 365 ${plateMidY + 5}, 468 ${Math.min(268, 260 - toeDip * 0.35)} C 516 ${Math.min(266, 257 - toeDip * 0.6)}, 548 ${247 - toeDip * 0.8}, 562 ${240 - toeDip * 0.85}`;
    carbonPath.setAttribute('d', carbonD);
    if (carbonWeave) carbonWeave.setAttribute('d', carbonD);

    treadPath.setAttribute(
      'd',
      `M 164 ${heelBotY} L 320 ${midBotY} C 428 ${midBotY}, 514 ${toeBotY}, 564 ${toeBotY - 11}`
    );

    const bandX = 152 + p * 285;
    const bandW = 110 + midLoad * 140;
    contactBand.setAttribute('x', bandX.toFixed(1));
    contactBand.setAttribute('width', bandW.toFixed(1));
    if (groundShadow) {
      groundShadow.setAttribute('cx', (bandX + bandW * 0.5).toFixed(1));
      groundShadow.setAttribute('rx', (82 + midLoad * 72).toFixed(1));
    }

    // Downward force vector tracks active center of pressure
    const fx = 205 + p * 275;
    const fyTop = 148 + midSquash * 0.4 - heelLift * 0.25;
    const fyBot = 212 + midSquash * 0.7 - heelLift * 0.2;
    forceLine.setAttribute('x1', fx.toFixed(1));
    forceLine.setAttribute('x2', fx.toFixed(1));
    forceLine.setAttribute('y1', fyTop.toFixed(1));
    forceLine.setAttribute('y2', fyBot.toFixed(1));
    forceTip.setAttribute(
      'points',
      `${(fx - 7).toFixed(1)},${(fyBot - 8).toFixed(1)} ${fx.toFixed(1)},${(fyBot + 1).toFixed(1)} ${(fx + 7).toFixed(1)},${(fyBot - 8).toFixed(1)}`
    );

    // Copy & phase pill sync
    if (p < 0.34) {
      phaseName.textContent = 'Heel Touchdown';
      cutLabel.textContent = 'PHASE 01 · HEEL BEVEL CONTACT';
      mZone.textContent = 'Lateral Heel Bevel';
      mComp.textContent = 'Initial Cushioning';
      mPlate.textContent = 'Loading Transition';
      setActivePhasePill(12);
    } else if (p < 0.72) {
      phaseName.textContent = 'Mid-Stance Peak Load';
      cutLabel.textContent = 'PHASE 02 · MIDFOOT COMPRESSION';
      mZone.textContent = 'Full Midfoot Contact';
      mComp.textContent = 'Deep Pebax Deflection';
      mPlate.textContent = 'Elastic Arch Energy Stored';
      setActivePhasePill(54);
    } else {
      phaseName.textContent = 'Forefoot Carbon Toe-Off';
      cutLabel.textContent = 'PHASE 03 · ROCKER PROPULSION';
      mZone.textContent = 'Forefoot Metatarsal Rocker';
      mComp.textContent = 'Heel Rebound & Lift';
      mPlate.textContent = 'Crisp Forefoot Snap';
      setActivePhasePill(92);
    }
  };

  function setActivePhasePill(target) {
    phaseBtns.forEach((b) => b.classList.toggle('is-active', Number(b.dataset.phase) === target));
  }

  slider.addEventListener('input', (e) => updateStride(e.target.value));
  phaseBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = Number(btn.dataset.phase);
      if (prefersReduced) {
        updateStride(target);
      } else {
        const obj = { v: state.strideProgress };
        gsap.to(obj, {
          v: target,
          duration: 0.6,
          ease: 'power2.out',
          onUpdate: () => updateStride(obj.v),
        });
      }
    });
  });

  // Scroll-directed stride coupling when scrolling through Scene 03
  if (!prefersReduced) {
    ScrollTrigger.create({
      trigger: '#stride',
      start: 'top 72%',
      end: 'bottom 38%',
      scrub: 0.6,
      onUpdate: (self) => {
        if (document.activeElement !== slider) {
          updateStride(10 + self.progress * 84);
        }
      },
    });
  }

  updateStride(12);
}

// =========================================================================
// Continuous Scroll Choreography + Sticky Commercial Bar
// =========================================================================
function initScrollChoreography() {
  if (!prefersReduced) {
    const lenis = new Lenis({ duration: 1.05, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);

    // Subtle raking studio light sweep across stationary hero plate
    gsap.to('#v3-light-sweep', {
      xPercent: 165,
      ease: 'none',
      scrollTrigger: { trigger: '#buy', start: 'top top', end: 'bottom top', scrub: true },
    });

    // Curtain reveal into Scene 02 Macro plate
    gsap.fromTo(
      '#v3-loupe-stage',
      { clipPath: 'inset(6% 4% 6% 4%)' },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        ease: 'none',
        scrollTrigger: { trigger: '#craft', start: 'top 82%', end: 'top 28%', scrub: 0.5 },
      }
    );
  }

  // Sticky commercial bar appears seamlessly once hero buy column scrolls out
  ScrollTrigger.create({
    trigger: '#buy',
    start: 'bottom 18%',
    onEnter: () => {
      els.sticky.classList.add('is-visible');
      els.sticky.setAttribute('aria-hidden', 'false');
    },
    onLeaveBack: () => {
      els.sticky.classList.remove('is-visible');
      els.sticky.setAttribute('aria-hidden', 'true');
    },
  });
}

// Wire controls with focus restoration
els.addPrimary.addEventListener('click', () => addToBag(els.addPrimary));
els.stickyAdd.addEventListener('click', () => addToBag(els.stickyAdd));
els.addFinish.addEventListener('click', () => addToBag(els.addFinish));
els.openBag.addEventListener('click', () => openBagDrawer(els.openBag));
els.closeBag.addEventListener('click', closeBagDrawer);
els.bagBg.addEventListener('click', (e) => {
  if (e.target === els.bagBg) closeBagDrawer();
});
els.checkoutBtn.addEventListener('click', () => {
  if (!state.bag.length) return;
  announce('Express checkout demo completed.');
  els.bagBody.innerHTML = `<p class="vx-bag-empty"><strong>Sample checkout preview complete.</strong><br/>No payment was processed.</p>`;
  state.bag = [];
  els.bagCount.textContent = '0';
  els.bagTotal.textContent = '$0';
});

function closeSizeGuide() {
  if (els.guideBg.hidden) return;
  els.guideBg.hidden = true;
  if (els.main) els.main.inert = false;
  lastDialogTrigger?.focus?.();
}

els.openGuide.addEventListener('click', () => {
  lastDialogTrigger = els.openGuide;
  els.guideBg.hidden = false;
  if (els.main) els.main.inert = true;
  els.closeGuide.focus();
});
els.closeGuide.addEventListener('click', closeSizeGuide);
els.guideBg.addEventListener('click', (e) => {
  if (e.target === els.guideBg) closeSizeGuide();
});

els.notifyForm.addEventListener('submit', (e) => {
  e.preventDefault();
  els.notifyDone.hidden = false;
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!els.bagBg.hidden) closeBagDrawer();
    if (!els.guideBg.hidden) closeSizeGuide();
  }
});

renderVariantState();
renderBag();
initOpticalLoupe();
initStrideCrossSection();
initScrollChoreography();
