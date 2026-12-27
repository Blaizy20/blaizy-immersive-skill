import './watch.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.getElementById('vg-canvas');
const poster = document.getElementById('vg-poster');
const shotLabel = document.getElementById('vg-shot-label');
const live = document.getElementById('vg-live');
const explodeBtn = document.getElementById('vg-toggle-explode');
const inquiryForm = document.getElementById('vg-inquiry-form');
const formDone = document.getElementById('vg-form-done');

// Authoritative Horological Chapters (Pure Geneva Maison Voice — zero internal camera jargon)
const SHOTS = {
  hero: {
    label: 'Calibre N°07',
    pose: {
      posX: 1.06, posY: 0,
      rotX: 0.12, rotY: -0.28, rotZ: 0.04,
      camX: 0, camY: 0, camZ: 8.8,
      lookX: 0, lookY: 0,
      explode: 0, dialClearance: 0,
    },
  },
  profile: {
    label: 'Case Profile · 8.4 mm',
    pose: {
      posX: -0.82, posY: 0.02,
      rotX: 0.06, rotY: -1.36, rotZ: 0.02,
      camX: -0.25, camY: 0.04, camZ: 6.35,
      lookX: -0.62, lookY: 0.02,
      explode: 0, dialClearance: 0,
    },
  },
  exploded: {
    label: 'Manufacture Calibre V-07',
    pose: {
      posX: 0.92, posY: -0.14,
      rotX: 0.28, rotY: -1.08, rotZ: -0.05,
      camX: 0.32, camY: 0.12, camZ: 8.95,
      lookX: 0.22, lookY: -0.06,
      explode: 1.0, dialClearance: 0.35,
    },
  },
  macro: {
    label: 'The Regulating Organ',
    pose: {
      posX: 1.12, posY: 0.34,
      rotX: 0.14, rotY: -0.32, rotZ: 0.02,
      camX: 0.42, camY: -0.14, camZ: 4.55,
      lookX: 0.55, lookY: -0.12,
      explode: 0.72, dialClearance: 1.45,
    },
  },
  allocation: {
    label: 'Private Salons',
    pose: {
      posX: -1.08, posY: 0,
      rotX: 0.09, rotY: 0.28, rotZ: -0.04,
      camX: 0, camY: 0, camZ: 8.65,
      lookX: 0, lookY: 0,
      explode: 0, dialClearance: 0,
    },
  },
};

let manualExplodeOverride = false;
let activeAct = 'hero';
let watchCtrl = null;

// Dynamically load Three.js 3D scene while instant-LCP studio poster renders immediately
import('./watch3d.js')
  .then(({ createWatchScene }) => {
    watchCtrl = createWatchScene(canvas, {
      onFirstFrame() {
        canvas.classList.add('is-ready');
        setTimeout(() => {
          poster.classList.add('is-hidden');
        }, 140);
      },
    });
    applyAct(activeAct);
  })
  .catch(() => {
    // Keep high-resolution studio fallback poster permanently crisp if WebGL fails
  });

function applyAct(actKey) {
  activeAct = actKey;
  const shot = SHOTS[actKey];
  if (!shot) return;
  if (shotLabel) shotLabel.textContent = shot.label;
  if (!watchCtrl) return;

  const nextPose = { ...shot.pose };
  if (manualExplodeOverride) {
    nextPose.explode = 1.0;
    nextPose.dialClearance = Math.max(nextPose.dialClearance, 0.45);
    nextPose.rotY = Math.min(nextPose.rotY, -0.92);
  }
  watchCtrl.setTarget(nextPose);
}

explodeBtn.addEventListener('click', () => {
  manualExplodeOverride = !manualExplodeOverride;
  explodeBtn.setAttribute('aria-pressed', String(manualExplodeOverride));
  explodeBtn.textContent = manualExplodeOverride
    ? 'Close Movement View'
    : 'Open Movement View';
  if (live) live.textContent = manualExplodeOverride ? 'Calibre V-07 expanded view active' : 'Timepiece assembled view active';
  applyAct(activeAct);
});

inquiryForm.addEventListener('submit', (e) => {
  e.preventDefault();
  formDone.hidden = false;
});

// Smooth Lenis + ScrollTrigger Act Director
if (!prefersReduced) {
  const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

const acts = Array.from(document.querySelectorAll('[data-act]'));
acts.forEach((el) => {
  const key = el.dataset.act;
  ScrollTrigger.create({
    trigger: el,
    start: 'top 58%',
    end: 'bottom 42%',
    onEnter: () => applyAct(key),
    onEnterBack: () => applyAct(key),
  });
});

applyAct('hero');
