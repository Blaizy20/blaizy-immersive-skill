/**
 * Valois Genève v2 — Procedural PBR 3D Chronograph with Micro-Surface Realism
 * Upgrades over v1:
 * - Commercial telephoto camera (fov: 25 deg ~ 85mm equivalent) eliminating wide-angle distortion
 * - Procedural Canvas2D brushed-titanium bump/roughness & calfskin leather grain maps (no plastic uniformity!)
 * - Dark "negative fill" studio contrast balance so metal chamfers look dense & sculptural
 * - Dedicated left/right optical safe-zone choreography (zero text obscuring the watch)
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

function createBrushedMetalMap() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const v = 112 + Math.floor(Math.random() * 34);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createLeatherGrainMap() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#707070';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 1 + Math.random() * 2.4;
    const v = 90 + Math.floor(Math.random() * 70);
    ctx.fillStyle = `rgba(${v},${v},${v},0.45)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 4);
  return tex;
}

function createGearGeo(teeth, outerR, innerR, holeR, depth) {
  const s = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const pts = [
      [Math.cos(a) * innerR, Math.sin(a) * innerR],
      [Math.cos(a + step * 0.22) * innerR, Math.sin(a + step * 0.22) * innerR],
      [Math.cos(a + step * 0.42) * outerR, Math.sin(a + step * 0.42) * outerR],
      [Math.cos(a + step * 0.68) * outerR, Math.sin(a + step * 0.68) * outerR],
      [Math.cos(a + step * 0.88) * innerR, Math.sin(a + step * 0.88) * innerR],
    ];
    if (i === 0) s.moveTo(pts[0][0], pts[0][1]);
    else s.lineTo(pts[0][0], pts[0][1]);
    pts.slice(1).forEach(([x, y]) => s.lineTo(x, y));
  }
  s.closePath();
  if (holeR > 0) {
    const hole = new THREE.Path();
    hole.absarc(0, 0, holeR, 0, Math.PI * 2, true);
    s.holes.push(hole);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.007, bevelSize: 0.005, bevelSegments: 2 });
  g.center();
  return g;
}

function createDialTexture() {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const cx = 512, cy = 512;

  const grad = ctx.createRadialGradient(cx * 0.85, cy * 0.78, 30, cx, cy, 520);
  grad.addColorStop(0, '#201d19');
  grad.addColorStop(0.55, '#100f0d');
  grad.addColorStop(1, '#070606');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(201,170,124,0.04)';
  for (let r = 36; r < 490; r += 4) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); }

  ctx.strokeStyle = 'rgba(228,203,163,0.45)';
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const is5 = i % 5 === 0;
    ctx.lineWidth = is5 ? 3 : 1.4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (is5 ? 446 : 460), cy + Math.sin(a) * (is5 ? 446 : 460));
    ctx.lineTo(cx + Math.cos(a) * 474, cy + Math.sin(a) * 474);
    ctx.stroke();
  }

  [cx - 172, cx + 172].forEach((sx, idx) => {
    ctx.fillStyle = '#0c0b0a';
    ctx.beginPath(); ctx.arc(sx, cy, 96, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(201,170,124,0.45)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(228,203,163,0.65)'; ctx.font = '500 18px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(idx === 0 ? '30' : '60', sx, cy - 52);
  });

  ctx.fillStyle = '#F3EDE2'; ctx.font = '500 44px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('V A L O I S', cx, cy - 175);
  ctx.fillStyle = '#C9AA7C'; ctx.font = '500 17px sans-serif';
  ctx.fillText('G E N È V E', cx, cy - 138);
  ctx.fillStyle = 'rgba(201,170,124,0.55)'; ctx.font = '500 15px sans-serif';
  ctx.fillText('S W I S S   M A D E', cx, cy + 372);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createCurvedStrap(signY, material) {
  const group = new THREE.Group();
  for (let i = 0; i < 10; i++) {
    const t = i / 9;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(1.2 - t * 0.22, 0.28, 0.13 - t * 0.035), material);
    mesh.position.set(0, signY * (1.42 + t * 1.9), -0.05 - Math.pow(t, 1.85) * 0.85);
    mesh.rotation.x = signY * t * 0.72;
    group.add(mesh);
  }
  return group;
}

export function createWatch3Dv2(canvas) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.matchMedia('(pointer: coarse)').matches;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06; // Controlled luxury contrast (negative-fill feel)
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.06);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.78; // Prevents washed-out silver glare on brushed titanium
  pmrem.dispose();

  // Commercial Telephoto Lens (fov: 25 deg ~ 85mm equivalent, zero wide-angle distortion)
  const camera = new THREE.PerspectiveCamera(25, 1, 0.1, 50);
  camera.position.set(0, 0, 9.8);

  const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.5);
  keyLight.position.set(4.5, 5.2, 6.0);
  const fillLight = new THREE.DirectionalLight(0xc9d7ec, 0.55); // Restrained shadow fill
  fillLight.position.set(-5.0, -1.5, 4.0);
  const rimLight = new THREE.DirectionalLight(0xe5b87c, 2.6);
  rimLight.position.set(-3.2, 4.0, -4.5);
  scene.add(keyLight, fillLight, rimLight);

  const brushedMap = createBrushedMetalMap();
  const leatherMap = createLeatherGrainMap();
  const dialTex = createDialTexture();

  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0x3b3834, metalness: 0.92, roughness: 0.36,
    bumpMap: brushedMap, bumpScale: 0.008, roughnessMap: brushedMap, envMapIntensity: 1.25,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x161514, metalness: 0.85, roughness: 0.45 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xdcb77e, metalness: 0.96, roughness: 0.22, bumpMap: brushedMap, bumpScale: 0.004, envMapIntensity: 1.5,
  });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xd6dae0, metalness: 0.96, roughness: 0.16, envMapIntensity: 1.5 });
  const rubyMat = new THREE.MeshPhysicalMaterial({ color: 0xc9143c, roughness: 0.08, clearcoat: 1, emissive: 0x420410, emissiveIntensity: 0.45 });
  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x1b1613, metalness: 0.03, roughness: 0.88, bumpMap: leatherMap, bumpScale: 0.018, envMapIntensity: 0.35,
  });
  const dialMat = new THREE.MeshStandardMaterial({ map: dialTex, metalness: 0.28, roughness: 0.44, envMapIntensity: 0.85 });
  const sapphireMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4f8ff, transparent: true, opacity: 0.18, roughness: 0.04, ior: 1.77,
    clearcoat: 1, clearcoatRoughness: 0.03, depthWrite: false, side: THREE.FrontSide, envMapIntensity: 1.85,
  });

  const watchRoot = new THREE.Group();
  scene.add(watchRoot);

  // Layer 1: Caseback
  const casebackGroup = new THREE.Group();
  casebackGroup.add(new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.08, 24, 64), titaniumMat));
  watchRoot.add(casebackGroup);

  // Layer 2: Titanium Case, Lugs, Curved Leather Straps, Fluted Crown & Pushers
  const caseGroup = new THREE.Group();
  const midCase = new THREE.Mesh(new THREE.CylinderGeometry(1.44, 1.41, 0.34, 72, 1, true), titaniumMat);
  midCase.rotation.x = Math.PI / 2;
  const innerChamber = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.32, 64, 1, true), darkMetalMat);
  innerChamber.rotation.x = Math.PI / 2;
  caseGroup.add(midCase, innerChamber, createCurvedStrap(1, leatherMat), createCurvedStrap(-1, leatherMat));

  [[-0.78, 1.34, 0.22], [0.78, 1.34, -0.22], [-0.78, -1.34, -0.22], [0.78, -1.34, 0.22]].forEach(([lx, ly, rz]) => {
    const lug = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.64, 0.22), titaniumMat);
    lug.position.set(lx, ly, -0.04); lug.rotation.z = rz; lug.rotation.x = ly > 0 ? 0.22 : -0.22;
    caseGroup.add(lug);
  });

  const crownGroup = new THREE.Group();
  crownGroup.position.set(1.54, 0, 0.02); crownGroup.rotation.z = -Math.PI / 2;
  crownGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.19, 0.22, 32), goldMat));
  for (let k = 0; k < 18; k++) {
    const a = (k / 18) * Math.PI * 2;
    const flute = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.2, 0.03), goldMat);
    flute.position.set(Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2); flute.rotation.y = -a;
    crownGroup.add(flute);
  }
  caseGroup.add(crownGroup);

  [0.52, -0.52].forEach((ang) => {
    const p = new THREE.Group();
    p.position.set(Math.cos(ang) * 1.5, Math.sin(ang) * 1.5, 0.02); p.rotation.z = ang - Math.PI / 2;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.105, 0.1, 24), titaniumMat); cap.position.y = 0.09;
    p.add(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.18, 20), titaniumMat), cap);
    caseGroup.add(p);
  });
  watchRoot.add(caseGroup);

  // Layer 3: Live Mechanical Movement
  const movementGroup = new THREE.Group();
  const mainplate = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.32, 0.06, 64), titaniumMat);
  mainplate.rotation.x = Math.PI / 2;
  const gearMain = new THREE.Mesh(createGearGeo(28, 0.62, 0.53, 0.16, 0.045), goldMat); gearMain.position.set(-0.22, 0.24, 0.055);
  const gearCenter = new THREE.Mesh(createGearGeo(20, 0.44, 0.37, 0.12, 0.042), steelMat); gearCenter.position.set(0.32, 0.34, 0.06);
  const gearSmall = new THREE.Mesh(createGearGeo(14, 0.28, 0.22, 0.06, 0.04), goldMat); gearSmall.position.set(-0.48, -0.36, 0.055);

  const balanceWheel = new THREE.Group();
  balanceWheel.position.set(0.38, -0.38, 0.075);
  const balRuby = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.05, 20), rubyMat); balRuby.rotation.x = Math.PI / 2;
  balanceWheel.add(
    new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.028, 16, 48), goldMat),
    new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.025, 0.018), goldMat),
    new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.74, 0.018), goldMat),
    balRuby
  );

  [[-0.22, 0.24, 0.11], [0.32, 0.34, 0.11], [0, 0, 0.12]].forEach(([jx, jy, jz]) => {
    const j = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 20), rubyMat);
    j.rotation.x = Math.PI / 2; j.position.set(jx, jy, jz);
    movementGroup.add(j);
  });
  movementGroup.add(mainplate, gearMain, gearCenter, gearSmall, balanceWheel);
  watchRoot.add(movementGroup);

  // Layer 4: Sunburst Dial + 12 Extruded Gold Indices
  const dialGroup = new THREE.Group();
  const dialBacking = new THREE.Mesh(new THREE.CylinderGeometry(1.31, 1.31, 0.03, 64), darkMetalMat);
  dialBacking.rotation.x = Math.PI / 2;
  const dialFace = new THREE.Mesh(new THREE.CircleGeometry(1.31, 64), dialMat);
  dialFace.position.z = 0.017;
  dialGroup.add(dialBacking, dialFace);
  for (let h = 0; h < 12; h++) {
    const a = (h / 12) * Math.PI * 2;
    const baton = new THREE.Mesh(new THREE.BoxGeometry(h % 3 === 0 ? 0.04 : 0.026, h % 3 === 0 ? 0.2 : 0.13, 0.032), goldMat);
    baton.position.set(Math.sin(a) * 1.07, Math.cos(a) * 1.07, 0.028); baton.rotation.z = -a;
    dialGroup.add(baton);
  }
  watchRoot.add(dialGroup);

  // Layer 5: Hands
  const handsGroup = new THREE.Group();
  const hourP = new THREE.Group(); const hBlade = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.68, 0.022), steelMat); hBlade.position.y = 0.28; hourP.add(hBlade); hourP.rotation.z = 0.92;
  const minP = new THREE.Group(); const mBlade = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.98, 0.022), steelMat); mBlade.position.y = 0.43; minP.add(mBlade); minP.position.z = 0.028; minP.rotation.z = -1.04;
  const secP = new THREE.Group(); const sBlade = new THREE.Mesh(new THREE.BoxGeometry(0.018, 1.32, 0.016), goldMat); sBlade.position.y = 0.44; secP.add(sBlade); secP.position.z = 0.056;
  handsGroup.add(hourP, minP, secP);
  watchRoot.add(handsGroup);

  // Layer 6: Gold Bezel + Domed Sapphire Crystal
  const bezelCrystalGroup = new THREE.Group();
  const domeR = 4.6;
  const thetaMax = Math.asin(1.32 / domeR);
  const cGeo = new THREE.SphereGeometry(domeR, 64, 24, 0, Math.PI * 2, 0, thetaMax);
  cGeo.rotateX(Math.PI / 2);
  const cMesh = new THREE.Mesh(cGeo, sapphireMat);
  cMesh.position.z = -(Math.cos(thetaMax) * domeR) + 0.06;
  bezelCrystalGroup.add(new THREE.Mesh(new THREE.TorusGeometry(1.37, 0.095, 28, 72), goldMat), cMesh);
  watchRoot.add(bezelCrystalGroup);

  const targetRig = { x: 1.32, y: 0.0, rotX: 0.1, rotY: -0.34, rotZ: 0.0, scale: 0.96, explode: 0 };
  const cur = { ...targetRig };
  let ptrX = 0, ptrY = 0, sPtrX = 0, sPtrY = 0;
  const ac = new AbortController();

  if (!isMobile && !reduced) {
    window.addEventListener('pointermove', (e) => {
      ptrX = (e.clientX / window.innerWidth - 0.5) * 2;
      ptrY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true, signal: ac.signal });
  }

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    camera.aspect = r.width / r.height;
    camera.fov = r.width < 920 ? 34 : 25;
    camera.updateProjectionMatrix();
    renderer.setSize(r.width, r.height, false);
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  let elapsed = 0, lastNow = performance.now(), rafId = 0;
  const tick = (now) => {
    if (!document.hidden) {
      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;
      elapsed += dt;

      const lam = reduced ? 30 : 6.2;
      for (const k of Object.keys(cur)) cur[k] = THREE.MathUtils.damp(cur[k], targetRig[k], lam, dt);
      sPtrX = THREE.MathUtils.damp(sPtrX, ptrX, 4.5, dt);
      sPtrY = THREE.MathUtils.damp(sPtrY, ptrY, 4.5, dt);

      if (!reduced) {
        secP.rotation.z = -(elapsed * Math.PI * 2) / 18;
        gearMain.rotation.z = -elapsed * 0.42;
        gearCenter.rotation.z = elapsed * 0.68;
        gearSmall.rotation.z = -elapsed * 1.1;
        balanceWheel.rotation.z = Math.sin(elapsed * 14.5) * 0.45;
      }

      const e = cur.explode;
      casebackGroup.position.z = THREE.MathUtils.lerp(-0.2, -0.88, e);
      caseGroup.position.z = THREE.MathUtils.lerp(0.0, -0.18, e);
      movementGroup.position.z = THREE.MathUtils.lerp(-0.04, 0.28, e);
      dialGroup.position.z = THREE.MathUtils.lerp(0.11, 0.86, e);
      handsGroup.position.z = THREE.MathUtils.lerp(0.15, 1.15, e);
      bezelCrystalGroup.position.z = THREE.MathUtils.lerp(0.18, 1.48, e);
      dialMat.transparent = e > 0.15;
      dialMat.opacity = THREE.MathUtils.lerp(1, 0.8, e);
      dialBacking.visible = e < 0.35;

      const floatY = reduced ? 0 : Math.sin(elapsed * 1.2) * 0.035;
      watchRoot.position.set(cur.x, cur.y + floatY, 0);
      watchRoot.rotation.set(cur.rotX + sPtrY * 0.12, cur.rotY + sPtrX * 0.2, cur.rotZ);
      watchRoot.scale.setScalar(cur.scale);
      renderer.render(scene, camera);
    }
    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  return {
    targetRig,
    dispose() {
      ac.abort(); ro.disconnect(); cancelAnimationFrame(rafId);
      envRT.dispose(); brushedMap.dispose(); leatherMap.dispose(); dialTex.dispose();
      renderer.dispose();
    },
  };
}
