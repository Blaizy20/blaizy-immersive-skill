import * as THREE from 'three';

function createRadialBrushTexture(size = 512) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);
  const cx = size / 2;
  for (let i = 0; i < 900; i++) {
    const angle = Math.random() * Math.PI * 2;
    const r0 = 20 + Math.random() * (size * 0.25);
    const r1 = r0 + 40 + Math.random() * (size * 0.24);
    const v = 100 + Math.floor(Math.random() * 64);
    ctx.strokeStyle = `rgba(${v},${v},${v},0.22)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * r0, cx + Math.sin(angle) * r0);
    ctx.lineTo(cx + Math.cos(angle) * r1, cx + Math.sin(angle) * r1);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createCotesDeGeneveTexture(size = 512) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const stripes = 14;
  const w = size / stripes;
  for (let i = 0; i < stripes; i++) {
    const grad = ctx.createLinearGradient(i * w, 0, (i + 1) * w, 0);
    grad.addColorStop(0, '#72757c');
    grad.addColorStop(0.5, '#d5d8de');
    grad.addColorStop(1, '#686b72');
    ctx.fillStyle = grad;
    ctx.fillRect(i * w, 0, w, size);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLeatherTexture(size = 512) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#332219';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 4800; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 1 + Math.random() * 2.8;
    const shade = 26 + Math.floor(Math.random() * 34);
    ctx.fillStyle = `rgba(${shade + 18},${shade + 5},${shade - 2},0.35)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Twin recessed saddle-stitch lines along left & right edges
  ctx.strokeStyle = '#6f523a';
  ctx.lineWidth = 5;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.moveTo(46, 0);
  ctx.lineTo(46, size);
  ctx.moveTo(size - 46, 0);
  ctx.lineTo(size - 46, size);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDialTexture(size = 1024) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const cx = size / 2;

  // Sunburst obsidian dial with refined dark-on-dark surface legibility
  const bg = ctx.createRadialGradient(cx * 0.9, cx * 0.82, 24, cx, cx, cx);
  bg.addColorStop(0, '#36322d');
  bg.addColorStop(0.55, '#1c1a18');
  bg.addColorStop(1, '#0e0d0c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Fine sunburst lines
  ctx.save();
  ctx.translate(cx, cx);
  for (let i = 0; i < 360; i++) {
    ctx.rotate((Math.PI * 2) / 360);
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,248,234,0.065)' : 'rgba(0,0,0,0.08)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(cx, 0);
    ctx.stroke();
  }
  ctx.restore();

  // Outer minute railroad track
  ctx.save();
  ctx.translate(cx, cx);
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const major = i % 5 === 0;
    ctx.strokeStyle = major ? '#ebd19c' : 'rgba(235,209,156,0.58)';
    ctx.lineWidth = major ? 3.5 : 1.8;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 440, Math.sin(a) * 440);
    ctx.lineTo(Math.cos(a) * (major ? 466 : 458), Math.sin(a) * (major ? 466 : 458));
    ctx.stroke();
  }
  ctx.restore();

  // Dual recessed snailed chronograph sub-dials at 3 and 9 o'clock
  const drawSubdial = (sx, sy, labels) => {
    const r = 114;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.fillStyle = '#0d0c0b';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    // Concentric snailing grooves
    for (let gr = 16; gr < r; gr += 6) {
      ctx.strokeStyle = 'rgba(216,186,132,0.07)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, gr, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(216,186,132,0.48)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    // Subdial ticks
    for (let t = 0; t < 12; t++) {
      const a = (t / 12) * Math.PI * 2;
      ctx.strokeStyle = t % 3 === 0 ? '#d8ba84' : 'rgba(216,186,132,0.45)';
      ctx.lineWidth = t % 3 === 0 ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (r - 16), Math.sin(a) * (r - 16));
      ctx.lineTo(Math.cos(a) * (r - 4), Math.sin(a) * (r - 4));
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(216,186,132,0.72)';
    ctx.font = '500 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labels[0], 0, -r + 32);
    ctx.fillText(labels[1], 0, r - 30);
    ctx.restore();
  };
  drawSubdial(cx - 190, cx + 10, ['60', '30']);
  drawSubdial(cx + 190, cx + 10, ['30', '15']);

  // Crisp Geneva manufacture typography
  ctx.fillStyle = '#e7d0a3';
  ctx.textAlign = 'center';
  ctx.font = '600 40px Georgia, serif';
  ctx.fillText('V A L O I S', cx, cx - 155);
  ctx.fillStyle = 'rgba(231,208,163,0.72)';
  ctx.font = '400 18px Georgia, serif';
  ctx.fillText('G E N È V E', cx, cx - 118);

  ctx.fillStyle = 'rgba(231,208,163,0.58)';
  ctx.font = '500 16px sans-serif';
  ctx.fillText('CALIBRE V-07', cx, cx + 235);
  ctx.fillText('SWISS MADE', cx, cx + 382);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#090808');

  // Overhead warm softbox + side cool rim strip + bottom fill bounce
  const topBox = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 7),
    new THREE.MeshBasicMaterial({ color: '#fff4df' })
  );
  topBox.position.set(0, 7.5, 4);
  topBox.rotation.x = Math.PI / 2.4;
  envScene.add(topBox);

  const leftStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 12),
    new THREE.MeshBasicMaterial({ color: '#d7e3f5' })
  );
  leftStrip.position.set(-8, 1.5, 4);
  leftStrip.rotation.y = Math.PI / 2.6;
  envScene.add(leftStrip);

  const rightStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 11),
    new THREE.MeshBasicMaterial({ color: '#f3d4a0' })
  );
  rightStrip.position.set(8.5, 1.0, 3.5);
  rightStrip.rotation.y = -Math.PI / 2.4;
  envScene.add(rightStrip);

  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return envRT;
}

function createToothedGear(outerR, innerR, teeth, depth, mat) {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.45;
    const a3 = a0 + step * 0.68;
    const p0x = Math.cos(a0) * innerR;
    const p0y = Math.sin(a0) * innerR;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);
    shape.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
  }
  shape.closePath();

  // Cut 5 weight-saving spokes inside larger gears
  if (outerR > 0.34) {
    const spokeCount = 5;
    for (let s = 0; s < spokeCount; s++) {
      const hole = new THREE.Path();
      const sa0 = (s / spokeCount) * Math.PI * 2 + 0.16;
      const sa1 = ((s + 1) / spokeCount) * Math.PI * 2 - 0.16;
      const hrIn = innerR * 0.32;
      const hrOut = innerR * 0.78;
      hole.absarc(0, 0, hrOut, sa0, sa1, false);
      hole.absarc(0, 0, hrIn, sa1, sa0, true);
      hole.closePath();
      shape.holes.push(hole);
    }
  } else {
    const centerHole = new THREE.Path();
    centerHole.absarc(0, 0, innerR * 0.34, 0, Math.PI * 2, true);
    shape.holes.push(centerHole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
    curveSegments: 10,
  });
  geo.center();
  return new THREE.Mesh(geo, mat);
}

function createDauphineHand(length, baseHalfW, depth, mat) {
  const shape = new THREE.Shape();
  shape.moveTo(-baseHalfW * 0.45, -length * 0.16);
  shape.lineTo(baseHalfW * 0.45, -length * 0.16);
  shape.lineTo(baseHalfW, 0);
  shape.lineTo(0, length);
  shape.lineTo(-baseHalfW, 0);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.75,
    bevelSize: baseHalfW * 0.35,
    bevelSegments: 1,
  });
  return new THREE.Mesh(geo, mat);
}

function createCurvedStrapHalf(isTop, leatherMat, goldMat) {
  const group = new THREE.Group();
  const dir = isTop ? 1 : -1;

  // Arched curved strap profile wrapping smoothly back behind the case
  const segments = 18;
  const strapLen = 2.65;
  const geo = new THREE.BoxGeometry(1.42, strapLen, 0.17, 6, segments, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i); // -strapLen/2 .. +strapLen/2
    const t = isTop ? (y + strapLen / 2) / strapLen : (strapLen / 2 - y) / strapLen; // 0 at lugs -> 1 at tip
    const taper = 1 - t * 0.18;
    pos.setX(i, pos.getX(i) * taper);
    // Natural downward wrist arc behind case
    const bendZ = -Math.pow(t, 1.85) * 1.45;
    pos.setZ(i, pos.getZ(i) + bendZ);
  }
  geo.computeVertexNormals();

  const strap = new THREE.Mesh(geo, leatherMat);
  strap.position.set(0, dir * (1.76 + strapLen * 0.46), -0.06);
  group.add(strap);

  if (isTop) {
    // Dual stitched leather keeper loops + chamfered 18k champagne-gold tang buckle
    const keeper = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.24, 0.25), leatherMat);
    keeper.position.set(0, 3.25, -0.52);
    keeper.rotation.x = 0.58;
    group.add(keeper);

    const buckleGroup = new THREE.Group();
    const frameBarTop = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.11, 0.12), goldMat);
    frameBarTop.position.set(0, 0.26, 0);
    const frameBarL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.54, 0.12), goldMat);
    frameBarL.position.set(-0.62, 0, 0);
    const frameBarR = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.54, 0.12), goldMat);
    frameBarR.position.set(0.62, 0, 0);
    const tang = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.05), goldMat);
    tang.position.set(0, 0.04, 0.04);
    buckleGroup.add(frameBarTop, frameBarL, frameBarR, tang);
    buckleGroup.position.set(0, 4.18, -1.42);
    buckleGroup.rotation.x = 0.85;
    group.add(buckleGroup);
  }

  return group;
}

export function createWatchScene(canvas, { onFirstFrame } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.38;

  const scene = new THREE.Scene();
  const envRT = createStudioEnvironment(renderer);
  scene.environment = envRT.texture;

  const camera = new THREE.PerspectiveCamera(25, window.innerWidth / window.innerHeight, 0.1, 80);
  camera.position.set(0, 0, 8.8);

  // Sculpted studio lighting rig with dark-on-dark surface clarity & dynamic calibre fill
  const hemiFill = new THREE.HemisphereLight('#f6f0e4', '#2c251d', 0.85);
  scene.add(hemiFill);

  const keyLight = new THREE.DirectionalLight('#fff5e4', 2.8);
  keyLight.position.set(4.5, 6.2, 8.0);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#cadcf8', 2.0);
  rimLight.position.set(-6.5, 2.8, -2.2);
  scene.add(rimLight);

  const warmFill = new THREE.PointLight('#ecc68a', 2.2, 20);
  warmFill.position.set(2.5, -3.2, 4.6);
  scene.add(warmFill);

  // Dedicated inspection light illuminating internal gears, bridges & hairspring when opened
  const calibreFillLight = new THREE.PointLight('#fff3dc', 0.8, 14);
  calibreFillLight.position.set(-0.6, 0.4, 3.8);
  scene.add(calibreFillLight);

  // Materials
  const brushTex = createRadialBrushTexture();
  const cotesTex = createCotesDeGeneveTexture();
  const leatherTex = createLeatherTexture();
  const dialTex = createDialTexture();

  const titaniumMat = new THREE.MeshStandardMaterial({
    color: '#b6b3ac',
    metalness: 0.9,
    roughness: 0.24,
    bumpMap: brushTex,
    bumpScale: 0.008,
  });

  const handMetalMat = new THREE.MeshStandardMaterial({
    color: '#eeebe4',
    metalness: 0.94,
    roughness: 0.14,
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: '#e5c488',
    metalness: 0.95,
    roughness: 0.16,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: '#d8b065',
    metalness: 0.92,
    roughness: 0.2,
  });

  const rhodiumBridgeMat = new THREE.MeshStandardMaterial({
    color: '#d6d9e0',
    map: cotesTex,
    metalness: 0.85,
    roughness: 0.22,
  });

  const bluedSteelMat = new THREE.MeshStandardMaterial({
    color: '#1b4794',
    metalness: 0.9,
    roughness: 0.16,
  });

  const rubyMat = new THREE.MeshPhysicalMaterial({
    color: '#b80f3c',
    emissive: '#3e0412',
    emissiveIntensity: 0.45,
    metalness: 0.1,
    roughness: 0.08,
    transmission: 0.35,
    clearcoat: 1,
  });

  const leatherMat = new THREE.MeshStandardMaterial({
    map: leatherTex,
    bumpMap: leatherTex,
    bumpScale: 0.024,
    roughness: 0.72,
    metalness: 0.04,
  });

  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.16,
    roughness: 0.04,
    metalness: 0.05,
    reflectivity: 0.95,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    depthWrite: false,
  });

  // Root Assembly + Explodable Layers
  const watchRoot = new THREE.Group();
  scene.add(watchRoot);

  const layers = {
    caseback: new THREE.Group(),
    caseBody: new THREE.Group(),
    movement: new THREE.Group(),
    dial: new THREE.Group(),
    hands: new THREE.Group(),
    bezel: new THREE.Group(),
  };
  Object.values(layers).forEach((g) => watchRoot.add(g));

  // 1. EXHIBITION CASEBACK
  const casebackRing = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.11, 20, 72), titaniumMat);
  casebackRing.position.z = -0.34;
  const backSapphire = new THREE.Mesh(new THREE.CircleGeometry(1.44, 64), crystalMat);
  backSapphire.position.z = -0.35;
  backSapphire.rotation.y = Math.PI;
  layers.caseback.add(casebackRing, backSapphire);

  // 2. SCULPTED MULTI-STEPPED LATHE CASE, FACETED LUGS, FLUTED CROWN, PUSHERS & STITCHED STRAP
  const caseProfile = [
    new THREE.Vector2(1.46, -0.34),
    new THREE.Vector2(1.66, -0.26),
    new THREE.Vector2(1.73, -0.08),
    new THREE.Vector2(1.73, 0.14),
    new THREE.Vector2(1.67, 0.25),
    new THREE.Vector2(1.54, 0.28),
    new THREE.Vector2(1.48, 0.18),
    new THREE.Vector2(1.48, -0.24),
  ];
  const caseLatheGeo = new THREE.LatheGeometry(caseProfile, 84);
  caseLatheGeo.rotateX(Math.PI / 2);
  const caseMid = new THREE.Mesh(caseLatheGeo, titaniumMat);
  layers.caseBody.add(caseMid);

  // 4 Faceted Downturned Lugs
  const lugShape = new THREE.Shape();
  lugShape.moveTo(-0.14, 0);
  lugShape.lineTo(0.14, 0);
  lugShape.lineTo(0.10, 0.72);
  lugShape.lineTo(-0.10, 0.72);
  lugShape.closePath();
  const lugGeo = new THREE.ExtrudeGeometry(lugShape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  lugGeo.center();
  [
    [-0.84, 1.72, 0.12, 0.14],
    [0.84, 1.72, -0.12, 0.14],
    [-0.84, -1.72, -0.12, -0.14],
    [0.84, -1.72, 0.12, -0.14],
  ].forEach(([lx, ly, rz, rx]) => {
    const lug = new THREE.Mesh(lugGeo, titaniumMat);
    lug.position.set(lx, ly, -0.05);
    lug.rotation.set(rx, 0, rz);
    layers.caseBody.add(lug);
  });

  // 18-Flute Champagne-Gold Winding Crown + Twin Chamfered Chronograph Pushers
  const crownGroup = new THREE.Group();
  const crownCore = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.22, 36), goldMat);
  crownCore.rotation.z = Math.PI / 2;
  crownGroup.add(crownCore);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.032, 0.032), goldMat);
    ridge.position.set(0, Math.cos(a) * 0.245, Math.sin(a) * 0.245);
    ridge.rotation.x = a;
    crownGroup.add(ridge);
  }
  crownGroup.position.set(1.83, 0, -0.01);
  layers.caseBody.add(crownGroup);

  [0.54, -0.54].forEach((py) => {
    const angle = py > 0 ? 0.34 : -0.34;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.28, 20), titaniumMat);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.11, 24), titaniumMat);
    cap.position.y = 0.14;
    const pusher = new THREE.Group();
    pusher.add(stem, cap);
    pusher.rotation.z = -Math.PI / 2 + angle;
    pusher.position.set(Math.cos(angle) * 1.78, Math.sin(angle) * 1.78, -0.01);
    layers.caseBody.add(pusher);
  });

  // Curved Stitched Leather Strap + Buckle
  layers.caseBody.add(createCurvedStrapHalf(true, leatherMat, goldMat));
  layers.caseBody.add(createCurvedStrapHalf(false, leatherMat, goldMat));

  // 3. CALIBRE V-07: MAINPLATE, CÔTES DE GENÈVE BRIDGES, 5 MESHING GEARS, BLUED SCREWS, RUBIES & SPIRAL HAIRSPRING
  const mainplate = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.42, 0.09, 64), titaniumMat);
  mainplate.rotation.x = Math.PI / 2;
  mainplate.position.z = -0.18;
  layers.movement.add(mainplate);

  // Sculpted Upper & Lower Côtes de Genève Bridges (openworked to showcase gears + balance wheel!)
  const upperBridgeShape = new THREE.Shape();
  upperBridgeShape.absarc(0, 0, 1.32, 0.25, Math.PI * 0.92, false);
  upperBridgeShape.lineTo(-0.45, 0.12);
  upperBridgeShape.lineTo(0.45, 0.18);
  upperBridgeShape.closePath();
  const upperBridge = new THREE.Mesh(
    new THREE.ExtrudeGeometry(upperBridgeShape, {
      depth: 0.075,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    }),
    rhodiumBridgeMat
  );
  upperBridge.position.z = 0.02;
  layers.movement.add(upperBridge);

  // Lower right bridge leaving 7 o'clock balance wheel 100% open & prominent
  const lowerBridgeShape = new THREE.Shape();
  lowerBridgeShape.absarc(0, 0, 1.32, -Math.PI * 0.35, 0.15, false);
  lowerBridgeShape.lineTo(0.28, -0.05);
  lowerBridgeShape.lineTo(0.22, -0.82);
  lowerBridgeShape.closePath();
  const lowerBridge = new THREE.Mesh(
    new THREE.ExtrudeGeometry(lowerBridgeShape, {
      depth: 0.07,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelSegments: 2,
    }),
    rhodiumBridgeMat
  );
  lowerBridge.position.z = 0.01;
  layers.movement.add(lowerBridge);

  // 5 Interlocking Mechanical Gears
  const gearSpecs = [
    { x: 0, y: 0, rOut: 0.48, rIn: 0.41, teeth: 28, z: -0.04, speed: 0.32, mat: brassMat }, // Center wheel
    { x: -0.68, y: 0.42, rOut: 0.42, rIn: 0.36, teeth: 24, z: -0.05, speed: -0.38, mat: goldMat }, // Barrel gear
    { x: 0.66, y: 0.34, rOut: 0.35, rIn: 0.29, teeth: 20, z: -0.02, speed: -0.46, mat: brassMat }, // Third wheel
    { x: 0.56, y: -0.44, rOut: 0.30, rIn: 0.25, teeth: 18, z: 0.03, speed: 0.58, mat: goldMat }, // Fourth wheel
    { x: -0.14, y: -0.78, rOut: 0.24, rIn: 0.19, teeth: 15, z: 0.04, speed: -0.92, mat: brassMat }, // Escape wheel
  ];
  const gears = gearSpecs.map((g) => {
    const mesh = createToothedGear(g.rOut, g.rIn, g.teeth, 0.048, g.mat);
    mesh.position.set(g.x, g.y, g.z);
    layers.movement.add(mesh);
    return { mesh, speed: g.speed };
  });

  // Weighted Gold Balance Wheel + Coiled 3D Archimedean Spiral Hairspring (at ~7:30 position)
  const balanceGroup = new THREE.Group();
  balanceGroup.position.set(-0.62, -0.52, 0.08);

  const balanceRim = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.042, 16, 48), goldMat);
  const balanceCross = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.055, 0.035), goldMat);
  balanceGroup.add(balanceRim, balanceCross);
  // 8 regulating poise weights around the balance rim
  for (let w = 0; w < 8; w++) {
    const a = (w / 8) * Math.PI * 2;
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.075, 10), goldMat);
    screw.position.set(Math.cos(a) * 0.45, Math.sin(a) * 0.45, 0);
    screw.rotation.z = a + Math.PI / 2;
    balanceGroup.add(screw);
  }
  layers.movement.add(balanceGroup);

  // Coiled 3D Archimedean Spiral Hairspring inside the balance wheel
  const spiralPts = [];
  const turns = 4.5;
  const steps = 110;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = t * Math.PI * 2 * turns;
    const rad = 0.055 + t * 0.23;
    spiralPts.push(new THREE.Vector3(Math.cos(ang) * rad, Math.sin(ang) * rad, 0.045));
  }
  const spiralCurve = new THREE.CatmullRomCurve3(spiralPts);
  const hairspring = new THREE.Mesh(
    new THREE.TubeGeometry(spiralCurve, 140, 0.0085, 6, false),
    bluedSteelMat
  );
  hairspring.position.copy(balanceGroup.position);
  layers.movement.add(hairspring);

  // Crimson Ruby Jewel Bearings + Thermally Blued Screws
  const rubyPositions = [
    [0, 0, 0.105, 0.07],
    [-0.62, -0.52, 0.145, 0.078], // Prominent balance shock ruby
    [-0.68, 0.42, 0.105, 0.062],
    [0.66, 0.34, 0.105, 0.058],
    [0.56, -0.44, 0.10, 0.055],
    [-0.14, -0.78, 0.095, 0.052],
  ];
  rubyPositions.forEach(([rx, ry, rz, rad]) => {
    const chaton = new THREE.Mesh(new THREE.TorusGeometry(rad * 1.15, 0.016, 10, 24), goldMat);
    chaton.position.set(rx, ry, rz);
    const jewel = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, 0.036, 20), rubyMat);
    jewel.rotation.x = Math.PI / 2;
    jewel.position.set(rx, ry, rz + 0.006);
    layers.movement.add(chaton, jewel);
  });

  [
    [-0.95, 0.72, 0.11],
    [0.05, 1.05, 0.11],
    [0.98, 0.65, 0.11],
    [1.04, -0.18, 0.10],
    [0.64, -0.94, 0.10],
    [-0.96, -0.14, 0.06],
  ].forEach(([sx, sy, sz]) => {
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 18), bluedSteelMat);
    screw.rotation.x = Math.PI / 2;
    screw.position.set(sx, sy, sz);
    layers.movement.add(screw);
  });

  // 4. UPRIGHT SUNBURST OBSIDIAN DIAL + 3D APPLIED GOLD BATON INDICES
  const dialDisc = new THREE.Mesh(
    new THREE.CircleGeometry(1.45, 72),
    new THREE.MeshStandardMaterial({ map: dialTex, roughness: 0.42, metalness: 0.28 })
  );
  dialDisc.position.z = 0.16;
  layers.dial.add(dialDisc);

  // Raised 3D applied 18k champagne-gold baton indices (double baton at 12)
  for (let h = 0; h < 12; h++) {
    const a = (h / 12) * Math.PI * 2;
    const is12 = h === 0;
    const len = h % 3 === 0 ? 0.22 : 0.17;
    if (is12) {
      [-0.036, 0.036].forEach((dx) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.032, len, 0.028), goldMat);
        b.position.set(dx, 1.21, 0.176);
        layers.dial.add(b);
      });
    } else {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.038, len, 0.026), goldMat);
      b.position.set(Math.sin(a) * 1.21, Math.cos(a) * 1.21, 0.176);
      b.rotation.z = -a;
      layers.dial.add(b);
    }
  }

  // Tiny gold sub-dial hands
  const subLeft = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.24, 0.012), goldMat);
  subLeft.position.set(-0.54, -0.02, 0.18);
  subLeft.rotation.z = 0.65;
  const subRight = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.24, 0.012), goldMat);
  subRight.position.set(0.54, -0.02, 0.18);
  subRight.rotation.z = -0.95;
  layers.dial.add(subLeft, subRight);

  // 5. DIAMOND-CUT FACETED DAUPHINE HANDS + SWEEP CHRONOGRAPH HAND
  const hourHand = createDauphineHand(0.84, 0.068, 0.022, handMetalMat);
  hourHand.position.z = 0.21;
  hourHand.rotation.z = 0.92; // Classic 10:10 gallery framing

  const minHand = createDauphineHand(1.18, 0.056, 0.022, handMetalMat);
  minHand.position.z = 0.24;
  minHand.rotation.z = -0.98;

  const secGroup = new THREE.Group();
  const secShaft = new THREE.Mesh(new THREE.BoxGeometry(0.016, 1.46, 0.014), goldMat);
  secShaft.position.y = 0.42;
  const secCap = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.06, 20), goldMat);
  secCap.rotation.x = Math.PI / 2;
  secGroup.add(secShaft, secCap);
  secGroup.position.z = 0.27;
  layers.hands.add(hourHand, minHand, secGroup);

  // 6. STEPPED CHAMFERED 18K CHAMPAGNE-GOLD BEZEL + BOX-DOMED SAPPHIRE CRYSTAL
  const bezelProfile = [
    new THREE.Vector2(1.44, 0.16),
    new THREE.Vector2(1.66, 0.18),
    new THREE.Vector2(1.68, 0.28),
    new THREE.Vector2(1.56, 0.37),
    new THREE.Vector2(1.45, 0.36),
    new THREE.Vector2(1.43, 0.22),
  ];
  const bezelGeo = new THREE.LatheGeometry(bezelProfile, 84);
  bezelGeo.rotateX(Math.PI / 2);
  const bezelMesh = new THREE.Mesh(bezelGeo, goldMat);

  const frontSapphire = new THREE.Mesh(
    new THREE.SphereGeometry(4.4, 48, 24, 0, Math.PI * 2, 0, 0.33),
    crystalMat
  );
  frontSapphire.rotation.x = Math.PI / 2;
  frontSapphire.position.z = -3.86;
  layers.bezel.add(bezelMesh, frontSapphire);

  // Live animation state controlled smoothly by ScrollTrigger + drag orbit
  const targetState = {
    posX: 1.05,
    posY: 0,
    rotX: 0.12,
    rotY: -0.26,
    rotZ: 0.04,
    camX: 0,
    camY: 0,
    camZ: 8.8,
    lookX: 0,
    lookY: 0,
    explode: 0,
    dialClearance: 0,
  };
  const currentState = { ...targetState };
  const dragOffset = { x: 0, y: 0 };

  const ac = new AbortController();
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;
  let disposed = false;
  let rafId = 0;
  let running = false;
  let firstFrameFired = false;
  const clock = new THREE.Clock();
  const reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  let prefersReduced = reducedMQ.matches;

  function applyScenePose() {
    const mobile = window.innerWidth <= 920;
    const scale = mobile ? 0.72 : 1.0;
    watchRoot.scale.setScalar(scale);
    watchRoot.position.set(
      mobile ? currentState.posX * 0.14 : currentState.posX,
      mobile ? currentState.posY + 0.78 : currentState.posY,
      0
    );
    watchRoot.rotation.set(
      currentState.rotX + dragOffset.x,
      currentState.rotY + dragOffset.y,
      currentState.rotZ
    );

    camera.position.set(
      mobile ? currentState.camX * 0.35 : currentState.camX,
      mobile ? currentState.camY + 0.55 : currentState.camY,
      mobile ? currentState.camZ + 1.55 : currentState.camZ
    );
    camera.lookAt(
      mobile ? currentState.lookX * 0.35 : currentState.lookX,
      mobile ? currentState.lookY + 0.52 : currentState.lookY,
      0
    );

    const ex = currentState.explode;
    const clear = currentState.dialClearance;
    calibreFillLight.intensity = 0.75 + ex * 2.4;
    layers.caseback.position.z = -ex * 1.55;
    layers.caseBody.position.z = -ex * 0.45;
    layers.movement.position.z = ex * 0.32;

    layers.dial.position.set(ex * 0.36 + clear * 1.15, ex * 0.42 + clear * 0.85, ex * 1.52 + clear * 0.9);
    layers.hands.position.set(ex * 0.48 + clear * 1.25, ex * 0.54 + clear * 0.95, ex * 2.02 + clear * 1.0);
    layers.bezel.position.set(ex * 0.62 + clear * 1.38, ex * 0.66 + clear * 1.05, ex * 2.58 + clear * 1.15);
  }

  function renderOnce() {
    if (disposed) return;
    applyScenePose();
    renderer.render(scene, camera);
    if (!firstFrameFired) {
      firstFrameFired = true;
      if (onFirstFrame) onFirstFrame();
    }
  }

  function renderLoop() {
    if (disposed || document.hidden || prefersReduced) {
      running = false;
      return;
    }
    rafId = requestAnimationFrame(renderLoop);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    const k = 1 - Math.exp(-7.5 * dt);
    Object.keys(targetState).forEach((key) => {
      currentState[key] += (targetState[key] - currentState[key]) * k;
    });

    if (!isDragging) {
      dragOffset.x *= 1 - Math.min(0.06, dt * 1.8);
      dragOffset.y *= 1 - Math.min(0.06, dt * 1.8);
    }

    gears.forEach((g) => {
      g.mesh.rotation.z += g.speed * dt;
    });
    balanceGroup.rotation.z = Math.sin(elapsed * 9.5) * 0.78;
    hairspring.scale.setScalar(1 + Math.sin(elapsed * 9.5) * 0.045);
    secGroup.rotation.z = -elapsed * ((Math.PI * 2) / 60);
    subLeft.rotation.z = -elapsed * 0.55;

    renderOnce();
  }

  function syncLoopMode() {
    if (disposed) return;
    if (prefersReduced || document.hidden) {
      cancelAnimationFrame(rafId);
      running = false;
      if (prefersReduced && !document.hidden) {
        Object.assign(currentState, targetState);
        renderOnce();
      }
      return;
    }
    if (!running) {
      running = true;
      clock.getDelta();
      rafId = requestAnimationFrame(renderLoop);
    }
  }

  const onPointerDown = (e) => {
    isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
  };
  const onPointerMove = (e) => {
    if (!isDragging) return;
    dragOffset.y = Math.max(-0.9, Math.min(0.9, dragOffset.y + (e.clientX - lastX) * 0.0065));
    dragOffset.x = Math.max(-0.55, Math.min(0.55, dragOffset.x + (e.clientY - lastY) * 0.0065));
    lastX = e.clientX;
    lastY = e.clientY;
    // In reduced motion, render ONLY on-demand when user actively drags to inspect!
    if (prefersReduced) renderOnce();
  };
  const onPointerUp = () => {
    isDragging = false;
  };

  canvas.addEventListener('pointerdown', onPointerDown, { signal: ac.signal });
  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault(), { signal: ac.signal });
  window.addEventListener('pointermove', onPointerMove, { signal: ac.signal });
  window.addEventListener('pointerup', onPointerUp, { signal: ac.signal });

  const onResize = () => {
    if (disposed) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (prefersReduced) renderOnce();
  };
  window.addEventListener('resize', onResize, { signal: ac.signal });
  document.addEventListener('visibilitychange', syncLoopMode, { signal: ac.signal });
  reducedMQ.addEventListener(
    'change',
    (e) => {
      prefersReduced = e.matches;
      dragOffset.x = 0;
      dragOffset.y = 0;
      syncLoopMode();
    },
    { signal: ac.signal }
  );

  // Kick off either single static reduced-motion frame OR live loop
  if (prefersReduced) {
    Object.assign(currentState, targetState);
    renderOnce();
  } else {
    syncLoopMode();
  }

  return {
    setTarget(partial, { immediate = false } = {}) {
      Object.assign(targetState, partial);
      if (prefersReduced || immediate) {
        dragOffset.x = 0;
        dragOffset.y = 0;
        Object.assign(currentState, targetState);
        renderOnce();
      }
    },
    isRunningLoop: () => running,
    destroy() {
      if (disposed) return;
      disposed = true;
      ac.abort();
      cancelAnimationFrame(rafId);
      running = false;
      watchRoot.traverse((obj) => {
        if (obj.isMesh) {
          obj.geometry?.dispose?.();
        }
      });
      [titaniumMat, handMetalMat, goldMat, brassMat, rhodiumBridgeMat, bluedSteelMat, rubyMat, leatherMat, crystalMat].forEach((m) =>
        m.dispose()
      );
      [brushTex, cotesTex, leatherTex, dialTex].forEach((t) => t.dispose());
      envRT.dispose();
      renderer.dispose();
    },
  };
}
