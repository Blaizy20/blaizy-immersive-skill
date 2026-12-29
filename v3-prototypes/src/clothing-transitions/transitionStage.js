/**
 * transitionStage.js — WebGL Spatial Stage with GPU Masked Image Reveal Support
 *
 * Extends KŌBO's direct-control WebGL stage (with seamless plaster extension and zero
 * duplicated garments) by adding GPU-native directional Masked Image Reveal (`uRevealMode = 1`)
 * alongside instant concealed curtain swaps (`uRevealMode = 0`) so both Directional Curtain
 * Wipes AND Masked Incoming Garment Reveals run at native display refresh rates.
 */
import * as THREE from 'three';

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
  uniform float uIsPortrait;

  uniform float uTime;
  uniform float uHeroZoom;
  uniform float uDolly;
  uniform float uClothPresence;
  uniform float uShowWardrobe;
  uniform float uLoomZoom;
  uniform float uWardrobePullout;
  uniform float uPatinaMix;
  uniform float uLoupeWeight;
  uniform vec2 uLoupePos;
  uniform float uLoupeRadius;
  uniform float uBreathAmp;
  uniform vec2 uPointer;
  uniform float uWardrobeBlend;
  uniform float uRevealMode;    // 0 = smooth veil/instant swap (used under colored curtains), 1 = directional GPU masked image reveal
  uniform float uRevealDir;     // +1 = rises from bottom->top, -1 = drops from top->bottom
  uniform vec3 uStudioTone;
  uniform float uShopShift;
  uniform float uShopZoom;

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

  vec3 sampleStudioExtended(sampler2D tex, vec2 uv) {
    vec2 clamped = clamp(uv, 0.002, 0.998);
    vec3 col = texture2D(tex, clamped).rgb;
    float overRight = smoothstep(0.955, 1.015, uv.x);
    float overLeft = smoothstep(0.045, -0.015, uv.x);
    float overEdge = max(overRight, overLeft);
    if (overEdge > 0.001) {
      vec2 wallUv = vec2(0.18 + 0.025 * sin(uv.x * 2.5), clamp(uv.y, 0.04, 0.96));
      vec3 wallCol = texture2D(tex, wallUv).rgb;
      col = mix(col, wallCol, overEdge);
    }
    return col;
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

    float drapeWeight = smoothstep(0.16, 0.85, 1.0 - uv.y) * uBreathAmp;
    vec2 clothBreath = vec2(
      sin(uv.y * 4.6 + uTime * 0.82) * 0.0013 + (uPointer.x - 0.5) * 0.005,
      cos(uv.x * 3.8 + uTime * 0.62) * 0.0009 + (uPointer.y - 0.5) * 0.0032
    ) * drapeWeight;

    // 1. SCENE 0 HERO LAYER
    vec2 heroAnchor = mix(vec2(0.68, 0.50), vec2(0.50, 0.58), uIsPortrait);
    vec2 heroFocus = mix(uFocusHero, vec2(0.73, 0.50), uDolly);
    vec2 heroScreenAnchor = mix(heroAnchor, vec2(0.50, 0.50), uDolly);
    vec2 heroUv = coverUv(uv + clothBreath, uRes, uTexHeroAspect, heroFocus, heroScreenAnchor, uHeroZoom);
    vec3 colHero = sampleStudioExtended(uTexHero, heroUv);

    vec2 lightDelta = (uv - uPointer) * vec2(aspect, 1.0);
    float studioBeam = exp(-dot(lightDelta, lightDelta) * 2.15);
    colHero += vec3(0.070, 0.062, 0.048) * studioBeam * (1.0 - uClothPresence);

    // 2. SCENE 1 & 2 MACRO CLOTH LAYER
    vec2 macroUv = coverUv(uv, uRes, uTexMacroAspect, vec2(0.5, 0.5), vec2(0.5, 0.5), uLoomZoom);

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

    float rawLuma = dot(rawTex, vec3(0.299, 0.587, 0.114));
    float diagTwill = 0.5 + 0.5 * sin((lensUv.x * 230.0 + lensUv.y * 230.0));
    float slubNoise = fbm(lensUv * 17.5);
    float wearField = clamp(slubNoise * 0.50 + diagTwill * 0.22 + rawLuma * 0.44, 0.0, 1.0);
    float sweepBias = mix(0.18, -0.18, uv.x);
    float threshold = 1.0 - (uPatinaMix * 1.24 - 0.12) + sweepBias * (1.0 - abs(uPatinaMix * 2.0 - 1.0));
    float fadeMask = smoothstep(threshold - 0.15, threshold + 0.15, wearField);
    fadeMask = mix(fadeMask, uPatinaMix, smoothstep(0.88, 1.0, abs(uPatinaMix * 2.0 - 1.0)));

    vec3 colCloth = mix(rawTex, agedTex, fadeMask);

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

    // 3. SCENE 3-6 WARDROBE & FITTING STAGE (Supports BOTH Concealed Curtain Swap AND GPU Masked Image Reveal!)
    vec2 wardrobeAnchor = mix(
      mix(vec2(0.68, 0.50), vec2(0.31, 0.50), uShopShift),
      vec2(0.50, 0.62),
      uIsPortrait
    );
    float baseScale = uWardrobePullout * mix(1.0, uShopZoom, uShopShift);

    vec3 colWardrobe;
    if (uRevealMode > 0.5 && uWardrobeBlend < 0.999) {
      // FAMILY E — GPU MASKED INCOMING GARMENT REVEAL (Incoming photo sweeps upward/downward cleanly!)
      float prevScale = baseScale * (1.0 - uWardrobeBlend * 0.035);
      float currScale = baseScale * (1.055 - uWardrobeBlend * 0.055);
      vec2 wPrevUv = coverUv(uv + clothBreath * 0.7, uRes, uTexWardrobePrevAspect, uFocusWardrobePrev, wardrobeAnchor, prevScale);
      vec2 wCurrUv = coverUv(uv + clothBreath * 0.7, uRes, uTexWardrobeAspect, uFocusWardrobe, wardrobeAnchor, currScale);

      vec3 colPrev = sampleStudioExtended(uTexWardrobePrev, wPrevUv);
      vec3 colCurr = sampleStudioExtended(uTexWardrobe, wCurrUv);

      // Directional horizontal/vertical mask edge (vUv.y = 0 bottom -> 1 top)
      float axisCoord = uRevealDir > 0.0 ? uv.y : (1.0 - uv.y);
      float maskEdge = step(axisCoord, uWardrobeBlend);
      // Subtle 3px brand-pigment edge band along the moving mask seam
      float edgeBand = smoothstep(0.008, 0.0, abs(axisCoord - uWardrobeBlend)) * step(0.005, uWardrobeBlend) * step(uWardrobeBlend, 0.995);
      colWardrobe = mix(colPrev, colCurr, maskEdge);
      colWardrobe = mix(colWardrobe, uStudioTone, edgeBand * 0.85);
    } else {
      // Standard / Concealed Curtain mode (zero ghosting when swapped behind 100% curtain!)
      float prevScale = baseScale * (1.0 - uWardrobeBlend * 0.06);
      float currScale = baseScale * (1.06 - uWardrobeBlend * 0.06);
      vec2 wPrevUv = coverUv(uv + clothBreath * 0.7, uRes, uTexWardrobePrevAspect, uFocusWardrobePrev, wardrobeAnchor, prevScale);
      vec2 wCurrUv = coverUv(uv + clothBreath * 0.7, uRes, uTexWardrobeAspect, uFocusWardrobe, wardrobeAnchor, currScale);

      vec3 colPrev = sampleStudioExtended(uTexWardrobePrev, wPrevUv);
      vec3 colCurr = sampleStudioExtended(uTexWardrobe, wCurrUv);
      float midVeil = sin(uWardrobeBlend * 3.14159265) * 0.74;
      float swapCut = smoothstep(0.42, 0.58, uWardrobeBlend);
      colWardrobe = mix(colPrev, colCurr, swapCut);
      colWardrobe = mix(colWardrobe, uStudioTone, midVeil);
    }

    colWardrobe += vec3(0.055, 0.048, 0.038) * studioBeam * (1.0 - uShopShift * 0.55);

    // 4. ORGANIC COMPOSITE
    float organicEdge = fbm(uv * 8.5 + vec2(0.0, uTime * 0.035));
    float enterMask = smoothstep(0.0, 1.0, clamp(uClothPresence * 1.36 - organicEdge * 0.36, 0.0, 1.0));
    vec3 studioStage = mix(colHero, colWardrobe, uShowWardrobe);
    vec3 finalCol = mix(studioStage, colCloth, enterMask);

    float grain = (hash21(uv * uRes + fract(uTime) * 19.0) - 0.5) * 0.012;
    finalCol += grain;

    gl_FragColor = vec4(clamp(finalCol, 0.0, 1.0), 1.0);
  }
`;

export function createTransitionStage({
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
  const placeholderTex = new THREE.DataTexture(new Uint8Array([236, 232, 223, 255]), 1, 1, THREE.RGBAFormat);
  placeholderTex.needsUpdate = true;

  function loadTex(url, { signal } = {}) {
    if (!url) return Promise.reject(new Error('Missing texture URL'));
    if (signal?.aborted) return Promise.reject(new Error('Texture load aborted'));
    if (textureCache.has(url)) {
      return Promise.resolve({
        tex: textureCache.get(url),
        aspect: aspectCache.get(url) || new THREE.Vector2(16, 9),
      });
    }
    return new Promise((resolve, reject) => {
      let settled = false;
      const cleanup = () => {
        signal?.removeEventListener?.('abort', onAbort);
      };
      const onAbort = () => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error(`Texture load aborted: ${url}`));
      };
      signal?.addEventListener?.('abort', onAbort, { once: true });

      loader.load(
        url,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.generateMipmaps = false;
          if (destroyed) {
            tex.dispose();
            return;
          }
          const img = tex.image;
          const asp = new THREE.Vector2(img?.naturalWidth || 16, img?.naturalHeight || 9);
          textureCache.set(url, tex);
          aspectCache.set(url, asp);
          if (settled || signal?.aborted) return;
          settled = true;
          cleanup();
          resolve({ tex, aspect: asp });
        },
        undefined,
        () => {
          if (settled || signal?.aborted) return;
          settled = true;
          cleanup();
          reject(new Error(`Texture failed: ${url}`));
        }
      );
    });
  }

  const cameraState = {
    heroZoom: 1.0,
    dolly: 0.0,
    clothPresence: 0.0,
    showWardrobe: 0.0,
    loomZoom: 1.06,
    wardrobePullout: 1.0,
    patinaMix: 0.0,
    loupeWeight: 0.0,
    breathAmp: 1.0,
    shopShift: 0.0,
    shopZoom: 1.0,
    wardrobeBlend: 1.0,
    revealMode: 0.0,
    revealDir: 1.0,
  };

  const pointerTarget = { x: 0.68, y: 0.62, lx: 0.47, ly: 0.25 };
  const pointerCurr = { ...pointerTarget };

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
    uIsPortrait: { value: window.innerHeight > window.innerWidth ? 1 : 0 },
    uTime: { value: 0 },
    uHeroZoom: { value: 1 },
    uDolly: { value: 0 },
    uClothPresence: { value: 0 },
    uShowWardrobe: { value: 0 },
    uLoomZoom: { value: 1.06 },
    uWardrobePullout: { value: 1 },
    uPatinaMix: { value: 0 },
    uLoupeWeight: { value: 0 },
    uLoupePos: { value: new THREE.Vector2(0.47, 0.25) },
    uLoupeRadius: { value: 0.16 },
    uBreathAmp: { value: 1 },
    uPointer: { value: new THREE.Vector2(0.68, 0.62) },
    uWardrobeBlend: { value: 1 },
    uRevealMode: { value: 0 },
    uRevealDir: { value: 1 },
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

  let wardrobeReqToken = 0;
  let activeWardrobeUrl = '';
  let rafId = null;
  let destroyed = false;
  let lastNow = performance.now();

  loadTex(assets.hero).then(({ tex, aspect }) => {
    uniforms.uTexHero.value = tex;
    uniforms.uTexHeroAspect.value.copy(aspect);
    if (uniforms.uTexWardrobe.value === placeholderTex) {
      uniforms.uTexWardrobe.value = tex;
      uniforms.uTexWardrobePrev.value = tex;
      uniforms.uTexWardrobeAspect.value.copy(aspect);
      uniforms.uTexWardrobePrevAspect.value.copy(aspect);
    }
    requestRender();
  }).catch(() => {});

  loadTex(assets.raw).then(({ tex, aspect }) => {
    uniforms.uTexRaw.value = tex;
    uniforms.uTexMacroAspect.value.copy(aspect);
    requestRender();
  }).catch(() => {});

  loadTex(assets.aged).then(({ tex }) => {
    uniforms.uTexAged.value = tex;
    requestRender();
  }).catch(() => {});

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
    const lerp = reduced ? 1 : 1 - Math.exp(-7.5 * dt);

    pointerCurr.x += (pointerTarget.x - pointerCurr.x) * lerp;
    pointerCurr.y += (pointerTarget.y - pointerCurr.y) * lerp;
    pointerCurr.lx += (pointerTarget.lx - pointerCurr.lx) * lerp;
    pointerCurr.ly += (pointerTarget.ly - pointerCurr.ly) * lerp;

    if (!reduced) uniforms.uTime.value += dt;
    uniforms.uHeroZoom.value = cameraState.heroZoom;
    uniforms.uDolly.value = cameraState.dolly;
    uniforms.uClothPresence.value = cameraState.clothPresence;
    uniforms.uShowWardrobe.value = cameraState.showWardrobe;
    uniforms.uLoomZoom.value = cameraState.loomZoom;
    uniforms.uWardrobePullout.value = cameraState.wardrobePullout;
    uniforms.uPatinaMix.value = cameraState.patinaMix;
    uniforms.uLoupeWeight.value = cameraState.loupeWeight;
    uniforms.uLoupePos.value.set(pointerCurr.lx, pointerCurr.ly);
    uniforms.uBreathAmp.value = reduced ? 0 : cameraState.breathAmp;
    uniforms.uPointer.value.set(pointerCurr.x, pointerCurr.y);
    uniforms.uWardrobeBlend.value = cameraState.wardrobeBlend;
    uniforms.uRevealMode.value = cameraState.revealMode;
    uniforms.uRevealDir.value = cameraState.revealDir;
    uniforms.uShopShift.value = uniforms.uIsPortrait.value > 0.5 ? 0 : cameraState.shopShift;
    uniforms.uShopZoom.value = cameraState.shopZoom;

    renderer.render(scene, camera);

    const needsLoop =
      !reduced &&
      (cameraState.breathAmp > 0.02 ||
        Math.abs(pointerTarget.x - pointerCurr.x) > 0.0005 ||
        Math.abs(pointerTarget.y - pointerCurr.y) > 0.0005 ||
        Math.abs(pointerTarget.lx - pointerCurr.lx) > 0.0005 ||
        Math.abs(pointerTarget.ly - pointerCurr.ly) > 0.0005 ||
        cameraState.wardrobeBlend < 0.999);

    if (needsLoop) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  function requestRender() {
    if (destroyed || rafId !== null) return;
    lastNow = performance.now();
    rafId = requestAnimationFrame(renderFrame);
  }

  function prepareImage(url, { signal } = {}) {
    if (destroyed) return Promise.reject(new Error('Stage destroyed'));
    return loadTex(url, { signal }).then(({ tex, aspect }) => ({
      ok: true,
      url,
      tex,
      aspect,
    }));
  }

  function commitWardrobeTexture({
    url,
    tex,
    aspect,
    focus = [0.70, 0.49],
    tone = '#ece8df',
    label = '',
    instant = false,
    revealMode = 0,
    revealDir = 1,
  }) {
    if (destroyed || !tex) return false;
    wardrobeReqToken++;
    const sameTex = url === activeWardrobeUrl && uniforms.uTexWardrobe.value === tex;
    activeWardrobeUrl = url;

    if (!sameTex) {
      uniforms.uTexWardrobePrev.value = uniforms.uTexWardrobe.value;
      uniforms.uTexWardrobePrevAspect.value.copy(uniforms.uTexWardrobeAspect.value);
      uniforms.uFocusWardrobePrev.value.copy(uniforms.uFocusWardrobe.value);

      uniforms.uTexWardrobe.value = tex;
      if (aspect) uniforms.uTexWardrobeAspect.value.copy(aspect);
    }

    uniforms.uFocusWardrobe.value.set(focus[0], focus[1]);
    uniforms.uStudioTone.value.set(tone);
    cameraState.revealMode = revealMode;
    cameraState.revealDir = revealDir;
    cameraState.wardrobeBlend = sameTex || instant || isReducedMotion() ? 1 : 0;
    onTextureState?.({ status: 'ready', url, label });
    requestRender();
    return true;
  }

  function cancelPendingWardrobe() {
    wardrobeReqToken++;
  }

  function setWardrobeImage({
    url,
    focus = [0.70, 0.49],
    tone = '#ece8df',
    label = '',
    instant = false,
    revealMode = 0,
    revealDir = 1,
    signal = null,
    preserveOnError = true,
  }) {
    if (!url) {
      onTextureState?.({ status: 'error', url: '', label });
      return Promise.resolve(false);
    }
    if (signal?.aborted) {
      return Promise.resolve(false);
    }
    if (url === activeWardrobeUrl && textureCache.has(url)) {
      return Promise.resolve(
        commitWardrobeTexture({
          url,
          tex: textureCache.get(url),
          aspect: aspectCache.get(url),
          focus,
          tone,
          label,
          instant: true,
          revealMode,
          revealDir,
        })
      );
    }

    const token = ++wardrobeReqToken;
    onTextureState?.({ status: 'loading', url, label });

    const onAbort = () => {
      if (token === wardrobeReqToken) wardrobeReqToken++;
    };
    signal?.addEventListener?.('abort', onAbort, { once: true });

    return loadTex(url, { signal })
      .then(({ tex, aspect }) => {
        signal?.removeEventListener?.('abort', onAbort);
        if (destroyed || signal?.aborted || token !== wardrobeReqToken) return false;
        return commitWardrobeTexture({
          url,
          tex,
          aspect,
          focus,
          tone,
          label,
          instant,
          revealMode,
          revealDir,
        });
      })
      .catch(() => {
        signal?.removeEventListener?.('abort', onAbort);
        if (destroyed || signal?.aborted || token !== wardrobeReqToken) return false;
        if (!preserveOnError) {
          uniforms.uTexWardrobePrev.value = placeholderTex;
          uniforms.uTexWardrobe.value = placeholderTex;
          uniforms.uStudioTone.value.set(tone);
          cameraState.wardrobeBlend = 1;
        }
        onTextureState?.({ status: 'error', url, label });
        requestRender();
        return false;
      });
  }

  const ac = new AbortController();
  window.addEventListener('resize', resize, { passive: true, signal: ac.signal });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) requestRender();
  }, { signal: ac.signal });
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
    state: cameraState,
    requestRender,
    setPointer(nx, nyTopDown) {
      pointerTarget.x = Math.max(0, Math.min(1, nx));
      pointerTarget.y = Math.max(0, Math.min(1, 1 - nyTopDown));
      requestRender();
    },
    setLoupe(nx, nyTopDown) {
      pointerTarget.lx = Math.max(0, Math.min(1, nx));
      pointerTarget.ly = Math.max(0, Math.min(1, 1 - nyTopDown));
      requestRender();
    },
    prepareImage,
    commitWardrobeTexture,
    cancelPendingWardrobe,
    setWardrobeImage,
    getActiveWardrobeUrl: () => activeWardrobeUrl,
    preload(urls = []) {
      urls.forEach((u) => { if (u) loadTex(u).catch(() => {}); });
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
