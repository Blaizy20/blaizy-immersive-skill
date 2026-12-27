/**
 * High-precision industrial sneaker colorways, lateral/top-down SVG renders,
 * and 4-layer exploded anatomy plates for VELOX 01 CARBON.
 */
export const COLORWAYS = [
  {
    id: 'chalk-crimson',
    name: '01 / Chalk Crimson',
    shortName: 'Chalk Crimson',
    sku: 'SKU VX-01-CHK',
    price: 265,
    chip: '#D92D20',
    theme: {
      bg: '#F4F2EC',
      surface: '#EAE6DC',
      ink: '#121211',
      muted: '#58544E',
      line: 'rgba(18, 18, 17, 0.14)',
      accent: '#D92D20',
      accentInk: '#FFFFFF',
    },
    palette: { upper: '#FAF9F6', overlay: '#D8D3C8', plate: '#D92D20', foam: '#EFECE4', outsole: '#161616', lace: '#161616' },
  },
  {
    id: 'moss-volt',
    name: '02 / Moss Alloy',
    shortName: 'Moss Alloy',
    sku: 'SKU VX-01-MOS',
    price: 265,
    chip: '#2F5233',
    theme: {
      bg: '#ECEEE8',
      surface: '#DFE3D9',
      ink: '#121712',
      muted: '#4B574B',
      line: 'rgba(18, 23, 18, 0.14)',
      accent: '#2D5A27',
      accentInk: '#F6F9F2',
    },
    palette: { upper: '#394D3B', overlay: '#243125', plate: '#C7E83C', foam: '#E4E7DC', outsole: '#181E18', lace: '#C7E83C' },
  },
  {
    id: 'obsidian-clay',
    name: '03 / Obsidian Clay',
    shortName: 'Obsidian Clay',
    sku: 'SKU VX-01-OBS',
    price: 280,
    chip: '#161618',
    theme: {
      bg: '#131416',
      surface: '#1D1F23',
      ink: '#F4F2EC',
      muted: '#A09C94',
      line: 'rgba(244, 242, 236, 0.15)',
      accent: '#D85A30',
      accentInk: '#FFFFFF',
    },
    palette: { upper: '#24262B', overlay: '#141518', plate: '#D85A30', foam: '#2E3036', outsole: '#0A0B0D', lace: '#D85A30' },
  },
];

export function renderSneakerLateralSVG(p, label = 'VELOX 01') {
  return `
    <svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label} lateral profile">
      <!-- Outsole Traction Layer -->
      <path d="M74 282 C160 296, 360 296, 558 274 L568 258 C440 278, 210 276, 78 264 Z" fill="${p.outsole}"/>
      <!-- Supercritical Foam Midsole -->
      <path d="M68 262 C195 278, 435 280, 572 254 C584 246, 580 226, 554 224 C432 238, 224 234, 84 218 C64 224, 58 248, 68 262 Z" fill="${p.foam}" stroke="rgba(0,0,0,0.16)" stroke-width="1.5"/>
      <!-- Exposed Carbon Fork Plate -->
      <path d="M135 252 C265 262, 415 260, 545 236 L538 228 C410 248, 265 250, 145 242 Z" fill="${p.plate}"/>
      <!-- Aero-Knit Upper Silhouette -->
      <path d="M88 218 C82 172, 108 118, 152 104 C178 96, 198 118, 232 134 C282 158, 355 162, 432 178 C492 190, 548 202, 560 224 C438 238, 224 236, 88 218 Z" fill="${p.upper}" stroke="rgba(0,0,0,0.18)" stroke-width="1.5"/>
      <!-- Structural Heel Counter & Quarter Cage -->
      <path d="M90 216 C86 184, 104 142, 140 124 L172 196 L112 220 Z" fill="${p.overlay}"/>
      <path d="M236 146 L354 218 L314 222 L212 154 Z" fill="${p.plate}" opacity="0.92"/>
      <!-- Technical Lacing & Pull Tab -->
      <g stroke="${p.lace}" stroke-width="4" stroke-linecap="round">
        <line x1="258" y1="136" x2="282" y2="150"/>
        <line x1="286" y1="146" x2="310" y2="160"/>
        <line x1="316" y1="154" x2="340" y2="168"/>
        <line x1="348" y1="162" x2="370" y2="174"/>
      </g>
      <path d="M136 108 L122 86" stroke="${p.plate}" stroke-width="6" stroke-linecap="round"/>
      <text x="190" y="210" fill="${p.overlay}" font-family="monospace" font-size="11" letter-spacing="3" font-weight="700">VX-01 // T800</text>
    </svg>
  `;
}

export function renderSneakerTopSVG(p, label = 'VELOX 01 top view') {
  return `
    <svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label} top-down footprint">
      <path d="M110 180 C110 124, 175 104, 275 104 C395 104, 530 116, 535 180 C530 244, 395 256, 275 256 C175 256, 110 236, 110 180 Z" fill="${p.foam}" stroke="rgba(255,255,255,0.16)" stroke-width="2"/>
      <path d="M132 180 C132 138, 190 122, 282 122 C388 122, 505 134, 510 180 C505 226, 388 238, 282 238 C190 238, 132 222, 132 180 Z" fill="${p.upper}"/>
      <ellipse cx="222" cy="180" rx="56" ry="34" fill="#111214" stroke="${p.plate}" stroke-width="2.5"/>
      <g stroke="${p.lace}" stroke-width="3.5" stroke-linecap="round">
        <line x1="305" y1="154" x2="335" y2="206"/><line x1="335" y1="154" x2="305" y2="206"/>
        <line x1="348" y1="156" x2="378" y2="204"/><line x1="378" y1="156" x2="348" y2="204"/>
        <line x1="392" y1="160" x2="418" y2="200"/><line x1="418" y1="160" x2="392" y2="200"/>
      </g>
      <text x="150" y="72" fill="#A09C94" font-family="monospace" font-size="13" letter-spacing="3">LAST GEOMETRY // TOP-DOWN FOOTPRINT</text>
    </svg>
  `;
}

export const EXPLODED_LAYERS = {
  upper: `
    <svg viewBox="0 0 600 180" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M80 140 C74 96, 102 44, 146 30 C172 22, 194 42, 228 58 C278 82, 352 88, 428 104 C484 116, 534 128, 546 148 C428 160, 214 158, 80 140 Z" fill="#F4F2EC" stroke="#D92D20" stroke-width="1.5"/>
      <path d="M230 70 L345 142 L308 145 L208 78 Z" fill="#D92D20"/>
      <text x="86" y="34" fill="#A8A49C" font-family="monospace" font-size="11" letter-spacing="2">01 // AERO-KNIT UPPER (34G)</text>
    </svg>
  `,
  foam: `
    <svg viewBox="0 0 600 110" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M62 66 C188 84, 428 86, 560 58 C572 50, 568 30, 542 28 C422 42, 218 38, 78 24 C58 30, 52 54, 62 66 Z" fill="#E6E2D6" stroke="rgba(244,242,236,0.45)" stroke-width="1.5"/>
      <text x="72" y="18" fill="#A8A49C" font-family="monospace" font-size="11" letter-spacing="2">02 // SUPERCRITICAL PEBAX CHASSIS</text>
    </svg>
  `,
  carbon: `
    <svg viewBox="0 0 600 72" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M116 42 C256 58, 412 54, 542 26 L532 16 C404 40, 256 44, 128 30 Z" fill="#D92D20"/>
      <text x="120" y="16" fill="#D92D20" font-family="monospace" font-size="11" letter-spacing="2">03 // T800 CARBON SPEED FORK</text>
    </svg>
  `,
  outsole: `
    <svg viewBox="0 0 600 68" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M68 34 C156 52, 356 52, 550 28 L560 12 C434 32, 206 30, 74 18 Z" fill="#2A2C31" stroke="rgba(244,242,236,0.35)" stroke-width="1.2"/>
      <text x="72" y="62" fill="#A8A49C" font-family="monospace" font-size="11" letter-spacing="2">04 // MICRO-MATRIX WET-GRIP OUTSOLE</text>
    </svg>
  `,
};

export const CATALOG = [
  { id: 'vx-chalk', name: 'VELOX 01 Carbon — Chalk Crimson', subtitle: 'Marathon Racer · 188g', price: 265, palette: COLORWAYS[0].palette },
  { id: 'vx-moss', name: 'VELOX 01 Carbon — Moss Alloy', subtitle: 'Tempo & Road · 192g', price: 265, palette: COLORWAYS[1].palette },
  { id: 'vx-obs', name: 'VELOX 01 Carbon — Obsidian Clay', subtitle: 'Night Edition · 190g', price: 280, palette: COLORWAYS[2].palette },
];
