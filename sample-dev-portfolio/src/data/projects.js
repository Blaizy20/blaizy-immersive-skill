/**
 * Case-study data & bespoke high-DPI architectural SVG plates for Alex Rivera's
 * 4 featured projects (same 4 projects as before.html, elevated with real
 * technical substance and distinct editorial visual identity).
 */
export const PROJECTS = [
  {
    id: 'kinetix',
    index: '01',
    title: 'Kinetix Motion Engine',
    category: 'systems',
    categoryLabel: 'Interactive Systems',
    year: '2026',
    role: 'Principal Frontend Architect',
    summary:
      'A sub-millisecond spring and timeline orchestration engine powering scroll-driven product launches across 14 global flagship sites.',
    challenge:
      'Existing animation stacks suffered frame drift whenever Lenis smooth scroll, DOM pinning, and WebGL render passes ran competing requestAnimationFrame loops on 120Hz displays.',
    architecture:
      'Built a deterministic single-rAF scheduler with priority buckets (-1 scroll, 0 DOM timelines, +1 WebGL draw), compositor-only transform batching, and automatic prefers-reduced-motion degradation.',
    metrics: '0.4ms frame overhead · 120fps locked · 4.8 KB gzip',
    stack: 'TypeScript, WebGL, GSAP ScrollTrigger, WAAPI',
    modalBg: '#14161A',
    artworkSvg: `
      <svg viewBox="0 0 800 550" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Kinetix Motion Engine kinetic wave geometry plate" style="width:100%;height:100%">
        <rect width="800" height="550" fill="#14161A"/>
        <g stroke="rgba(243,239,230,0.08)" stroke-width="1">
          <line x1="0" y1="110" x2="800" y2="110"/><line x1="0" y1="220" x2="800" y2="220"/>
          <line x1="0" y1="330" x2="800" y2="330"/><line x1="0" y1="440" x2="800" y2="440"/>
          <line x1="160" y1="0" x2="160" y2="550"/><line x1="320" y1="0" x2="320" y2="550"/>
          <line x1="480" y1="0" x2="480" y2="550"/><line x1="640" y1="0" x2="640" y2="550"/>
        </g>
        <path d="M40 430 C 190 430, 210 120, 400 120 C 590 120, 610 430, 760 430" fill="none" stroke="#F3EFE6" stroke-width="2.5"/>
        <path d="M40 430 C 170 430, 230 185, 400 185 C 570 185, 630 430, 760 430" fill="none" stroke="rgba(243,239,230,0.35)" stroke-width="1.5" stroke-dasharray="6 6"/>
        <path d="M40 430 C 230 430, 240 265, 400 265 C 560 265, 570 430, 760 430" fill="none" stroke="#D83A1E" stroke-width="3"/>
        <circle cx="400" cy="120" r="8" fill="#F3EFE6"/>
        <circle cx="400" cy="265" r="9" fill="#D83A1E"/>
        <line x1="400" y1="120" x2="400" y2="470" stroke="rgba(216,58,30,0.55)" stroke-width="1"/>
        <text x="54" y="68" fill="#A29D95" font-family="monospace" font-size="14" letter-spacing="2">FIG 01 // SINGLE-RAF SPRING SOLVER</text>
        <text x="54" y="505" fill="#F3EFE6" font-family="monospace" font-size="13">T = 0.004ms  ·  DAMPING = 24.0  ·  STIFFNESS = 220</text>
      </svg>
    `,
  },
  {
    id: 'solstice',
    index: '02',
    title: 'Solstice Spatial Studio',
    category: 'graphics',
    categoryLabel: '3D & Graphics',
    year: '2025',
    role: 'Creative Graphics Engineer',
    summary:
      'Browser-based 3D acoustics visualizer and industrial studio monitor configurator engineered for an independent Berlin audio lab.',
    challenge:
      'Heavy CAD assemblies (>38 MB) stalled Safari on mobile while shoppers attempted to inspect internal acoustic chambers and brushed-aluminum finishes.',
    architecture:
      'Compressed GLB pipeline via Draco + KTX2 (2.4 MB total), engineered scroll-driven exploded chamber assembly with HTML projected callouts, ACESFilmic studio IBL lighting, and DPR-capped off-screen pausing.',
    metrics: '93% payload reduction · 60fps iOS · +34% dwell time',
    stack: 'Three.js, GLSL, WebAudio API, Draco/KTX2',
    modalBg: '#181614',
    artworkSvg: `
      <svg viewBox="0 0 800 550" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Solstice Spatial Studio acoustic geometry plate" style="width:100%;height:100%">
        <rect width="800" height="550" fill="#181614"/>
        <g transform="translate(400,275)">
          <circle r="210" fill="none" stroke="rgba(243,239,230,0.12)" stroke-width="1"/>
          <circle r="165" fill="none" stroke="rgba(243,239,230,0.22)" stroke-width="1"/>
          <circle r="120" fill="none" stroke="rgba(243,239,230,0.45)" stroke-width="1.5"/>
          <circle r="72" fill="#23201C" stroke="#F3EFE6" stroke-width="2"/>
          <circle r="24" fill="#D83A1E"/>
          <line x1="-260" y1="0" x2="260" y2="0" stroke="rgba(243,239,230,0.15)" stroke-width="1"/>
          <line x1="0" y1="-220" x2="0" y2="220" stroke="rgba(243,239,230,0.15)" stroke-width="1"/>
          <rect x="-150" y="-150" width="300" height="300" fill="none" stroke="rgba(216,58,30,0.35)" stroke-width="1" stroke-dasharray="4 6"/>
        </g>
        <text x="52" y="64" fill="#A29D95" font-family="monospace" font-size="14" letter-spacing="2">FIG 02 // ACOUSTIC WAVEGUIDE CUTAWAY</text>
        <text x="52" y="505" fill="#F3EFE6" font-family="monospace" font-size="13">GLB DRACO 2.4MB  ·  ACES FILMIC  ·  BERLIN LAB</text>
      </svg>
    `,
  },
  {
    id: 'monolith',
    index: '03',
    title: 'Monolith Design System',
    category: 'design-eng',
    categoryLabel: 'Design Engineering',
    year: '2025',
    role: 'Staff Design Systems Engineer',
    summary:
      'Token-driven UI architecture and multi-brand component kit serving 40+ product teams with automated WCAG AA contrast and zero-CLS motion tokens.',
    challenge:
      'Disparate teams shipped inconsistent hover/modal physics and inaccessible custom dropdowns, creating bloated bundles and fragmented product craft.',
    architecture:
      'Architected semantic OKLCH token layers, CSS Scroll-Driven progressive reveals, native View Transitions state morphs, and strict keyboard/focus-trap primitives verified with Playwright + Axe.',
    metrics: '0 WCAG AA regressions · -42% CSS bundle · 40+ teams',
    stack: 'React, CSS Custom Properties, OKLCH, Playwright Axe',
    modalBg: '#EBE5D8',
    artworkSvg: `
      <svg viewBox="0 0 800 550" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Monolith Design System architectural typographic grid plate" style="width:100%;height:100%">
        <rect width="800" height="550" fill="#EBE5D8"/>
        <rect x="52" y="90" width="210" height="370" fill="#111110"/>
        <rect x="282" y="90" width="210" height="175" fill="#FAF8F3" stroke="#111110" stroke-width="1.5"/>
        <rect x="282" y="285" width="210" height="175" fill="#D83A1E"/>
        <rect x="512" y="90" width="236" height="370" fill="#FAF8F3" stroke="#111110" stroke-width="1.5"/>
        <text x="74" y="155" fill="#F3EFE6" font-family="sans-serif" font-weight="800" font-size="68">Aa</text>
        <text x="74" y="432" fill="#A29D95" font-family="monospace" font-size="13">OKLCH / 14.8:1</text>
        <text x="304" y="142" fill="#111110" font-family="monospace" font-size="13">01 / TOKENS</text>
        <text x="304" y="232" fill="#57534D" font-family="monospace" font-size="12">clamp(1rem, 2vw, 2rem)</text>
        <text x="304" y="430" fill="#FAF8F3" font-family="monospace" font-size="13">SIGNAL #D83A1E</text>
        <g stroke="#111110" stroke-opacity="0.2" stroke-width="1">
          <line x1="538" y1="150" x2="722" y2="150"/>
          <line x1="538" y1="210" x2="722" y2="210"/>
          <line x1="538" y1="270" x2="722" y2="270"/>
          <line x1="538" y1="330" x2="722" y2="330"/>
          <line x1="538" y1="390" x2="722" y2="390"/>
        </g>
        <text x="52" y="60" fill="#57534D" font-family="monospace" font-size="14" letter-spacing="2">FIG 03 // SWISS TOKEN ARCHITECTURE</text>
      </svg>
    `,
  },
  {
    id: 'atelier-vera',
    index: '04',
    title: 'Atelier Vera Flagship',
    category: 'graphics',
    categoryLabel: '3D & Graphics',
    year: '2026',
    role: 'Lead Creative Developer',
    summary:
      'Editorial lookbook and scroll-choreographed colorway showcase for a Kyoto architectural footwear studio with instant mobile checkout parity.',
    challenge:
      'The brand demanded print-monograph elegance and interactive colorway transformations without letting heavy WebGL delay mobile Largest Contentful Paint.',
    architecture:
      'Paired instant-LCP preloaded WebP hero plates with progressive canvas 360-degree scrub sequences, directional clip-path colorway wipes, synchronized ambient lighting themes, and thumb-first sticky bag drawer.',
    metrics: '1.3s mobile LCP · +28% conversion · 0.00 CLS',
    stack: 'Next.js, GSAP Flip, Lenis, Canvas 2D, View Transitions',
    modalBg: '#171615',
    artworkSvg: `
      <svg viewBox="0 0 800 550" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Atelier Vera Flagship architectural silhouette plate" style="width:100%;height:100%">
        <rect width="800" height="550" fill="#171615"/>
        <polygon points="120,440 400,115 680,440" fill="none" stroke="rgba(243,239,230,0.22)" stroke-width="1.5"/>
        <rect x="210" y="150" width="380" height="250" fill="#23201D" stroke="#F3EFE6" stroke-width="1.2"/>
        <path d="M240 345 Q 370 250, 560 325 L 550 365 L 240 365 Z" fill="#F3EFE6"/>
        <path d="M240 365 L 550 365 L 555 382 L 235 382 Z" fill="#D83A1E"/>
        <text x="54" y="64" fill="#A29D95" font-family="monospace" font-size="14" letter-spacing="2">FIG 04 // KYOTO MONOGRAPH DROP</text>
        <text x="54" y="505" fill="#F3EFE6" font-family="monospace" font-size="13">LCP 1.3s  ·  CLIP-PATH COLORWAY  ·  ZERO CLS</text>
      </svg>
    `,
  },
];

export const DISCIPLINES = [
  { label: 'TypeScript / ESNext', tone: 'accent' },
  { label: 'GSAP ScrollTrigger + Flip', tone: 'signal' },
  { label: 'Three.js / WebGPU / TSL', tone: 'default' },
  { label: 'GLSL Fragment Shaders', tone: 'default' },
  { label: 'Single-rAF Choreography', tone: 'accent' },
  { label: 'CSS Scroll-Driven (view)', tone: 'default' },
  { label: 'View Transitions API', tone: 'default' },
  { label: 'Lenis Smooth Scroll', tone: 'default' },
  { label: 'WCAG AA Inclusive Motion', tone: 'signal' },
  { label: 'Core Web Vitals (LCP/INP)', tone: 'default' },
  { label: 'React / Next.js / Astro', tone: 'accent' },
  { label: 'Design Systems & OKLCH', tone: 'default' },
  { label: 'Canvas 2D Sequences', tone: 'default' },
  { label: 'Matter.js / Rapier Physics', tone: 'default' },
];
