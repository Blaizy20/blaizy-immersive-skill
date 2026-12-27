/**
 * Pattern 17: Accessible Animated Navigation Drawer + Auto-Hiding Header
 * - Header hides subtly on downward scroll and glides back on upward scroll or focus.
 * - Drawer animates via clip-path + staggered masked links, locks scroll cleanly
 *   (including Lenis), applies `inert` to <main>, closes on Escape, and restores focus.
 */
import gsap from 'gsap';

export function initAnimatedNavigation({
  headerSelector = '.site-header',
  toggleSelector = '[data-nav-toggle]',
  drawerSelector = '.nav-drawer',
  mainSelector = 'main',
  lenis = null,
} = {}) {
  const header = document.querySelector(headerSelector);
  const toggleBtn = document.querySelector(toggleSelector);
  const drawer = document.querySelector(drawerSelector);
  const main = document.querySelector(mainSelector);
  if (!toggleBtn || !drawer) return () => {};

  const links = gsap.utils.toArray('a, button', drawer);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ac = new AbortController();
  let isOpen = false;
  let lastY = window.scrollY;

  // Auto-hide header on downward scroll (always visible on focus-within or drawer open)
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

  const setOpen = (next) => {
    if (isOpen === next) return;
    isOpen = next;
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    drawer.setAttribute('aria-hidden', String(!isOpen));

    if (isOpen) {
      lenis?.stop();
      document.documentElement.style.overflow = 'hidden';
      if (main) main.inert = true;

      if (reduced) {
        gsap.set(drawer, { visibility: 'visible', opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' });
        gsap.set(links, { opacity: 1, y: 0 });
      } else {
        gsap.set(drawer, { visibility: 'visible', opacity: 1 });
        gsap.fromTo(
          drawer,
          { clipPath: 'inset(0% 0% 100% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.52, ease: 'power4.inOut' }
        );
        gsap.fromTo(
          links,
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45, stagger: 0.045, delay: 0.16, ease: 'power3.out' }
        );
      }
      links[0]?.focus?.({ preventScroll: true });
    } else {
      const finishClose = () => {
        gsap.set(drawer, { visibility: 'hidden' });
        if (main) main.inert = false;
        document.documentElement.style.overflow = '';
        lenis?.start();
        toggleBtn.focus({ preventScroll: true });
      };

      if (reduced) {
        finishClose();
      } else {
        // Exit ~30% faster than entry for crisp responsiveness
        gsap.to(drawer, {
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: 0.36,
          ease: 'power3.inOut',
          onComplete: finishClose,
        });
      }
    }
  };

  toggleBtn.addEventListener('click', () => setOpen(!isOpen), { signal: ac.signal });
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape' && isOpen) setOpen(false);
    },
    { signal: ac.signal }
  );

  return () => {
    ac.abort();
    if (main) main.inert = false;
    document.documentElement.style.overflow = '';
  };
}
