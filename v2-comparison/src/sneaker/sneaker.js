/**
 * VELOX 01 Sneaker v2 — Single-Source-of-Truth Variant Controller
 * Synchronizes active colorway & size across:
 *   1. Studio Hero Photography (clip-path wipe + studio cyclorama color match)
 *   2. Subject-Derived Midsole Compression & Carbon Rebound Lab
 *   3. Sticky Purchase Bar (thumbnail + label + sold-out state)
 *   4. Slide-Over Shopping Bag Drawer (colorway thumbnail + subtotal)
 */
import './sneaker.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const COLORWAYS = [
  {
    id: 'chalk-crimson',
    name: 'Chalk Crimson',
    sku: 'Style VX-01-CHK · 188g (Men\'s US 9)',
    price: 265,
    img: '/images/chalk-crimson.jpg',
    chip: '#B9291E',
    soldOutSizes: ['11.5'],
    theme: { bg: '#EFECE5', ink: '#161614', muted: '#5A5750', accent: '#B9291E', line: 'rgba(22,22,20,0.12)' },
  },
  {
    id: 'moss-alloy',
    name: 'Moss Alloy',
    sku: 'Style VX-01-MOS · 190g (Men\'s US 9)',
    price: 265,
    img: '/images/moss-alloy.jpg',
    chip: '#2F5233',
    soldOutSizes: ['8', '11.5'],
    theme: { bg: '#E4E8DF', ink: '#131914', muted: '#4B574B', accent: '#2D5A27', line: 'rgba(19,25,20,0.13)' },
  },
  {
    id: 'obsidian-clay',
    name: 'Obsidian Clay',
    sku: 'Style VX-01-OBS · 189g (Men\'s US 9)',
    price: 280,
    img: '/images/obsidian-clay.jpg',
    chip: '#16171A',
    soldOutSizes: ['11.5'],
    theme: { bg: '#16171A', ink: '#F3F1EC', muted: '#A3A09A', accent: '#C66A43', line: 'rgba(243,241,236,0.15)' },
  },
];

const SIZES = ['8', '9', '9.5', '10', '11', '11.5'];
const state = { cw: COLORWAYS[0], size: '10', bag: [] };

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const live = document.querySelector('#s2-live');
const mainEl = document.querySelector('#s2-main');
const heroRoot = document.querySelector('[data-stage-root]');
const imgCurrent = document.querySelector('#s2-img-current');
const imgNext = document.querySelector('#s2-img-next');
const compImg = document.querySelector('#s2-comp-img');
const compStage = document.querySelector('#s2-comp-stage');
const stickyThumb = document.querySelector('#s2-sticky-thumb');
const primaryAdd = document.querySelector('#s2-add-primary');
const stickyAdd = document.querySelector('#s2-sticky-add');
const notifyBox = document.querySelector('#s2-notify-box');

let wiping = false;

/** Single-Source-of-Truth UI Sync */
function syncAllViews(animatePhoto = false) {
  const { cw, size } = state;
  const isSoldOut = cw.soldOutSizes.includes(size);

  // 1. Theme Tokens across Hero & Compression Stage
  [heroRoot, compStage].forEach((el) => {
    el.style.setProperty('--stage-bg', cw.theme.bg);
    el.style.setProperty('--stage-ink', cw.theme.ink);
    el.style.setProperty('--stage-muted', cw.theme.muted);
    el.style.setProperty('--stage-accent', cw.theme.accent);
    el.style.setProperty('--stage-line', cw.theme.line);
  });

  // 2. Hero Text, Compression Lab, & Sticky Bar
  document.querySelector('#s2-cw-label').textContent = cw.name;
  document.querySelector('#s2-comp-cw').textContent = cw.name;
  document.querySelector('#s2-sku').textContent = cw.sku;
  document.querySelector('#s2-price').textContent = `$${cw.price}`;
  document.querySelector('#s2-sticky-price').textContent = `$${cw.price}`;
  document.querySelector('#s2-sticky-sub').textContent = `${cw.name} · US ${size}`;
  document.querySelector('#s2-stock').textContent = isSoldOut
    ? `US ${size} temporarily sold out`
    : 'In stock — ships in 1–2 business days';

  // 3. Synchronize Compression Lab & Sticky Bar Imagery!
  compImg.src = cw.img;
  compImg.alt = `VELOX 01 Carbon ${cw.name} midsole compression study`;
  stickyThumb.src = cw.img;

  // 4. Sold-Out Edge State Handling
  notifyBox.hidden = !isSoldOut;
  document.querySelector('#s2-notify-size').textContent = size;
  document.querySelector('#s2-notify-cw').textContent = cw.name;
  document.querySelector('#s2-notify-done').hidden = true;

  primaryAdd.disabled = isSoldOut;
  stickyAdd.disabled = isSoldOut;
  primaryAdd.textContent = isSoldOut ? `US ${size} Sold Out` : `Add to Bag — $${cw.price}`;
  stickyAdd.textContent = isSoldOut ? 'Sold Out' : 'Add to Bag';

  // 5. Swatch & Size ARIA states
  document.querySelectorAll('.s2-swatch').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.id === cw.id)));
  document.querySelectorAll('.s2-size').forEach((b) => {
    const s = b.dataset.size;
    b.setAttribute('aria-checked', String(s === size));
    b.dataset.soldout = String(cw.soldOutSizes.includes(s));
  });

  // 6. Hero Photo Directional Clip-Path Wipe
  if (!animatePhoto || reduced || wiping) {
    imgCurrent.src = cw.img;
    imgCurrent.alt = `VELOX 01 Carbon running shoe in ${cw.name}`;
    return;
  }

  wiping = true;
  imgNext.src = cw.img;
  gsap.set(imgNext, { opacity: 1, clipPath: 'inset(0% 100% 0% 0%)', scale: 1.03 });
  gsap.to(imgNext, {
    clipPath: 'inset(0% 0% 0% 0%)',
    scale: 1,
    duration: 0.6,
    ease: 'power3.inOut',
    onComplete: () => {
      imgCurrent.src = cw.img;
      imgCurrent.alt = `VELOX 01 Carbon running shoe in ${cw.name}`;
      gsap.set(imgNext, { opacity: 0, clearProps: 'clipPath,transform' });
      wiping = false;
    },
  });
}

// Render Swatches (preload images on hover/focus) & Sizes
const swatchHost = document.querySelector('#s2-swatches');
COLORWAYS.forEach((cw) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 's2-swatch'; b.role = 'radio'; b.dataset.id = cw.id;
  b.innerHTML = `<span class="s2-dot" style="background:${cw.chip}"></span><span>${cw.name}</span>`;
  b.addEventListener('pointerenter', () => { new Image().src = cw.img; }, { once: true });
  b.addEventListener('click', () => {
    if (state.cw.id === cw.id) return;
    state.cw = cw;
    syncAllViews(true);
    live.textContent = `Selected ${cw.name} colorway across all views.`;
  });
  swatchHost.appendChild(b);
});

const sizeHost = document.querySelector('#s2-sizes');
SIZES.forEach((sz) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 's2-size'; b.role = 'radio'; b.dataset.size = sz;
  b.textContent = sz;
  b.addEventListener('click', () => {
    state.size = sz;
    syncAllViews(false);
  });
  sizeHost.appendChild(b);
});

// Subject-Derived Signature Interaction: Heel-Strike Midsole Compression Simulator
const loadSlider = document.querySelector('#s2-load-slider');
const compRig = document.querySelector('#s2-comp-rig');
const pressureGlow = document.querySelector('#s2-pressure-glow');

function updateCompression(pct) {
  const t = pct / 100; // 0 -> 0.55 peak heel compression -> 1.0 toe-off spring rebound
  const impact = Math.sin(t * Math.PI); // peaks smoothly at mid-stance
  const gForce = (impact * 3.2).toFixed(1);
  const deflectMm = (impact * 9.4).toFixed(1);
  const flexDeg = Math.round(t * 22);
  const phase = t < 0.2 ? 'Touchdown' : t < 0.72 ? 'Mid-Stance Load' : 'Carbon Toe-Off';

  document.querySelector('#s2-load-readout').textContent = `${gForce}G — ${phase}`;
  document.querySelector('#s2-m-deflect').textContent = `${deflectMm} mm`;
  document.querySelector('#s2-m-flex').textContent = `${flexDeg}°`;
  document.querySelector('#s2-m-phase').textContent = phase;

  if (!reduced) {
    const scaleY = 1 - impact * 0.085;
    const scaleX = 1 + impact * 0.03;
    const tilt = -4 + t * 14;
    const liftY = impact * 10 - Math.max(0, t - 0.65) * 28;
    compRig.style.transform = `translate3d(0, ${liftY.toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`;
    pressureGlow.style.transform = `scaleX(${impact.toFixed(3)})`;
  }
}

loadSlider.addEventListener('input', (e) => updateCompression(Number(e.target.value)));

// Scroll links cleanly to slider on non-reduced-motion desktop while remaining manually interactive
if (!reduced) {
  ScrollTrigger.create({
    trigger: '#compression',
    start: 'top 65%',
    end: 'bottom 40%',
    onUpdate: (self) => {
      const val = Math.round(self.progress * 100);
      loadSlider.value = String(val);
      updateCompression(val);
    },
  });
}

// Sticky Purchase Bar
const stickyBar = document.querySelector('#s2-sticky');
ScrollTrigger.create({
  trigger: '#buy',
  start: 'bottom 80%',
  onEnter: () => { stickyBar.dataset.visible = 'true'; stickyBar.setAttribute('aria-hidden', 'false'); },
  onLeaveBack: () => { delete stickyBar.dataset.visible; stickyBar.setAttribute('aria-hidden', 'true'); },
});

// Size Guide Modal & Bag Drawer
const guideBg = document.querySelector('#s2-guide-bg');
const bagBg = document.querySelector('#s2-bag-bg');
const bagBody = document.querySelector('#s2-bag-body');

function renderBag() {
  const qty = state.bag.reduce((s, i) => s + i.qty, 0);
  const total = state.bag.reduce((s, i) => s + i.qty * i.price, 0);
  document.querySelector('#s2-bag-count').textContent = String(qty);
  document.querySelector('#s2-bag-total').textContent = `$${total.toLocaleString()}`;
  document.querySelector('#s2-bag-ship').textContent = total >= 150 || total === 0 ? 'Complimentary' : '$15';

  if (!state.bag.length) {
    bagBody.innerHTML = `<p style="color:#5a5750;font-size:0.9rem">Your shopping bag is empty. Select a colorway and size to add VELOX 01.</p>`;
    return;
  }

  bagBody.innerHTML = state.bag
    .map(
      (item, idx) => `
      <div class="s2-bag-item">
        <img src="${item.img}" alt="${item.name}" />
        <div>
          <strong style="font-size:0.88rem">${item.name}</strong>
          <div style="font-size:0.78rem;color:#5a5750">US ${item.size} · $${item.price}</div>
        </div>
        <div class="s2-qty">
          <button type="button" data-dec="${idx}" aria-label="Decrease quantity">−</button>
          <span>${item.qty}</span>
          <button type="button" data-inc="${idx}" aria-label="Increase quantity">+</button>
        </div>
      </div>
    `
    )
    .join('');

  bagBody.querySelectorAll('[data-inc]').forEach((b) => b.addEventListener('click', () => { state.bag[b.dataset.inc].qty++; renderBag(); }));
  bagBody.querySelectorAll('[data-dec]').forEach((b) => b.addEventListener('click', () => {
    const i = Number(b.dataset.dec);
    if (state.bag[i].qty > 1) state.bag[i].qty--; else state.bag.splice(i, 1);
    renderBag();
  }));
}

function addCurrent() {
  if (state.cw.soldOutSizes.includes(state.size)) return;
  const hit = state.bag.find((i) => i.id === state.cw.id && i.size === state.size);
  if (hit) hit.qty++;
  else state.bag.push({ id: state.cw.id, name: `VELOX 01 — ${state.cw.name}`, size: state.size, price: state.cw.price, img: state.cw.img, qty: 1 });
  renderBag();
  live.textContent = `Added VELOX 01 ${state.cw.name} US ${state.size} to bag.`;
  openBag(true);
}

function openBag(show) {
  bagBg.hidden = !show;
  document.querySelector('#s2-open-bag').setAttribute('aria-expanded', String(show));
  if (mainEl) mainEl.inert = show;
  document.documentElement.style.overflow = show ? 'hidden' : '';
  if (show) document.querySelector('#s2-close-bag').focus();
}

primaryAdd.addEventListener('click', addCurrent);
stickyAdd.addEventListener('click', addCurrent);
document.querySelector('#s2-open-bag').addEventListener('click', () => openBag(true));
document.querySelector('#s2-close-bag').addEventListener('click', () => openBag(false));
bagBg.addEventListener('click', (e) => { if (e.target === bagBg) openBag(false); });

document.querySelector('#s2-open-guide').addEventListener('click', () => { guideBg.hidden = false; document.querySelector('#s2-guide-close').focus(); });
document.querySelector('#s2-guide-close').addEventListener('click', () => { guideBg.hidden = true; });
guideBg.addEventListener('click', (e) => { if (e.target === guideBg) guideBg.hidden = true; });
window.addEventListener('keydown', (e) => { if (e.key === 'Escape') { openBag(false); guideBg.hidden = true; } });

document.querySelector('#s2-notify-form').addEventListener('submit', (e) => {
  e.preventDefault();
  document.querySelector('#s2-notify-done').hidden = false;
  live.textContent = 'Restock notification registered.';
});
document.querySelector('#s2-checkout').addEventListener('click', (e) => {
  if (!state.bag.length) return;
  e.currentTarget.textContent = 'Express Checkout Demo Triggered ✓';
  setTimeout(() => (e.currentTarget.textContent = 'Guest Express Checkout →'), 1500);
});

syncAllViews(false);
updateCompression(0);
renderBag();
