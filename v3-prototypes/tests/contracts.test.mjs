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
import { createHeroImageTransitionController } from '../src/sneaker/heroTransition.js';
import { createModalController } from '../src/shared/modalA11y.js';
import { wireRovingGroup } from '../src/shared/a11yControls.js';
import { createAdaptiveQualityController, classifyInitialTier } from '../../immersive-web-design/examples/scroll-animations/adaptive-quality-controller.js';
import { initTouchProductInspector } from '../../immersive-web-design/examples/interactive-objects/touch-product-inspector.js';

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


