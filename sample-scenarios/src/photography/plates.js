/**
 * Atmospheric minimalist architectural photographic plates (high-craft tonal SVG
 * light/shadow studies so every plate loads cleanly at infinite resolution).
 */
export const PLATES = [
  {
    id: 'plate-01',
    num: '01',
    title: 'Concrete Morning, Naoshima',
    meta: 'Medium Format 6×7 · 80mm f/4 · 2026',
    portrait: false,
    svg: `
      <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Concrete Morning, Naoshima">
        <defs>
          <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#DDD9CE"/><stop offset="100%" stop-color="#A5A095"/></linearGradient>
          <linearGradient id="g1s" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#252422"/><stop offset="100%" stop-color="#4A4843"/></linearGradient>
        </defs>
        <rect width="800" height="600" fill="url(#g1)"/>
        <polygon points="0,0 320,0 240,600 0,600" fill="url(#g1s)"/>
        <polygon points="320,0 560,0 680,600 240,600" fill="#ECEAE2" opacity="0.65"/>
        <polygon points="560,0 800,0 800,600 680,600" fill="#6E6B63" opacity="0.45"/>
        <line x1="0" y1="420" x2="800" y2="420" stroke="#1E1D1B" stroke-opacity="0.22" stroke-width="1"/>
      </svg>
    `,
  },
  {
    id: 'plate-02',
    num: '02',
    title: 'Cedar Mist at Dawn, Kyoto',
    meta: 'Medium Format 6×7 · 110mm f/2.8 · 2025',
    portrait: true,
    svg: `
      <svg viewBox="0 0 600 750" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Cedar Mist at Dawn, Kyoto">
        <defs>
          <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#E6E4DD"/><stop offset="55%" stop-color="#C6C9C3"/><stop offset="100%" stop-color="#303532"/></linearGradient>
        </defs>
        <rect width="600" height="750" fill="url(#g2)"/>
        <rect x="112" y="0" width="26" height="750" fill="#232825" opacity="0.88"/>
        <rect x="248" y="0" width="14" height="750" fill="#3B423E" opacity="0.52"/>
        <rect x="364" y="0" width="32" height="750" fill="#1C201E" opacity="0.94"/>
        <rect x="478" y="0" width="10" height="750" fill="#525A55" opacity="0.35"/>
        <rect x="0" y="340" width="600" height="190" fill="#EAEBE7" opacity="0.38"/>
      </svg>
    `,
  },
  {
    id: 'plate-03',
    num: '03',
    title: 'Basalt Horizon, Reykjanes',
    meta: 'Large Format 4×5 · 150mm f/11 · 2025',
    portrait: false,
    svg: `
      <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Basalt Horizon, Reykjanes">
        <defs>
          <linearGradient id="g3" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#D7D9DC"/><stop offset="52%" stop-color="#F1F2F3"/><stop offset="53%" stop-color="#222528"/><stop offset="100%" stop-color="#111315"/></linearGradient>
        </defs>
        <rect width="800" height="600" fill="url(#g3)"/>
        <path d="M0 320 Q 190 272, 410 308 T 800 296 L 800 324 L 0 324 Z" fill="#373B40"/>
        <ellipse cx="420" cy="435" rx="220" ry="12" fill="#D7D9DC" opacity="0.14"/>
      </svg>
    `,
  },
  {
    id: 'plate-04',
    num: '04',
    title: 'Pavilion Shadow Study II',
    meta: 'Medium Format 6×7 · 65mm f/8 · 2026',
    portrait: true,
    svg: `
      <svg viewBox="0 0 600 750" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Pavilion Shadow Study II">
        <rect width="600" height="750" fill="#E8E1D3"/>
        <polygon points="0,0 600,0 600,260 0,430" fill="#2A2622"/>
        <rect x="340" y="210" width="160" height="540" fill="#CFC4B2"/>
        <polygon points="340,210 500,210 500,320 340,390" fill="#1E1B18"/>
        <circle cx="210" cy="540" r="88" fill="#FAF7F0" opacity="0.72"/>
      </svg>
    `,
  },
  {
    id: 'plate-05',
    num: '05',
    title: 'Stairwell Geometry, Zurich',
    meta: '35mm Silver Gelatin · 50mm f/5.6 · 2024',
    portrait: false,
    svg: `
      <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Stairwell Geometry, Zurich">
        <rect width="800" height="600" fill="#20201E"/>
        <polygon points="0,600 800,120 800,600" fill="#D8D5CD"/>
        <polygon points="140,600 800,205 800,260 230,600" fill="#171715"/>
        <polygon points="340,600 800,325 800,365 405,600" fill="#52504A"/>
        <line x1="0" y1="540" x2="800" y2="60" stroke="#FAF9F5" stroke-width="2" opacity="0.55"/>
      </svg>
    `,
  },
  {
    id: 'plate-06',
    num: '06',
    title: 'Still Water, Seto Inland Sea',
    meta: 'Large Format 4×5 · 210mm f/8 · 2026',
    portrait: false,
    svg: `
      <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Still Water, Seto Inland Sea">
        <defs>
          <linearGradient id="g6" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ECE7DC"/><stop offset="46%" stop-color="#F6F2E9"/><stop offset="68%" stop-color="#B9C1C3"/><stop offset="100%" stop-color="#7D888C"/></linearGradient>
        </defs>
        <rect width="800" height="600" fill="url(#g6)"/>
        <ellipse cx="400" cy="272" rx="140" ry="18" fill="#9DA5A7" opacity="0.35"/>
        <line x1="0" y1="278" x2="800" y2="278" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="1"/>
      </svg>
    `,
  },
];
