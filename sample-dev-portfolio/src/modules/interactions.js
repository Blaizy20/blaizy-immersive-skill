/**
 * Interactive UI Systems:
 * - Magnetic Buttons (Pattern 08)
 * - Contextual Companion Cursor keeping native pointer visible (Pattern 09)
 * - Direction-Aware Hover Overlays on Work Plates (Pattern 33)
 * - Auto-Hiding Header + Accessible Curtain Drawer with `inert` & Escape (Pattern 17)
 * - Shared-Element View Transitions Case-Study Modal (Pattern 34)
 * - Interactive Easing Sandbox inside Craft Lab Panel 01
 */
import gsap from 'gsap';
import { PROJECTS } from '../data/projects.js';

export function initInteractions({ lenis = null } = {}) {
  const cleanups = [];
  const ac = new AbortController();
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const announcer = document.querySelector('[data-live-announcer]');
  const mainEl = document.querySelector('main');

  // -------------------------------------------------------------------------
  // 1. Magnetic Buttons (Fine-pointer + Non-reduced-motion only)
  // -------------------------------------------------------------------------
  if (finePointer && !reduced) {
    document.querySelectorAll('[data-magnetic]').forEach((btn) => {
      const inner = btn.querySelector('[data-magnetic-inner]') || btn.firstElementChild;
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.42, ease: 'power3.out' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.42, ease: 'power3.out' });
      const ixTo = inner ? gsap.quickTo(inner, 'x', { duration: 0.32, ease: 'power3.out' }) : null;
      const iyTo = inner ? gsap.quickTo(inner, 'y', { duration: 0.32, ease: 'power3.out' }) : null;
      let rect = null;

      btn.addEventListener('pointerenter', () => { rect = btn.getBoundingClientRect(); }, { signal: ac.signal });
      btn.addEventListener(
        'pointermove',
        (e) => {
          if (!rect) rect = btn.getBoundingClientRect();
          const dx = e.clientX - (rect.left + rect.width / 2);
          const dy = e.clientY - (rect.top + rect.height / 2);
          const tx = gsap.utils.clamp(-12, 12, dx * 0.26);
          const ty = gsap.utils.clamp(-12, 12, dy * 0.26);
          xTo(tx);
          yTo(ty);
          ixTo?.(tx * 0.42);
          iyTo?.(ty * 0.42);
        },
        { signal: ac.signal }
      );
      btn.addEventListener(
        'pointerleave',
        () => {
          rect = null;
          gsap.to(btn, { x: 0, y: 0, duration: 0.55, ease: 'power3.out', overwrite: 'auto' });
          if (inner) gsap.to(inner, { x: 0, y: 0, duration: 0.45, ease: 'power3.out', overwrite: 'auto' });
        },
        { signal: ac.signal }
      );
    });
  }

  // -------------------------------------------------------------------------
  // 2. Contextual Companion Cursor (Idle-pausing rAF, native cursor preserved)
  // -------------------------------------------------------------------------
  if (finePointer && !reduced) {
    const cursor = document.createElement('div');
    cursor.className = 'companion-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    const lbl = document.createElement('span');
    lbl.className = 'companion-cursor__label';
    cursor.appendChild(lbl);
    document.body.appendChild(cursor);

    let tx = -100, ty = -100, cx = -100, cy = -100, rafId = 0, running = false;

    const tick = () => {
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;
      cursor.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%)`;
      if (Math.hypot(tx - cx, ty - cy) > 0.12) {
        rafId = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    window.addEventListener(
      'pointermove',
      (e) => {
        tx = e.clientX;
        ty = e.clientY;
        cursor.style.opacity = '1';
        if (!running) {
          running = true;
          rafId = requestAnimationFrame(tick);
        }
      },
      { passive: true, signal: ac.signal }
    );

    document.addEventListener(
      'pointerover',
      (e) => {
        const hit = e.target.closest?.('[data-cursor]');
        if (hit) {
          lbl.textContent = hit.getAttribute('data-cursor') || '';
          cursor.dataset.state = 'label';
        } else {
          lbl.textContent = '';
          delete cursor.dataset.state;
        }
      },
      { signal: ac.signal }
    );

    document.addEventListener('pointerleave', () => { cursor.style.opacity = '0'; }, { signal: ac.signal });
    cleanups.push(() => {
      cancelAnimationFrame(rafId);
      cursor.remove();
    });
  }

  // -------------------------------------------------------------------------
  // 3. Direction-Aware Hover Overlays on Work Plates (Pattern 33)
  // -------------------------------------------------------------------------
  if (finePointer && !reduced) {
    const edgeCoords = {
      top: { xPercent: 0, yPercent: -102 },
      bottom: { xPercent: 0, yPercent: 102 },
      left: { xPercent: -102, yPercent: 0 },
      right: { xPercent: 102, yPercent: 0 },
    };

    const getEdge = (e, el) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * (r.height > r.width ? r.width / r.height : 1);
      const y = (e.clientY - r.top - r.height / 2) * (r.width > r.height ? r.height / r.width : 1);
      return ['top', 'right', 'bottom', 'left'][Math.round((Math.atan2(y, x) * (180 / Math.PI) + 180) / 90 + 3) % 4];
    };

    document.querySelectorAll('.work-plate').forEach((plate) => {
      const veil = plate.querySelector('.work-plate-veil');
      if (!veil) return;

      gsap.set(veil, { yPercent: 102, xPercent: 0, autoAlpha: 0 });

      plate.addEventListener(
        'pointerenter',
        (e) => {
          const from = edgeCoords[getEdge(e, plate)];
          gsap.fromTo(
            veil,
            { ...from, autoAlpha: 1 },
            { xPercent: 0, yPercent: 0, autoAlpha: 1, duration: 0.34, ease: 'power3.out', overwrite: true }
          );
        },
        { signal: ac.signal }
      );
      plate.addEventListener(
        'pointerleave',
        (e) => {
          const to = edgeCoords[getEdge(e, plate)];
          gsap.to(veil, {
            ...to,
            duration: 0.25,
            ease: 'power2.inOut',
            overwrite: true,
            onComplete: () => gsap.set(veil, { autoAlpha: 0 }),
          });
        },
        { signal: ac.signal }
      );
    });
  }

  // -------------------------------------------------------------------------
  // 4. Auto-Hiding Header & Accessible Full-Screen Curtain Drawer (Pattern 17)
  // -------------------------------------------------------------------------
  const header = document.querySelector('.site-header');
  const toggleBtn = document.querySelector('[data-nav-toggle]');
  const closeBtn = document.querySelector('[data-nav-close]');
  const drawer = document.querySelector('#site-drawer');
  let drawerOpen = false;
  let lastY = window.scrollY;

  if (header) {
    window.addEventListener(
      'scroll',
      () => {
        const y = window.scrollY;
        if (!drawerOpen && !header.matches(':focus-within')) {
          if (y > lastY + 8 && y > 130) header.dataset.hidden = 'true';
          else if (y < lastY - 6 || y <= 80) delete header.dataset.hidden;
        }
        lastY = y;
      },
      { passive: true, signal: ac.signal }
    );
  }

  const setDrawer = (next) => {
    if (!drawer || drawerOpen === next) return;
    drawerOpen = next;
    toggleBtn?.setAttribute('aria-expanded', String(drawerOpen));
    drawer.setAttribute('aria-hidden', String(!drawerOpen));
    const links = drawer.querySelectorAll('.nav-drawer-links a');

    if (drawerOpen) {
      lenis?.stop();
      if (mainEl) mainEl.inert = true;
      if (reduced) {
        gsap.set(drawer, { visibility: 'visible', opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' });
      } else {
        gsap.set(drawer, { visibility: 'visible', opacity: 1 });
        gsap.fromTo(drawer, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.5, ease: 'power4.inOut' });
        gsap.fromTo(links, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.045, delay: 0.14, ease: 'power3.out' });
      }
      closeBtn?.focus({ preventScroll: true });
    } else {
      const done = () => {
        gsap.set(drawer, { visibility: 'hidden' });
        if (mainEl) mainEl.inert = false;
        lenis?.start();
        toggleBtn?.focus({ preventScroll: true });
      };
      if (reduced) done();
      else gsap.to(drawer, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.35, ease: 'power3.inOut', onComplete: done });
    }
  };

  toggleBtn?.addEventListener('click', () => setDrawer(!drawerOpen), { signal: ac.signal });
  closeBtn?.addEventListener('click', () => setDrawer(false), { signal: ac.signal });
  drawer?.querySelectorAll('[data-drawer-link]').forEach((a) => {
    a.addEventListener('click', () => setDrawer(false), { signal: ac.signal });
  });

  // -------------------------------------------------------------------------
  // 5. Shared-Element View Transitions Case-Study Modal (Pattern 34)
  // -------------------------------------------------------------------------
  const modalBackdrop = document.querySelector('#case-modal-backdrop');
  const modalClose = document.querySelector('#case-modal-close');
  const modalArt = document.querySelector('#case-modal-art');
  let activeTriggerEl = null;

  const populateModal = (proj) => {
    document.querySelector('#case-modal-index').textContent = `CASE STUDY ${proj.index} // ${proj.categoryLabel.toUpperCase()}`;
    document.querySelector('#case-modal-title').textContent = proj.title;
    document.querySelector('#case-modal-summary').textContent = proj.summary;
    document.querySelector('#case-modal-challenge').textContent = proj.challenge;
    document.querySelector('#case-modal-arch').textContent = proj.architecture;
    document.querySelector('#case-modal-role').textContent = proj.role;
    document.querySelector('#case-modal-year').textContent = proj.year;
    document.querySelector('#case-modal-metrics').textContent = proj.metrics;
    document.querySelector('#case-modal-stack').textContent = proj.stack;
    modalArt.style.background = proj.modalBg || '#14161a';
    modalArt.innerHTML = proj.artworkSvg;
    modalBackdrop.querySelector('.case-modal').scrollTop = 0;
  };

  const openModal = async (projectId, sourceEl) => {
    const proj = PROJECTS.find((p) => p.id === projectId);
    if (!proj || !modalBackdrop) return;
    activeTriggerEl = sourceEl;

    const showDom = () => {
      populateModal(proj);
      modalBackdrop.hidden = false;
      document.documentElement.style.overflow = 'hidden';
      lenis?.stop();
      if (mainEl) mainEl.inert = true;
    };

    const vtSupported = typeof document.startViewTransition === 'function' && !reduced;
    if (vtSupported && sourceEl) {
      sourceEl.style.viewTransitionName = 'case-hero-plate';
      const vt = document.startViewTransition(() => {
        sourceEl.style.viewTransitionName = '';
        showDom();
        modalArt.style.viewTransitionName = 'case-hero-plate';
      });
      await vt.finished.catch(() => {});
      modalArt.style.viewTransitionName = '';
    } else {
      showDom();
    }

    modalClose?.focus({ preventScroll: true });
    if (announcer) announcer.textContent = `Opened case study: ${proj.title}`;
  };

  const closeModal = async () => {
    if (!modalBackdrop || modalBackdrop.hidden) return;

    const hideDom = () => {
      modalBackdrop.hidden = true;
      document.documentElement.style.overflow = '';
      if (mainEl) mainEl.inert = false;
      lenis?.start();
    };

    const vtSupported = typeof document.startViewTransition === 'function' && !reduced;
    if (vtSupported && activeTriggerEl) {
      modalArt.style.viewTransitionName = 'case-hero-plate';
      const vt = document.startViewTransition(() => {
        modalArt.style.viewTransitionName = '';
        hideDom();
        activeTriggerEl.style.viewTransitionName = 'case-hero-plate';
      });
      await vt.finished.catch(() => {});
      activeTriggerEl.style.viewTransitionName = '';
    } else {
      hideDom();
    }

    activeTriggerEl?.focus({ preventScroll: true });
    activeTriggerEl = null;
  };

  document.addEventListener(
    'click',
    (e) => {
      const trigger = e.target.closest?.('[data-open-case]');
      if (trigger) {
        const card = trigger.closest('.work-card');
        const plate = card?.querySelector('.work-plate');
        openModal(trigger.dataset.openCase, plate || trigger);
      }
    },
    { signal: ac.signal }
  );

  modalClose?.addEventListener('click', closeModal, { signal: ac.signal });
  modalBackdrop?.addEventListener(
    'click',
    (e) => {
      if (e.target === modalBackdrop) closeModal();
    },
    { signal: ac.signal }
  );

  window.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape') {
        if (modalBackdrop && !modalBackdrop.hidden) closeModal();
        else if (drawerOpen) setDrawer(false);
      }
    },
    { signal: ac.signal }
  );

  // -------------------------------------------------------------------------
  // 6. Craft Lab Panel 01 Interactive Easing Sandbox
  // -------------------------------------------------------------------------
  const puck = document.querySelector('[data-curve-puck]');
  const curveBtns = Array.from(document.querySelectorAll('[data-curve]'));
  let puckEnd = false;

  curveBtns.forEach((btn) => {
    btn.addEventListener(
      'click',
      () => {
        curveBtns.forEach((b) => (b.dataset.active = String(b === btn)));
        if (!puck) return;
        const trackWidth = puck.parentElement.clientWidth - puck.offsetWidth - 18;
        puckEnd = !puckEnd;
        gsap.to(puck, {
          x: puckEnd ? trackWidth : 0,
          duration: reduced ? 0.01 : 0.95,
          ease: btn.dataset.curve || 'power4.out',
          overwrite: true,
        });
      },
      { signal: ac.signal }
    );
  });

  return () => {
    ac.abort();
    cleanups.forEach((fn) => fn());
    if (mainEl) mainEl.inert = false;
  };
}
