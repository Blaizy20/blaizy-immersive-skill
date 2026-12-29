/**
 * atelierStage.js — KŌBO Experimental Signature WebGL Spatial Cloth & Camera Engine
 *
 * One persistent full-viewport (100vw x 100lvh) Three.js + custom GLSL spatial stage
 * continuously transforming across 5 acts via ordinary scroll, pointer, and touch input:
 *   Act 01 (0.00 - 0.22): Living Daylight Hang -> Continuous optical dolly into jacket denim
 *   Act 02 (0.22 - 0.44): Inside the Loom -> Full-bleed macro weave + GLSL glass refraction loupe & raking relief light
 *   Act 03 (0.44 - 0.66): Five Years of Patina -> Real-time diagonal-twill organic indigo abrasion (Day 0 -> Year 5)
 *   Act 04 (0.66 - 0.86): Autumn Wardrobe -> Pull-back into full-viewport studio with settled depth-push transitions
 *   Act 05 (0.86 - 1.00): Atelier Fitting Table -> Garment shifts cleanly beside fitting panel (zero occlusion!)
 *
 * Safeguards:
 * - True focal-anchored cover UV math + mirrored edge safety (zero distortion or edge stretch from 320px phones to 2560px ultrawide)
 * - Adaptive DPR & automatic idle/background pause via adaptive-quality-controller
 * - Honest per-garment texture state tracking (never displays Garment A pretending to be Garment B!)
 * - Clean GPU resource disposal & automatic fallback when WebGL is unavailable or reduced-motion is active
 */
import * as THREE from 'three';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Pure deterministic scroll-to-scene choreography mapper.
 * Maps normalized page scroll [0..1] to camera zoom, focal dolly, organic cloth immersion,
 * optical loupe weight, diagonal-twill patina abrasion, and studio framing shift.
 */
export function computeStageChoreography(rawProgress, { manualPatina = null, isPortrait = false } = {}) {
  const p = clamp01(Number.isFinite(rawProgress) ? rawProgress : 0);

  // Exact 5-Act Piecewise Intervals:
  // Act 01: [0.00, 0.20) · Act 02: [0.20, 0.40) · Act 03: [0.40, 0.60) · Act 04: [0.60, 0.80) · Act 05: [0.80, 1.00]
  const dollyIn = smoothstep(0.005, 0.19, p);
  const enterLoom = smoothstep(0.11, 0.20, p);

  const loupeEnter = smoothstep(0.19, 0.24, p);
  const loupeExit = 1 - smoothstep(0.37, 0.41, p);
  const loupeWeight = clamp01(loupeEnter * loupeExit);

  const scrollPatina = smoothstep(0.41, 0.58, p);
  const patinaMix =
    manualPatina !== null && p >= 0.34 && p <= 0.66 ? clamp01(manualPatina) : scrollPatina;

  const exitLoom = smoothstep(0.57, 0.64, p);
  const shopSettle = smoothstep(0.75, 0.84, p);

  const clothPresence = clamp01(enterLoom * (1 - exitLoom));
  const showWardrobe = p >= 0.48 ? 1 : 0;

  const heroZoom = 1.0 + dollyIn * (isPortrait ? 1.3 : 1.55);
  const loomZoom = 1.04 + smoothstep(0.22, 0.38, p) * 0.14 - smoothstep(0.52, 0.62, p) * 0.08;
  const wardrobePullout = 1.30 - exitLoom * 0.30;

  const actIndex = p < 0.2 ? 0 : p < 0.4 ? 1 : p < 0.6 ? 2 : p < 0.8 ? 3 : 4;
  const breathAmp = (1 - clothPresence) * (1 - shopSettle * 0.6);

  return {
    progress: p,
    actIndex,
    dollyIn,
    enterLoom,
    exitLoom,
    clothPresence,
    showWardrobe,
    loupeWeight,
    patinaMix,
    shopSettle,
    heroZoom,
    loomZoom,
    wardrobePullout,
    breathAmp,
  };
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uTexHero;
  uniform sampler2D uTexRaw;
  uniform sampler2D uTexAged;
  uniform sampler2D uTexWardrobe;
  uniform sampler2D uTexWardrobePrev;

  uniform vec2 uRes;
  uniform vec2 uTexHeroAspect;
  uniform vec2 uTexMacroAspect;
  uniform vec2 uTexWardrobeAspect;
  uniform vec2 uTexWardrobePrevAspect;

  uniform vec2 uFocusHero;
  uniform vec2 uFocusWardrobe;
  uniform vec2 uFocusWardrobePrev;
  uniform vec2 uAnchorDesktop;
  uniform float uIsPortrait;

  uniform float uTime;
  uniform float uHeroZoom;
  uniform float uLoomZoom;
  uniform float uWardrobePullout;
  uniform float uDolly;
  uniform float uClothPresence;
  uniform float uShowWardrobe;
  uniform float uPatinaMix;
  uniform float uLoupeWeight;
  uniform vec2 uLoupePos;
  uniform float uLoupeRadius;
  uniform float uBreathAmp;
  uniform vec2 uPointer;
  uniform float uWardrobeBlend;
  uniform vec3 uStudioTone;
  uniform float uShopShift;
  uniform float uShopZoom;

  // Aspect-preserving focal-anchored cover UV (zero stretch on desktop ultrawide OR 390x844 mobile portrait!)
  vec2 coverUv(vec2 uv, vec2 screenRes, vec2 texAspect, vec2 imgFocus, vec2 screenAnchor, float zoom) {
    float screenRatio = screenRes.x / max(screenRes.y, 1.0);
    float imgRatio = texAspect.x / max(texAspect.y, 0.001);
    vec2 scale = vec2(1.0);
    if (screenRatio > imgRatio) {
      scale.y = imgRatio / screenRatio;
    } else {
      scale.x = screenRatio / imgRatio;
    }
    return (uv - screenAnchor) * scale / max(zoom, 0.001) + imgFocus;
  }

  // Mirrored-wall safe sampling (prevents ugly stretched pixel stripes if pan approaches plaster wall edge)
  vec3 sampleStudioSafe(sampler2D tex, vec2 uv) {
    vec2 m = 1.0 - abs(mod(uv, 2.0) - 1.0);
    return texture2D(tex, clamp(m, 0.002, 0.998)).rgb;
  }

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * vnoise(p);
      p *= 2.04;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uRes.x / max(uRes.y, 1.0);

    // Subtle organic studio fabric breath + pointer parallax (quiet, tactile, never cartoony)
    float drapeWeight = smoothstep(0.16, 0.85, 1.0 - uv.y) * uBreathAmp;
    vec2 clothBreath = vec2(
      sin(uv.y * 5.0 + uTime * 1.1) * 0.0020 + (uPointer.x - 0.5) * 0.008,
      cos(uv.x * 4.2 + uTime * 0.8) * 0.0013 + (uPointer.y - 0.5) * 0.005
    ) * drapeWeight;

    // 1. ACT 01 HERO LAYER (Studio Hang -> Optical Dolly straight into chest selvedge denim!)
    vec2 heroAnchor = mix(uAnchorDesktop, vec2(0.50, 0.58), uIsPortrait);
    vec2 heroFocus = mix(uFocusHero, vec2(0.73, 0.50), uDolly);
    vec2 heroScreenAnchor = mix(heroAnchor, vec2(0.50, 0.50), uDolly);
    vec2 heroUv = coverUv(uv + clothBreath, uRes, uTexHeroAspect, heroFocus, heroScreenAnchor, uHeroZoom);
    vec3 colHero = sampleStudioSafe(uTexHero, heroUv);

    // Warm north-window studio daylight beam tracking pointer smoothly
    vec2 lightDelta = (uv - uPointer) * vec2(aspect, 1.0);
    float studioBeam = exp(-dot(lightDelta, lightDelta) * 2.15);
    colHero += vec3(0.072, 0.064, 0.048) * studioBeam * (1.0 - uClothPresence);

    // 2. ACT 02 & 03 FULL-VIEWPORT MACRO CLOTH LAYER (Raw Loom + Organic Diagonal Twill Abrasion + Optical Glass Loupe)
    vec2 macroUv = coverUv(uv, uRes, uTexMacroAspect, vec2(0.5, 0.5), vec2(0.5, 0.5), uLoomZoom);

    // Optical glass barrel-refraction loupe inside Act 02
    vec2 toLoupe = (uv - uLoupePos) * vec2(aspect, 1.0);
    float distLoupe = length(toLoupe);
    float inLens = smoothstep(uLoupeRadius, uLoupeRadius - 0.006, distLoupe) * uLoupeWeight;
    float lensRim = smoothstep(uLoupeRadius + 0.004, uLoupeRadius, distLoupe) *
                    smoothstep(uLoupeRadius - 0.010, uLoupeRadius - 0.002, distLoupe) * uLoupeWeight;

    vec2 lensUv = macroUv;
    if (inLens > 0.001) {
      float normR = distLoupe / max(uLoupeRadius, 0.001);
      float barrel = mix(0.41, 0.56, normR * normR);
      vec2 loupeCenterMacro = coverUv(uLoupePos, uRes, uTexMacroAspect, vec2(0.5, 0.5), vec2(0.5, 0.5), uLoomZoom);
      lensUv = mix(macroUv, loupeCenterMacro + (macroUv - loupeCenterMacro) * barrel, inLens);
    }

    vec3 rawTex = texture2D(uTexRaw, clamp(lensUv, 0.002, 0.998)).rgb;
    vec3 agedTex = texture2D(uTexAged, clamp(lensUv, 0.002, 0.998)).rgb;

    // Physically inspired diagonal right-hand twill + cotton-slub abrasion field:
    // Raised slub yarns erode to coastal sky-indigo BEFORE deeper diagonal weave valleys!
    float rawLuma = dot(rawTex, vec3(0.299, 0.587, 0.114));
    float diagTwill = 0.5 + 0.5 * sin((lensUv.x * 230.0 + lensUv.y * 230.0));
    float slubNoise = fbm(lensUv * 17.5);
    float wearField = clamp(slubNoise * 0.50 + diagTwill * 0.22 + rawLuma * 0.44, 0.0, 1.0);
    float sweepBias = mix(0.18, -0.18, uv.x);
    float threshold = 1.0 - (uPatinaMix * 1.24 - 0.12) + sweepBias * (1.0 - abs(uPatinaMix * 2.0 - 1.0));
    float fadeMask = smoothstep(threshold - 0.15, threshold + 0.15, wearField);
    fadeMask = mix(fadeMask, uPatinaMix, smoothstep(0.88, 1.0, abs(uPatinaMix * 2.0 - 1.0)));

    vec3 colCloth = mix(rawTex, agedTex, fadeMask);

    // Raking directional relief lighting inside the optical glass loupe (reveals real thread height!)
    if (inLens > 0.001) {
      vec2 px = vec2(0.0018, 0.0018);
      float lumR = dot(texture2D(uTexRaw, clamp(lensUv + vec2(px.x, 0.0), 0.002, 0.998)).rgb, vec3(0.3, 0.59, 0.11));
      float lumU = dot(texture2D(uTexRaw, clamp(lensUv + vec2(0.0, px.y), 0.002, 0.998)).rgb, vec3(0.3, 0.59, 0.11));
      float relief = clamp((lumR - rawLuma) * 5.2 + (lumU - rawLuma) * 5.2, -0.14, 0.24);
      colCloth += vec3(0.96, 0.92, 0.85) * relief * inLens * 0.88;
      colCloth += vec3(0.92, 0.72, 0.58) * lensRim * 0.78;
    }

    float vig = smoothstep(1.18, 0.24, length((uv - 0.5) * vec2(aspect * 0.65, 1.0)));
    colCloth *= mix(0.76, 1.03, vig);

    // 3. ACT 04 & 05 FULL-VIEWPORT WARDROBE & FITTING STAGE (Depth-Push Transition — ZERO Slice Split!)
    // Desktop: garment rests right-center (0.68) in Act 04, then glides smoothly left (0.31) in Act 05 so Fitting Panel on right NEVER occludes it!
    // Mobile portrait: garment centers cleanly in upper-middle window (0.50, 0.60) above bottom cards!
    vec2 wardrobeAnchor = mix(
      mix(vec2(0.68, 0.50), vec2(0.32, 0.50), uShopShift),
      vec2(0.50, 0.60),
      uIsPortrait
    );
    float baseScale = uWardrobePullout * mix(1.0, uShopZoom, uShopShift);
    float prevScale = baseScale * (1.0 - uWardrobeBlend * 0.06);
    float currScale = baseScale * (1.06 - uWardrobeBlend * 0.06);

    vec2 wPrevUv = coverUv(uv + clothBreath * 0.7, uRes, uTexWardrobePrevAspect, uFocusWardrobePrev, wardrobeAnchor, prevScale);
    vec2 wCurrUv = coverUv(uv + clothBreath * 0.7, uRes, uTexWardrobeAspect, uFocusWardrobe, wardrobeAnchor, currScale);

    vec3 colWPrev = sampleStudioSafe(uTexWardrobePrev, wPrevUv);
    vec3 colWCurr = sampleStudioSafe(uTexWardrobe, wCurrUv);

    // Crisp atmospheric dip at mid-push prevents ghosted double-exposure OR awkward vertical slice!
    float midVeil = sin(uWardrobeBlend * 3.14159265) * 0.72;
    float swapCut = smoothstep(0.42, 0.58, uWardrobeBlend);
    vec3 colWardrobe = mix(colWPrev, colWCurr, swapCut);
    colWardrobe = mix(colWardrobe, uStudioTone, midVeil);
    colWardrobe += vec3(0.055, 0.048, 0.038) * studioBeam * (1.0 - uShopShift * 0.5);

    // 4. SEAMLESS ORGANIC COMPOSITE: Hero -> Full-Viewport Cloth -> Full-Viewport Wardrobe
    float organicEdge = fbm(uv * 8.5 + vec2(0.0, uTime * 0.035));
    float enterMask = smoothstep(0.0, 1.0, clamp(uClothPresence * 1.36 - organicEdge * 0.36, 0.0, 1.0));
    vec3 studioStage = mix(colHero, colWardrobe, uShowWardrobe);
    vec3 finalCol = mix(studioStage, colCloth, enterMask);

    // Subtle analog film grain (prevents flat gradient banding)
    float grain = (hash21(uv * uRes + fract(uTime) * 19.0) - 0.5) * 0.013;
    finalCol += grain;

    gl_FragColor = vec4(clamp(finalCol, 0.0, 1.0), 1.0);
  }
`;

export function createAtelierSpatialStage({
  canvas,
  assets,
  getDpr = () => Math.min(window.devicePixelRatio || 1, 2),
  isReducedMotion = () => false,
  onTextureState = null,
} = {}) {
  if (typeof window === 'undefined' || !canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(getDpr());

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const loader = new THREE.TextureLoader();
  const textureCache = new Map();
  const aspectCache = new Map();

  const placeholderData = new Uint8Array([236, 232, 223, 255]);
  const placeholderTex = new THREE.DataTexture(placeholderData, 1, 1, THREE.RGBAFormat);
  placeholderTex.needsUpdate = true;

  function loadTex(url) {
    if (!url) return Promise.reject(new Error('Missing texture URL'));
    if (textureCache.has(url)) {
      return Promise.resolve({
        tex: textureCache.get(url),
        aspect: aspectCache.get(url) || new THREE.Vector2(16, 9),
      });
    }
    return new Promise((resolve, reject) => {
      loader.load(
        url,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.generateMipmaps = false;
          const img = tex.image;
          const asp = new THREE.Vector2(img?.naturalWidth || 16, img?.naturalHeight || 9);
          textureCache.set(url, tex);
          aspectCache.set(url, asp);
          resolve({ tex, aspect: asp });
        },
        undefined,
        () => reject(new Error(`Texture load failed: ${url}`))
      );
    });
  }

  const uniforms = {
    uTexHero: { value: placeholderTex },
    uTexRaw: { value: placeholderTex },
    uTexAged: { value: placeholderTex },
    uTexWardrobe: { value: placeholderTex },
    uTexWardrobePrev: { value: placeholderTex },
    uRes: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    uTexHeroAspect: { value: new THREE.Vector2(16, 9) },
    uTexMacroAspect: { value: new THREE.Vector2(16, 9) },
    uTexWardrobeAspect: { value: new THREE.Vector2(16, 9) },
    uTexWardrobePrevAspect: { value: new THREE.Vector2(16, 9) },
    uFocusHero: { value: new THREE.Vector2(0.70, 0.49) },
    uFocusWardrobe: { value: new THREE.Vector2(0.70, 0.49) },
    uFocusWardrobePrev: { value: new THREE.Vector2(0.70, 0.49) },
    uAnchorDesktop: { value: new THREE.Vector2(0.68, 0.50) },
    uIsPortrait: { value: window.innerHeight > window.innerWidth ? 1 : 0 },
    uTime: { value: 0 },
    uHeroZoom: { value: 1 },
    uLoomZoom: { value: 1.04 },
    uWardrobePullout: { value: 1 },
    uDolly: { value: 0 },
    uClothPresence: { value: 0 },
    uShowWardrobe: { value: 0 },
    uPatinaMix: { value: 0 },
    uLoupeWeight: { value: 0 },
    uLoupePos: { value: new THREE.Vector2(0.47, 0.23) },
    uLoupeRadius: { value: 0.16 },
    uBreathAmp: { value: 1 },
    uPointer: { value: new THREE.Vector2(0.68, 0.62) },
    uWardrobeBlend: { value: 1 },
    uStudioTone: { value: new THREE.Color('#ece8df') },
    uShopShift: { value: 0 },
    uShopZoom: { value: 1 },
  };

  const geo = new THREE.PlaneGeometry(2, 2);
  const mat = new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    uniforms,
    depthTest: false,
    depthWrite: false,
  });
  scene.add(new THREE.Mesh(geo, mat));

  loadTex(assets.hero)
    .then(({ tex, aspect }) => {
      uniforms.uTexHero.value = tex;
      uniforms.uTexHeroAspect.value.copy(aspect);
      if (uniforms.uTexWardrobe.value === placeholderTex) {
        uniforms.uTexWardrobe.value = tex;
        uniforms.uTexWardrobePrev.value = tex;
        uniforms.uTexWardrobeAspect.value.copy(aspect);
        uniforms.uTexWardrobePrevAspect.value.copy(aspect);
      }
      requestRender();
    })
    .catch(() => {});

  loadTex(assets.raw)
    .then(({ tex, aspect }) => {
      uniforms.uTexRaw.value = tex;
      uniforms.uTexMacroAspect.value.copy(aspect);
      requestRender();
    })
    .catch(() => {});

  loadTex(assets.aged)
    .then(({ tex }) => {
      uniforms.uTexAged.value = tex;
      requestRender();
    })
    .catch(() => {});

  const target = {
    progress: 0,
    manualPatina: null,
    pointerX: 0.68,
    pointerY: 0.62,
    loupeX: 0.47,
    loupeY: 0.23,
    shopZoom: 1.0,
  };
  const current = {
    progress: 0,
    pointerX: 0.68,
    pointerY: 0.62,
    loupeX: 0.47,
    loupeY: 0.23,
    shopZoom: 1.0,
    wardrobeBlend: 1.0,
  };

  let wardrobeReqToken = 0;
  let activeWardrobeUrl = '';
  let rafId = null;
  let destroyed = false;
  let lastNow = performance.now();

  function resize() {
    if (destroyed) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setPixelRatio(getDpr());
    renderer.setSize(w, h, false);
    uniforms.uRes.value.set(w, h);
    uniforms.uIsPortrait.value = h > w ? 1 : 0;
    uniforms.uLoupeRadius.value = w < 768 ? 0.21 : 0.16;
    requestRender();
  }

  function renderFrame(now) {
    rafId = null;
    if (destroyed || document.hidden) return;

    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    const reduced = isReducedMotion();
    const lerp = reduced ? 1 : 1 - Math.exp(-10.0 * dt);

    current.progress += (target.progress - current.progress) * lerp;
    current.pointerX += (target.pointerX - current.pointerX) * lerp;
    current.pointerY += (target.pointerY - current.pointerY) * lerp;
    current.loupeX += (target.loupeX - current.loupeX) * lerp;
    current.loupeY += (target.loupeY - current.loupeY) * lerp;
    current.shopZoom += (target.shopZoom - current.shopZoom) * lerp;
    current.wardrobeBlend = reduced ? 1 : Math.min(1, current.wardrobeBlend + dt * 2.5);

    const isPortrait = window.innerHeight > window.innerWidth;
    const c = computeStageChoreography(current.progress, {
      manualPatina: target.manualPatina,
      isPortrait,
    });

    if (!reduced) uniforms.uTime.value += dt;
    uniforms.uHeroZoom.value = c.heroZoom;
    uniforms.uLoomZoom.value = c.loomZoom;
    uniforms.uWardrobePullout.value = c.wardrobePullout;
    uniforms.uDolly.value = c.dollyIn;
    uniforms.uClothPresence.value = c.clothPresence;
    uniforms.uShowWardrobe.value = c.showWardrobe;
    uniforms.uPatinaMix.value = c.patinaMix;
    uniforms.uLoupeWeight.value = c.loupeWeight;
    uniforms.uLoupePos.value.set(current.loupeX, current.loupeY);
    uniforms.uBreathAmp.value = reduced ? 0 : c.breathAmp;
    uniforms.uPointer.value.set(current.pointerX, current.pointerY);
    uniforms.uWardrobeBlend.value = current.wardrobeBlend;
    uniforms.uShopShift.value = isPortrait ? 0 : c.shopSettle;
    uniforms.uShopZoom.value = current.shopZoom;

    renderer.render(scene, camera);

    const stillMoving =
      !reduced &&
      (c.breathAmp > 0.02 ||
        Math.abs(target.progress - current.progress) > 0.0004 ||
        Math.abs(target.loupeX - current.loupeX) > 0.0005 ||
        Math.abs(target.loupeY - current.loupeY) > 0.0005 ||
        Math.abs(target.shopZoom - current.shopZoom) > 0.001 ||
        current.wardrobeBlend < 0.999);

    if (stillMoving) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  function requestRender() {
    if (destroyed || rafId !== null) return;
    lastNow = performance.now();
    rafId = requestAnimationFrame(renderFrame);
  }

  /**
   * Race-free garment texture switch (Last-Selection-Wins).
   * CRITICAL HONESTY RULE: If a requested garment fails to load, clears stage to
   * neutral studio tone and invokes onTextureState('error') — NEVER shows another
   * garment pretending to be the newly selected item!
   */
  function setWardrobeImage({ url, focus = [0.70, 0.49], tone = '#ece8df', label = '' }) {
    if (!url) {
      onTextureState?.({ status: 'error', url: '', label });
      return;
    }
    if (url === activeWardrobeUrl && textureCache.has(url)) {
      uniforms.uStudioTone.value.set(tone);
      uniforms.uFocusWardrobe.value.set(focus[0], focus[1]);
      onTextureState?.({ status: 'ready', url, label });
      requestRender();
      return;
    }

    const token = ++wardrobeReqToken;
    activeWardrobeUrl = url;
    onTextureState?.({ status: 'loading', url, label });

    loadTex(url)
      .then(({ tex, aspect }) => {
        if (destroyed || token !== wardrobeReqToken) return;
        uniforms.uTexWardrobePrev.value = uniforms.uTexWardrobe.value;
        uniforms.uTexWardrobePrevAspect.value.copy(uniforms.uTexWardrobeAspect.value);
        uniforms.uFocusWardrobePrev.value.copy(uniforms.uFocusWardrobe.value);

        uniforms.uTexWardrobe.value = tex;
        uniforms.uTexWardrobeAspect.value.copy(aspect);
        uniforms.uFocusWardrobe.value.set(focus[0], focus[1]);
        uniforms.uStudioTone.value.set(tone);
        current.wardrobeBlend = isReducedMotion() ? 1 : 0;
        onTextureState?.({ status: 'ready', url, label });
        requestRender();
      })
      .catch(() => {
        if (destroyed || token !== wardrobeReqToken) return;
        // Never leave a DIFFERENT garment visible on screen when this garment's asset failed!
        uniforms.uTexWardrobePrev.value = placeholderTex;
        uniforms.uTexWardrobe.value = placeholderTex;
        uniforms.uStudioTone.value.set(tone);
        current.wardrobeBlend = 1;
        onTextureState?.({ status: 'error', url, label });
        requestRender();
      });
  }

  const ac = new AbortController();
  window.addEventListener('resize', resize, { passive: true, signal: ac.signal });
  document.addEventListener(
    'visibilitychange',
    () => {
      if (!document.hidden) requestRender();
    },
    { signal: ac.signal }
  );
  canvas.addEventListener(
    'webglcontextlost',
    (e) => {
      e.preventDefault();
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      onTextureState?.({ status: 'contextlost', url: activeWardrobeUrl, label: '' });
    },
    { signal: ac.signal }
  );

  resize();

  return {
    setProgress(p) {
      target.progress = clamp01(p);
      requestRender();
    },
    setManualPatina(p) {
      target.manualPatina = p === null ? null : clamp01(p);
      requestRender();
    },
    setPointer(normX, normYTopDown) {
      target.pointerX = clamp01(normX);
      target.pointerY = clamp01(1 - normYTopDown);
      requestRender();
    },
    setLoupe(normX, normYTopDown) {
      target.loupeX = clamp01(normX);
      target.loupeY = clamp01(1 - normYTopDown);
      requestRender();
    },
    setShopZoom(zoom) {
      target.shopZoom = Math.max(1, Math.min(1.8, zoom));
      requestRender();
    },
    setWardrobeImage,
    preload(urls = []) {
      urls.forEach((u) => {
        if (u) loadTex(u).catch(() => {});
      });
    },
    updateDpr() {
      renderer.setPixelRatio(getDpr());
      requestRender();
    },
    destroy() {
      destroyed = true;
      ac.abort();
      if (rafId !== null) cancelAnimationFrame(rafId);
      for (const tex of textureCache.values()) tex.dispose();
      textureCache.clear();
      placeholderTex.dispose();
      geo.dispose();
      mat.dispose();
      renderer.dispose();
    },
  };
}
