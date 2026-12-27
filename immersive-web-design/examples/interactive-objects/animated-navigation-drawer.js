/**
 * Pattern 17: Accessible Animated Navigation Drawer + Auto-Hiding Header (Hardened v3.2)
 * - Cancels interrupted open/close tweens via monotonic transition token so stale
 *   close callbacks can never hide a newly reopened drawer.
 * - Applies `inert` to ALL top-level siblings outside the drawer & restores each
 *   element's exact pre-existing `inert` state and prior `overflow` scroll lock.
 * - Contains Tab focus inside open drawer, closes on Escape, restores focus, and
 *   kills active GSAP animations cleanly on teardown.
 */
import gsap from 'gsap';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function initAnimatedNavigation({
  headerSelector = '.site-header',
  toggleSelector = '[data-nav-toggle]',
  drawerSelector = '.nav-drawer',
  lenis = null,
} = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return () => {};
  const header = document.querySelector(headerSelector);
  const toggleBtn = document.querySelector(toggleSelector);
  const drawer = document.querySelector(drawerSelector);
  if (!toggleBtn || !drawer) return () => {};

  const links = gsap.utils.toArray('a, button', drawer);
  const reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = reducedMQ.matches;
  const ac = new AbortController();

  let isOpen = false;
  let transitionToken = 0;
  let lastY = window.scrollY;
  let savedOverflow = '';
  let savedScrollY = 0;
  let savedInert = [];

  const getFocusables = () =>
    Array.from(drawer.querySelectorAll(FOCUSABLE)).filter((el) => !el.hidden && !el.inert);

  const restoreBackgroundState = () => {
    for (const [el, wasInert] of savedInert) {
      el.inert = wasInert;
    }
    savedInert = [];
    document.documentElement.style.overflow = savedOverflow;
    lenis?.start?.();
    if (Math.abs(window.scrollY - savedScrollY) > 2) {
      window.scrollTo(0, savedScrollY);
    }
  };

  if (header) {
    window.addEventListener(
      'scroll',
      () => {
        const y = window.scrollY;
        const goingDown = y > lastY + 8 && y > 120;
        const goingUp = y < lastY - 6 || y <= 80;
        if (!isOpen && !header.matches(':focus-within')) {
          if (goingDown) header.dataset.hidden = 'true';
          else if (goingUp) delete header.dataset.hidden;
        }
        lastY = y;
      },
      { passive: true, signal: ac.signal }
    );
  }

  reducedMQ.addEventListener(
    'change',
    (e) => {
      reduced = e.matches;
    },
    { signal: ac.signal }
  );

  const setOpen = (next) => {
    if (isOpen === next) return;
    isOpen = next;
    const token = ++transitionToken;

    // Immediately cancel any in-flight open or close tweens before starting next transition
    gsap.killTweensOf(drawer);
    gsap.killTweensOf(links);

    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    drawer.setAttribute('aria-hidden', String(!isOpen));

    if (isOpen) {
      // Save existing overflow & inert states only if not already saved from an interrupted close
      if (!savedInert.length) {
        savedOverflow = document.documentElement.style.overflow;
        savedScrollY = window.scrollY;
        for (const child of Array.from(document.body.children)) {
          if (child === drawer || child.contains(drawer)) continue;
          savedInert.push([child, Boolean(child.inert)]);
          child.inert = true;
        }
      }
      drawer.inert = false;
      lenis?.stop?.();
      document.documentElement.style.overflow = 'hidden';

      if (reduced) {
        gsap.set(drawer, { visibility: 'visible', opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' });
        gsap.set(links, { opacity: 1, y: 0 });
      } else {
        gsap.set(drawer, { visibility: 'visible', opacity: 1 });
        gsap.fromTo(
          drawer,
          { clipPath: 'inset(0% 0% 100% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.48, ease: 'power4.inOut' }
        );
        gsap.fromTo(
          links,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.4, stagger: 0.04, delay: 0.14, ease: 'power3.out' }
        );
      }
      getFocusables()[0]?.focus?.({ preventScroll: true });
    } else {
      const finishClose = () => {
        // Guard against stale close callback firing after drawer was reopened!
        if (token !== transitionToken || isOpen) return;
        gsap.set(drawer, { visibility: 'hidden' });
        drawer.inert = true;
        restoreBackgroundState();
        toggleBtn.focus({ preventScroll: true });
      };

      if (reduced) {
        finishClose();
      } else {
        gsap.to(drawer, {
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: 0.34,
          ease: 'power3.inOut',
          onComplete: finishClose,
        });
      }
    }
  };

  drawer.inert = true;
  toggleBtn.addEventListener('click', () => setOpen(!isOpen), { signal: ac.signal });
  window.addEventListener(
    'keydown',
    (e) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        return;
      }
      if (e.key === 'Tab') {
        const items = getFocusables();
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && (document.activeElement === first || !drawer.contains(document.activeElement))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (document.activeElement === last || !drawer.contains(document.activeElement))) {
          e.preventDefault();
          first.focus();
        }
      }
    },
    { signal: ac.signal }
  );

  return () => {
    transitionToken++;
    ac.abort();
    gsap.killTweensOf(drawer);
    gsap.killTweensOf(links);
    if (savedInert.length) restoreBackgroundState();
    isOpen = false;
  };
}
