/**
 * Procedural Studio-Lit PBR 3D Mechanical Chronograph (VALOIS GENÈVE — Calibre N°07)
 * Built with Three.js + RoomEnvironment PMREM studio reflections + ACESFilmic tone mapping.
 *
 * 6 Z-Explodable Horological Sub-Assemblies:
 *   1. Exhibition Caseback    (z: -0.22 -> -0.92)
 *   2. Grade 5 Titanium Case, Lugs, Curved Calfskin Straps, Fluted Crown & Pushers
 *   3. Calibre V-07 Movement  (toothed 3D extruded gears, gold bridges, ruby jewels, live balance wheel)
 *   4. Sunburst Obsidian Dial (1024px canvas print + 12 extruded 3D gold baton indices)
 *   5. Faceted Dauphine Hands (live sweeping chronograph seconds hand)
 *   6. Stepped Gold Bezel & Domed Box Sapphire Crystal (z: +0.18 -> +1.50)
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/** Build a real toothed 3D gear using THREE.Shape + ExtrudeGeometry */
function createGearGeometry(teeth, outerR, innerR, holeR, depth) {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.42;
    const a3 = a0 + step * 0.68;
    const a4 = a0 + step * 0.88;

    const p0x = Math.cos(a0) * innerR;
    const p0y = Math.sin(a0) * innerR;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);

    shape.lineTo(Math.cos(a1) * innerR, Math.sin(a1) * innerR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * innerR, Math.sin(a4) * innerR);
  }
  shape.closePath();

  if (holeR > 0) {
    const hole = new THREE.Path();
    hole.absarc(0, 0, holeR, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

/** Generate high-DPI brushed sunburst obsidian dial texture */
function createDialTexture() {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  // Sunburst radial gradient
  const grad = ctx.createRadialGradient(cx * 0.85, cy * 0.78, 30, cx, cy, size * 0.52);
  grad.addColorStop(0, '#221f1a');
  grad.addColorStop(0.55, '#11100e');
  grad.addColorStop(1, '#080707');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle concentric sunburst brushed lines
  ctx.strokeStyle = 'rgba(200, 169, 126, 0.035)';
  ctx.lineWidth = 1;
  for (let r = 40; r < 490; r += 5) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Outer precision minute railway track
  ctx.strokeStyle = 'rgba(228, 203, 163, 0.45)';
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const isFive = i % 5 === 0;
    const r0 = isFive ? 446 : 458;
    const r1 = 472;
    ctx.lineWidth = isFive ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.stroke();
  }

  // Twin recessed chronograph sub-dials at 9 & 3 o'clock
  [cx - 172, cx + 172].forEach((sx, idx) => {
    const sg = ctx.createRadialGradient(sx, cy, 10, sx, cy, 102);
    sg.addColorStop(0, '#0a0908');
    sg.addColorStop(1, '#181613');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(sx, cy, 98, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(200, 169, 126, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();

    for (let t = 0; t < 12; t++) {
      const a = (t / 12) * Math.PI * 2;
      ctx.lineWidth = t % 3 === 0 ? 2.5 : 1.2;
      ctx.beginPath();
      ctx.moveTo(sx + Math.cos(a) * 76, cy + Math.sin(a) * 76);
      ctx.lineTo(sx + Math.cos(a) * 90, cy + Math.sin(a) * 90);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(228, 203, 163, 0.65)';
    ctx.font = '500 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(idx === 0 ? '30' : '60', sx, cy - 52);
  });

  // Maison Typography
  ctx.fillStyle = '#F2ECE1';
  ctx.font = '500 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('V A L O I S', cx, cy - 175);

  ctx.fillStyle = '#C8A97E';
  ctx.font = '500 18px monospace';
  ctx.fillText('G E N È V E', cx, cy - 138);

  ctx.fillStyle = 'rgba(242, 236, 225, 0.52)';
  ctx.font = '500 16px monospace';
  ctx.fillText('C A L I B R E   N ° 0 7', cx, cy + 205);

  ctx.fillStyle = 'rgba(200, 169, 126, 0.55)';
  ctx.font = '500 15px monospace';
  ctx.fillText('S W I S S   M A D E', cx, cy + 372);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Generate brushed Côtes de Genève mainplate texture */
function createMovementPlateTexture() {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#24211d';
  ctx.fillRect(0, 0, size, size);

  for (let x = 0; x < size; x += 28) {
    const g = ctx.createLinearGradient(x, 0, x + 28, 0);
    g.addColorStop(0, 'rgba(255,244,220,0.03)');
    g.addColorStop(0.5, 'rgba(255,244,220,0.12)');
    g.addColorStop(1, 'rgba(0,0,0,0.16)');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 28, size);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Build curved leather strap curving organically back along -Z */
function createCurvedStrap(signY, material) {
  const group = new THREE.Group();
  const segCount = 10;
  for (let i = 0; i < segCount; i++) {
    const t = i / (segCount - 1);
    const width = 1.24 - t * 0.24;
    const segLen = 0.28;
    const thick = 0.14 - t * 0.04;
    const geo = new THREE.BoxGeometry(width, segLen, thick);
    const mesh = new THREE.Mesh(geo, material);

    const angle = t * 0.72;
    const y = signY * (1.42 + t * 1.92);
    const z = -0.05 - Math.pow(t, 1.85) * 0.88;
    mesh.position.set(0, y, z);
    mesh.rotation.x = signY * angle;
    group.add(mesh);
  }
  return group;
}

export function createWatch3DStage(canvas) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.matchMedia('(pointer: coarse)').matches;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();

  // Real Studio Softbox Reflections via RoomEnvironment PMREM
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
  camera.position.set(0, 0, 7.6);

  // Sculpted Commercial Watchmaking Lighting
  const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.4);
  keyLight.position.set(4.5, 5.2, 6.0);

  const fillLight = new THREE.DirectionalLight(0xd9e4f5, 0.95);
  fillLight.position.set(-5.0, -1.5, 4.0);

  const rimLight = new THREE.DirectionalLight(0xe5b87c, 2.3);
  rimLight.position.set(-3.2, 4.0, -4.5);

  const bottomBounce = new THREE.PointLight(0xc8a97e, 1.4, 12);
  bottomBounce.position.set(0.5, -3.5, 2.5);

  scene.add(keyLight, fillLight, rimLight, bottomBounce);

  // PBR Materials
  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0x3b3834,
    metalness: 0.9,
    roughness: 0.34,
    envMapIntensity: 1.35,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x191817,
    metalness: 0.85,
    roughness: 0.42,
    envMapIntensity: 1.1,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xdfb980,
    metalness: 0.95,
    roughness: 0.2,
    envMapIntensity: 1.6,
  });
  const brushedGoldMat = new THREE.MeshStandardMaterial({
    color: 0xc8a46d,
    metalness: 0.92,
    roughness: 0.32,
    envMapIntensity: 1.45,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xd6dae0,
    metalness: 0.96,
    roughness: 0.16,
    envMapIntensity: 1.6,
  });
  const rubyMat = new THREE.MeshPhysicalMaterial({
    color: 0xc9143c,
    metalness: 0.08,
    roughness: 0.08,
    clearcoat: 1,
    emissive: 0x450412,
    emissiveIntensity: 0.45,
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x1a1613,
    metalness: 0.05,
    roughness: 0.86,
    envMapIntensity: 0.5,
  });

  const dialTex = createDialTexture();
  const dialMat = new THREE.MeshStandardMaterial({
    map: dialTex,
    metalness: 0.28,
    roughness: 0.45,
    envMapIntensity: 0.95,
  });

  const plateTex = createMovementPlateTexture();
  const plateMat = new THREE.MeshStandardMaterial({
    map: plateTex,
    metalness: 0.84,
    roughness: 0.34,
    envMapIntensity: 1.25,
  });

  const sapphireMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4f8ff,
    transparent: true,
    opacity: 0.2,
    metalness: 0.04,
    roughness: 0.04,
    ior: 1.77,
    reflectivity: 1,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    depthWrite: false,
    side: THREE.FrontSide,
    envMapIntensity: 2.0,
  });

  // Master Watch Assembly Rig
  const watchRoot = new THREE.Group();
  scene.add(watchRoot);

  // -------------------------------------------------------------------------
  // LAYER 1: Exhibition Caseback
  // -------------------------------------------------------------------------
  const casebackGroup = new THREE.Group();
  const casebackRing = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.08, 24, 64), titaniumMat);
  const casebackGlass = new THREE.Mesh(new THREE.CircleGeometry(1.3, 48), sapphireMat);
  casebackGlass.rotation.y = Math.PI;
  casebackGroup.add(casebackRing, casebackGlass);
  watchRoot.add(casebackGroup);

  // -------------------------------------------------------------------------
  // LAYER 2: Grade 5 Titanium Case, Chamfered Lugs, Crown, Pushers & Straps
  // -------------------------------------------------------------------------
  const caseGroup = new THREE.Group();
  const midCase = new THREE.Mesh(new THREE.CylinderGeometry(1.44, 1.41, 0.34, 72, 1, true), titaniumMat);
  midCase.rotation.x = Math.PI / 2;
  const innerChamber = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.32, 64, 1, true), darkMetalMat);
  innerChamber.rotation.x = Math.PI / 2;
  const caseLip = new THREE.Mesh(new THREE.TorusGeometry(1.425, 0.032, 20, 72), titaniumMat);
  caseLip.position.z = 0.16;
  caseGroup.add(midCase, innerChamber, caseLip);

  // 4 Sculpted Angled Lugs
  [
    [-0.78, 1.34, 0.22],
    [0.78, 1.34, -0.22],
    [-0.78, -1.34, -0.22],
    [0.78, -1.34, 0.22],
  ].forEach(([lx, ly, rz]) => {
    const lug = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.64, 0.22), titaniumMat);
    lug.position.set(lx, ly, -0.04);
    lug.rotation.z = rz;
    lug.rotation.x = ly > 0 ? 0.22 : -0.22;
    caseGroup.add(lug);
  });

  // Curved Tapered Calfskin Straps + Champagne Gold Tang Buckle Pin
  caseGroup.add(createCurvedStrap(1, leatherMat));
  caseGroup.add(createCurvedStrap(-1, leatherMat));

  // Fluted Knurled Champagne Gold Winding Crown at 3 o'clock
  const crownGroup = new THREE.Group();
  crownGroup.position.set(1.54, 0, 0.02);
  crownGroup.rotation.z = -Math.PI / 2;
  const crownCore = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.19, 0.22, 32), goldMat);
  crownGroup.add(crownCore);
  for (let k = 0; k < 18; k++) {
    const a = (k / 18) * Math.PI * 2;
    const flute = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.2, 0.03), brushedGoldMat);
    flute.position.set(Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2);
    flute.rotation.y = -a;
    crownGroup.add(flute);
  }
  caseGroup.add(crownGroup);

  // Twin Chronograph Pushers at 2 o'clock & 4 o'clock
  [0.52, -0.52].forEach((ang) => {
    const pusher = new THREE.Group();
    pusher.position.set(Math.cos(ang) * 1.5, Math.sin(ang) * 1.5, 0.02);
    pusher.rotation.z = ang - Math.PI / 2;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.18, 20), titaniumMat);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.105, 0.1, 24), titaniumMat);
    cap.position.y = 0.09;
    pusher.add(stem, cap);
    caseGroup.add(pusher);
  });

  watchRoot.add(caseGroup);

  // -------------------------------------------------------------------------
  // LAYER 3: Calibre V-07 Live Mechanical Movement
  // -------------------------------------------------------------------------
  const movementGroup = new THREE.Group();
  const mainplate = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.32, 0.06, 64), plateMat);
  mainplate.rotation.x = Math.PI / 2;
  movementGroup.add(mainplate);

  // 3 Meshing 3D Extruded Toothed Gears
  const gearMain = new THREE.Mesh(createGearGeometry(28, 0.62, 0.53, 0.16, 0.045), brushedGoldMat);
  gearMain.position.set(-0.22, 0.24, 0.055);

  const gearCenter = new THREE.Mesh(createGearGeometry(20, 0.44, 0.37, 0.12, 0.042), steelMat);
  gearCenter.position.set(0.32, 0.34, 0.06);

  const gearSmall = new THREE.Mesh(createGearGeometry(14, 0.28, 0.22, 0.06, 0.04), goldMat);
  gearSmall.position.set(-0.48, -0.36, 0.055);

  // Oscillating Balance Wheel & Hair Spring Escapement
  const balanceWheel = new THREE.Group();
  balanceWheel.position.set(0.38, -0.38, 0.075);
  const balRim = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.028, 16, 48), goldMat);
  const balSpoke1 = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.025, 0.018), goldMat);
  const balSpoke2 = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.74, 0.018), goldMat);
  const balSpring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.008, 10, 40), steelMat);
  const balRuby = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.05, 20), rubyMat);
  balRuby.rotation.x = Math.PI / 2;
  balanceWheel.add(balRim, balSpoke1, balSpoke2, balSpring, balRuby);

  // Sculpted Côtes de Genève Upper Skeleton Bridge
  const bridgeShape = new THREE.Shape();
  bridgeShape.moveTo(-1.12, -0.18);
  bridgeShape.quadraticCurveTo(-0.35, 0.24, 0.96, 0.08);
  bridgeShape.lineTo(1.06, -0.18);
  bridgeShape.quadraticCurveTo(-0.15, -0.02, -1.04, -0.44);
  bridgeShape.closePath();
  const bridgeGeo = new THREE.ExtrudeGeometry(bridgeShape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  const bridgeMesh = new THREE.Mesh(bridgeGeo, titaniumMat);
  bridgeMesh.position.z = 0.095;

  // Crimson Ruby Jewel Bearings & Polished Steel Screws
  const jewels = [
    [-0.22, 0.24, 0.12],
    [0.32, 0.34, 0.12],
    [-0.48, -0.36, 0.12],
    [0, 0, 0.14],
    [0.74, -0.08, 0.14],
  ];
  jewels.forEach(([jx, jy, jz]) => {
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.014, 12, 24), goldMat);
    bezel.position.set(jx, jy, jz);
    const jewel = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.03, 20), rubyMat);
    jewel.rotation.x = Math.PI / 2;
    jewel.position.set(jx, jy, jz + 0.005);
    movementGroup.add(bezel, jewel);
  });

  movementGroup.add(gearMain, gearCenter, gearSmall, balanceWheel, bridgeMesh);
  watchRoot.add(movementGroup);

  // -------------------------------------------------------------------------
  // LAYER 4: Sunburst Obsidian Dial (upright CircleGeometry UVs) + 12 Extruded 3D Gold Baton Indices
  // -------------------------------------------------------------------------
  const dialGroup = new THREE.Group();
  const dialBacking = new THREE.Mesh(new THREE.CylinderGeometry(1.31, 1.31, 0.03, 64), darkMetalMat);
  dialBacking.rotation.x = Math.PI / 2;
  const dialFace = new THREE.Mesh(new THREE.CircleGeometry(1.31, 64), dialMat);
  dialFace.position.z = 0.017;
  dialGroup.add(dialBacking, dialFace);

  // 12 Real 3D Metallic Hour Indices (Double Baton at 12 o'clock)
  for (let h = 0; h < 12; h++) {
    const a = (h / 12) * Math.PI * 2;
    const isCardinal = h % 3 === 0;
    const len = isCardinal ? 0.2 : 0.13;
    const r = 1.07;

    if (h === 0) {
      [-0.038, 0.038].forEach((ox) => {
        const baton = new THREE.Mesh(new THREE.BoxGeometry(0.034, len, 0.035), goldMat);
        baton.position.set(ox, r, 0.028);
        dialGroup.add(baton);
      });
    } else {
      const baton = new THREE.Mesh(new THREE.BoxGeometry(isCardinal ? 0.04 : 0.026, len, 0.032), goldMat);
      baton.position.set(Math.sin(a) * r, Math.cos(a) * r, 0.028);
      baton.rotation.z = -a;
      dialGroup.add(baton);
    }
  }

  // Twin Sub-Dial Gold Chapter Rings + Sub-Hands
  [-0.45, 0.45].forEach((sx, idx) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.011, 12, 40), brushedGoldMat);
    ring.position.set(sx, 0, 0.022);
    const subHand = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.19, 0.015), goldMat);
    subHand.position.set(sx, 0.06, 0.032);
    subHand.rotation.z = idx === 0 ? 0.25 : -0.95;
    dialGroup.add(ring, subHand);
  });

  watchRoot.add(dialGroup);

  // -------------------------------------------------------------------------
  // LAYER 5: Sculpted 3D Dauphine Hands + Live Sweeping Seconds Hand
  // -------------------------------------------------------------------------
  const handsGroup = new THREE.Group();

  const hourPivot = new THREE.Group();
  const hourBlade = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.68, 0.022), steelMat);
  hourBlade.position.y = 0.28;
  hourPivot.add(hourBlade);
  hourPivot.rotation.z = 0.92; // ~10:10 horological presentation angle!

  const minPivot = new THREE.Group();
  const minBlade = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.98, 0.022), steelMat);
  minBlade.position.y = 0.43;
  minPivot.add(minBlade);
  minPivot.position.z = 0.028;
  minPivot.rotation.z = -1.04; // ~10:10!

  const secPivot = new THREE.Group();
  const secBlade = new THREE.Mesh(new THREE.BoxGeometry(0.018, 1.32, 0.016), goldMat);
  secBlade.position.y = 0.44;
  const secCap = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.075, 24), goldMat);
  secCap.rotation.x = Math.PI / 2;
  secPivot.add(secBlade, secCap);
  secPivot.position.z = 0.056;

  handsGroup.add(hourPivot, minPivot, secPivot);
  watchRoot.add(handsGroup);

  // -------------------------------------------------------------------------
  // LAYER 6: Stepped Brushed Champagne Gold Bezel + Domed Box Sapphire Crystal
  // -------------------------------------------------------------------------
  const bezelCrystalGroup = new THREE.Group();

  const bezelOuter = new THREE.Mesh(new THREE.TorusGeometry(1.37, 0.095, 28, 72), goldMat);
  const bezelInner = new THREE.Mesh(new THREE.TorusGeometry(1.29, 0.04, 20, 72), brushedGoldMat);
  bezelInner.position.z = 0.04;

  // Real Spherical Domed Box Sapphire Crystal Cap
  const domeRadius = 4.6;
  const thetaMax = Math.asin(1.32 / domeRadius);
  const crystalGeo = new THREE.SphereGeometry(domeRadius, 64, 24, 0, Math.PI * 2, 0, thetaMax);
  crystalGeo.rotateX(Math.PI / 2);
  const crystalMesh = new THREE.Mesh(crystalGeo, sapphireMat);
  crystalMesh.position.z = -(Math.cos(thetaMax) * domeRadius) + 0.08;

  bezelCrystalGroup.add(bezelOuter, bezelInner, crystalMesh);
  watchRoot.add(bezelCrystalGroup);

  // -------------------------------------------------------------------------
  // Scroll-Driven Rig State & Frame-Rate-Independent Damping Loop
  // -------------------------------------------------------------------------
  const targetRig = {
    x: 0,
    y: -0.08,
    rotX: 0.12,
    rotY: -0.24,
    rotZ: 0.02,
    scale: 1.0,
    explode: 0.0,
  };

  const currentRig = { ...targetRig };

  const applyAssembly = () => {
    const e = currentRig.explode;
    casebackGroup.position.z = THREE.MathUtils.lerp(-0.2, -0.92, e);
    caseGroup.position.z = THREE.MathUtils.lerp(0.0, -0.18, e);
    movementGroup.position.z = THREE.MathUtils.lerp(-0.04, 0.28, e);
    dialGroup.position.z = THREE.MathUtils.lerp(0.11, 0.88, e);
    handsGroup.position.z = THREE.MathUtils.lerp(0.15, 1.18, e);
    bezelCrystalGroup.position.z = THREE.MathUtils.lerp(0.18, 1.54, e);

    // Keep dial backing subtly recessed on explosion so 3D spinning gears shine cleanly from 3/4 view
    dialMat.transparent = e > 0.15;
    dialMat.opacity = THREE.MathUtils.lerp(1.0, 0.82, e);
    dialBacking.visible = e < 0.35;
  };

  let ptrX = 0;
  let ptrY = 0;
  let smoothPtrX = 0;
  let smoothPtrY = 0;
  const ac = new AbortController();

  if (!isMobile && !reduced) {
    window.addEventListener(
      'pointermove',
      (ev) => {
        ptrX = (ev.clientX / window.innerWidth - 0.5) * 2;
        ptrY = (ev.clientY / window.innerHeight - 0.5) * 2;
      },
      { passive: true, signal: ac.signal }
    );
  }

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    camera.aspect = rect.width / rect.height;
    camera.fov = rect.width < 768 ? 40 : 32;
    camera.updateProjectionMatrix();
    renderer.setSize(rect.width, rect.height, false);
  };
  resize();

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault(), { signal: ac.signal });

  let elapsed = 0;
  let lastNow = performance.now();
  let rafId = 0;

  const renderOnce = () => {
    applyAssembly();
    watchRoot.position.set(currentRig.x, currentRig.y, 0);
    watchRoot.rotation.set(currentRig.rotX, currentRig.rotY, currentRig.rotZ);
    watchRoot.scale.setScalar(currentRig.scale);
    renderer.render(scene, camera);
  };

  renderOnce();

  const tick = (now) => {
    if (document.hidden) {
      rafId = requestAnimationFrame(tick);
      return;
    }

    const dt = Math.min((now - lastNow) / 1000, 0.05);
    lastNow = now;
    elapsed += dt;

    // Frame-rate-independent damping on all scroll rig channels
    const dampLambda = reduced ? 30 : 6.5;
    for (const k of Object.keys(currentRig)) {
      currentRig[k] = THREE.MathUtils.damp(currentRig[k], targetRig[k], dampLambda, dt);
    }

    smoothPtrX = THREE.MathUtils.damp(smoothPtrX, ptrX, 4.5, dt);
    smoothPtrY = THREE.MathUtils.damp(smoothPtrY, ptrY, 4.5, dt);

    // Live Horological Mechanical Motion (pauses under prefers-reduced-motion)
    if (!reduced) {
      secPivot.rotation.z = -(elapsed * (Math.PI * 2)) / 18;
      gearMain.rotation.z = -elapsed * 0.42;
      gearCenter.rotation.z = elapsed * 0.68;
      gearSmall.rotation.z = -elapsed * 1.1;
      balanceWheel.rotation.z = Math.sin(elapsed * 14.5) * 0.45;
    }

    applyAssembly();

    const floatY = reduced ? 0 : Math.sin(elapsed * 1.25) * 0.045;
    watchRoot.position.set(currentRig.x, currentRig.y + floatY, 0);
    watchRoot.rotation.set(
      currentRig.rotX + smoothPtrY * 0.14,
      currentRig.rotY + smoothPtrX * 0.22,
      currentRig.rotZ
    );
    watchRoot.scale.setScalar(currentRig.scale);

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(tick);
  };

  rafId = requestAnimationFrame(tick);

  return {
    targetRig,
    dispose() {
      ac.abort();
      ro.disconnect();
      cancelAnimationFrame(rafId);
      envRT.dispose();
      dialTex.dispose();
      plateTex.dispose();
      scene.traverse((obj) => {
        if (obj.isMesh) {
          obj.geometry?.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m?.dispose?.());
        }
      });
      renderer.dispose();
    },
  };
}
