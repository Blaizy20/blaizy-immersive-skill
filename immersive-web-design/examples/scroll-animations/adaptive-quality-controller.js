/**
 * Adaptive Graphical Quality Governor (v3.3 — Zero Dependencies)
 * Inspired by Zero, Forged, and Aether 1 runtime capability + FPS scaling.
 *
 * - Intended Use Cases: Dynamically routing visual fidelity across `high` / `medium` / `low` /
 *   `reduced` tiers on desktop, tablet, and mobile WITHOUT blindly downgrading phones via UA sniffing.
 * - Required Assets: None (returns actionable tier & budget tokens for 3D, sequences, or imagery).
 * - Implementation Requirements: Pure browser feature detection + optional `recordFrame(dtMs)` hook.
 * - Initialization: `const qual = createAdaptiveQualityController({ onChange })`.
 * - Cleanup: Call `qual.destroy()` to remove live `prefers-reduced-motion` listeners.
 * - Responsive Behavior: Classifies based on real GPU APIs (`WebGPU`/`WebGL2`), memory/CPU hints,
 *   `saveData`, and sustained rolling frame times rather than screen width alone.
 * - Touch Behavior: Neutral; preserves full interactivity while adapting DPR & effect budgets.
 * - Reduced-Motion Behavior: Immediately enters `'reduced'` tier (and tracks mid-session toggles!).
 * - Performance Considerations: Hysteresis window (`minSamples: 45`) prevents flickering up/down.
 * - Fallback Behavior: Safely falls back to `'low'` during SSR or when WebGL/WebGPU is unavailable.
 * - Known Limitations: `navigator.deviceMemory` is Chromium-only; frame-time monitoring covers Safari/Firefox.
 */

export const QUALITY_PRESETS = {
  high: {
    tier: 'high',
    maxDpr: 2,
    useRealtime3D: true,
    useBakedLightingOnly: false,
    usePostProcessing: true,
    particleScale: 1,
    sequenceStride: 1,
  },
  medium: {
    tier: 'medium',
    maxDpr: 1.5,
    useRealtime3D: true,
    useBakedLightingOnly: true,
    usePostProcessing: false,
    particleScale: 0.45,
    sequenceStride: 2,
  },
  low: {
    tier: 'low',
    maxDpr: 1.15,
    useRealtime3D: false,
    useBakedLightingOnly: true,
    usePostProcessing: false,
    particleScale: 0,
    sequenceStride: 3,
  },
  reduced: {
    tier: 'reduced',
    maxDpr: 1.5,
    useRealtime3D: false, // Or static on-demand 3D views only
    useBakedLightingOnly: true,
    usePostProcessing: false,
    particleScale: 0,
    sequenceStride: 0,
  },
};

function detectWebGL2() {
  if (typeof document === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2'));
  } catch {
    return false;
  }
}

export function classifyInitialTier() {
  if (typeof window === 'undefined') return 'low';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'reduced';
  if (navigator.connection?.saveData === true) return 'low';

  const hasWebGPU = 'gpu' in navigator;
  const hasWebGL2 = detectWebGL2();
  if (!hasWebGPU && !hasWebGL2) return 'low';

  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 6; // Default neutral when unsupported (Safari/Firefox)

  if (mem <= 2 || cores <= 2) return 'low';
  if (mem <= 4 || cores <= 4) return 'medium';
  return 'high';
}

export function createAdaptiveQualityController({
  initialTier = null,
  downgradeMs = 28, // Sustained rolling average > 28ms (~35fps) steps tier down cleanly
  minSamples = 45,
  onChange = null,
} = {}) {
  const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
  let tier = initialTier || classifyInitialTier();
  let emaMs = 16.6;
  let sampleCount = 0;

  const setTier = (next) => {
    if (next === tier || !QUALITY_PRESETS[next]) return;
    tier = next;
    sampleCount = 0;
    emaMs = 16.6; // Give the newly applied tier a fresh evaluation window before stepping down again
    onChange?.({ ...QUALITY_PRESETS[tier] });
  };

  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function' && ac) {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    mq?.addEventListener?.(
      'change',
      (e) => {
        setTier(e.matches ? 'reduced' : classifyInitialTier());
      },
      { signal: ac.signal }
    );
  }

  return {
    getProfile: () => ({ ...QUALITY_PRESETS[tier] }),
    getTier: () => tier,
    /**
     * Feed clamped frame delta in milliseconds from your active render loop.
     * Steps `high -> medium -> low` cleanly only under sustained slow rendering.
     */
    recordFrame(dtMs) {
      if (tier === 'reduced' || tier === 'low') return tier;
      const clamped = Math.min(Math.max(dtMs, 4), 100);
      emaMs = emaMs * 0.92 + clamped * 0.08;
      sampleCount++;

      if (sampleCount >= minSamples && emaMs > downgradeMs) {
        if (tier === 'high') setTier('medium');
        else if (tier === 'medium' && emaMs > downgradeMs + 8) setTier('low');
      }
      return tier;
    },
    destroy() {
      ac?.abort();
    },
  };
}
