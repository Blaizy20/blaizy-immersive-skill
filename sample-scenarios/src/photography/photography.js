/**
 * Scenario 3: Hana Mori — Minimalist Photography Monograph
 * ZERO animation libraries! Uses native CSS Scroll-Driven Animations (view())
 * + native CSS View Transitions API for layout morphing & shared-element lightbox.
 */
import './photography.css';
import { PLATES } from './plates.js';

const gallery = document.querySelector('#ph-gallery');
const lightbox = document.querySelector('#ph-lightbox');
const lbFrame = document.querySelector('#lb-frame');
const lbTitle = document.querySelector('#lb-title');
const lbMeta = document.querySelector('#lb-meta');
const lbIndex = document.querySelector('#lb-index');
const live = document.querySelector('#photo-live');
const mainEl = document.querySelector('main');

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canVT = () => typeof document.startViewTransition === 'function' && !reduced;

let activeIdx = -1;
let lastTrigger = null;

// Render Gallery Plates
gallery.innerHTML = PLATES.map(
  (p, idx) => `
    <figure class="ph-plate" style="view-transition-name: plate-card-${idx}">
      <button type="button" class="ph-frame-btn${p.portrait ? ' portrait' : ''}" data-open-plate="${idx}" aria-label="View full plate: ${p.title}">
        <div class="ph-art">${p.svg}</div>
      </button>
      <figcaption class="ph-caption">
        <span class="ph-caption-title">${p.title}</span>
        <span class="ph-micro">${p.num}</span>
      </figcaption>
    </figure>
  `
).join('');

// Layout Switcher (Monograph <-> Contact Sheet) powered by Native View Transitions API
document.querySelectorAll('.ph-mode-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.mode;
    if (gallery.dataset.layout === mode) return;
    const apply = () => {
      gallery.dataset.layout = mode;
      document.querySelectorAll('.ph-mode-btn').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      live.textContent = `Switched gallery layout to ${mode} view.`;
    };
    if (canVT()) document.startViewTransition(apply);
    else apply();
  });
});

function populateLightbox(idx) {
  const p = PLATES[idx];
  activeIdx = idx;
  lbFrame.style.aspectRatio = p.portrait ? '4 / 5' : '4 / 3';
  lbFrame.innerHTML = p.svg;
  lbTitle.textContent = p.title;
  lbMeta.textContent = p.meta;
  lbIndex.textContent = `PLATE ${p.num} / ${String(PLATES.length).padStart(2, '0')}`;
  live.textContent = `Viewing plate ${p.num}: ${p.title}`;
}

async function openLightbox(idx, triggerBtn) {
  lastTrigger = triggerBtn;
  const show = () => {
    populateLightbox(idx);
    lightbox.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    if (mainEl) mainEl.inert = true;
  };

  if (canVT() && triggerBtn) {
    triggerBtn.style.viewTransitionName = 'active-photo-plate';
    const vt = document.startViewTransition(() => {
      triggerBtn.style.viewTransitionName = '';
      show();
      lbFrame.style.viewTransitionName = 'active-photo-plate';
    });
    await vt.finished.catch(() => {});
    lbFrame.style.viewTransitionName = '';
  } else {
    show();
  }
  document.querySelector('#lb-close').focus();
}

async function closeLightbox() {
  if (lightbox.hidden) return;
  const hide = () => {
    lightbox.hidden = true;
    document.documentElement.style.overflow = '';
    if (mainEl) mainEl.inert = false;
  };

  if (canVT() && lastTrigger) {
    lbFrame.style.viewTransitionName = 'active-photo-plate';
    const vt = document.startViewTransition(() => {
      lbFrame.style.viewTransitionName = '';
      hide();
      lastTrigger.style.viewTransitionName = 'active-photo-plate';
    });
    await vt.finished.catch(() => {});
    lastTrigger.style.viewTransitionName = '';
  } else {
    hide();
  }
  lastTrigger?.focus();
  lastTrigger = null;
}

function stepLightbox(dir) {
  if (lightbox.hidden) return;
  const next = (activeIdx + dir + PLATES.length) % PLATES.length;
  lastTrigger = gallery.querySelector(`[data-open-plate="${next}"]`);
  if (canVT()) document.startViewTransition(() => populateLightbox(next));
  else populateLightbox(next);
}

gallery.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-open-plate]');
  if (btn) openLightbox(Number(btn.dataset.openPlate), btn);
});

document.querySelector('#lb-close').addEventListener('click', closeLightbox);
document.querySelector('#lb-prev').addEventListener('click', () => stepLightbox(-1));
document.querySelector('#lb-next').addEventListener('click', () => stepLightbox(1));
window.addEventListener('keydown', (e) => {
  if (lightbox.hidden) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowRight') stepLightbox(1);
  if (e.key === 'ArrowLeft') stepLightbox(-1);
});
