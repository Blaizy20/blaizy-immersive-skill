/**
 * Layer 2 — Automated Contract & Regression Tests (Node built-in test runner)
 * Run with: node --test v3-prototypes/tests/contracts.test.mjs
 *
 * Provides deterministic, reproducible verification of:
 * 1. Sneaker Hero Image Transition Race Conditions (A -> B -> A, A -> B -> C,
 *    delayed load ordering, 404 failure fallback, reduced motion, repeated selection)
 * 2. Complete Modal A11y Containment (inerts all siblings, preserves prior inert
 *    state, closes competing modals, restores trigger focus)
 * 3. Roving RadioGroup Keyboard Navigation (ArrowRight/Left/Home/End without DOM churn)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import gsap from 'gsap';
import { createHeroImageTransitionController } from '../src/sneaker/heroTransition.js';
import { createModalController } from '../src/shared/modalA11y.js';
import { wireRovingGroup } from '../src/shared/a11yControls.js';
import { createAdaptiveQualityController, classifyInitialTier } from '../../immersive-web-design/examples/scroll-animations/adaptive-quality-controller.js';
import { initTouchProductInspector } from '../../immersive-web-design/examples/interactive-objects/touch-product-inspector.js';
import { resolveChapterTarget, createDiscreteChapterSettler } from '../../immersive-web-design/examples/scroll-animations/discrete-chapter-settler.js';
import {
  resolveTransitionDurationMs,
  createWheelGestureRecognizer,
  createCinematicSceneNavigator,
} from '../../immersive-web-design/examples/scroll-animations/cinematic-scene-navigator.js';
import {
  computeTransitionTimings,
  createTransitionChoreographer,
} from '../../immersive-web-design/examples/page-transitions/scene-transition-choreographer.js';
import { computeStageChoreography } from '../src/clothing-exp/atelierStage.js';
import { createTransitionStage } from '../src/clothing-transitions/transitionStage.js';
import { createKoboTransitionController } from '../src/clothing-transitions/transitionController.js';

function createFakeImg(initialSrc = '/images/a.jpg') {
  const attrs = { src: initialSrc };
  return {
    alt: 'Initial A',
    style: { clipPath: '', opacity: '' },
    get src() { return attrs.src; },
    set src(v) { attrs.src = v; },
    getAttribute(k) { return attrs[k] ?? null; },
    setAttribute(k, v) { attrs[k] = String(v); },
    removeAttribute(k) { delete attrs[k]; },
  };
}

function createDeferred() {
  let resolve, reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

test('Sneaker Hero Transition: rapid A -> B -> A before completion keeps A and rejects stale B commit', async () => {
  const currentImg = createFakeImg('/images/a.jpg');
  const nextImg = createFakeImg('');
  const pendingWipes = [];

  const ctrl = createHeroImageTransitionController({
    currentImg,
    nextImg,
    loadImage: () => Promise.resolve(),
    animateWipe: ({ nextImg: overlay, onComplete }) => {
      let cancelled = false;
      const entry = {
        src: overlay.src,
        fireComplete: () => onComplete(),
        isCancelled: () => cancelled,
      };
      pendingWipes.push(entry);
      return () => { cancelled = true; };
    },
  });

  // 1. Start transition A -> B
  const pB = ctrl.transition('/images/b.jpg', 'Shoe B');
  await Promise.resolve(); // flush loader microtask so wipe starts
  assert.equal(pendingWipes.length, 1);
  assert.equal(ctrl.getState().isTransitioning, true);

  // 2. Rapidly select A again BEFORE B finishes animating
  const pA = ctrl.transition('/images/a.jpg', 'Shoe A');
  await pA;

  // B's animation must be cancelled and overlay reset immediately
  assert.equal(pendingWipes[0].isCancelled(), true);
  assert.equal(nextImg.style.opacity, '0');
  assert.equal(currentImg.src, '/images/a.jpg');
  assert.equal(currentImg.alt, 'Shoe A');

  // 3. Even if B's stale onComplete callback fires late, it MUST NOT overwrite A!
  pendingWipes[0].fireComplete();
  await pB;

  assert.equal(currentImg.src, '/images/a.jpg');
  assert.equal(currentImg.alt, 'Shoe A');
  assert.equal(ctrl.getState().committedSrc, '/images/a.jpg');
});

test('Sneaker Hero Transition: rapid A -> B (slow load) -> C (fast load) commits ONLY C', async () => {
  const currentImg = createFakeImg('/images/a.jpg');
  const nextImg = createFakeImg('');
  const loads = new Map();

  const ctrl = createHeroImageTransitionController({
    currentImg,
    nextImg,
    loadImage: (src) => {
      const d = createDeferred();
      loads.set(src, d);
      return d.promise;
    },
    animateWipe: ({ onComplete }) => {
      onComplete();
      return () => {};
    },
  });

  const pB = ctrl.transition('/images/b.jpg', 'Shoe B');
  const pC = ctrl.transition('/images/c.jpg', 'Shoe C');

  // C finishes loading BEFORE B!
  loads.get('/images/c.jpg').resolve();
  assert.equal(await pC, true);
  assert.equal(currentImg.src, '/images/c.jpg');
  assert.equal(currentImg.alt, 'Shoe C');

  // Now delayed B resolves later -> must be ignored!
  loads.get('/images/b.jpg').resolve();
  assert.equal(await pB, false);
  assert.equal(currentImg.src, '/images/c.jpg');
  assert.equal(currentImg.alt, 'Shoe C');
});

test('Sneaker Hero Transition: broken image URL preserves last valid image and sets error status', async () => {
  const currentImg = createFakeImg('/images/a.jpg');
  const nextImg = createFakeImg('');
  const statusEl = { dataset: {}, textContent: '', hidden: true };

  const ctrl = createHeroImageTransitionController({
    currentImg,
    nextImg,
    statusEl,
    loadImage: () => Promise.reject(new Error('404 Not Found')),
    animateWipe: ({ onComplete }) => { onComplete(); return () => {}; },
  });

  const ok = await ctrl.transition('/images/missing.jpg', 'Missing Finish');
  assert.equal(ok, false);
  assert.equal(currentImg.src, '/images/a.jpg');
  assert.equal(statusEl.dataset.state, 'error');
  assert.equal(statusEl.hidden, false);
});

test('Sneaker Hero Transition: reduced motion skips wipe animation and updates alt + src immediately', async () => {
  const currentImg = createFakeImg('/images/a.jpg');
  const nextImg = createFakeImg('');
  let wipeCalled = false;

  const ctrl = createHeroImageTransitionController({
    currentImg,
    nextImg,
    isReducedMotion: () => true,
    loadImage: () => Promise.resolve(),
    animateWipe: () => { wipeCalled = true; return () => {}; },
  });

  assert.equal(await ctrl.transition('/images/b.jpg', 'Shoe B Reduced'), true);
  assert.equal(wipeCalled, false);
  assert.equal(currentImg.src, '/images/b.jpg');
  assert.equal(currentImg.alt, 'Shoe B Reduced');
});

test('Modal Controller: inerts ALL top-level siblings, preserves pre-existing inert state, and restores trigger focus', () => {
  let focusedEl = null;
  const makeEl = (name, { inert = false, focusable = false } = {}) => ({
    name,
    inert,
    hidden: false,
    isConnected: true,
    offsetParent: {},
    contains: () => false,
    closest: () => null,
    querySelectorAll: () => (focusable ? [closeBtn] : []),
    focus() { focusedEl = this; },
  });

  const triggerBtn = makeEl('openBtn');
  const closeBtn = makeEl('closeBtn');
  const headerEl = makeEl('header');
  const mainEl = makeEl('main');
  const hiddenStickyEl = makeEl('stickyBar', { inert: true }); // already inert before modal opened!
  const modalBackdrop = makeEl('modalBackdrop');
  modalBackdrop.hidden = true;
  const modalDialog = makeEl('modalDialog', { focusable: true });
  modalBackdrop.contains = (el) => el === modalDialog;
  modalDialog.contains = (el) => el === closeBtn;

  const listeners = new Map();
  globalThis.window = {
    scrollY: 120,
    scrollTo() {},
    addEventListener(type, fn) { listeners.set(type, fn); },
    removeEventListener(type) { listeners.delete(type); },
  };
  globalThis.document = {
    activeElement: triggerBtn,
    documentElement: { style: { overflow: '' } },
    body: { children: [headerEl, mainEl, hiddenStickyEl, modalBackdrop] },
  };

  let lenisStopped = false;
  const fakeLenis = {
    stop() { lenisStopped = true; },
    start() { lenisStopped = false; },
  };

  const modal = createModalController({
    backdropEl: modalBackdrop,
    dialogEl: modalDialog,
    initialFocusEl: closeBtn,
    getLenis: () => fakeLenis,
  });

  modal.open(triggerBtn);
  assert.equal(modalBackdrop.hidden, false);
  assert.equal(headerEl.inert, true);
  assert.equal(mainEl.inert, true);
  assert.equal(hiddenStickyEl.inert, true);
  assert.equal(lenisStopped, true);
  assert.equal(focusedEl, closeBtn);

  // Simulate Escape key dismissal
  listeners.get('keydown')({ key: 'Escape', preventDefault() {} });

  assert.equal(modalBackdrop.hidden, true);
  assert.equal(headerEl.inert, false);
  assert.equal(mainEl.inert, false);
  // Pre-existing hidden sticky bar MUST remain inert!
  assert.equal(hiddenStickyEl.inert, true);
  assert.equal(lenisStopped, false);
  assert.equal(focusedEl, triggerBtn);
});

test('Roving RadioGroup: ArrowRight/ArrowLeft/Home/End moves selection & tabindex on stable nodes', () => {
  let active = null;
  const items = [0, 1, 2].map((i) => ({
    id: i,
    tabIndex: -1,
    focus() { active = this; globalThis.document.activeElement = this; },
  }));
  let selected = 0;
  let keyHandler = null;
  const container = {
    addEventListener(_type, fn) { keyHandler = fn; },
  };
  globalThis.document = { activeElement: items[0] };

  const roving = wireRovingGroup({
    container,
    getItems: () => items,
    getSelectedIndex: () => selected,
    onSelect: (idx) => { selected = idx; },
  });

  assert.deepEqual(items.map((x) => x.tabIndex), [0, -1, -1]);
  keyHandler({ key: 'ArrowRight', preventDefault() {} });
  assert.equal(selected, 1);
  assert.equal(active, items[1]);
  assert.deepEqual(items.map((x) => x.tabIndex), [-1, 0, -1]);

  keyHandler({ key: 'End', preventDefault() {} });
  assert.equal(selected, 2);
  assert.equal(active, items[2]);

  keyHandler({ key: 'Home', preventDefault() {} });
  assert.equal(selected, 0);
  assert.equal(active, items[0]);
  roving.destroy();
});

test('Sneaker Hero Transition: repeated selection of same committed variant triggers zero new loads or wipes', async () => {
  const currentImg = createFakeImg('/images/a.jpg');
  const nextImg = createFakeImg('');
  let loadCount = 0;
  let wipeCount = 0;

  const ctrl = createHeroImageTransitionController({
    currentImg,
    nextImg,
    loadImage: () => { loadCount++; return Promise.resolve(); },
    animateWipe: ({ onComplete }) => { wipeCount++; onComplete(); return () => {}; },
  });

  assert.equal(await ctrl.transition('/images/a.jpg', 'Shoe A Updated Alt'), true);
  assert.equal(loadCount, 0);
  assert.equal(wipeCount, 0);
  assert.equal(currentImg.alt, 'Shoe A Updated Alt');
});

test('Sneaker Hero Transition: destroy() mid-flight cancels wipe and blocks late completion commit', async () => {
  const currentImg = createFakeImg('/images/a.jpg');
  const nextImg = createFakeImg('');
  let fireLate = null;
  let cancelled = false;

  const ctrl = createHeroImageTransitionController({
    currentImg,
    nextImg,
    loadImage: () => Promise.resolve(),
    animateWipe: ({ onComplete }) => {
      fireLate = onComplete;
      return () => { cancelled = true; };
    },
  });

  const pending = ctrl.transition('/images/b.jpg', 'Shoe B');
  await Promise.resolve();
  ctrl.destroy();
  assert.equal(cancelled, true);

  fireLate?.();
  assert.equal(await pending, false);
  assert.equal(currentImg.src, '/images/a.jpg');
});

test('Touch Product Inspector: sets pan-y vertical scroll safety, keyboard panning & hotspot parity', () => {
  const listeners = new Map();
  let lastInspect = null;
  const lens = { style: { left: '', top: '', backgroundPosition: '' } };
  const spotAttrs = { 'aria-pressed': 'false' };
  const spotBtn = {
    dataset: { inspectorSpot: 'carbon', x: '44', y: '58', label: 'Carbon Plate' },
    getAttribute: (k) => spotAttrs[k] || null,
    setAttribute: (k, v) => { spotAttrs[k] = String(v); },
    addEventListener(type, fn) { listeners.set(`spot:${type}`, fn); },
  };
  const stageAttrs = {};
  const stage = {
    style: { touchAction: '' },
    tabIndex: -1,
    hasAttribute: (k) => k in stageAttrs,
    querySelector: () => lens,
    querySelectorAll: () => [spotBtn],
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
    addEventListener(type, fn) { listeners.set(`stage:${type}`, fn); },
  };
  const statusEl = { textContent: '' };
  globalThis.window = { matchMedia: () => ({ matches: false }) };
  globalThis.document = {
    querySelector: (sel) => (sel === '[data-inspector-stage]' ? stage : statusEl),
  };

  const cleanup = initTouchProductInspector({
    onInspect: (info) => { lastInspect = info; },
  });

  // Must preserve vertical touch scrolling cleanly
  assert.equal(stage.style.touchAction, 'pan-y');
  assert.equal(stage.tabIndex, 0);

  // Hotspot click moves lens cleanly & updates ARIA pressed + status
  listeners.get('spot:click')();
  assert.equal(lens.style.left, '44.0%');
  assert.equal(lens.style.top, '58.0%');
  assert.equal(spotAttrs['aria-pressed'], 'true');
  assert.equal(statusEl.textContent, 'Carbon Plate');

  // Keyboard arrow key moves lens cleanly
  listeners.get('stage:keydown')({ key: 'ArrowRight', preventDefault() {} });
  assert.equal(lastInspect.xPct, 50);

  cleanup();
});

test('Adaptive Quality Governor: SSR safe and downgrades high -> medium -> low only under sustained slow frames', () => {
  const prevWin = globalThis.window;
  delete globalThis.window;
  assert.equal(classifyInitialTier(), 'low'); // SSR safe without throwing
  globalThis.window = prevWin;

  const changes = [];
  const qual = createAdaptiveQualityController({
    initialTier: 'high',
    downgradeMs: 28,
    minSamples: 10,
    onChange: (profile) => changes.push(profile.tier),
  });

  // Healthy 16ms frames must stay HIGH
  for (let i = 0; i < 15; i++) qual.recordFrame(16);
  assert.equal(qual.getTier(), 'high');

  // Sustained moderately slow frames (~33ms: >28ms, <36ms) step high -> medium and stabilize
  for (let i = 0; i < 40; i++) qual.recordFrame(33);
  assert.equal(qual.getTier(), 'medium');
  // Severe sustained slow frames (~48ms: >36ms) step medium -> low cleanly
  for (let i = 0; i < 40; i++) qual.recordFrame(48);
  assert.equal(qual.getTier(), 'low');
  assert.deepEqual(changes, ['medium', 'low']);
  qual.destroy();
});

test('Discrete Chapter Settler: direction-aware, anti-multi-skip, reverse & fast-flick math', () => {
  // 3 chapters -> resting stops at 0.0, 0.5, 1.0
  // Tiny downward nudge (progress 0.05 = 10% toward stop 1) must settle cleanly back to 0 (no accidental advance!)
  assert.deepEqual(
    resolveChapterTarget({ progress: 0.05, count: 3, direction: 1, velocity: 0.2 }),
    { index: 0, targetProgress: 0 }
  );
  // Deliberate downward scroll past commit threshold (progress 0.14 = 28% toward stop 1) advances cleanly to 1 (never skips to 2!)
  assert.deepEqual(
    resolveChapterTarget({ progress: 0.14, count: 3, direction: 1, velocity: 0.4 }),
    { index: 1, targetProgress: 0.5 }
  );
  // Reverse scroll from stop 2 (progress 0.85 = 30% back toward stop 1) settles cleanly to 1
  assert.deepEqual(
    resolveChapterTarget({ progress: 0.85, count: 3, direction: -1, velocity: -0.4 }),
    { index: 1, targetProgress: 0.5 }
  );
  // Fast flick downward with modest travel commits efficiently to next chapter
  assert.deepEqual(
    resolveChapterTarget({ progress: 0.58, count: 3, direction: 1, velocity: 2.0 }),
    { index: 2, targetProgress: 1 }
  );
});

test('Discrete Chapter Settler: never traps outside interior bounds and cancels immediately on wheel interrupt', async () => {
  const listeners = new Map();
  let scrollY = 0;
  let scrollCalls = [];
  let cancelledCount = 0;

  globalThis.window = {
    scrollY: 0,
    addEventListener(type, fn) { listeners.set(type, fn); },
    removeEventListener(type) { listeners.delete(type); },
  };

  const settler = createDiscreteChapterSettler({
    getRange: () => ({ start: 500, end: 1500 }),
    count: 3,
    getScrollY: () => scrollY,
    idleMs: 25,
    scrollToY: (targetY) => {
      scrollCalls.push(targetY);
      return () => { cancelledCount++; };
    },
  });

  // Scroll outside interior bounds (at 510, within 28px entry buffer) -> MUST NOT snap/trap entry!
  scrollY = 510;
  listeners.get('scroll')?.();
  await new Promise((r) => setTimeout(r, 45));
  assert.equal(scrollCalls.length, 0);

  // Scroll into interior (760 -> progress 0.26 moving down) -> settles to chapter 1 (Y = 1000)
  scrollY = 760;
  listeners.get('scroll')?.();
  await new Promise((r) => setTimeout(r, 45));
  assert.deepEqual(scrollCalls, [1000]);

  // Immediate wheel input while settle is active MUST cancel it instantly
  listeners.get('wheel')?.();
  assert.equal(cancelledCount, 1);

  settler.destroy();
});

test('KŌBO Experimental Spatial Stage: continuous first-scroll dolly, invisible studio swap, patina & fitting transitions', () => {
  const s0 = computeStageChoreography(0.0);
  assert.equal(s0.actIndex, 0);
  assert.equal(s0.heroZoom, 1);
  assert.equal(s0.clothPresence, 0);

  // First scroll (p = 0.08) immediately moves optical camera into jacket cloth!
  const sFirst = computeStageChoreography(0.08);
  assert.ok(sFirst.dollyIn > 0.25 && sFirst.heroZoom > 1.3);

  // Act 02 Loom (p = 0.30): full-bleed macro cloth + active GLSL glass loupe
  const sLoom = computeStageChoreography(0.30);
  assert.equal(sLoom.actIndex, 1);
  assert.equal(sLoom.clothPresence, 1);
  assert.equal(sLoom.loupeWeight, 1);
  assert.equal(sLoom.showWardrobe, 0);

  // Act 03 Patina (p = 0.50): showWardrobe flips invisibly behind clothPresence === 1!
  const sPatina = computeStageChoreography(0.50);
  assert.equal(sPatina.actIndex, 2);
  assert.equal(sPatina.clothPresence, 1);
  assert.equal(sPatina.showWardrobe, 1);
  assert.ok(sPatina.patinaMix > 0.4 && sPatina.patinaMix < 0.7);
  // Manual drag override works inside Act 03
  assert.equal(computeStageChoreography(0.50, { manualPatina: 0.92 }).patinaMix, 0.92);

  // Act 04 Wardrobe (p = 0.70): pulled cleanly back out of cloth onto studio wardrobe (shopShift still 0!)
  const sWardrobe = computeStageChoreography(0.70);
  assert.equal(sWardrobe.actIndex, 3);
  assert.equal(sWardrobe.clothPresence, 0);
  assert.equal(sWardrobe.shopSettle, 0);

  // Act 05 Fitting (p = 0.90): garment settled cleanly beside fitting panel
  const sFit = computeStageChoreography(0.90);
  assert.equal(sFit.actIndex, 4);
  assert.equal(sFit.shopSettle, 1);
});

test('Behavioral Tests A–E: single gesture, strong scroll, slow scroll & trackpad momentum absorption', () => {
  const rec = createWheelGestureRecognizer({ triggerThreshold: 42, idleResetMs: 150 });

  // TEST A: Single mouse wheel notch (100px) triggers ONCE immediately -> calm normal editorial duration (960ms)
  const rA = rec.feed(100, { timestamp: 100 });
  assert.equal(rA.triggered, true);
  assert.equal(rA.direction, 1);
  assert.equal(resolveTransitionDurationMs({ source: 'wheel', intensity: rA.intensity }), 960);

  // TEST C & E: Strong gesture + decaying trackpad momentum tail (85, 62, 45, 28, 12px every 16ms) MUST NOT trigger a 2nd scene!
  const tail = [85, 62, 45, 28, 12, 8];
  tail.forEach((d, idx) => {
    const r = rec.feed(d, { isTransitioning: false, timestamp: 116 + idx * 16 });
    assert.equal(r.triggered, false, `Decaying momentum delta ${d} must be absorbed`);
  });

  // TEST D: After silence gap (>=150ms), slow deliberate ticks (18 + 18 + 14 = 50px >= 42px) trigger cleanly w/ slow duration (1150ms)
  assert.equal(rec.feed(18, { timestamp: 400 }).triggered, false);
  assert.equal(rec.feed(18, { timestamp: 430 }).triggered, false);
  const rSlow = rec.feed(14, { timestamp: 460 });
  assert.equal(rSlow.triggered, true);
  assert.equal(resolveTransitionDurationMs({ source: 'wheel', intensity: rSlow.intensity }), 1150);

  // Fast flick (>= 190px) selects controlled fast duration (760ms)
  rec.reset();
  const rFast = rec.feed(240, { timestamp: 800 });
  assert.equal(rFast.triggered, true);
  assert.equal(resolveTransitionDurationMs({ source: 'wheel', intensity: rFast.intensity }), 760);
});

test('Behavioral Tests F–K: reverse redirect, native scroll release, interactive control isolation, touch & keyboard', () => {
  const transitions = [];
  let activeComplete = null;
  let cancelledCount = 0;
  let reduced = false;
  const scroller = { scrollTop: 0 };

  const nav = createCinematicSceneNavigator({
    sceneCount: 7,
    nativeReleaseScene: 6,
    getNativeScrollEl: () => scroller,
    isReducedMotion: () => reduced,
    target: null,
    onTransition: (ctx) => {
      transitions.push(ctx);
      activeComplete = ctx.onComplete;
      return () => { cancelledCount++; };
    },
  });

  // TEST A & B: One deliberate wheel gesture begins Scene 0 -> 1 and completes independently when finished
  nav._handlers.onWheel({ deltaY: 100, deltaX: 0, deltaMode: 0, target: { tagName: 'DIV' }, preventDefault() {} });
  assert.equal(nav.getState().isTransitioning, true);
  assert.equal(nav.getState().targetScene, 1);

  // TEST G: Deliberate reverse input mid-transition cancels cleanly and redirects smoothly back to Scene 0!
  nav._handlers.onWheel({ deltaY: -60, deltaX: 0, deltaMode: 0, target: { tagName: 'DIV' }, preventDefault() {} });
  assert.equal(cancelledCount, 1);
  assert.equal(nav.getState().targetScene, 0);
  activeComplete();
  assert.equal(nav.getState().currentScene, 0);
  assert.equal(nav.getState().isTransitioning, false);

  // TEST I: Events on interactive controls (slider input / data-gesture-ignore) MUST NEVER trigger scene changes!
  nav._handlers.onWheel({ deltaY: 120, deltaX: 0, deltaMode: 0, target: { tagName: 'INPUT' }, preventDefault() {} });
  assert.equal(nav.getState().currentScene, 0);
  assert.equal(nav.getState().isTransitioning, false);

  // TEST H: Reaching Scene 6 (Fitting Table) releases native scrolling completely!
  nav.goTo(6, { source: 'direct' });
  activeComplete();
  assert.equal(nav.getState().currentScene, 6);
  assert.equal(nav.getState().nativeReleased, true);

  // Inside Fitting Table with scrollTop > 0, upward wheel MUST NOT hijack native scroll!
  scroller.scrollTop = 240;
  let prevented = false;
  nav._handlers.onWheel({
    deltaY: -120,
    deltaX: 0,
    deltaMode: 0,
    target: { tagName: 'DIV' },
    preventDefault() { prevented = true; },
  });
  assert.equal(prevented, false);
  assert.equal(nav.getState().currentScene, 6);

  // At scrollTop === 0, deliberate upward wheel returns smoothly to Scene 5!
  scroller.scrollTop = 0;
  nav._handlers.onWheel({ deltaY: -120, deltaX: 0, deltaMode: 0, target: { tagName: 'DIV' }, preventDefault() {} });
  assert.equal(nav.getState().targetScene, 5);
  activeComplete();
  assert.equal(nav.getState().currentScene, 5);

  // TEST J: Touch vertical swipe advances cleanly; horizontal cloth drag is completely ignored!
  nav._handlers.onTouchStart({ touches: [{ clientX: 100, clientY: 300 }], target: { tagName: 'DIV' } });
  nav._handlers.onTouchEnd({ changedTouches: [{ clientX: 260, clientY: 310 }] }); // horizontal drag -> ignored!
  assert.equal(nav.getState().currentScene, 5);

  nav._handlers.onTouchStart({ touches: [{ clientX: 180, clientY: 200 }], target: { tagName: 'DIV' } });
  nav._handlers.onTouchEnd({ changedTouches: [{ clientX: 184, clientY: 310 }] }); // swipe down -> reverse to Scene 4!
  assert.equal(nav.getState().targetScene, 4);
  activeComplete();
  assert.equal(nav.getState().currentScene, 4);

  // TEST K: Keyboard ArrowDown & Reduced Motion (0ms instant transition!)
  reduced = true;
  nav._handlers.onKeyDown({ key: 'ArrowDown', target: { tagName: 'BODY' }, preventDefault() {} });
  assert.equal(transitions[transitions.length - 1].durationMs, 0);
  activeComplete();
  assert.equal(nav.getState().currentScene, 5);

  nav.destroy();
});

test('Transition Choreographer: crisp timing ratios, mobile shortening, reduced-motion instant swap & cancel safety', async () => {
  // Desktop 960ms weighted timing proportions: ~403ms cover + 45ms brand-pigment breath + ~512ms reveal
  const desk = computeTransitionTimings({ totalMs: 960, isMobile: false, reducedMotion: false });
  assert.equal(desk.enterMs, 403);
  assert.equal(desk.holdMs, 45);
  assert.equal(desk.totalMs, 960);
  assert.ok(desk.incomingStartMs > desk.enterMs + desk.holdMs);

  // Mobile shortens cleanly (0.88x) without sluggish hangs
  const mob = computeTransitionTimings({ totalMs: 960, isMobile: true, reducedMotion: false });
  assert.ok(mob.totalMs < desk.totalMs && mob.totalMs >= 640);

  // Reduced motion collapses completely to 0ms direct swap
  const red = computeTransitionTimings({ totalMs: 700, reducedMotion: true });
  assert.equal(red.totalMs, 0);
  assert.equal(red.enterMs, 0);

  // Rapid replacement / cancel under headless/reduced path invokes ONLY latest completion (no double-queue!)
  let swaps = 0;
  let completes = 0;
  const ch = createTransitionChoreographer({
    gsap: null,
    container: null,
    isReducedMotion: () => true,
  });

  const cancelFirst = ch.run({
    type: 'curtain-wipe',
    color: '#17232E',
    onSwap: () => { swaps++; },
    onComplete: () => { completes++; },
  });
  // Immediately supersede with second transition before microtask resolves
  ch.run({
    type: 'curtain-wipe',
    color: '#75422D',
    onSwap: () => { swaps++; },
    onComplete: () => { completes++; },
  });
  cancelFirst(); // cancelling stale token must NOT cancel the newer active run!

  await new Promise((r) => setTimeout(r, 15));
  assert.equal(swaps, 1); // superseded first run aborts before committing stale onSwap
  assert.equal(completes, 1); // ONLY the latest non-superseded transition completed!
  ch.destroy();
});

test('Directional Curtain Interruption: live GSAP curtain uses pointer-events:none, -2px bleed, and clears cleanly on cancel', () => {
  const createdEls = [];
  const fakeDoc = {
    createElement(tag) {
      const attrs = {};
      const el = {
        tagName: tag.toUpperCase(),
        style: {},
        setAttribute(k, v) { attrs[k] = String(v); },
        getAttribute(k) { return attrs[k]; },
        remove() { el.removed = true; },
      };
      createdEls.push(el);
      return el;
    },
  };
  const fakeContainer = { ownerDocument: fakeDoc, appendChild() {} };

  let killed = 0;
  let swapFn = null;
  let revealFn = null;
  let tlComplete = null;
  const fakeGsap = {
    killTweensOf() {},
    set() {},
    timeline({ onComplete }) {
      tlComplete = onComplete;
      const chain = {
        to() { return chain; },
        fromTo() { return chain; },
        call(fn) {
          if (!swapFn) swapFn = fn;
          else revealFn = fn;
          return chain;
        },
        pause() {},
        resume() {},
        kill() { killed++; },
      };
      return chain;
    },
  };

  let swapped = false;
  let revealed = false;
  const ch = createTransitionChoreographer({
    gsap: fakeGsap,
    container: fakeContainer,
    isReducedMotion: () => false,
    isMobile: () => false,
  });

  const cancelRun = ch.run({
    type: 'curtain-wipe',
    color: '#17232E',
    durationMs: 960,
    onSwap: () => { swapped = true; },
    onRevealStart: () => { revealed = true; },
  });

  assert.equal(createdEls.length, 1);
  const panel = createdEls[0];
  assert.equal(panel.getAttribute('aria-hidden'), 'true');
  assert.equal(panel.style.pointerEvents, 'none');
  assert.equal(panel.style.inset, '-2px');
  assert.equal(panel.style.backgroundColor, '#17232E');
  assert.equal(panel.style.visibility, 'visible');

  // Interrupt mid-curtain before swap/complete -> MUST kill timeline & hide panel so viewport is NEVER stuck covered!
  cancelRun();
  assert.equal(killed, 1);
  assert.equal(panel.style.visibility, 'hidden');

  // Even if stale callbacks fire later, guarded token blocks them
  swapFn?.();
  revealFn?.();
  tlComplete?.();
  assert.equal(swapped, false);
  assert.equal(revealed, false);

  ch.destroy();
  assert.equal(panel.removed, true);
});

test('Interactive 3D / WebGL Fallback: returns null gracefully when WebGL context creation fails or SSR runs', () => {
  const prevWin = globalThis.window;
  delete globalThis.window;
  assert.equal(createTransitionStage({ canvas: null, assets: {} }), null);
  globalThis.window = prevWin || { innerWidth: 1440, innerHeight: 900, devicePixelRatio: 1 };

  // Fake canvas whose getContext throws/returns null (simulating WebGL disabled / hardware blocklist)
  const brokenCanvas = {
    getContext() { return null; },
    addEventListener() {},
    removeEventListener() {},
    style: {},
  };
  const stage = createTransitionStage({
    canvas: brokenCanvas,
    assets: { hero: '/images/a.jpg', raw: '/images/b.jpg', aged: '/images/c.jpg' },
  });
  assert.equal(stage, null);
});

test('Keyboard Accessibility & Interactive Isolation: Home/End/PageUp/PageDown work while button/input controls pass through', () => {
  let activeComplete = null;
  const nav = createCinematicSceneNavigator({
    sceneCount: 7,
    nativeReleaseScene: 6,
    target: null,
    isReducedMotion: () => true,
    onTransition: ({ onComplete }) => { activeComplete = onComplete; },
  });

  // Space on a focused <button> MUST NOT hijack the click!
  let prevented = false;
  nav._handlers.onKeyDown({
    key: ' ',
    target: { tagName: 'BUTTON' },
    preventDefault() { prevented = true; },
  });
  assert.equal(prevented, false);
  assert.equal(nav.getState().currentScene, 0);

  // ArrowDown inside a <input> slider MUST NOT jump scenes!
  nav._handlers.onKeyDown({
    key: 'ArrowDown',
    target: { tagName: 'INPUT' },
    preventDefault() { prevented = true; },
  });
  assert.equal(prevented, false);
  assert.equal(nav.getState().currentScene, 0);

  // End jumps cleanly to final scene (6) & releases native scrolling
  nav._handlers.onKeyDown({ key: 'End', target: { tagName: 'BODY' }, preventDefault() {} });
  activeComplete?.();
  assert.equal(nav.getState().currentScene, 6);
  assert.equal(nav.getState().nativeReleased, true);

  // Home returns cleanly to Scene 0
  nav._handlers.onKeyDown({ key: 'Home', target: { tagName: 'BODY' }, preventDefault() {} });
  activeComplete?.();
  assert.equal(nav.getState().currentScene, 0);
  assert.equal(nav.getState().nativeReleased, false);

  nav.destroy();
});

// ============================================================================
// v4.4.1 REGRESSION SUITE — UNIFIED ASYNC TRANSITION READINESS & RECOVERY
// Uses real GSAP timeline execution in Node with minimal DOM harness objects
// (explicitly simulated DOM + real GSAP wall-clock timing, NOT rendered Chrome)
// ============================================================================

function createChoreographerHarness() {
  const createdEls = [];
  const makeEl = (tag = 'div') => {
    const attrs = {};
    const el = {
      tagName: tag.toUpperCase(),
      style: { visibility: 'hidden', backgroundColor: '', inset: '', clipPath: '', transform: '', opacity: '1' },
      x: 0,
      y: 0,
      xPercent: 0,
      yPercent: 0,
      scale: 1,
      clipPath: '',
      force3D: true,
      clearProps: '',
      removed: false,
      setAttribute(k, v) { attrs[k] = String(v); },
      getAttribute(k) { return attrs[k]; },
      remove() { el.removed = true; },
    };
    createdEls.push(el);
    return el;
  };
  const fakeDoc = { createElement: (tag) => makeEl(tag) };
  const fakeContainer = { ownerDocument: fakeDoc, appendChild() {} };
  const revealTarget = {
    style: { clipPath: '', transform: '' },
    clipPath: '',
    scale: 1,
    clearProps: '',
  };
  return { createdEls, fakeDoc, fakeContainer, revealTarget };
}

test('v4.4.1 Async Transition Readiness (Real GSAP): ALL 6 transition families strictly await 230ms async onSwap before reveal', async () => {
  const families = [
    'curtain-wipe',
    'cover-retract',
    'split-curtain',
    'expanding-rect',
    'staggered-panels',
    'masked-reveal',
  ];

  // Run all 6 families concurrently with real GSAP wall-clock timelines
  await Promise.all(
    families.map((type) => new Promise((resolve, reject) => {
      const { createdEls, fakeContainer, revealTarget } = createChoreographerHarness();
      const ch = createTransitionChoreographer({
        gsap,
        container: fakeContainer,
        isReducedMotion: () => false,
        isMobile: () => false,
      });

      const t0 = performance.now();
      let readyAt = 0;
      let revealAt = 0;
      let swapCount = 0;
      let revealCount = 0;

      ch.run({
        type,
        direction: 1,
        color: '#17232E',
        durationMs: 640,
        revealTarget: type === 'masked-reveal' ? revealTarget : null,
        onSwap: () => new Promise((r) => setTimeout(() => {
          swapCount++;
          readyAt = performance.now() - t0;
          r();
        }, 230)),
        onRevealStart: () => {
          revealCount++;
          revealAt = performance.now() - t0;
        },
        onComplete: (res) => {
          try {
            assert.equal(res.ok, true, `${type}: expected ok=true`);
            assert.equal(swapCount, 1, `${type}: onSwap must run once`);
            assert.equal(revealCount, 1, `${type}: onRevealStart must run once`);
            assert.ok(readyAt >= 200, `${type}: readyAt (${readyAt.toFixed(0)}ms) should reflect 230ms async swap`);
            assert.ok(
              revealAt >= readyAt,
              `${type}: PREMATURE REVEAL! revealAt=${revealAt.toFixed(1)}ms < readyAt=${readyAt.toFixed(1)}ms`
            );
            for (const el of createdEls) {
              assert.equal(el.style.visibility, 'hidden', `${type}: overlay panel must hide cleanly after completion`);
            }
            ch.destroy();
            resolve();
          } catch (err) {
            ch.destroy();
            reject(err);
          }
        },
      });
    }))
  );
});

test('v4.4.1 Sync Swaps, Eager onPrepare Overlap & Delay Exceeding Normal Duration (Real GSAP)', async () => {
  // 1. Immediate synchronous swap on split-curtain & masked-reveal
  for (const type of ['split-curtain', 'masked-reveal']) {
    await new Promise((resolve, reject) => {
      const { createdEls, fakeContainer, revealTarget } = createChoreographerHarness();
      const ch = createTransitionChoreographer({
        gsap,
        container: fakeContainer,
        isReducedMotion: () => false,
        isMobile: () => true,
      });
      const order = [];
      ch.run({
        type,
        color: '#75422D',
        durationMs: 640,
        revealTarget: type === 'masked-reveal' ? revealTarget : null,
        onSwap: () => { order.push('swap'); },
        onRevealStart: () => { order.push('reveal'); },
        onComplete: (res) => {
          try {
            assert.equal(res.ok, true);
            assert.deepEqual(order, ['swap', 'reveal']);
            for (const el of createdEls) assert.equal(el.style.visibility, 'hidden');
            ch.destroy();
            resolve();
          } catch (err) {
            ch.destroy();
            reject(err);
          }
        },
      });
    });
  }

  // 2. Eager onPrepare starts immediately at t=0 AND delay exceeding normal transition duration (720ms > 640ms) holds reveal
  await new Promise((resolve, reject) => {
    const { createdEls, fakeContainer } = createChoreographerHarness();
    const ch = createTransitionChoreographer({
      gsap,
      container: fakeContainer,
      isReducedMotion: () => false,
      isMobile: () => false,
    });

    const t0 = performance.now();
    let prepareStartedAt = -1;
    let receivedPrepared = null;
    let readyAt = 0;
    let revealAt = 0;

    ch.run({
      type: 'expanding-rect',
      color: '#D7CDB9',
      durationMs: 640,
      swapTimeoutMs: 3000,
      onPrepare: ({ signal }) => {
        prepareStartedAt = performance.now() - t0;
        assert.equal(signal.aborted, false);
        return new Promise((r) => setTimeout(() => r('decoded-garment-frame'), 40));
      },
      onSwap: ({ prepared }) => {
        receivedPrepared = prepared;
        return new Promise((r) => setTimeout(() => {
          readyAt = performance.now() - t0;
          r();
        }, 720));
      },
      onRevealStart: () => {
        revealAt = performance.now() - t0;
      },
      onComplete: (res) => {
        try {
          assert.equal(res.ok, true);
          assert.ok(prepareStartedAt >= 0 && prepareStartedAt < 40, `onPrepare must start eagerly at t=0 (started at ${prepareStartedAt}ms)`);
          assert.equal(receivedPrepared, 'decoded-garment-frame');
          assert.ok(readyAt >= 900, `readyAt (${readyAt.toFixed(0)}ms) should include cover + 720ms swap`);
          assert.ok(revealAt >= readyAt, `revealAt (${revealAt.toFixed(0)}ms) must wait for long swap (${readyAt.toFixed(0)}ms)`);
          assert.equal(String(createdEls[0]?.clipPath).includes('NaN'), false, 'expanding-rect clipPath must never contain NaN');
          for (const el of createdEls) assert.equal(el.style.visibility, 'hidden');
          ch.destroy();
          resolve();
        } catch (err) {
          ch.destroy();
          reject(err);
        }
      },
    });
  });
});

test('v4.4.1 Failure & Timeout Recovery: rejected onPrepare/onSwap & timeouts invoke onError while covered, skip reveal, retract cleanly & cause zero unhandled rejections', async () => {
  const unhandled = [];
  const onUnhandled = (err) => unhandled.push(err);
  process.on('unhandledRejection', onUnhandled);

  try {
    // Case A: Async rejection in onSwap on staggered-panels
    await new Promise((resolve, reject) => {
      const { createdEls, fakeContainer } = createChoreographerHarness();
      const ch = createTransitionChoreographer({
        gsap,
        container: fakeContainer,
        isReducedMotion: () => false,
        isMobile: () => false,
      });

      let revealCalled = false;
      let errorInfo = null;
      let panelsVisibleDuringError = false;

      ch.run({
        type: 'staggered-panels',
        color: '#17232E',
        durationMs: 640,
        onSwap: () => new Promise((_, rej) => setTimeout(() => rej(new Error('Image decode failed')), 40)),
        onError: (info) => {
          errorInfo = info;
          panelsVisibleDuringError = createdEls.length === 4 && createdEls.every((el) => el.style.visibility === 'visible');
        },
        onRevealStart: () => { revealCalled = true; },
        onComplete: (res) => {
          try {
            assert.equal(res.ok, false);
            assert.equal(res.reason, 'rejected');
            assert.equal(errorInfo?.reason, 'rejected');
            assert.equal(errorInfo?.phase, 'swap');
            assert.equal(panelsVisibleDuringError, true, 'onError must execute while panels still cover viewport so fallback restoration is concealed');
            assert.equal(revealCalled, false, 'onRevealStart must NEVER fire on failed swap');
            for (const el of createdEls) {
              assert.equal(el.style.visibility, 'hidden', 'viewport must NEVER remain covered after error retraction');
            }
            ch.destroy();
            resolve();
          } catch (err) {
            ch.destroy();
            reject(err);
          }
        },
      });
    });

    // Case B: Async rejection in onPrepare on curtain-wipe (onSwap must NOT run!)
    await new Promise((resolve, reject) => {
      const { createdEls, fakeContainer } = createChoreographerHarness();
      const ch = createTransitionChoreographer({
        gsap,
        container: fakeContainer,
        isReducedMotion: () => false,
        isMobile: () => false,
      });

      let swapCalled = false;
      let revealCalled = false;
      let errorInfo = null;
      let coveredDuringError = false;

      ch.run({
        type: 'curtain-wipe',
        color: '#75422D',
        durationMs: 640,
        onPrepare: () => Promise.reject(new Error('Network 503 during preload')),
        onSwap: () => { swapCalled = true; },
        onError: (info) => {
          errorInfo = info;
          coveredDuringError = createdEls[0]?.style.visibility === 'visible';
        },
        onRevealStart: () => { revealCalled = true; },
        onComplete: (res) => {
          try {
            assert.equal(res.ok, false);
            assert.equal(res.reason, 'rejected');
            assert.equal(errorInfo?.phase, 'prepare');
            assert.equal(coveredDuringError, true);
            assert.equal(swapCalled, false, 'onSwap must NOT run if onPrepare rejected');
            assert.equal(revealCalled, false);
            assert.equal(createdEls[0].style.visibility, 'hidden');
            ch.destroy();
            resolve();
          } catch (err) {
            ch.destroy();
            reject(err);
          }
        },
      });
    });

    // Case C: Timeout exceeding swapTimeoutMs on split-curtain (aborts signal, blocks late mutation, retracts cleanly)
    let lateMutated = false;
    await new Promise((resolve, reject) => {
      const { createdEls, fakeContainer } = createChoreographerHarness();
      const ch = createTransitionChoreographer({
        gsap,
        container: fakeContainer,
        isReducedMotion: () => false,
        isMobile: () => false,
      });

      let swapSignal = null;
      let revealCalled = false;
      let errorInfo = null;
      let coveredDuringError = false;
      let completeCount = 0;

      ch.run({
        type: 'split-curtain',
        color: '#17232E',
        durationMs: 640,
        swapTimeoutMs: 70,
        onSwap: ({ signal }) => {
          swapSignal = signal;
          return new Promise((r) => setTimeout(() => {
            if (!signal.aborted) lateMutated = true;
            r();
          }, 240));
        },
        onError: (info) => {
          errorInfo = info;
          coveredDuringError = createdEls.length === 2 && createdEls.every((el) => el.style.visibility === 'visible');
        },
        onRevealStart: () => { revealCalled = true; },
        onComplete: (res) => {
          completeCount++;
          try {
            assert.equal(res.ok, false);
            assert.equal(res.reason, 'timeout');
            assert.equal(swapSignal?.aborted, true, 'timeout must abort signal to prevent late scene mutation');
            assert.equal(errorInfo?.reason, 'timeout');
            assert.equal(errorInfo?.phase, 'swap');
            assert.equal(coveredDuringError, true);
            assert.equal(revealCalled, false, 'timeout must NOT blindly reveal incomplete scene');
            for (const el of createdEls) assert.equal(el.style.visibility, 'hidden');
            // Wait past the late 240ms timer to confirm zero duplicate callbacks or late mutations
            setTimeout(() => {
              try {
                assert.equal(completeCount, 1);
                assert.equal(revealCalled, false);
                assert.equal(lateMutated, false);
                ch.destroy();
                resolve();
              } catch (e) {
                ch.destroy();
                reject(e);
              }
            }, 220);
          } catch (err) {
            ch.destroy();
            reject(err);
          }
        },
      });
    });

    await new Promise((r) => setTimeout(r, 30));
    assert.equal(unhandled.length, 0, `Expected 0 unhandled rejections, got ${unhandled.length}`);
  } finally {
    process.off('unhandledRejection', onUnhandled);
  }
});

test('v4.4.1 Interruption, Rapid Transitions, Reverse Navigation & Destroy During Async Preparation', async () => {
  const unhandled = [];
  const onUnhandled = (err) => unhandled.push(err);
  process.on('unhandledRejection', onUnhandled);

  try {
    // 1. Cancellation during async preparation + late rejection triggers zero callbacks or unhandled errors
    {
      const { createdEls, fakeContainer } = createChoreographerHarness();
      const ch = createTransitionChoreographer({
        gsap,
        container: fakeContainer,
        isReducedMotion: () => false,
        isMobile: () => false,
      });

      const deferred = createDeferred();
      let prepSignal = null;
      let swapCalled = false;
      let revealCalled = false;
      let completeCalled = false;
      let errorCalled = false;

      const cancelRun = ch.run({
        type: 'curtain-wipe',
        color: '#17232E',
        durationMs: 640,
        onPrepare: ({ signal }) => {
          prepSignal = signal;
          return deferred.promise;
        },
        onSwap: () => { swapCalled = true; },
        onError: () => { errorCalled = true; },
        onRevealStart: () => { revealCalled = true; },
        onComplete: () => { completeCalled = true; },
      });

      await new Promise((r) => setTimeout(r, 30));
      cancelRun();
      assert.equal(prepSignal.aborted, true);
      assert.equal(createdEls[0].style.visibility, 'hidden');

      // Late rejection after cancel must be completely swallowed
      deferred.reject(new Error('Late abort error'));
      await new Promise((r) => setTimeout(r, 40));
      assert.equal(swapCalled, false);
      assert.equal(revealCalled, false);
      assert.equal(completeCalled, false);
      assert.equal(errorCalled, false);
      ch.destroy();
    }

    // 2. Rapid consecutive transitions + reverse navigation during async preparation (ONLY final reverse request wins)
    await new Promise((resolve, reject) => {
      const { createdEls, fakeContainer } = createChoreographerHarness();
      const ch = createTransitionChoreographer({
        gsap,
        container: fakeContainer,
        isReducedMotion: () => false,
        isMobile: () => false,
      });

      const d1 = createDeferred();
      const d2 = createDeferred();
      const signals = [];
      let committedScene = 'initial';
      const reveals = [];
      const completes = [];

      // Transition 1: Forward (+1) to Scene B
      ch.run({
        type: 'split-curtain',
        direction: 1,
        color: '#17232E',
        durationMs: 640,
        onPrepare: ({ signal }) => { signals.push(signal); return d1.promise; },
        onSwap: () => { committedScene = 'B'; },
        onRevealStart: () => { reveals.push('B'); },
        onComplete: (r) => { completes.push({ scene: 'B', ok: r.ok }); },
      });

      // 40ms later: Rapid forward (+1) to Scene C supersedes B
      setTimeout(() => {
        ch.run({
          type: 'expanding-rect',
          direction: 1,
          color: '#75422D',
          durationMs: 640,
          onPrepare: ({ signal }) => { signals.push(signal); return d2.promise; },
          onSwap: () => { committedScene = 'C'; },
          onRevealStart: () => { reveals.push('C'); },
          onComplete: (r) => { completes.push({ scene: 'C', ok: r.ok }); },
        });
      }, 40);

      // 80ms later: Reverse navigation (-1) back to Scene A supersedes C while preparing
      setTimeout(() => {
        const tRev = performance.now();
        let revReadyAt = 0;
        let revRevealAt = 0;

        ch.run({
          type: 'curtain-wipe',
          direction: -1,
          color: '#D7CDB9',
          durationMs: 640,
          onPrepare: ({ signal }) => {
            signals.push(signal);
            return new Promise((r) => setTimeout(() => r('asset-A'), 60));
          },
          onSwap: () => new Promise((r) => setTimeout(() => {
            committedScene = 'A';
            revReadyAt = performance.now() - tRev;
            r();
          }, 80)),
          onRevealStart: () => {
            revRevealAt = performance.now() - tRev;
            reveals.push('A');
          },
          onComplete: (res) => {
            completes.push({ scene: 'A', ok: res.ok });
            try {
              assert.equal(signals[0].aborted, true, 'first superseded transition must be aborted');
              assert.equal(signals[1].aborted, true, 'second superseded transition must be aborted');
              assert.equal(signals[2].aborted, false, 'final reverse transition must stay active');
              assert.equal(committedScene, 'A');
              assert.deepEqual(reveals, ['A']);
              assert.deepEqual(completes, [{ scene: 'A', ok: true }]);
              assert.ok(revRevealAt >= revReadyAt, 'reverse transition must wait for swap readiness');
              for (const el of createdEls) assert.equal(el.style.visibility, 'hidden');
              ch.destroy();
              resolve();
            } catch (err) {
              ch.destroy();
              reject(err);
            }
          },
        });

        // Resolve stale superseded promises AFTER reverse navigation took over
        d1.resolve('stale-B');
        d2.resolve('stale-C');
      }, 80);
    });

    // 3. destroy() while awaiting assets aborts signal, removes DOM panels, and ignores late resolution
    {
      const { createdEls, fakeContainer } = createChoreographerHarness();
      const ch = createTransitionChoreographer({
        gsap,
        container: fakeContainer,
        isReducedMotion: () => false,
        isMobile: () => false,
      });

      const pendingAsset = createDeferred();
      let prepSignal = null;
      let revealCalled = false;
      let completeCalled = false;

      ch.run({
        type: 'staggered-panels',
        color: '#17232E',
        durationMs: 640,
        onPrepare: ({ signal }) => {
          prepSignal = signal;
          return pendingAsset.promise;
        },
        onRevealStart: () => { revealCalled = true; },
        onComplete: () => { completeCalled = true; },
      });

      await new Promise((r) => setTimeout(r, 30));
      ch.destroy();

      assert.equal(prepSignal.aborted, true);
      assert.equal(createdEls.length, 4);
      assert.equal(createdEls.every((el) => el.removed), true, 'destroy() must remove all overlay panels');

      // Calling run() after destroy() is a clean no-op
      let postDestroyRun = false;
      ch.run({ onSwap: () => { postDestroyRun = true; } });

      pendingAsset.resolve('late-after-destroy');
      await new Promise((r) => setTimeout(r, 40));
      assert.equal(revealCalled, false);
      assert.equal(completeCalled, false);
      assert.equal(postDestroyRun, false);
    }

    await new Promise((r) => setTimeout(r, 30));
    assert.equal(unhandled.length, 0, `Expected 0 unhandled rejections, got ${unhandled.length}`);
  } finally {
    process.off('unhandledRejection', onUnhandled);
  }
});

test('v4.4.1 Reduced-Motion Async Readiness & Rejection Safety', async () => {
  const unhandled = [];
  const onUnhandled = (err) => unhandled.push(err);
  process.on('unhandledRejection', onUnhandled);

  try {
    // 1. Reduced-motion still strictly awaits async onPrepare + onSwap before onRevealStart
    await new Promise((resolve, reject) => {
      const ch = createTransitionChoreographer({
        gsap,
        container: null,
        isReducedMotion: () => true,
      });
      const order = [];
      ch.run({
        type: 'split-curtain',
        onPrepare: () => new Promise((r) => setTimeout(() => { order.push('prepare'); r('ok'); }, 30)),
        onSwap: ({ prepared }) => new Promise((r) => setTimeout(() => { order.push(`swap:${prepared}`); r(); }, 40)),
        onRevealStart: () => { order.push('reveal'); },
        onComplete: (res) => {
          try {
            assert.equal(res.ok, true);
            assert.deepEqual(order, ['prepare', 'swap:ok', 'reveal']);
            ch.destroy();
            resolve();
          } catch (err) {
            ch.destroy();
            reject(err);
          }
        },
      });
    });

    // 2. Reduced-motion async rejection fires onError, skips onRevealStart, completes with ok: false
    await new Promise((resolve, reject) => {
      const ch = createTransitionChoreographer({
        gsap,
        container: null,
        isReducedMotion: () => true,
      });
      let revealCalled = false;
      let errorPhase = null;
      ch.run({
        type: 'expanding-rect',
        onSwap: () => Promise.reject(new Error('Reduced-motion swap failure')),
        onError: ({ phase }) => { errorPhase = phase; },
        onRevealStart: () => { revealCalled = true; },
        onComplete: (res) => {
          try {
            assert.equal(res.ok, false);
            assert.equal(res.reason, 'rejected');
            assert.equal(errorPhase, 'swap');
            assert.equal(revealCalled, false);
            ch.destroy();
            resolve();
          } catch (err) {
            ch.destroy();
            reject(err);
          }
        },
      });
    });

    await new Promise((r) => setTimeout(r, 20));
    assert.equal(unhandled.length, 0);
  } finally {
    process.off('unhandledRejection', onUnhandled);
  }
});

// ============================================================================
// v4.4.2 REGRESSION SUITE — ATOMIC TRANSITION COMMIT, FAILURE ROLLBACK &
// PRODUCT / NAVIGATION / URL / A11Y SYNCHRONIZATION (KŌBO + NAVIGATOR + CHOREOGRAPHER)
// ============================================================================

function createKoboIntegrationFixture({
  initialScene = 3,
  swapTimeoutMs = 120,
  reducedMotion = false,
  transitionVariant = 'curtain',
  mediaLoader,
} = {}) {
  const SCENE_HASHES = ['atelier', 'loom', 'patina', 'jacket', 'overshirt', 'knit', 'fitting'];
  const GARMENTS = [
    {
      id: 'selvedge-jacket',
      title: 'Type II Raw Selvedge Chore Jacket',
      price: 340,
      wardrobeImg: '/images/kobo-jacket-indigo.jpg',
      img: '/images/kobo-jacket-indigo.jpg',
      wardrobeDesc: 'Kojima shuttle-loom denim.',
      curtainColor: '#17232E',
      darkWardrobe: false,
    },
    {
      id: 'waxed-overshirt',
      title: 'Dry-Waxed Field Overshirt',
      price: 265,
      wardrobeImg: '/images/kobo-v4-worn-overshirt.jpg',
      img: '/images/kobo-overshirt-rust.jpg',
      wardrobeDesc: 'Dundee dry-waxed cotton twill.',
      curtainColor: '#75422D',
      darkWardrobe: true,
    },
    {
      id: 'fisherman-knit',
      title: 'Heavyweight Fisherman Crewneck',
      price: 220,
      wardrobeImg: '/images/kobo-knit-ecru.jpg',
      img: '/images/kobo-knit-ecru.jpg',
      wardrobeDesc: 'Undyed ecru merino fleece.',
      curtainColor: '#D7CDB9',
      darkWardrobe: false,
    },
  ];

  const makeSceneShell = (id) => ({
    id,
    active: false,
    ariaHidden: 'true',
    animNodes: [{ opacity: 1, y: 0 }],
  });
  const sceneEls = {
    0: makeSceneShell('atelier'),
    1: makeSceneShell('loom'),
    2: makeSceneShell('patina'),
    wardrobe: makeSceneShell('wardrobe'),
    6: makeSceneShell('fitting'),
  };
  const getSceneEl = (idx) => (idx >= 3 && idx <= 5 ? sceneEls.wardrobe : sceneEls[idx]);

  const dom = {
    hash: `#${SCENE_HASHES[initialScene]}`,
    activeRailIndex: initialScene,
    activeRailLabel: `0${initialScene + 1} ${SCENE_HASHES[initialScene].replace(/^\w/, (c) => c.toUpperCase())}`,
    progressScaleX: initialScene / 6,
    visibleTitle: GARMENTS[0].title,
    visibleDesc: GARMENTS[0].wardrobeDesc,
    visiblePrice: `$${GARMENTS[0].price}`,
    activeWardrobeTab: 0,
    staticBgSrc: GARMENTS[0].wardrobeImg,
    stageTextureUrl: GARMENTS[0].wardrobeImg,
    fittingTitle: GARMENTS[0].title,
    fittingPrice: `$${GARMENTS[0].price}`,
    fittingScrollTop: 120,
    liveAnnouncements: [],
    stageErrorHidden: true,
    stageErrorText: '',
  };

  const state = {
    scene: initialScene,
    selectedIdx: 0,
    hasCustomerSelection: false,
    size: null,
    stageView: 'full',
  };

  let cancelledStageLoads = 0;
  const stage = {
    state: {
      heroZoom: 1, dolly: 0, clothPresence: 0, showWardrobe: 1,
      loomZoom: 1.06, wardrobePullout: 1, patinaMix: 0, loupeWeight: 0,
      breathAmp: 0.85, shopShift: 0, shopZoom: 1, wardrobeBlend: 1, revealMode: 0,
    },
    renderCalls: 0,
    requestRender() { this.renderCalls++; },
    cancelPendingWardrobe() { cancelledStageLoads++; },
  };

  const { createdEls, fakeContainer } = createChoreographerHarness();
  const choreographer = createTransitionChoreographer({
    gsap,
    container: fakeContainer,
    isReducedMotion: () => reducedMotion,
    isMobile: () => false,
  });

  const resolveMediaUrl = (to, committedScene) => {
    if (to === 0) return '/images/kobo-jacket-indigo.jpg';
    if (to === 1) return '/images/kobo-denim-raw.jpg';
    if (to === 2) return '/images/kobo-denim-aged.jpg';
    if (to >= 3 && to <= 5) return GARMENTS[to - 3].wardrobeImg;
    const targetIdx = !state.hasCustomerSelection && committedScene >= 3 && committedScene <= 5
      ? committedScene - 3
      : state.selectedIdx;
    return GARMENTS[targetIdx].img;
  };

  const ctrl = createKoboTransitionController({
    gsap,
    choreographer,
    garments: GARMENTS,
    sceneHashes: SCENE_HASHES,
    state,
    swapTimeoutMs,
    getStage: () => stage,
    getSceneEl,
    getAnimNodes: (el) => el.animNodes,
    getRestingCameraPose: (idx) => ({
      heroZoom: idx === 1 || idx === 2 ? 2.5 : 1,
      dolly: idx === 1 || idx === 2 ? 1 : 0,
      clothPresence: idx === 1 || idx === 2 ? 1 : 0,
      showWardrobe: idx >= 2 ? 1 : 0,
      loomZoom: 1.06,
      wardrobePullout: 1,
      patinaMix: idx === 2 ? 0.68 : 0,
      loupeWeight: idx === 1 ? 1 : 0,
      breathAmp: idx === 6 ? 0.35 : 0.85,
      shopShift: idx === 6 ? 1 : 0,
      shopZoom: 1,
    }),
    selectTransitionStrategy: (from, to) => {
      if ((from === 0 && to === 1) || (from === 1 && to === 0)) return { mode: 'continuous-camera' };
      if ((from === 1 && to === 2) || (from === 2 && to === 1)) return { mode: 'material-patina' };
      if ((from >= 3 && from <= 5 && to === 6) || (from === 6 && to >= 3 && to <= 5)) {
        return { mode: 'product-continuity' };
      }
      if (from >= 3 && from <= 5 && to >= 3 && to <= 5 && from !== to) {
        if (transitionVariant === 'masked') return { mode: 'masked-garment', color: GARMENTS[to - 3].curtainColor };
        return {
          mode: transitionVariant === 'retract' ? 'cover-retract' : 'curtain-wipe',
          color: GARMENTS[to - 3].curtainColor,
        };
      }
      return { mode: 'curtain-wipe', color: to >= 3 && to <= 5 ? GARMENTS[to - 3].curtainColor : '#17232E' };
    },
    prepareSceneMedia: ({ to, committedScene, signal }) => {
      const url = resolveMediaUrl(to, committedScene);
      const targetSelectedIdx =
        to === 6 && !state.hasCustomerSelection && committedScene >= 3 && committedScene <= 5
          ? committedScene - 3
          : state.selectedIdx;
      return mediaLoader({ to, committedScene, url, signal, targetSelectedIdx });
    },
    commitSceneMedia: (prepared) => {
      if (!prepared?.url) return;
      dom.staticBgSrc = prepared.url;
      dom.stageTextureUrl = prepared.url;
    },
    syncWardrobeCopy: (gIdx) => {
      const g = GARMENTS[gIdx];
      dom.visibleTitle = g.title;
      dom.visibleDesc = g.wardrobeDesc;
      dom.visiblePrice = `$${g.price}`;
      dom.activeWardrobeTab = gIdx;
    },
    renderFitting: () => {
      const g = GARMENTS[state.selectedIdx];
      dom.fittingTitle = g.title;
      dom.fittingPrice = `$${g.price}`;
    },
    resetFittingScroll: () => { dom.fittingScrollTop = 0; },
    showExclusiveSceneEl: (activeEl) => {
      Object.values(sceneEls).forEach((el) => {
        el.active = el === activeEl;
        el.ariaHidden = String(el !== activeEl);
      });
    },
    updateChromeForScene: (idx) => {
      dom.hash = `#${SCENE_HASHES[idx]}`;
      dom.activeRailIndex = idx;
      dom.activeRailLabel = `0${idx + 1} ${SCENE_HASHES[idx].replace(/^\w/, (c) => c.toUpperCase())}`;
      dom.progressScaleX = idx / 6;
    },
    onRestoreCommitted: (committedScene) => {
      const url = resolveMediaUrl(committedScene, committedScene);
      dom.staticBgSrc = url;
      dom.stageTextureUrl = url;
    },
    clearStageError: () => {
      dom.stageErrorHidden = true;
      dom.stageErrorText = '';
    },
    showStageError: (msg) => {
      dom.stageErrorHidden = false;
      dom.stageErrorText = msg;
    },
  });

  const nav = createCinematicSceneNavigator({
    sceneCount: SCENE_HASHES.length,
    nativeReleaseScene: 6,
    initialScene,
    target: null,
    isReducedMotion: () => reducedMotion,
    onTransition: (ctx) => ctrl.run(ctx),
    onStateChange: (s) => {
      state.scene = s.currentScene;
      if (!s.isTransitioning) {
        if (s.lastStatus === 'committed') {
          dom.liveAnnouncements.push(`Viewing ${SCENE_HASHES[s.currentScene]}`);
        } else if (s.lastStatus === 'failed') {
          const failedSlug = SCENE_HASHES[s.failedTargetScene] || 'next view';
          dom.liveAnnouncements.push(`Unable to load ${failedSlug}. Staying on ${SCENE_HASHES[s.currentScene]}.`);
        }
      }
    },
  });

  // Boot at initialScene
  ctrl.run({ from: initialScene, committedScene: initialScene, to: initialScene, direction: 1, durationMs: 0, onComplete: () => {} });

  return {
    nav,
    ctrl,
    choreographer,
    dom,
    state,
    stage,
    sceneEls,
    createdEls,
    getCancelledStageLoads: () => cancelledStageLoads,
    cleanup() {
      ctrl.destroy();
      choreographer.destroy();
      nav.destroy();
    },
  };
}

test('v4.4.2 Navigator & Choreographer Contract: failed/cancelled transitions never commit destination and resolved false triggers rollback', async () => {
  // 1. Navigator rollback preserves committed scene, nativeReleased, and starts next step from actual committed scene
  let pendingFail = null;
  let pendingComplete = null;
  const nav = createCinematicSceneNavigator({
    sceneCount: 7,
    nativeReleaseScene: 6,
    initialScene: 6,
    target: null,
    onTransition: ({ onComplete, onFail }) => {
      pendingComplete = onComplete;
      pendingFail = onFail;
      return () => {};
    },
  });

  assert.equal(nav.getState().currentScene, 6);
  assert.equal(nav.getState().nativeReleased, true);

  // Navigate out of native-released Fitting Table (6 -> 5) and fail via timeout
  nav.step(-1, { source: 'wheel' });
  assert.equal(nav.getState().isTransitioning, true);
  assert.equal(nav.getState().targetScene, 5);
  assert.equal(nav.getState().nativeReleased, false);

  pendingFail('timeout');
  // Calling onComplete late after failure MUST be ignored (single-settle guard!)
  pendingComplete({ ok: true });

  const afterFail = nav.getState();
  assert.equal(afterFail.currentScene, 6, 'failed transition must keep currentScene=6');
  assert.equal(afterFail.targetScene, 6, 'failed transition must reset targetScene=6');
  assert.equal(afterFail.isTransitioning, false);
  assert.equal(afterFail.nativeReleased, true, 'native scrolling release state must be restored on rollback');
  assert.equal(afterFail.lastStatus, 'failed');
  assert.equal(afterFail.lastReason, 'timeout');
  assert.equal(afterFail.failedTargetScene, 5);

  // Next upward navigation starts from 6 -> 5 again (NOT 4!)
  nav.step(-1, { source: 'wheel' });
  assert.equal(nav.getState().targetScene, 5);
  pendingComplete({ ok: true });
  assert.equal(nav.getState().currentScene, 5);
  assert.equal(nav.getState().lastStatus, 'committed');
  assert.equal(nav.getState().nativeReleased, false);
  nav.destroy();

  // 2. Choreographer treats resolved `false` and `{ ok: false }` identically to rejected promises (never reveals!)
  for (const resolvedFail of [false, { ok: false, reason: 'asset-404' }]) {
    await new Promise((resolve, reject) => {
      const { createdEls, fakeContainer } = createChoreographerHarness();
      const ch = createTransitionChoreographer({
        gsap,
        container: fakeContainer,
        isReducedMotion: () => false,
        isMobile: () => false,
      });
      let errorInfo = null;
      let revealCalled = false;
      ch.run({
        type: 'curtain-wipe',
        durationMs: 640,
        onPrepare: () => Promise.resolve(resolvedFail),
        onError: (info) => { errorInfo = info; },
        onRevealStart: () => { revealCalled = true; },
        onComplete: (res) => {
          try {
            assert.equal(res.ok, false);
            assert.equal(revealCalled, false);
            assert.equal(errorInfo?.phase, 'prepare');
            assert.equal(createdEls[0].style.visibility, 'hidden');
            ch.destroy();
            resolve();
          } catch (e) {
            ch.destroy();
            reject(e);
          }
        },
      });
    });
  }
});

test('v4.4.2 Exact Chromium Scenario: Jacket -> Overshirt timeout preserves ALL Jacket state, blocks late 13s response, scrolls next to Overshirt, and succeeds on retry', async () => {
  let overshirtAttempts = 0;
  let delayedOvershirtSignal = null;
  const lateOvershirtDeferred = createDeferred();

  const fx = createKoboIntegrationFixture({
    initialScene: 3, // Jacket (#jacket, 04 Jacket)
    swapTimeoutMs: 120,
    mediaLoader: ({ to, url, signal, targetSelectedIdx }) => {
      if (to === 4 && url === '/images/kobo-v4-worn-overshirt.jpg') {
        overshirtAttempts++;
        if (overshirtAttempts === 1) {
          // Attempt 1: hangs (simulating 13s delayed response exceeding timeout)
          delayedOvershirtSignal = signal;
          return lateOvershirtDeferred.promise;
        }
        // Attempt 2 (retry): succeeds cleanly!
        return new Promise((r) => setTimeout(() => r({ ok: true, url, targetSelectedIdx }), 35));
      }
      return Promise.resolve({ ok: true, url, targetSelectedIdx });
    },
  });

  try {
    // Wait for initial boot media
    await new Promise((r) => setTimeout(r, 20));
    assert.equal(fx.dom.hash, '#jacket');
    assert.equal(fx.dom.visibleTitle, 'Type II Raw Selvedge Chore Jacket');
    assert.equal(fx.dom.visiblePrice, '$340');

    // Step 1: Navigate Jacket (3) -> Overshirt (4) while overshirt image is delayed past timeout
    fx.nav.step(1, { source: 'wheel' });
    await new Promise((r) => setTimeout(r, 900));

    // Verify FULL rollback consistency across every single UI, nav, URL, media, and a11y surface!
    assert.equal(delayedOvershirtSignal?.aborted, true, 'timed-out overshirt load signal must be aborted');
    assert.equal(fx.nav.getState().currentScene, 3, 'currentScene must remain 3 (Jacket)');
    assert.equal(fx.nav.getState().targetScene, 3, 'targetScene must roll back to 3 (Jacket)');
    assert.equal(fx.nav.getState().isTransitioning, false);
    assert.equal(fx.nav.getState().lastStatus, 'failed');
    assert.equal(fx.state.scene, 3);
    assert.equal(fx.dom.hash, '#jacket');
    assert.equal(fx.dom.activeRailIndex, 3);
    assert.equal(fx.dom.activeRailLabel, '04 Jacket');
    assert.equal(fx.dom.progressScaleX, 3 / 6);
    assert.equal(fx.dom.visibleTitle, 'Type II Raw Selvedge Chore Jacket');
    assert.equal(fx.dom.visiblePrice, '$340');
    assert.equal(fx.dom.activeWardrobeTab, 0);
    assert.equal(fx.dom.staticBgSrc, '/images/kobo-jacket-indigo.jpg');
    assert.equal(fx.dom.stageTextureUrl, '/images/kobo-jacket-indigo.jpg');
    assert.equal(fx.dom.stageErrorHidden, false, 'unavailable-media status must be shown honestly');
    assert.equal(fx.sceneEls.wardrobe.animNodes[0].opacity, 1, 'restored Jacket copy must be visible');
    for (const el of fx.createdEls) {
      assert.equal(el.style.visibility, 'hidden', 'curtain overlay must retract completely');
    }
    const lastAnnouncement = fx.dom.liveAnnouncements[fx.dom.liveAnnouncements.length - 1];
    assert.notEqual(lastAnnouncement, 'Viewing overshirt', 'must NEVER falsely announce Viewing overshirt on timeout');
    assert.match(lastAnnouncement, /Staying on jacket/i);

    // Step 2: Late delayed 13s overshirt image FINALLY resolves after timeout -> MUST NOT overwrite restored Jacket!
    lateOvershirtDeferred.resolve({ ok: true, url: '/images/kobo-v4-worn-overshirt.jpg' });
    await new Promise((r) => setTimeout(r, 60));

    assert.equal(fx.nav.getState().currentScene, 3);
    assert.equal(fx.dom.visibleTitle, 'Type II Raw Selvedge Chore Jacket');
    assert.equal(fx.dom.visiblePrice, '$340');
    assert.equal(fx.dom.staticBgSrc, '/images/kobo-jacket-indigo.jpg');
    assert.equal(fx.dom.stageTextureUrl, '/images/kobo-jacket-indigo.jpg');
    assert.equal(fx.dom.hash, '#jacket');

    // Step 3: Next downward scroll MUST start from committed Scene 3 -> target Scene 4 (Overshirt), NOT Scene 5 (Knit)!
    fx.nav.step(1, { source: 'wheel' });
    assert.equal(fx.nav.getState().targetScene, 4, 'next downward scroll must retry Overshirt (4), never skip to Knit (5)');

    await new Promise((r) => setTimeout(r, 1150));

    // Retry succeeds cleanly and commits ALL Overshirt surfaces consistently!
    assert.equal(fx.nav.getState().currentScene, 4);
    assert.equal(fx.nav.getState().targetScene, 4);
    assert.equal(fx.nav.getState().lastStatus, 'committed');
    assert.equal(fx.state.scene, 4);
    assert.equal(fx.dom.hash, '#overshirt');
    assert.equal(fx.dom.activeRailLabel, '05 Overshirt');
    assert.equal(fx.dom.visibleTitle, 'Dry-Waxed Field Overshirt');
    assert.equal(fx.dom.visiblePrice, '$265');
    assert.equal(fx.dom.activeWardrobeTab, 1);
    assert.equal(fx.dom.staticBgSrc, '/images/kobo-v4-worn-overshirt.jpg');
    assert.equal(fx.dom.stageErrorHidden, true, 'error notice clears once retry succeeds');
    assert.equal(fx.dom.liveAnnouncements[fx.dom.liveAnnouncements.length - 1], 'Viewing overshirt');

    // Step 4: Now next downward scroll advances cleanly from Overshirt (4) -> Knit (5)!
    fx.nav.step(1, { source: 'wheel' });
    assert.equal(fx.nav.getState().targetScene, 5);
  } finally {
    fx.cleanup();
  }
});

test('v4.4.2 Rapid Navigation After Recovery, Customer Selection Protection, Masked & Reduced-Motion Rollback', async () => {
  // 1. Rapid navigation following timeout recovery + customer selection preservation when Fitting transition fails
  let failFitting = true;
  let failOvershirtOnce = true;

  const fx = createKoboIntegrationFixture({
    initialScene: 3,
    swapTimeoutMs: 90,
    mediaLoader: ({ to, url, targetSelectedIdx }) => {
      if (to === 4 && failOvershirtOnce) {
        failOvershirtOnce = false;
        return new Promise(() => {}); // timeout
      }
      if (to === 6 && failFitting) {
        return Promise.reject(new Error('Fitting asset 503'));
      }
      return Promise.resolve({ ok: true, url, targetSelectedIdx });
    },
  });

  try {
    // Customer intentionally chose Knit (idx 2, size M) earlier
    fx.state.selectedIdx = 2;
    fx.state.size = 'M';
    fx.state.hasCustomerSelection = true;

    // Trigger Overshirt timeout at Jacket (3)
    fx.nav.step(1, { source: 'wheel' });
    await new Promise((r) => setTimeout(r, 850));
    assert.equal(fx.nav.getState().currentScene, 3);
    assert.equal(fx.dom.hash, '#jacket');

    // Immediately execute rapid navigation after recovery: jump 3 -> 5 (Knit), then immediately redirect to 2 (Patina)
    fx.nav.goTo(5, { source: 'direct' });
    await new Promise((r) => setTimeout(r, 35));
    fx.nav.goTo(2, { source: 'direct' });
    await new Promise((r) => setTimeout(r, 1150));

    assert.equal(fx.nav.getState().currentScene, 2);
    assert.equal(fx.dom.hash, '#patina');
    assert.equal(fx.dom.activeRailLabel, '03 Patina');
    assert.equal(fx.dom.liveAnnouncements[fx.dom.liveAnnouncements.length - 1], 'Viewing patina');

    // Attempt jump 2 -> 6 (Fitting) while Fitting image fails -> must stay on Patina, keep nativeReleased=false, preserve customer selection!
    fx.nav.goTo(6, { source: 'direct' });
    await new Promise((r) => setTimeout(r, 950));

    assert.equal(fx.nav.getState().currentScene, 2);
    assert.equal(fx.nav.getState().nativeReleased, false);
    assert.equal(fx.dom.hash, '#patina');
    assert.equal(fx.state.selectedIdx, 2, 'customer garment selection must be preserved on failed transition');
    assert.equal(fx.state.size, 'M', 'customer size selection must be preserved on failed transition');
    assert.equal(fx.state.hasCustomerSelection, true);

    // Retry 2 -> 6 after Fitting recovers -> commits Fitting cleanly with nativeReleased=true and preserved selection!
    failFitting = false;
    fx.nav.goTo(6, { source: 'direct' });
    await new Promise((r) => setTimeout(r, 1150));
    assert.equal(fx.nav.getState().currentScene, 6);
    assert.equal(fx.nav.getState().nativeReleased, true);
    assert.equal(fx.dom.hash, '#fitting');
    assert.equal(fx.state.selectedIdx, 2);
    assert.equal(fx.dom.fittingTitle, 'Heavyweight Fisherman Crewneck');
  } finally {
    fx.cleanup();
  }

  // 2. Masked-garment (?transition=masked) AND Reduced-Motion (0ms) rollback consistency
  for (const cfg of [
    { transitionVariant: 'masked', reducedMotion: false },
    { transitionVariant: 'curtain', reducedMotion: true },
  ]) {
    let failFirst = true;
    const fxMode = createKoboIntegrationFixture({
      initialScene: 3,
      swapTimeoutMs: 80,
      transitionVariant: cfg.transitionVariant,
      reducedMotion: cfg.reducedMotion,
      mediaLoader: ({ to, url, targetSelectedIdx }) => {
        if (to === 4 && failFirst) {
          failFirst = false;
          return Promise.resolve(false); // explicit resolved false failure
        }
        return Promise.resolve({ ok: true, url, targetSelectedIdx });
      },
    });
    try {
      fxMode.nav.step(1, { source: 'wheel' });
      await new Promise((r) => setTimeout(r, 120));
      assert.equal(fxMode.nav.getState().currentScene, 3);
      assert.equal(fxMode.dom.hash, '#jacket');
      assert.equal(fxMode.dom.visibleTitle, 'Type II Raw Selvedge Chore Jacket');
      assert.equal(fxMode.dom.visiblePrice, '$340');
      assert.match(fxMode.dom.liveAnnouncements[fxMode.dom.liveAnnouncements.length - 1], /Staying on jacket/i);

      // Retry succeeds immediately
      fxMode.nav.step(1, { source: 'wheel' });
      await new Promise((r) => setTimeout(r, cfg.reducedMotion ? 80 : 1150));
      assert.equal(fxMode.nav.getState().currentScene, 4);
      assert.equal(fxMode.dom.hash, '#overshirt');
      assert.equal(fxMode.dom.visibleTitle, 'Dry-Waxed Field Overshirt');
      assert.equal(fxMode.dom.visiblePrice, '$265');
    } finally {
      fxMode.cleanup();
    }
  }
});


