/**
 * Complete Accessible Modal / Drawer Containment Controller
 * - Applies `inert` to ALL top-level siblings outside the active modal root
 *   (including headers, footers, sticky bars, skip links, and floating HUDs).
 * - Preserves and restores each element's pre-existing `inert` state and the
 *   document's prior `overflow` style + scroll position + Lenis pause state.
 * - Traps Tab/Shift+Tab inside focusable controls, handles Escape, prevents
 *   competing modals, and restores focus cleanly to the triggering element.
 */

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

let activeModalInstance = null;

function getFocusableElements(container) {
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hidden && !el.closest('[hidden]') && !el.inert && el.offsetParent !== null
  );
}

export function createModalController({
  backdropEl,
  dialogEl,
  initialFocusEl = null,
  onClose = null,
  getLenis = null,
}) {
  let isOpen = false;
  let lastTrigger = null;
  let savedInertStates = [];
  let prevOverflow = '';
  let savedScrollY = 0;

  const trapKeydown = (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    if (e.key !== 'Tab') return;
    const focusables = getFocusableElements(dialogEl);
    if (!focusables.length) {
      e.preventDefault();
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first || !dialogEl.contains(document.activeElement)) {
        e.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last || !dialogEl.contains(document.activeElement)) {
      e.preventDefault();
      first.focus();
    }
  };

  function open(triggerEl) {
    if (isOpen) return;

    // Close any competing open modal cleanly before opening this one
    if (activeModalInstance && activeModalInstance !== controller) {
      activeModalInstance.close({ restoreFocus: false });
    }

    isOpen = true;
    activeModalInstance = controller;
    lastTrigger = triggerEl || document.activeElement;
    savedScrollY = window.scrollY;
    prevOverflow = document.documentElement.style.overflow;

    // Record and apply inert to EVERY top-level sibling outside backdropEl
    savedInertStates = [];
    for (const child of Array.from(document.body.children)) {
      if (child === backdropEl || child.contains(backdropEl)) continue;
      savedInertStates.push([child, Boolean(child.inert)]);
      child.inert = true;
    }

    backdropEl.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    getLenis?.()?.stop?.();
    window.addEventListener('keydown', trapKeydown);

    const target = initialFocusEl || getFocusableElements(dialogEl)[0] || dialogEl;
    if (target && typeof target.focus === 'function') {
      target.focus({ preventScroll: true });
    }
  }

  function close({ restoreFocus = true } = {}) {
    if (!isOpen) return;
    isOpen = false;
    if (activeModalInstance === controller) activeModalInstance = null;

    window.removeEventListener('keydown', trapKeydown);
    backdropEl.hidden = true;

    // Restore each top-level sibling's exact previous inert state
    for (const [el, wasInert] of savedInertStates) {
      el.inert = wasInert;
    }
    savedInertStates = [];

    document.documentElement.style.overflow = prevOverflow;
    getLenis?.()?.start?.();
    if (Math.abs(window.scrollY - savedScrollY) > 2) {
      window.scrollTo(0, savedScrollY);
    }

    if (typeof onClose === 'function') onClose();

    if (restoreFocus && lastTrigger && typeof lastTrigger.focus === 'function' && lastTrigger.isConnected && !lastTrigger.inert) {
      lastTrigger.focus({ preventScroll: true });
    }
  }

  const controller = {
    open,
    close,
    isOpen: () => isOpen,
    destroy() {
      close({ restoreFocus: false });
    },
  };
  return controller;
}
