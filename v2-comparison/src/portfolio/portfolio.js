/**
 * Portfolio v2 — One cohesive editorial index + live preview stage + View Transitions reader.
 * Zero leaked skill terminology, zero fabricated benchmarks, pure native CSS + View Transitions API.
 */
import './portfolio.css';

const STUDIES = [
  {
    id: 'solstice',
    title: 'Solstice Acoustics',
    partner: 'Solstice Audio Berlin (Sample Study)',
    cat: 'flagships',
    role: 'Design Engineer',
    year: '2026',
    deliverables: 'Product Flagship, Interactive Configurator, Mobile Web',
    summary: 'Digital flagship and listening-room guide for an independent studio monitor maker.',
    context:
      'Audio engineers visiting the studio website struggled to compare cabinet finishes and room-placement geometry on mobile without downloading dense PDF manuals.',
    solution:
      'Replaced static spec brochures with an uncluttered interactive product room pairing telephoto studio imagery, direct finish previews, and plain-language acoustic placement guides.',
    art: `<svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><rect width="800" height="600" fill="#1C2836"/><circle cx="400" cy="300" r="185" fill="#25364A" stroke="#DCE3EC" stroke-opacity="0.3"/><circle cx="400" cy="300" r="95" fill="#132238" stroke="#E8DFCE" stroke-width="2"/><circle cx="400" cy="300" r="28" fill="#C9A875"/></svg>`,
  },
  {
    id: 'monolith',
    title: 'Northstar Workspace',
    partner: 'Northstar Financial Tools (Sample Study)',
    cat: 'products',
    role: 'Lead UI Architect',
    year: '2025',
    deliverables: 'Component Library, Accessibility Overhaul, Token Architecture',
    summary: 'Unified visual foundation and keyboard-first table workflows across three web apps.',
    context:
      'Three separate product squads shipped conflicting button states, modal focus behaviors, and slow tables that frustrated daily financial analysts.',
    solution:
      'Consolidated spacing, type scale, and calm transition curves into one shared component kit with native keyboard navigation and clear tabular data density.',
    art: `<svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><rect width="800" height="600" fill="#E6E9EE"/><rect x="70" y="80" width="220" height="440" fill="#132238"/><rect x="315" y="80" width="415" height="205" fill="#FFFFFF"/><rect x="315" y="310" width="415" height="210" fill="#D5DEE8"/><line x1="350" y1="150" x2="680" y2="150" stroke="#132238" stroke-opacity="0.18" stroke-width="10"/><line x1="350" y1="190" x2="560" y2="190" stroke="#24527A" stroke-opacity="0.35" stroke-width="10"/></svg>`,
  },
  {
    id: 'vera',
    title: 'Atelier Vera',
    partner: 'Vera Footwear Kyoto (Sample Study)',
    cat: 'flagships',
    role: 'Frontend Creative Lead',
    year: '2026',
    deliverables: 'Lookbook Storefront, Cart Experience, Editorial Direction',
    summary: 'Unhurried seasonal lookbook and direct storefront for a small-batch footwear studio.',
    context:
      'Previous seasonal drops looked indistinguishable from generic storefront templates and hid sizing advice behind multi-step accordions.',
    solution:
      'Composed an editorial portrait lookbook with transparent sizing guidance, smooth collection transitions, and a single-step slide-over shopping bag.',
    art: `<svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><rect width="800" height="600" fill="#EBE6DC"/><rect x="140" y="95" width="520" height="410" fill="#FAF8F3"/><path d="M210 385 Q 355 245, 595 360 L 580 415 L 200 415 Z" fill="#1E2C3E"/></svg>`,
  },
  {
    id: 'kobo',
    title: 'Field Notes Atlas',
    partner: 'Field Notes Publishing (Sample Study)',
    cat: 'products',
    role: 'Interactive Designer',
    year: '2025',
    deliverables: 'Editorial Reader, Archive Search, Print-to-Web Monograph',
    summary: 'Digital reading room and interactive monograph archive for architectural essays.',
    context:
      'Long-form architectural essays felt cramped on phones and lacked an effortless way to move between photography plates and footnotes.',
    solution:
      'Designed an unhurried reading layout with balanced typography, native shared-element plate zooms, and instant offline-friendly chapter browsing.',
    art: `<svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><rect width="800" height="600" fill="#233142"/><rect x="110" y="75" width="260" height="450" fill="#F6F5F1"/><rect x="400" y="135" width="290" height="330" fill="#C9A875" fill-opacity="0.22" stroke="#F6F5F1" stroke-opacity="0.35"/></svg>`,
  },
];

let activeId = STUDIES[0].id;
let activeCat = 'all';

const indexHost = document.querySelector('#pf-index');
const previewVisual = document.querySelector('#pf-preview-visual');
const previewClient = document.querySelector('#pf-preview-client');
const previewBtn = document.querySelector('#pf-preview-btn');
const live = document.querySelector('#pf-live');
const mainEl = document.querySelector('main');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canVT = () => typeof document.startViewTransition === 'function' && !reduced;

function setPreview(study) {
  activeId = study.id;
  previewVisual.innerHTML = study.art;
  previewClient.textContent = `${study.partner} · ${study.year}`;
  indexHost.querySelectorAll('.pf-row').forEach((r) => {
    r.dataset.active = String(r.dataset.id === activeId);
  });
}

function renderIndex() {
  const list = activeCat === 'all' ? STUDIES : STUDIES.filter((s) => s.cat === activeCat);
  if (!list.some((s) => s.id === activeId) && list[0]) activeId = list[0].id;

  indexHost.innerHTML = list
    .map(
      (s) => `
      <button type="button" class="pf-row" data-id="${s.id}" data-active="${s.id === activeId}">
        <span class="pf-row-title">${s.title}</span>
        <span class="pf-row-year">${s.year}</span>
        <span class="pf-row-summary">${s.summary}</span>
      </button>
    `
    )
    .join('');

  indexHost.querySelectorAll('.pf-row').forEach((row) => {
    const study = STUDIES.find((s) => s.id === row.dataset.id);
    row.addEventListener('pointerenter', () => setPreview(study));
    row.addEventListener('focus', () => setPreview(study));
    row.addEventListener('click', () => openStudy(study));
  });

  const current = list.find((s) => s.id === activeId) || list[0];
  if (current) setPreview(current);
  live.textContent = `Showing ${list.length} studies.`;
}

document.querySelectorAll('.pf-filter').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeCat = btn.dataset.cat;
    document.querySelectorAll('.pf-filter').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    if (canVT()) document.startViewTransition(renderIndex);
    else renderIndex();
  });
});

// Modal Case Reader
const modalBg = document.querySelector('#pf-modal-bg');
const modalArt = document.querySelector('#pm-art');
const modalClose = document.querySelector('#pm-close');

function openStudy(study) {
  const show = () => {
    document.querySelector('#pm-meta').textContent = `${study.partner} · ${study.year}`;
    document.querySelector('#pm-title').textContent = study.title;
    document.querySelector('#pm-lead').textContent = study.summary;
    document.querySelector('#pm-context').textContent = study.context;
    document.querySelector('#pm-solution').textContent = study.solution;
    document.querySelector('#pm-partner').textContent = study.partner;
    document.querySelector('#pm-role').textContent = study.role;
    document.querySelector('#pm-year').textContent = study.year;
    document.querySelector('#pm-deliv').textContent = study.deliverables;
    modalArt.innerHTML = study.art;
    modalBg.hidden = false;
    modalBg.querySelector('.pf-modal').scrollTop = 0;
    document.documentElement.style.overflow = 'hidden';
    if (mainEl) mainEl.inert = true;
  };

  if (canVT()) {
    previewVisual.style.viewTransitionName = 'study-art';
    const vt = document.startViewTransition(() => {
      previewVisual.style.viewTransitionName = '';
      show();
      modalArt.style.viewTransitionName = 'study-art';
    });
    vt.finished.finally(() => { modalArt.style.viewTransitionName = ''; });
  } else {
    show();
  }
  modalClose.focus();
}

function closeStudy() {
  if (modalBg.hidden) return;
  modalBg.hidden = true;
  document.documentElement.style.overflow = '';
  if (mainEl) mainEl.inert = false;
  previewBtn.focus();
}

previewBtn.addEventListener('click', () => {
  const study = STUDIES.find((s) => s.id === activeId);
  if (study) openStudy(study);
});
modalClose.addEventListener('click', closeStudy);
modalBg.addEventListener('click', (e) => { if (e.target === modalBg) closeStudy(); });
window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeStudy(); });

renderIndex();
