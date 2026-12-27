/**
 * Alex Rivera Portfolio v3 — Expressive Mode · Level 3
 * - Preserves V2's refined archival paper & Prussian ink visual maturity
 * - Restores memorable interactive craft: subtle scroll/pointer-reactive architectural
 *   field canvas, single-rAF Lenis + GSAP SplitText, magnetic buttons, companion cursor,
 *   GSAP Flip filters, and 4 LIVE interactive miniature previews (zero abstract placeholders).
 */
import './portfolio.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { createModalController } from '../shared/modalA11y.js';

gsap.registerPlugin(ScrollTrigger, Flip, SplitText);

const reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
let reduced = reducedMQ.matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const live = document.querySelector('#p3-live');

// 1. Subtle Cohesive Background Architectural Field Canvas (Prussian Ink Hairline Curves)
function initArchitecturalField() {
  const canvas = document.querySelector('#p3-field-canvas');
  if (!canvas || reduced) return () => {};
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, mx = 0.5, my = 0.35, smx = 0.5, smy = 0.35, scrollNorm = 0, raf = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);
  if (finePointer) {
    window.addEventListener('pointermove', (e) => { mx = e.clientX / w; my = e.clientY / h; }, { passive: true });
  }
  window.addEventListener('scroll', () => {
    scrollNorm = window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight);
  }, { passive: true });

  let running = false;
  const draw = () => {
    if (document.hidden || reduced) {
      running = false;
      return;
    }
    raf = requestAnimationFrame(draw);
    smx += (mx - smx) * 0.06;
    smy += (my - smy) * 0.06;
    ctx.clearRect(0, 0, w, h);

    const lines = 7;
    ctx.lineWidth = 1;
    for (let i = 0; i < lines; i++) {
      const ratio = i / (lines - 1);
      const baseY = h * (0.15 + ratio * 0.75);
      ctx.strokeStyle = i === 3 ? 'rgba(36, 82, 122, 0.14)' : 'rgba(19, 34, 56, 0.06)';
      ctx.beginPath();
      for (let x = 0; x <= w; x += 48) {
        const nx = x / w;
        const dist = Math.hypot(nx - smx, baseY / h - smy);
        const pull = Math.exp(-dist * 3.8) * 34 * (smy - 0.5);
        const wave = Math.sin(nx * 4.2 + scrollNorm * 5.0 + i * 0.6) * 14;
        const y = baseY + wave + pull;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  };
  const syncDraw = () => {
    if (document.hidden || reduced) {
      cancelAnimationFrame(raf);
      running = false;
      if (reduced) ctx.clearRect(0, 0, w, h);
    } else if (!running) {
      running = true;
      raf = requestAnimationFrame(draw);
    }
  };
  document.addEventListener('visibilitychange', syncDraw);
  reducedMQ.addEventListener('change', (e) => {
    reduced = e.matches;
    syncDraw();
  });
  syncDraw();
  return () => cancelAnimationFrame(raf);
}

// 2. Single-rAF Lenis + GSAP SplitText Choreography
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

async function initTypeChoreography() {
  if (reduced) return;
  if (document.fonts?.ready) await document.fonts.ready;

  document.querySelectorAll('[data-split-hero]').forEach((el) => {
    SplitText.create(el, {
      type: 'lines', mask: 'lines', autoSplit: true, aria: 'auto',
      onSplit(self) {
        return gsap.from(self.lines, {
          yPercent: 105, duration: 0.9, stagger: 0.08, ease: 'power4.out',
          onComplete: () => self.masks?.forEach((m) => (m.style.overflow = 'visible')),
        });
      },
    });
  });

  document.querySelectorAll('[data-split-scroll]').forEach((el) => {
    SplitText.create(el, {
      type: 'lines', mask: 'lines', autoSplit: true, aria: 'auto',
      onSplit(self) {
        return gsap.from(self.lines, {
          yPercent: 105, duration: 0.85, stagger: 0.06, ease: 'power4.out',
          scrollTrigger: { trigger: el, start: 'top 86%', once: true },
          onComplete: () => self.masks?.forEach((m) => (m.style.overflow = 'visible')),
        });
      },
    });
  });
}

// 3. Magnetic CTAs & Contextual Companion Cursor (Preserves Native Pointer)
if (finePointer && !reduced) {
  document.querySelectorAll('[data-magnetic]').forEach((btn) => {
    const inner = btn.querySelector('[data-magnetic-inner]');
    const xTo = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3.out' });
    const yTo = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3.out' });
    let r = null;
    btn.addEventListener('pointerenter', () => { r = btn.getBoundingClientRect(); });
    btn.addEventListener('pointermove', (e) => {
      if (!r) r = btn.getBoundingClientRect();
      const tx = gsap.utils.clamp(-10, 10, (e.clientX - (r.left + r.width / 2)) * 0.25);
      const ty = gsap.utils.clamp(-10, 10, (e.clientY - (r.top + r.height / 2)) * 0.25);
      xTo(tx); yTo(ty);
      if (inner) gsap.to(inner, { x: tx * 0.35, y: ty * 0.35, duration: 0.3, overwrite: 'auto' });
    });
    btn.addEventListener('pointerleave', () => {
      r = null; xTo(0); yTo(0);
      if (inner) gsap.to(inner, { x: 0, y: 0, duration: 0.45, ease: 'power3.out', overwrite: 'auto' });
    });
  });

  const cursor = document.createElement('div');
  cursor.className = 'p3-cursor'; cursor.setAttribute('aria-hidden', 'true');
  const lbl = document.createElement('span'); cursor.appendChild(lbl);
  document.body.appendChild(cursor);
  let tx = -100, ty = -100, cx = -100, cy = -100, raf = 0, active = false;
  const step = () => {
    cx += (tx - cx) * 0.16; cy += (ty - cy) * 0.16;
    cursor.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0) translate(-50%,-50%)`;
    if (Math.hypot(tx - cx, ty - cy) > 0.15) raf = requestAnimationFrame(step); else active = false;
  };
  window.addEventListener('pointermove', (e) => {
    tx = e.clientX; ty = e.clientY; cursor.style.opacity = '1';
    if (!active) { active = true; raf = requestAnimationFrame(step); }
  }, { passive: true });
  document.addEventListener('pointerover', (e) => {
    const hit = e.target.closest?.('[data-cursor]');
    if (hit) { lbl.textContent = hit.getAttribute('data-cursor'); cursor.dataset.label = 'true'; }
    else { lbl.textContent = ''; delete cursor.dataset.label; }
  });
  document.addEventListener('pointerleave', () => { cursor.style.opacity = '0'; });
}

// 4. Wire LIVE Interactive Miniature Previews Inside All 4 Studies
// 4a. Mini VELOX Colorway Switcher
const miniVelox = document.querySelector('#mini-velox');
const mvImg = document.querySelector('#mv-img');
const mvPrice = document.querySelector('#mv-price');
document.querySelectorAll('.mv-dot').forEach((dot) => {
  dot.addEventListener('click', () => {
    mvImg.src = dot.dataset.mvImg;
    mvPrice.textContent = dot.dataset.mvLabel;
    miniVelox.style.backgroundColor = dot.dataset.mvBg;
    miniVelox.style.color = dot.dataset.mvInk;
    document.querySelectorAll('.mv-dot').forEach((d) => d.setAttribute('aria-pressed', String(d === dot)));
  });
});

// 4b. Mini Northstar Ledger
const MINI_LEDGER = [
  { acc: 'Nordic Freight', status: 'Paid', amt: '$142,500' },
  { acc: 'Helios Semi', status: 'Pending', amt: '$88,200' },
  { acc: 'Kestrel BioLabs', status: 'Paid', amt: '$54,000' },
  { acc: 'Cinder Robotics', status: 'Pending', amt: '$130,200' },
];
const mdRows = document.querySelector('#md-rows');
function renderMiniLedger(filter = 'all') {
  const rows = filter === 'all' ? MINI_LEDGER : MINI_LEDGER.filter((r) => r.status === filter);
  mdRows.innerHTML = rows.map((r) => `<div class="md-row"><strong>${r.acc}</strong><span class="md-badge ${r.status}">${r.status}</span><span style="font-variant-numeric:tabular-nums;font-weight:600">${r.amt}</span></div>`).join('');
}
document.querySelectorAll('.md-tab').forEach((t) => {
  t.addEventListener('click', () => {
    document.querySelectorAll('.md-tab').forEach((b) => b.setAttribute('aria-pressed', String(b === t)));
    renderMiniLedger(t.dataset.mdFilter);
  });
});
renderMiniLedger('all');

// 4c. Mini Valois Watch Optical Pointer Glint
const miniWatch = document.querySelector('#mini-watch');
const mwGlint = document.querySelector('#mw-glint');
if (miniWatch && mwGlint) {
  miniWatch.addEventListener('pointermove', (e) => {
    const r = miniWatch.getBoundingClientRect();
    mwGlint.style.setProperty('--gx', `${((e.clientX - r.left) / r.width) * 100}%`);
    mwGlint.style.setProperty('--gy', `${((e.clientY - r.top) / r.height) * 100}%`);
  });
}

// 4d. Mini Orée Editorial Note Switcher
const moImg = document.querySelector('#mo-img');
const moCap = document.querySelector('#mo-caption');
document.querySelectorAll('.mo-pill').forEach((p) => {
  p.addEventListener('click', () => {
    moImg.src = p.dataset.moImg;
    moCap.textContent = p.dataset.moCap;
    document.querySelectorAll('.mo-pill').forEach((b) => b.setAttribute('aria-pressed', String(b === p)));
  });
});

// 5. Overlap-Safe & Rapid-Click-Safe GSAP Flip Work Category Filter
const stackEl = document.querySelector('#p3-showcase-stack');
let activeFilter = 'all';
let activeFlipTl = null;
let activeHeightTween = null;

function applyWorkFilter(nextFilter, triggerBtn) {
  if (!stackEl) return;
  const cards = Array.from(stackEl.querySelectorAll('.p3-study'));

  // Reconcile any interrupted mid-flight Flip/height animation cleanly before measuring
  if (activeFlipTl) {
    activeFlipTl.progress(1).kill();
    activeFlipTl = null;
  }
  if (activeHeightTween) {
    activeHeightTween.kill();
    activeHeightTween = null;
  }
  gsap.killTweensOf(cards);
  gsap.set(cards, { clearProps: 'transform,opacity,position,top,left,width,height,zIndex' });
  gsap.set(stackEl, { clearProps: 'height' });

  activeFilter = nextFilter;
  document.querySelectorAll('.p3-filter').forEach((b) => {
    const selected = triggerBtn ? b === triggerBtn : b.dataset.filter === nextFilter;
    b.setAttribute('aria-pressed', String(selected));
  });

  const prevHeight = stackEl.offsetHeight;
  const state = reduced ? null : Flip.getState(cards);

  let shown = 0;
  cards.forEach((c) => {
    const ok = nextFilter === 'all' || c.dataset.cat === nextFilter;
    c.style.display = ok ? '' : 'none';
    if (ok) shown++;
  });
  live.textContent = `Showing ${shown} studies.`;

  if (reduced || !state) {
    ScrollTrigger.refresh();
    return;
  }

  // Measure target natural grid height before Flip takes elements absolute,
  // then animate stackEl height smoothly so #approach NEVER overlaps cards mid-transition!
  const nextHeight = stackEl.offsetHeight;
  gsap.set(stackEl, { height: prevHeight });
  activeHeightTween = gsap.to(stackEl, {
    height: nextHeight,
    duration: 0.44,
    ease: 'power3.inOut',
    onComplete: () => {
      gsap.set(stackEl, { clearProps: 'height' });
      activeHeightTween = null;
    },
  });

  activeFlipTl = Flip.from(state, {
    duration: 0.44,
    ease: 'power3.inOut',
    absolute: true,
    simple: true,
    onEnter: (els) =>
      gsap.fromTo(els, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.34, ease: 'power2.out' }),
    onLeave: (els) =>
      gsap.to(els, { opacity: 0, scale: 0.96, duration: 0.24, ease: 'power2.in' }),
    onComplete: () => {
      gsap.set(cards, { clearProps: 'transform,opacity,position,top,left,width,height,zIndex' });
      activeFlipTl = null;
      ScrollTrigger.refresh();
    },
  });
}

document.querySelectorAll('.p3-filter').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (btn.dataset.filter === activeFilter && !activeFlipTl) return;
    applyWorkFilter(btn.dataset.filter, btn);
  });
});

// Hero-to-Gallery Direct Preview Jump Chips
document.querySelectorAll('[data-jump-study]').forEach((chip) => {
  chip.addEventListener('click', () => {
    const id = chip.dataset.jumpStudy;
    if (activeFilter !== 'all') applyWorkFilter('all');
    const target = document.querySelector(`#study-${id}`);
    if (!target) return;
    if (lenis) lenis.scrollTo(target, { offset: -92, duration: 0.9 });
    else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    target.classList.add('is-spotlight');
    setTimeout(() => target.classList.remove('is-spotlight'), 1400);
  });
});

// 6. Case Study Modal (with Authentic Visuals & Exact Focus Restoration)
const CASE_DETAILS = {
  velox: {
    title: 'VELOX Flagship Storefront', client: 'VELOX Labs (Concept Study)', role: 'Lead Creative Frontend', year: '2026',
    scope: 'Art Direction, Colorway Architecture, Checkout UX', img: '/images/chalk-crimson.jpg',
    lead: 'Turning a technical marathon shoe launch into a tactile commercial storefront without slowing checkout.',
    challenge: 'Runners needed to inspect the weave translucency and carbon plate placement clearly across colorways while reaching sizing and bag actions instantaneously on mobile.',
    solution: 'Paired matched studio photography with synchronized colorway controls, an optical material loupe, upfront size guidance, and a zero-friction slide-over bag.',
  },
  northstar: {
    title: 'Northstar Financial Desk', client: 'Northstar Operations (Concept Study)', role: 'Design Systems Engineer', year: '2025',
    scope: 'UI Architecture, Keyboard Workflows, Accessibility', img: null,
    lead: 'Bringing calm editorial clarity and instantaneous keyboard navigation to enterprise treasury workflows.',
    challenge: 'Fragmented views and distracting motion slowed analysts reviewing hundreds of invoices daily.',
    solution: 'Built a crisp light operational system with tabular numerals, instant status filtering, a command palette, and slide-over record drawers.',
  },
  valois: {
    title: 'Valois Genève Campaign', client: 'Valois Genève (Concept Study)', role: 'Interactive Art Director', year: '2026',
    scope: '3D Horology Presentation, Scroll Direction, Salon Booking', img: '/images/valois-poster.jpg',
    lead: 'Translating Geneva haute-horlogerie quietness into an interactive 3D timepiece showcase.',
    challenge: 'Flat product graphics failed to convey beveled titanium reflections or let collectors inspect the openworked mechanical movement cleanly.',
    solution: 'Paired an immediate studio hero plate with multi-angle 3D horology studies moving smoothly from case profile into the openworked five-wheel gear train and regulating organ.',
  },
  oree: {
    title: 'Orée — Bois de Pluie', client: 'Maison Orée Grasse (Concept Study)', role: 'Creative Director & Developer', year: '2026',
    scope: 'Sensory Storytelling, Interactive Accord Explorer, Commerce', img: '/images/oree-hero.jpg',
    lead: 'An atmospheric perfume launch paced around how scent actually evolves across eight hours on skin.',
    challenge: 'Online fragrance buyers hesitate to commit to a full bottle without understanding how opening notes settle into base woods.',
    solution: 'Choreographed a daylight-to-dusk botanical narrative paired with an interactive olfactory dry-down explorer and a try-the-sample-first return guarantee.',
  },
};

const modalBg = document.querySelector('#p3-modal-bg');
const modalDialog = modalBg?.querySelector('.p3-modal');
const closeBtn = document.querySelector('#p3m-close');
const modalImg = document.querySelector('#p3m-img');
const modalDeskPreview = document.querySelector('#p3m-desk-preview');

const caseModal = createModalController({
  backdropEl: modalBg,
  dialogEl: modalDialog,
  initialFocusEl: closeBtn,
  getLenis: () => lenis,
});

function openCase(id, triggerEl) {
  const d = CASE_DETAILS[id];
  if (!d) return;
  document.querySelector('#p3m-meta').textContent = `${d.client} · ${d.year}`;
  if (d.img) {
    modalImg.hidden = false;
    modalImg.src = d.img;
    modalImg.alt = d.title;
    modalDeskPreview.hidden = true;
  } else {
    modalImg.hidden = true;
    modalDeskPreview.hidden = false;
  }
  document.querySelector('#p3m-title').textContent = d.title;
  document.querySelector('#p3m-lead').textContent = d.lead;
  document.querySelector('#p3m-challenge').textContent = d.challenge;
  document.querySelector('#p3m-solution').textContent = d.solution;
  document.querySelector('#p3m-client').textContent = d.client;
  document.querySelector('#p3m-role').textContent = d.role;
  document.querySelector('#p3m-year').textContent = d.year;
  document.querySelector('#p3m-scope').textContent = d.scope;
  if (modalDialog) modalDialog.scrollTop = 0;
  caseModal.open(triggerEl);
}
document.querySelectorAll('[data-open-study]').forEach((b) =>
  b.addEventListener('click', () => openCase(b.dataset.openStudy, b))
);
closeBtn.addEventListener('click', () => caseModal.close());
modalBg.addEventListener('click', (e) => { if (e.target === modalBg) caseModal.close(); });

initArchitecturalField();
initTypeChoreography();
