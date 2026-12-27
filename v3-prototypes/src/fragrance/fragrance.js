import './fragrance.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
  main: document.querySelector('main'),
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
  bagBody: document.getElementById('or-bag-body'),
  bagTotal: document.getElementById('or-bag-total'),
  checkout: document.getElementById('or-checkout'),
};

function announce(msg) {
  if (els.live) els.live.textContent = msg;
}

// =========================================================================
// SCENE 01: Subtle Ambient Rain-Mist & Light Refraction Veil (Never warps bottle)
// =========================================================================
function initMistVeil() {
  const canvas = document.getElementById('or-mist-canvas');
  if (!canvas || prefersReduced) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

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

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  window.addEventListener('pointermove', (e) => {
    pointerX = e.clientX / Math.max(1, window.innerWidth);
    pointerY = e.clientY / Math.max(1, window.innerHeight);
  });

  let raf = 0;
  let running = false;
  let heroInView = true;
  let t = 0;

  const draw = () => {
    if (!heroInView || document.hidden) {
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

  const startLoop = () => {
    if (running || !heroInView || document.hidden) return;
    running = true;
    raf = requestAnimationFrame(draw);
  };

  const heroSec = document.getElementById('opening');
  if (heroSec && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      heroInView = entries[0]?.isIntersecting ?? true;
      if (heroInView) startLoop();
    });
    io.observe(heroSec);
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && heroInView) startLoop();
  });
  startLoop();
}

// =========================================================================
// SCENE 03: Interactive 8-Hour Olfactory Dry-Down & Dispersion Curve
// =========================================================================
function initDryDownExplorer() {
  const tabs = Array.from(document.querySelectorAll('.or-stage-tab'));
  if (!els.hourRange) return;

  const updateDryDown = (raw) => {
    const p = Math.max(0, Math.min(100, Number(raw))) / 100; // 0..1
    els.hourRange.value = String(Math.round(p * 100));

    // Organic evaporation weights (Top fades, Heart peaks at ~0.42, Base blooms cleanly to 0.90)
    const topW = Math.max(4, Math.round(90 * Math.exp(-3.2 * p)));
    const heartW = Math.max(12, Math.round(86 * Math.exp(-Math.pow((p - 0.42) / 0.34, 2))));
    const baseW = Math.max(10, Math.round(12 + 80 * (1 / (1 + Math.exp(-6.5 * (p - 0.52))))));

    els.valTop.textContent = `${topW}%`;
    els.valHeart.textContent = `${heartW}%`;
    els.valBase.textContent = `${baseW}%`;

    // Position SVG cursor & note beads cleanly along X (20..540) and Y (160 - weight * 1.28)
    const cx = 20 + p * 520;
    els.curveCursor.setAttribute('x1', cx.toFixed(1));
    els.curveCursor.setAttribute('x2', cx.toFixed(1));
    els.dotTop.setAttribute('cx', cx.toFixed(1));
    els.dotTop.setAttribute('cy', (162 - topW * 1.38).toFixed(1));
    els.dotHeart.setAttribute('cx', cx.toFixed(1));
    els.dotHeart.setAttribute('cy', (162 - heartW * 1.32).toFixed(1));
    els.dotBase.setAttribute('cx', cx.toFixed(1));
    els.dotBase.setAttribute('cy', (162 - baseW * 1.28).toFixed(1));

    // Determine active stage metadata
    const stageIdx = p < 0.22 ? 0 : p < 0.56 ? 1 : p < 0.85 ? 2 : 3;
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
  };

  els.hourRange.addEventListener('input', (e) => updateDryDown(e.target.value));
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = Number(tab.dataset.hour);
      if (prefersReduced) {
        updateDryDown(target);
      } else {
        const proxy = { v: Number(els.hourRange.value) };
        gsap.to(proxy, {
          v: target,
          duration: 0.65,
          ease: 'power2.out',
          onUpdate: () => updateDryDown(proxy.v),
        });
      }
    });
  });

  updateDryDown(0);
}

// =========================================================================
// SCENE 05: Quiet Luxury Commerce + Monogram Preview + Slide-Over Bag
// =========================================================================
function renderCommerce() {
  const fmt = FORMATS[state.formatIndex];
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

  els.vols.innerHTML = '';
  FORMATS.forEach((f, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'or-vol-btn';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(idx === state.formatIndex));
    btn.innerHTML = `<strong>${f.label} — $${f.price}</strong><span>${f.subtitle}</span>`;
    btn.addEventListener('click', () => {
      state.formatIndex = idx;
      renderCommerce();
      announce(`Selected ${f.label} format`);
    });
    els.vols.appendChild(btn);
  });
}

function renderBag() {
  const count = state.bag.reduce((sum, i) => sum + i.qty, 0);
  const total = state.bag.reduce((sum, i) => sum + i.price * i.qty, 0);
  els.bagCount.textContent = String(count);
  els.bagTotal.textContent = `$${total}`;

  if (!state.bag.length) {
    els.bagBody.innerHTML = `<p class="or-empty">Your selection is currently empty.</p>`;
    return;
  }

  els.bagBody.innerHTML = '';
  state.bag.forEach((item, idx) => {
    const row = document.createElement('div');
    row.className = 'or-bag-item';
    row.innerHTML = `
      <img src="/images/oree-hero.jpg" alt="ORÉE Bois de Pluie" />
      <div>
        <strong>Bois de Pluie · ${item.label}</strong>
        <div class="or-bag-sub">${item.monogram ? `Monogram: ${item.monogram} · ` : ''}$${item.price}</div>
        <div class="or-qty">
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

let lastBagTrigger = null;

function openBag(triggerEl) {
  lastBagTrigger = triggerEl || document.activeElement;
  els.bagBg.hidden = false;
  els.openBag.setAttribute('aria-expanded', 'true');
  if (els.main) els.main.inert = true;
  els.closeBag.focus();
}
function closeBag() {
  if (els.bagBg.hidden) return;
  els.bagBg.hidden = true;
  els.openBag.setAttribute('aria-expanded', 'false');
  if (els.main) els.main.inert = false;
  lastBagTrigger?.focus?.();
}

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
  const prevText = els.addBag.textContent;
  els.addBag.textContent = 'Added to Bag ✓';
  setTimeout(() => {
    if (els.addBag.textContent === 'Added to Bag ✓') els.addBag.textContent = prevText;
  }, 1100);
  openBag(els.addBag);
  announce(`Added Bois de Pluie ${fmt.label} to bag`);
});

els.openBag.addEventListener('click', () => openBag(els.openBag));
els.closeBag.addEventListener('click', closeBag);
els.bagBg.addEventListener('click', (e) => {
  if (e.target === els.bagBg) closeBag();
});
els.checkout.addEventListener('click', () => {
  if (!state.bag.length) return;
  els.bagBody.innerHTML = `<p class="or-empty"><strong>Sample order recorded.</strong><br/>This is a concept fragrance showcase—no payment was processed.</p>`;
  state.bag = [];
  els.bagCount.textContent = '0';
  els.bagTotal.textContent = '$0';
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !els.bagBg.hidden) closeBag();
});

// =========================================================================
// Continuous Scroll-Driven Atmospheric Transitions & Spine Progress
// =========================================================================
function initScrollJourney() {
  if (!prefersReduced) {
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);

    // Gentle optical veil reveals for photography plates (zero tilting or warping)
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

  // Track overall 00:00 -> 08:00 olfactory spine + header dark/light theme sync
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

initMistVeil();
initDryDownExplorer();
renderCommerce();
renderBag();
initScrollJourney();
