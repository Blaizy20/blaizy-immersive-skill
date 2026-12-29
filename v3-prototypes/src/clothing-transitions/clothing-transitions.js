import '../clothing-director/clothing-director.css';
import gsap from 'gsap';
import { createModalController } from '../shared/modalA11y.js';
import { wireRovingGroup } from '../shared/a11yControls.js';
import { createAdaptiveQualityController } from '../../../immersive-web-design/examples/scroll-animations/adaptive-quality-controller.js';
import { createCinematicSceneNavigator } from '../../../immersive-web-design/examples/scroll-animations/cinematic-scene-navigator.js';
import { createTransitionChoreographer } from '../../../immersive-web-design/examples/page-transitions/scene-transition-choreographer.js';
import { createTransitionStage } from './transitionStage.js';
import { createKoboTransitionController } from './transitionController.js';

// Optional URL comparison variant for visual A/B inspection from Showcase Hub:
//   default (?transition=curtain) -> Directional brand-dye solid curtains (#17232E / #75422D / #D7CDB9)
//   ?transition=masked            -> Indigo chapter curtain + GPU Masked Incoming Garment Reveal in Wardrobe
//   ?transition=retract           -> Cover-and-Retract brand-dye panels
const TRANSITION_VARIANT = (() => {
  if (typeof window === 'undefined') return 'curtain';
  const v = new URLSearchParams(window.location.search).get('transition');
  return v === 'masked' || v === 'retract' ? v : 'curtain';
})();

// Brand-derived KŌBO dye pigments calibrated directly to the studio photographs
const BRAND_CURTAINS = {
  indigo: '#17232E',   // Deep raw selvedge indigo
  umber: '#75422D',    // Dry-waxed burnt umber field twill
  oatmeal: '#D7CDB9',  // Undyed natural ecru merino oatmeal
  ivory: '#F3F0E8',    // Kyoto pale plaster ivory
};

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
    hangFocus: [0.70, 0.49],
    thumbPos: '70% 48%',
    thumbScale: 2.05,
    tone: BRAND_CURTAINS.indigo,
    curtainColor: BRAND_CURTAINS.indigo,
    darkWardrobe: false,
    badge: 'Studio Hang · Natural Daylight',
    altViewImg: '/images/kobo-denim-raw.jpg',
    altViewFocus: [0.50, 0.50],
    altViewLabel: 'Raw Selvedge Macro',
    soldOut: ['XL'],
    wardrobeDesc:
      'Cut from the Kojima shuttle-loom denim just examined—relaxed boxy workwear silhouette with matte oxidized copper shanks and concealed interior notebook pocket.',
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
    tone: BRAND_CURTAINS.umber,
    curtainColor: BRAND_CURTAINS.umber,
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
    hangFocus: [0.70, 0.50],
    thumbPos: '70% 50%',
    thumbScale: 2.0,
    tone: BRAND_CURTAINS.oatmeal,
    curtainColor: BRAND_CURTAINS.oatmeal,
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
    y: 0.44,
    title: '14.5 oz Right-Hand Slub Twill',
    desc: 'Irregular ring-spun Japanese yarns woven under low loom tension create an expressive diagonal handfeel that softens fast while holding boxy structure.',
  },
  selvedge: {
    x: 0.47,
    y: 0.76,
    title: 'Red-Line Shuttle Selvedge ID',
    desc: 'A continuous shuttle weft loops cleanly back along the outseam on vintage Toyoda looms in Kojima. Glide or tap across the weave to illuminate individual slub ridges.',
  },
  rivet: {
    x: 0.55,
    y: 0.62,
    title: 'Chain-Stitch Hem & Oxidized Copper',
    desc: 'Union Special 43200G chain-stitching pulls natural diagonal hem roping beside solid unbranded copper rivets that oxidize alongside the indigo.',
  },
};

const SCENE_HASHES = ['atelier', 'loom', 'patina', 'jacket', 'overshirt', 'knit', 'fitting'];
const SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const MEASUREMENTS_CM = [
  { size: 'XS', chest: 104, shoulder: 45, length: 65, sleeve: 60 },
  { size: 'S', chest: 110, shoulder: 47, length: 67, sleeve: 61.5 },
  { size: 'M', chest: 116, shoulder: 49, length: 69, sleeve: 63 },
  { size: 'L', chest: 122, shoulder: 51, length: 71, sleeve: 64.5 },
  { size: 'XL', chest: 128, shoulder: 53, length: 73, sleeve: 66 },
];

const state = {
  scene: 0,
  selectedIdx: 0,
  hasCustomerSelection: false,
  size: null,
  stageView: 'full',
  unit: 'cm',
  patinaPct: 68,
  bag: [],
};

const els = {
  live: document.getElementById('kd-live'),
  progressFill: document.getElementById('kd-progress-fill'),
  viewport: document.querySelector('.kd-viewport'),
  staticBg: document.getElementById('kd-static-bg'),
  canvas: document.getElementById('kd-canvas'),
  scrim: document.getElementById('kd-scrim'),
  stageError: document.getElementById('kd-stage-error'),
  header: document.getElementById('kd-header'),
  rail: document.getElementById('kd-rail'),
  railDots: Array.from(document.querySelectorAll('.kd-rail-dot')),
  navLinks: Array.from(document.querySelectorAll('.kd-nav-link')),
  sceneAtelier: document.getElementById('scene-atelier'),
  sceneLoom: document.getElementById('scene-loom'),
  scenePatina: document.getElementById('scene-patina'),
  sceneWardrobe: document.getElementById('scene-wardrobe'),
  sceneFitting: document.getElementById('scene-fitting'),
  fittingScroller: document.getElementById('kd-fitting-scroller'),
  loomSurface: document.getElementById('kd-loom-surface'),
  loomPins: Array.from(document.querySelectorAll('[data-loom-pin]')),
  loomTabs: Array.from(document.querySelectorAll('[data-loom-tab]')),
  loomTitle: document.getElementById('kd-loom-title'),
  loomDesc: document.getElementById('kd-loom-desc'),
  patinaSurface: document.getElementById('kd-patina-surface'),
  patinaRange: document.getElementById('kd-patina-range'),
  patinaReadout: document.getElementById('kd-patina-readout'),
  patinaPresets: Array.from(document.querySelectorAll('[data-patina-set]')),
  wardrobePanel: document.getElementById('kd-wardrobe-panel'),
  wCount: document.getElementById('kd-w-count'),
  wTabs: Array.from(document.querySelectorAll('.kd-w-tab')),
  wTitle: document.getElementById('kd-w-title'),
  wDesc: document.getElementById('kd-w-desc'),
  wCloth: document.getElementById('kd-w-cloth'),
  wOrigin: document.getElementById('kd-w-origin'),
  wPrice: document.getElementById('kd-w-price'),
  wBadge: document.getElementById('kd-w-badge'),
  wSelectBtn: document.getElementById('kd-w-select-btn'),
  stageViewBtns: Array.from(document.querySelectorAll('[data-stage-view]')),
  stageAltBtn: document.getElementById('kd-stage-alt'),
  shopTitle: document.getElementById('kd-shop-title'),
  shopPrice: document.getElementById('kd-shop-price'),
  shopStock: document.getElementById('kd-shop-stock'),
  shopDesc: document.getElementById('kd-shop-desc'),
  shopSku: document.getElementById('kd-shop-sku'),
  shopGarmentName: document.getElementById('kd-shop-garment-name'),
  garmentsWrap: document.getElementById('kd-garments'),
  sizesWrap: document.getElementById('kd-sizes'),
  sizeHint: document.getElementById('kd-size-hint'),
  sizeErr: document.getElementById('kd-size-err'),
  notifyBox: document.getElementById('kd-notify-box'),
  notifySize: document.getElementById('kd-notify-size'),
  notifyItem: document.getElementById('kd-notify-item'),
  notifyForm: document.getElementById('kd-notify-form'),
  notifyDone: document.getElementById('kd-notify-done'),
  addBagBtn: document.getElementById('kd-add-bag'),
  openMeasure: document.getElementById('kd-open-measure'),
  footMeasure: document.getElementById('kd-foot-measure'),
  closeMeasure: document.getElementById('kd-measure-close'),
  measureBg: document.getElementById('kd-measure-bg'),
  measureDialog: document.querySelector('#kd-measure-bg .kd-modal'),
  measureRows: document.getElementById('kd-measure-rows'),
  unitBtns: Array.from(document.querySelectorAll('.kd-unit-btn')),
  openBag: document.getElementById('kd-open-bag'),
  closeBag: document.getElementById('kd-close-bag'),
  bagBg: document.getElementById('kd-bag-bg'),
  bagDrawer: document.getElementById('kd-bag-drawer'),
  bagBody: document.getElementById('kd-bag-body'),
  bagCount: document.getElementById('kd-bag-count'),
  bagShip: document.getElementById('kd-bag-ship'),
  bagTotal: document.getElementById('kd-bag-total'),
  checkout: document.getElementById('kd-checkout'),
};

let stage = null;
const qualityCtrl = createAdaptiveQualityController({
  onChange: () => stage?.updateDpr(),
});
const isReduced = () => qualityCtrl.getTier() === 'reduced';

const choreographer = createTransitionChoreographer({
  gsap,
  container: document.body,
  zIndex: 82, // Above scene chrome & header cleanly during 100% cover, strictly pointer-events: none!
  isReducedMotion: isReduced,
});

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
// INITIALIZE WEBGL SPATIAL STAGE (WITH GPU MASKED REVEAL & SEAMLESS PLASTER)
// =========================================================================
stage = createTransitionStage({
  canvas: els.canvas,
  assets: {
    hero: '/images/kobo-jacket-indigo.jpg',
    raw: '/images/kobo-denim-raw.jpg',
    aged: '/images/kobo-denim-aged.jpg',
  },
  getDpr: () => {
    const t = qualityCtrl.getTier();
    return Math.min(window.devicePixelRatio || 1, t === 'high' ? 2 : t === 'medium' ? 1.4 : 1);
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

window.addEventListener(
  'pointermove',
  (e) => {
    if (!stage || isReduced()) return;
    const nx = e.clientX / Math.max(1, window.innerWidth);
    const ny = e.clientY / Math.max(1, window.innerHeight);
    stage.setPointer(nx, ny);
    if (state.scene === 1) stage.setLoupe(nx, ny);
  },
  { passive: true }
);

// =========================================================================
// SCENE DEFINITIONS & TRANSITION INTELLIGENCE ROUTER
// =========================================================================
function getSceneEl(idx) {
  if (idx === 0) return els.sceneAtelier;
  if (idx === 1) return els.sceneLoom;
  if (idx === 2) return els.scenePatina;
  if (idx >= 3 && idx <= 5) return els.sceneWardrobe;
  return els.sceneFitting;
}

function getRestingCameraPose(sceneIdx) {
  const isPortrait = window.innerHeight > window.innerWidth;
  if (sceneIdx === 0) {
    return {
      heroZoom: 1.0, dolly: 0.0, clothPresence: 0.0, showWardrobe: 0.0,
      loomZoom: 1.06, wardrobePullout: 1.0, patinaMix: 0.0, loupeWeight: 0.0,
      breathAmp: 1.0, shopShift: 0.0, shopZoom: 1.0,
    };
  }
  if (sceneIdx === 1) {
    return {
      heroZoom: isPortrait ? 2.25 : 2.5, dolly: 1.0, clothPresence: 1.0, showWardrobe: 0.0,
      loomZoom: 1.08, wardrobePullout: 1.28, patinaMix: 0.0, loupeWeight: 1.0,
      breathAmp: 0.0, shopShift: 0.0, shopZoom: 1.0,
    };
  }
  if (sceneIdx === 2) {
    return {
      heroZoom: isPortrait ? 2.25 : 2.5, dolly: 1.0, clothPresence: 1.0, showWardrobe: 1.0,
      loomZoom: 1.12, wardrobePullout: 1.28, patinaMix: state.patinaPct / 100, loupeWeight: 0.0,
      breathAmp: 0.0, shopShift: 0.0, shopZoom: 1.0,
    };
  }
  if (sceneIdx >= 3 && sceneIdx <= 5) {
    return {
      heroZoom: 1.0, dolly: 0.0, clothPresence: 0.0, showWardrobe: 1.0,
      loomZoom: 1.06, wardrobePullout: 1.0, patinaMix: state.patinaPct / 100, loupeWeight: 0.0,
      breathAmp: 0.85, shopShift: 0.0, shopZoom: 1.0,
    };
  }
  return {
    heroZoom: 1.0, dolly: 0.0, clothPresence: 0.0, showWardrobe: 1.0,
    loomZoom: 1.06, wardrobePullout: 1.0, patinaMix: state.patinaPct / 100, loupeWeight: 0.0,
    breathAmp: 0.35, shopShift: 1.0, shopZoom: state.stageView === 'detail' ? 1.5 : 1.0,
  };
}

/**
 * Selects the exact transition family & brand-derived color for any scene pair (from -> to):
 * - 0 <-> 1 (Atelier <-> Loom):      'continuous-camera' (never break camera dive into cloth!)
 * - 1 <-> 2 (Loom <-> Patina):       'material-patina'   (cloth fibers ARE the transition!)
 * - 5 <-> 6 (Wardrobe <-> Fitting):  'product-continuity' (garment glides smoothly beside panel!)
 * - 2 <-> 3 (Patina <-> Wardrobe):   Deep Indigo (#17232E) Directional Curtain Wipe
 * - 3 <-> 4 (Jacket <-> Overshirt):  Burnt Umber (#75422D) Curtain Wipe (or Masked Reveal / Retract variant)
 * - 4 <-> 5 (Overshirt <-> Knit):    Warm Oatmeal (#D7CDB9) Curtain Wipe (or Masked Reveal / Retract variant)
 * - Long jumps (e.g. 0 -> 6, 6 -> 0): Brand-matched Ivory/Indigo Directional Curtain Wipe
 */
function selectTransitionStrategy(from, to) {
  if ((from === 0 && to === 1) || (from === 1 && to === 0)) {
    return { mode: 'continuous-camera' };
  }
  if ((from === 1 && to === 2) || (from === 2 && to === 1)) {
    return { mode: 'material-patina' };
  }
  if ((from >= 3 && from <= 5 && to === 6) || (from === 6 && to >= 3 && to <= 5)) {
    return { mode: 'product-continuity' };
  }
  if (from >= 3 && from <= 5 && to >= 3 && to <= 5 && from !== to) {
    const incomingGarment = GARMENTS[to - 3];
    if (TRANSITION_VARIANT === 'masked') {
      return { mode: 'masked-garment', color: incomingGarment.curtainColor };
    }
    return {
      mode: TRANSITION_VARIANT === 'retract' ? 'cover-retract' : 'curtain-wipe',
      color: incomingGarment.curtainColor,
    };
  }
  // Major chapter boundary (Patina <-> Wardrobe or direct chapter jump across worlds)
  const curtainColor =
    to >= 3 && to <= 5
      ? GARMENTS[to - 3].curtainColor
      : to === 1 || to === 2
      ? BRAND_CURTAINS.indigo
      : BRAND_CURTAINS.ivory;
  return {
    mode: TRANSITION_VARIANT === 'retract' ? 'cover-retract' : 'curtain-wipe',
    color: curtainColor,
  };
}

function syncWardrobeCopy(garmentIdx) {
  const g = GARMENTS[garmentIdx];
  if (!g) return;
  els.wCount.textContent = `Piece 0${garmentIdx + 1} of 0${GARMENTS.length}`;
  els.wTitle.textContent = g.title;
  els.wDesc.textContent = g.wardrobeDesc;
  els.wCloth.textContent = g.cloth;
  els.wOrigin.textContent = g.origin;
  els.wPrice.textContent = `$${g.price}`;
  els.wBadge.textContent = g.badge;
  els.wSelectBtn.textContent = `Select Size & Fit — $${g.price}`;
  els.wardrobePanel.classList.toggle('is-light', g.darkWardrobe);
  els.wTabs.forEach((tab, i) => {
    const active = i === garmentIdx;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
  });
}

function preloadImageElement(url, { signal } = {}) {
  if (!url) return Promise.reject(new Error('Missing image URL'));
  if (signal?.aborted) return Promise.reject(new Error('Image load aborted'));
  if (typeof Image === 'undefined') return Promise.resolve({ ok: true, url });

  return new Promise((resolve, reject) => {
    const img = new Image();
    let settled = false;

    const cleanup = () => {
      img.onload = null;
      img.onerror = null;
      signal?.removeEventListener?.('abort', onAbort);
    };
    const onAbort = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error(`Image load aborted: ${url}`));
    };
    signal?.addEventListener?.('abort', onAbort, { once: true });

    img.onload = () => {
      const done = () => {
        if (settled || signal?.aborted) return;
        settled = true;
        cleanup();
        resolve({ ok: true, url });
      };
      if (typeof img.decode === 'function') {
        img.decode().then(done, done);
      } else {
        done();
      }
    };
    img.onerror = () => {
      if (settled || signal?.aborted) return;
      settled = true;
      cleanup();
      reject(new Error(`Image failed: ${url}`));
    };
    img.src = url;
  });
}

function resolveSceneMediaSpec(to, committedScene) {
  if (to === 0) return { url: '/images/kobo-jacket-indigo.jpg', needsWardrobeTexture: false };
  if (to === 1) return { url: '/images/kobo-denim-raw.jpg', needsWardrobeTexture: false };
  if (to === 2) return { url: '/images/kobo-denim-aged.jpg', needsWardrobeTexture: false };

  if (to >= 3 && to <= 5) {
    const g = GARMENTS[to - 3];
    return {
      url: g.wardrobeImg,
      focus: g.focus,
      tone: g.tone,
      label: g.title,
      needsWardrobeTexture: true,
    };
  }

  const targetSelectedIdx =
    !state.hasCustomerSelection && committedScene >= 3 && committedScene <= 5
      ? committedScene - 3
      : state.selectedIdx;
  const g = GARMENTS[targetSelectedIdx] || GARMENTS[0];
  const useAlt = state.stageView === 'alt' && Boolean(g.altViewImg);
  return {
    url: useAlt ? g.altViewImg : g.img,
    focus: useAlt ? g.altViewFocus : g.hangFocus || g.focus,
    tone: g.tone,
    label: g.title,
    targetSelectedIdx,
    needsWardrobeTexture: true,
  };
}

function prepareSceneMedia({ to, committedScene, signal }) {
  const spec = resolveSceneMediaSpec(to, committedScene);
  if (spec.needsWardrobeTexture) {
    if (stage) {
      return stage.prepareImage(spec.url, { signal }).then(({ tex, aspect }) => ({
        ok: true,
        ...spec,
        tex,
        aspect,
      }));
    }
    return preloadImageElement(spec.url, { signal }).then(() => ({ ok: true, ...spec }));
  }

  if (stage) return Promise.resolve({ ok: true, ...spec });
  return preloadImageElement(spec.url, { signal }).then(() => ({ ok: true, ...spec }));
}

function commitSceneMedia(prepared, { instant = true, revealMode = 0, revealDir = 1 } = {}) {
  if (!prepared) return;
  if (els.staticBg && prepared.url) {
    els.staticBg.src = prepared.url;
  }
  if (stage && prepared.needsWardrobeTexture && prepared.tex) {
    stage.commitWardrobeTexture({
      url: prepared.url,
      tex: prepared.tex,
      aspect: prepared.aspect,
      focus: prepared.focus,
      tone: prepared.tone,
      label: prepared.label,
      instant,
      revealMode,
      revealDir,
    });
  }
}

let fittingImageAbort = null;
function pushFittingGarment(idx, { view = 'full', revealMode = 1, revealDir = 1 } = {}) {
  const g = GARMENTS[idx];
  if (!g) return Promise.resolve(false);
  fittingImageAbort?.abort();
  const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
  fittingImageAbort = ac;

  const useAlt = view === 'alt' && Boolean(g.altViewImg);
  const url = useAlt ? g.altViewImg : g.img;
  const focus = useAlt ? g.altViewFocus : g.hangFocus || g.focus;

  if (stage) {
    return stage
      .setWardrobeImage({
        url,
        focus,
        tone: g.tone,
        label: g.title,
        instant: false,
        revealMode,
        revealDir,
        signal: ac?.signal,
        preserveOnError: true,
      })
      .then((ok) => {
        if (ok && !ac?.signal?.aborted && els.staticBg) {
          els.staticBg.src = url;
        }
        return ok;
      });
  }
  return preloadImageElement(url, { signal: ac?.signal })
    .then(() => {
      if (!ac?.signal?.aborted && els.staticBg) {
        els.staticBg.src = url;
      }
      return true;
    })
    .catch(() => {
      if (!ac?.signal?.aborted) {
        els.stageError.textContent = `Preview unavailable for ${g.title}.`;
        els.stageError.hidden = false;
      }
      return false;
    });
}

function updateChromeForScene(sceneIdx) {
  const darkWardrobe = sceneIdx === 4;
  const isLight = sceneIdx === 1 || sceneIdx === 2 || darkWardrobe;

  els.header.classList.toggle('is-light', isLight);
  els.rail.classList.toggle('is-light', isLight);
  els.scrim.dataset.mode =
    sceneIdx === 1 ? 'loom'
    : sceneIdx === 2 ? 'patina'
    : sceneIdx === 6 ? 'fitting'
    : darkWardrobe ? 'wardrobe-dark'
    : 'atelier';

  const progress = sceneIdx / (SCENE_HASHES.length - 1);
  els.progressFill.style.transform = `scaleX(${progress.toFixed(4)})`;

  els.railDots.forEach((d, i) => {
    const active = i === sceneIdx;
    d.classList.toggle('is-active', active);
    if (active) d.setAttribute('aria-current', 'step');
    else d.removeAttribute('aria-current');
  });

  const navIdx = sceneIdx >= 3 && sceneIdx <= 5 ? 3 : sceneIdx;
  els.navLinks.forEach((l) => l.classList.toggle('is-active', Number(l.dataset.goScene) === navIdx));

  const hash = `#${SCENE_HASHES[sceneIdx]}`;
  if (window.location.hash !== hash && window.history?.replaceState) {
    window.history.replaceState(null, '', hash);
  }
}

function showExclusiveSceneEl(activeEl) {
  [els.sceneAtelier, els.sceneLoom, els.scenePatina, els.sceneWardrobe, els.sceneFitting].forEach((el) => {
    const isAct = el === activeEl;
    el.classList.toggle('is-active', isAct);
    el.setAttribute('aria-hidden', String(!isAct));
  });
}

// =========================================================================
// COHESIVE MULTI-FAMILY TRANSITION EXECUTION ENGINE (ATOMIC COMMIT & ROLLBACK)
// =========================================================================
const transitionCtrl = createKoboTransitionController({
  gsap,
  choreographer,
  garments: GARMENTS,
  sceneHashes: SCENE_HASHES,
  state,
  getStage: () => stage,
  getSceneEl,
  getAnimNodes: (el) => el.querySelectorAll('[data-anim]'),
  getRestingCameraPose,
  selectTransitionStrategy,
  prepareSceneMedia,
  commitSceneMedia,
  syncWardrobeCopy,
  renderFitting,
  resetFittingScroll: () => {
    if (els.fittingScroller) els.fittingScroller.scrollTop = 0;
  },
  showExclusiveSceneEl,
  updateChromeForScene,
  onRestoreCommitted: (committedScene) => {
    const spec = resolveSceneMediaSpec(committedScene, committedScene);
    if (els.staticBg && spec.url) els.staticBg.src = spec.url;
  },
  clearStageError: () => {
    if (els.stageError) els.stageError.hidden = true;
  },
  showStageError: (msg) => {
    if (els.stageError) {
      els.stageError.textContent = msg;
      els.stageError.hidden = false;
    }
  },
});

// =========================================================================
// PRESERVED GESTURE-DRIVEN SCENE NAVIGATOR (MODE D -> MODE A HYBRID)
// =========================================================================
const bagModal = createModalController({
  backdropEl: els.bagBg,
  dialogEl: els.bagDrawer,
  initialFocusEl: els.closeBag,
  onClose: () => els.openBag.setAttribute('aria-expanded', 'false'),
});
const measureModal = createModalController({
  backdropEl: els.measureBg,
  dialogEl: els.measureDialog,
  initialFocusEl: els.closeMeasure,
});

function resolveInitialSceneFromHash() {
  const slug = window.location.hash.replace('#', '').toLowerCase();
  const idx = SCENE_HASHES.indexOf(slug);
  return idx >= 0 ? idx : 0;
}

const nav = createCinematicSceneNavigator({
  sceneCount: SCENE_HASHES.length,
  nativeReleaseScene: 6,
  initialScene: resolveInitialSceneFromHash(),
  getNativeScrollEl: () => els.fittingScroller,
  isReducedMotion: isReduced,
  isBlocked: () => bagModal.isOpen() || measureModal.isOpen(),
  onTransition: (ctx) => transitionCtrl.run(ctx),
  onStateChange: (s) => {
    // Always mirror the authoritative last committed scene (never an uncommitted target)
    state.scene = s.currentScene;
    if (!s.isTransitioning) {
      if (s.lastStatus === 'committed') {
        announce(`Viewing ${SCENE_HASHES[s.currentScene]}`);
      } else if (s.lastStatus === 'failed') {
        const failedSlug = SCENE_HASHES[s.failedTargetScene] || 'next view';
        announce(`Unable to load ${failedSlug}. Staying on ${SCENE_HASHES[s.currentScene]}.`);
      }
    }
  },
});

document.querySelectorAll('[data-go-scene]').forEach((btn) =>
  btn.addEventListener('click', () => nav.goTo(Number(btn.dataset.goScene), { source: 'direct' }))
);
document.getElementById('kd-skip-fitting')?.addEventListener('click', (e) => {
  e.preventDefault();
  nav.goTo(6, { source: 'direct' });
});
window.addEventListener('hashchange', () => nav.goTo(resolveInitialSceneFromHash(), { source: 'direct' }));

// =========================================================================
// SCENE 1 (LOOM), SCENE 2 (PATINA), SCENE 6 (FITTING TABLE & BAG)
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
els.loomSurface?.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button')) return;
  stage?.setLoupe(e.clientX / Math.max(1, window.innerWidth), e.clientY / Math.max(1, window.innerHeight));
});

let patinaTween = null;
function applyPatinaPct(pct) {
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  state.patinaPct = clamped;
  els.patinaRange.value = String(clamped);
  if (stage) {
    stage.state.patinaMix = clamped / 100;
    stage.requestRender();
  }
  els.patinaReadout.textContent =
    clamped <= 6 ? 'Day 0 · Raw Loom Starch' : clamped >= 94 ? 'Year 5 · Full Coastal Fade' : `${clamped}% Coastal Fade`;
  els.patinaPresets.forEach((b) =>
    b.classList.toggle('is-active', Math.abs(clamped - Number(b.dataset.patinaSet)) <= 10)
  );
}
els.patinaRange.addEventListener('input', (e) => { patinaTween?.kill(); applyPatinaPct(Number(e.target.value)); });
els.patinaPresets.forEach((btn) =>
  btn.addEventListener('click', () => {
    const targetPct = Number(btn.dataset.patinaSet);
    patinaTween?.kill();
    if (isReduced()) { applyPatinaPct(targetPct); return; }
    const proxy = { v: state.patinaPct };
    patinaTween = gsap.to(proxy, {
      v: targetPct, duration: 0.72, ease: 'power2.inOut',
      onUpdate: () => applyPatinaPct(proxy.v),
    });
  })
);
if (els.patinaSurface) {
  let dragging = false;
  let sx = 0;
  let sy = 0;
  let startVal = 68;
  els.patinaSurface.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, input')) return;
    dragging = true; sx = e.clientX; sy = e.clientY; startVal = state.patinaPct;
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - sx;
    const dy = e.clientY - sy;
    if (Math.abs(dx) > Math.abs(dy) * 1.2 && Math.abs(dx) > 8) {
      patinaTween?.kill();
      applyPatinaPct(startVal + (dx / (window.innerWidth * 0.55)) * 100);
    }
  });
  window.addEventListener('pointerup', () => { dragging = false; });
}

els.wSelectBtn.addEventListener('click', () => {
  const gIdx = Math.max(0, Math.min(GARMENTS.length - 1, state.scene - 3));
  selectGarment(gIdx, { explicit: true });
  nav.goTo(6, { source: 'direct' });
});

// Fitting Table Controls (Fast, Lightweight Masked Garment Switch Inside Fitting Panel!)
const garmentBtns = [];
const sizeBtns = [];
let garmentRoving = null;
let sizeRoving = null;

function initFittingControls() {
  els.garmentsWrap.innerHTML = '';
  GARMENTS.forEach((g, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'kd-g-btn';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(idx === state.selectedIdx));

    const thumb = document.createElement('div');
    thumb.className = 'kd-g-thumb';
    const img = document.createElement('img');
    img.src = g.img;
    img.alt = '';
    img.style.objectPosition = g.thumbPos;
    img.style.transformOrigin = g.thumbPos;
    img.style.transform = `scale(${g.thumbScale})`;
    thumb.appendChild(img);

    const lbl = document.createElement('span');
    lbl.className = 'kd-g-label';
    lbl.textContent = g.shortName;
    const pr = document.createElement('span');
    pr.className = 'kd-g-price kd-num';
    pr.textContent = `$${g.price}`;

    btn.append(thumb, lbl, pr);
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
    btn.className = 'kd-size-btn';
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
  state.selectedIdx = Math.max(0, Math.min(GARMENTS.length - 1, idx));
  if (explicit) state.hasCustomerSelection = true;
  if (state.stageView === 'alt' && !GARMENTS[state.selectedIdx].altViewImg) {
    state.stageView = 'full';
  }
  els.sizeErr.hidden = true;
  renderFitting({ syncStage: true, dir: state.selectedIdx >= prev ? 1 : -1 });
  announce(`Selected ${GARMENTS[state.selectedIdx].title}`);
}

function selectSize(sz) {
  state.size = sz;
  state.hasCustomerSelection = true;
  els.sizeErr.hidden = true;
  renderFitting({ syncStage: false });
  announce(`Selected size ${sz}${isSoldOut(selectedGarment(), sz) ? ', sold out' : ''}`);
}

els.stageViewBtns.forEach((btn) =>
  btn.addEventListener('click', () => {
    const view = btn.dataset.stageView;
    if (view === 'alt' && !selectedGarment().altViewImg) return;
    state.stageView = view;
    renderFitting({ syncStage: true, dir: 1 });
  })
);

function renderFitting({ syncStage = true, dir = 1 } = {}) {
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

  if (syncStage && state.scene === 6) {
    // Fast, crisp GPU masked image reveal for repeated garment clicks inside Fitting Table (no heavy full-screen curtain!)
    pushFittingGarment(state.selectedIdx, {
      view: state.stageView,
      revealMode: 1,
      revealDir: dir,
    }).then((ok) => {
      if (!ok || !stage || state.scene !== 6) return;
      gsap.to(stage.state, {
        shopZoom: state.stageView === 'detail' ? 1.5 : 1.0,
        wardrobeBlend: 1,
        duration: isReduced() ? 0 : 0.62,
        ease: 'power3.inOut',
        onUpdate: () => stage.requestRender(),
      });
    });
  }
}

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
els.unitBtns.forEach((b) => b.addEventListener('click', () => { state.unit = b.dataset.unit; renderMeasurements(); }));

const bagMap = new Map();
let emptyEl = null;
const bagKey = (i) => `${i.id}::${i.size}`;
function showEmpty(html) {
  if (!emptyEl) { emptyEl = document.createElement('p'); emptyEl.className = 'kd-bag-empty'; }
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
  row.className = 'kd-bag-item';
  const thumbWrap = document.createElement('div');
  thumbWrap.className = 'kd-bag-thumb';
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
  meta.className = 'kd-bag-meta';
  meta.textContent = `Size ${item.size} · $${item.price}`;

  const qtyWrap = document.createElement('div');
  qtyWrap.className = 'kd-qty';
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
  lineTotal.className = 'kd-num';
  lineTotal.textContent = `$${item.price * item.qty}`;
  row.append(thumbWrap, info, lineTotal);

  dec.addEventListener('click', () => {
    const idx = state.bag.findIndex((i) => bagKey(i) === key);
    if (idx === -1) return;
    state.bag[idx].qty -= 1;
    if (state.bag[idx].qty <= 0) { state.bag.splice(idx, 1); renderBag({ removedIndex: idx }); }
    else renderBag();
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
    if (!keys.has(k)) { entry.row.remove(); bagMap.delete(k); }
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
    if (!entry) { entry = makeBagRow(item); bagMap.set(k, entry); els.bagBody.appendChild(entry.row); }
    else { entry.qtyEl.textContent = String(item.qty); entry.lineTotal.textContent = `$${item.price * item.qty}`; }
  });
  if (removedIndex !== -1 && state.bag.length > 0) {
    bagMap.get(bagKey(state.bag[Math.min(removedIndex, state.bag.length - 1)]))?.dec?.focus({ preventScroll: true });
  }
}

els.addBagBtn.addEventListener('click', () => {
  const g = selectedGarment();
  if (!state.size) { els.sizeErr.hidden = false; sizeBtns[2]?.focus({ preventScroll: false }); return; }
  if (isSoldOut(g, state.size)) return;
  const existing = state.bag.find((i) => i.id === g.id && i.size === state.size);
  if (existing) existing.qty += 1;
  else {
    state.bag.push({
      id: g.id, shortName: g.shortName, img: g.img,
      thumbPos: g.thumbPos, thumbScale: g.thumbScale, price: g.price, size: state.size, qty: 1,
    });
  }
  renderBag();
  els.openBag.setAttribute('aria-expanded', 'true');
  bagModal.open(els.addBagBtn);
});
els.openBag.addEventListener('click', () => { els.openBag.setAttribute('aria-expanded', 'true'); bagModal.open(els.openBag); });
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
});

els.openMeasure.addEventListener('click', () => measureModal.open(els.openMeasure));
els.footMeasure.addEventListener('click', () => measureModal.open(els.footMeasure));
els.closeMeasure.addEventListener('click', () => measureModal.close());
els.measureBg.addEventListener('click', (e) => { if (e.target === els.measureBg) measureModal.close(); });
els.notifyForm.addEventListener('submit', (e) => { e.preventDefault(); els.notifyDone.hidden = false; });

initFittingControls();
renderFitting({ syncStage: false });
renderMeasurements();
renderBag();
const bootScene = nav.getState().currentScene;
transitionCtrl.run({
  from: bootScene,
  committedScene: bootScene,
  to: bootScene,
  direction: 1,
  durationMs: 0,
  onComplete: () => {},
});
