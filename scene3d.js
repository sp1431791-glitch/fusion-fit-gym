// Procedural concept scene for Fusion Fit Gym.
// Everything here is generated geometry: no scans, no photographs.
// Written against three r169 (three.module.js, vendored next to this file).

import * as THREE from './three.module.js';
import { HALL, VIEWS, EQUIPMENT, PLAN_SIZE, ZONES } from './data.js';

const UNIT = new THREE.BoxGeometry(1, 1, 1);

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) {
    return false;
  }
}

export function pickQuality() {
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 4;
  const saveData = !!(navigator.connection && navigator.connection.saveData);
  const small = window.matchMedia('(max-width: 820px)').matches;
  const dpr = window.devicePixelRatio || 1;
  if (saveData || cores <= 2 || mem <= 2) return { tier: 'low', dpr: 1, aa: false };
  if (small || cores <= 4) return { tier: 'mid', dpr: Math.min(dpr, 1.75), aa: true };
  return { tier: 'high', dpr: Math.min(dpr, 2), aa: true };
}

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 2;
  return t;
}

function makeEnv(renderer) {
  const tex = canvasTexture(512, 256, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#0a0d0b');
    grad.addColorStop(0.40, '#1b2320');
    grad.addColorStop(0.52, '#2a3630');
    grad.addColorStop(0.72, '#0c100e');
    grad.addColorStop(1, '#040605');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    // soft light bands, so metal picks up blue highlights
    const bands = [[0.06, 0.30, '#3a4a42', 0.5], [0.44, 0.58, '#1f7a4c', 0.16], [0.62, 0.70, '#b9c6bf', 0.20]];
    for (const [y0, y1, col, a] of bands) {
      const lg = g.createLinearGradient(0, y0 * h, 0, y1 * h);
      lg.addColorStop(0, 'rgba(0,0,0,0)');
      lg.addColorStop(0.5, col);
      lg.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalAlpha = a;
      g.fillStyle = lg;
      g.fillRect(0, y0 * h, w, (y1 - y0) * h);
      g.globalAlpha = 1;
    }
    // a couple of bright window slits
    g.fillStyle = 'rgba(226,240,232,0.55)';
    for (let i = 0; i < 5; i++) g.fillRect(40 + i * 96, 60, 34, 46);
  });
  tex.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromEquirectangular(tex).texture;
  pmrem.dispose();
  tex.dispose();
  return env;
}

function makeFloorTexture() {
  const t = canvasTexture(512, 512, (g, w, h) => {
    g.fillStyle = '#101312';
    g.fillRect(0, 0, w, h);
    const tile = 128;
    for (let ty = 0; ty < 4; ty++) {
      for (let tx = 0; tx < 4; tx++) {
        const v = 20 + Math.random() * 9;
        g.fillStyle = `rgb(${v + 2},${v + 5},${v + 3})`;
        g.fillRect(tx * tile + 2, ty * tile + 2, tile - 4, tile - 4);
      }
    }
    for (let i = 0; i < 5200; i++) {
      const x = Math.random() * w, y = Math.random() * h;
      const v = Math.random() > 0.5 ? 44 : 12;
      g.fillStyle = `rgba(${v},${v + 3},${v + 1},${0.18 + Math.random() * 0.3})`;
      g.fillRect(x, y, 1 + Math.random() * 2, 1 + Math.random() * 2);
    }
    g.strokeStyle = 'rgba(0,0,0,0.55)';
    g.lineWidth = 3;
    for (let i = 0; i <= 4; i++) {
      const p = i * tile;
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.stroke();
      g.beginPath(); g.moveTo(0, p); g.lineTo(w, p); g.stroke();
    }
    g.strokeStyle = 'rgba(190,205,195,0.05)';
    g.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const p = i * tile + 3;
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.stroke();
      g.beginPath(); g.moveTo(0, p); g.lineTo(w, p); g.stroke();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(5.5, 3.5);
  return t;
}

function makeTurfTexture() {
  const t = canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#15231b';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? 'rgba(58,96,72,0.22)' : 'rgba(12,20,15,0.28)';
      g.fillRect(0, (i * h) / 8, w, h / 8);
    }
    for (let i = 0; i < 4200; i++) {
      const x = Math.random() * w, y = Math.random() * h;
      g.fillStyle = `rgba(${40 + Math.random() * 40},${90 + Math.random() * 60},${60 + Math.random() * 40},${0.10 + Math.random() * 0.22})`;
      g.fillRect(x, y, 1, 2 + Math.random() * 2);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4, 2);
  return t;
}

function makeCeilingTexture() {
  const t = canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#0d100f';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(120,135,125,0.16)';
    g.lineWidth = 2;
    for (let i = 0; i <= 2; i++) {
      const p = (i * w) / 2;
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.stroke();
      g.beginPath(); g.moveTo(0, p); g.lineTo(w, p); g.stroke();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(9, 6);
  return t;
}

function makeShadowTexture() {
  return canvasTexture(128, 128, (g, w, h) => {
    const rad = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    rad.addColorStop(0, 'rgba(255,255,255,0.95)');
    rad.addColorStop(0.55, 'rgba(255,255,255,0.45)');
    rad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rad;
    g.fillRect(0, 0, w, h);
  });
}

function makeMirrorTexture() {
  return canvasTexture(256, 256, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#2b3338');
    grad.addColorStop(0.5, '#55626699');
    grad.addColorStop(0.62, '#6d7a7e');
    grad.addColorStop(1, '#39423f');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      const x = Math.random() * w, y = Math.random() * h;
      g.fillStyle = `rgba(210,225,218,${0.02 + Math.random() * 0.05})`;
      g.fillRect(x, y, 1, 1);
    }
  });
}

function makeSignTexture(text) {
  return canvasTexture(1024, 192, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#eaf4ff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '700 96px Helvetica, Arial, sans-serif';
    const spaced = text.split('').join(' ');
    g.letterSpacing = '10px';
    g.fillText(spaced, w / 2, h / 2 + 4);
  });
}

export function createScene({ canvas, onFrame, onQuality, onError }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas, antialias: true, powerPreference: 'high-performance', alpha: false, stencil: false
    });
  } catch (err) {
    if (onError) onError(err);
    return null;
  }
  const quality = pickQuality();
  renderer.setPixelRatio(quality.dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;
  renderer.shadowMap.enabled = false;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x04070c);
  scene.fog = new THREE.Fog(0x04070c, 62, 170);

  const env = makeEnv(renderer);
  scene.environment = env;

  const camera = new THREE.PerspectiveCamera(VIEWS.overview.fov, 1, 0.08, 120);

  // ---------- materials ----------
  const floorTex = makeFloorTexture();
  const turfTex = makeTurfTexture();
  const ceilTex = makeCeilingTexture();
  const shadowTex = makeShadowTexture();
  const M = {
    floor: new THREE.MeshStandardMaterial({ map: floorTex, color: 0x999f9b, roughness: 0.88, metalness: 0.06, envMapIntensity: 0.35 }),
    turf: new THREE.MeshStandardMaterial({ map: turfTex, color: 0x93a498, roughness: 0.98, metalness: 0.0 }),
    wall: new THREE.MeshStandardMaterial({ color: 0x1a1e1c, roughness: 0.92, metalness: 0.04, envMapIntensity: 0.3 }),
    wallDark: new THREE.MeshStandardMaterial({ color: 0x111413, roughness: 0.9, metalness: 0.06, envMapIntensity: 0.35 }),
    ceiling: new THREE.MeshStandardMaterial({ map: ceilTex, color: 0x8e948f, roughness: 0.96, metalness: 0.02 }),
    steel: new THREE.MeshStandardMaterial({ color: 0xa6afab, roughness: 0.42, metalness: 0.92, envMapIntensity: 0.95 }),
    brushed: new THREE.MeshStandardMaterial({ color: 0xa8b0ad, roughness: 0.46, metalness: 0.88, envMapIntensity: 0.9 }),
    darkSteel: new THREE.MeshStandardMaterial({ color: 0x3c4341, roughness: 0.48, metalness: 0.72, envMapIntensity: 0.8 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x15181a, roughness: 0.94, metalness: 0.02 }),
    pad: new THREE.MeshPhysicalMaterial({ color: 0x1d2224, roughness: 0.62, metalness: 0.04, clearcoat: 0.45, clearcoatRoughness: 0.55 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xd6ecdd, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.11, envMapIntensity: 1.6, side: THREE.DoubleSide }),
    mirror: new THREE.MeshStandardMaterial({ map: makeMirrorTexture(), color: 0xc2cbc7, roughness: 0.22, metalness: 0.45, envMapIntensity: 1.25 }),
    lightBar: new THREE.MeshBasicMaterial({ color: 0xc2ccc5 }),
    accent: new THREE.MeshBasicMaterial({ color: 0x2fd07a }),
    accentDim: new THREE.MeshBasicMaterial({ color: 0x1c8a52 }),
    screen: new THREE.MeshBasicMaterial({ color: 0xbfe9d2 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xe8ede9, roughness: 0.12, metalness: 1, envMapIntensity: 1.4 }),
    mat: new THREE.MeshStandardMaterial({ color: 0x1b2220, roughness: 0.9, metalness: 0.03 })
  };

  const root = new THREE.Group();
  scene.add(root);

  const box = (parent, mat, w, h, d, x, y, z, ry = 0) => {
    const m = new THREE.Mesh(UNIT, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    if (ry) m.rotation.y = ry;
    parent.add(m);
    return m;
  };
  const cyl = (parent, mat, rTop, rBot, len, x, y, z, axis = 'y', seg = 14) => {
    const g = new THREE.CylinderGeometry(rTop, rBot, len, seg);
    const m = new THREE.Mesh(g, mat);
    if (axis === 'x') m.rotation.z = Math.PI / 2;
    if (axis === 'z') m.rotation.x = Math.PI / 2;
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const contact = (parent, w, d, x, z, op = 0.55) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({ map: shadowTex, color: 0x000000, transparent: true, opacity: op, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.014, z);
    m.renderOrder = 1;
    parent.add(m);
    return m;
  };

  // ---------- shell ----------
  const hall = new THREE.Group();
  hall.name = 'hall';
  root.add(hall);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(HALL.w, HALL.d), M.floor);
  floor.rotation.x = -Math.PI / 2;
  hall.add(floor);

  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(HALL.w, HALL.d), M.ceiling);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.y = HALL.h;
  hall.add(ceil);
  const cutaway = [ceil];

  const T = 0.16; // wall thickness
  const H = HALL.h;
  const W = HALL.w, D = HALL.d;

  // perimeter walls (south wall has the entrance opening x -9.2..-6.4)
  box(hall, M.wall, W, H, T, 0, H / 2, -D / 2);            // north
  box(hall, M.wall, T, H, D, -W / 2, H / 2, 0);            // west
  cutaway.push(box(hall, M.wall, T, H, D, W / 2, H / 2, 0));  // east
  cutaway.push(box(hall, M.wall, 1.8, H, T, -10.1, H / 2, D / 2));        // south, left of door
  cutaway.push(box(hall, M.wall, 6.5, H, T, -3.15, H / 2, D / 2));        // south, door to glazing
  cutaway.push(box(hall, M.wall, 1.9, H, T, 10.05, H / 2, D / 2));        // south, east of glazing
  cutaway.push(box(hall, M.wall, 2.8, H - 2.6, T, -7.8, 2.6 + (H - 2.6) / 2, D / 2));   // door header
  // glazing band 0.1 .. 9.1 on the south wall
  cutaway.push(box(hall, M.wall, 9.0, 0.5, T, 4.6, 0.25, D / 2));
  cutaway.push(box(hall, M.wall, 9.0, H - 2.9, T, 4.6, 2.9 + (H - 2.9) / 2, D / 2));
  for (const gx of [0.1, 3.1, 6.1, 9.1]) cutaway.push(box(hall, M.darkSteel, 0.08, 2.4, 0.2, gx, 1.7, D / 2 - 0.02));

  // baseboard light line around the room
  const base = (w, d, x, z, ry) => box(hall, M.darkSteel, w, 0.09, d, x, 0.05, z, ry);
  base(W - 0.4, 0.06, 0, -D / 2 + 0.1, 0);
  base(0.06, D - 0.4, -W / 2 + 0.1, 0, 0);
  base(0.06, D - 0.4, W / 2 - 0.1, 0, 0);

  // partitions
  const PART = new THREE.Group();
  hall.add(PART);
  // locker / reception divider at z=0, door gap x -8.8..-7.4
  box(PART, M.wallDark, 2.2, H, 0.12, -9.9, H / 2, 0);
  box(PART, M.wallDark, 2.9, H, 0.12, -5.95, H / 2, 0);
  box(PART, M.wallDark, 1.4, H - 2.3, 0.12, -8.1, 2.3 + (H - 2.3) / 2, 0);
  // locker / strength divider at x=-4.5, z -7..0
  box(PART, M.wallDark, 0.12, H, 7, -4.5, H / 2, -3.5);
  // low divider between strength and the south half, x -4.5..3.0
  box(PART, M.wallDark, 7.5, 1.12, 0.14, -0.75, 0.56, 0);
  box(PART, M.chrome, 7.6, 0.04, 0.2, -0.75, 1.14, 0);
  // reception / cardio divider stub at x=-4.5, z 0..2.4
  box(PART, M.wallDark, 0.12, H, 2.4, -4.5, H / 2, 1.2);

  // zone floor inlays
  const inlayMat = new THREE.MeshBasicMaterial({ color: 0x2b4a3c });
  for (const z of ZONES) {
    const r = z.rect, i = 0.45, y = 0.02;
    box(hall, inlayMat, r.w - i * 2, 0.012, 0.035, r.x + r.w / 2, y, r.z + i);
    box(hall, inlayMat, r.w - i * 2, 0.012, 0.035, r.x + r.w / 2, y, r.z + r.d - i);
    box(hall, inlayMat, 0.035, 0.012, r.d - i * 2, r.x + i, y, r.z + r.d / 2);
    box(hall, inlayMat, 0.035, 0.012, r.d - i * 2, r.x + r.w - i, y, r.z + r.d / 2);
  }

  // glass front, entrance side
  const glassWall = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.4), M.glass);
  glassWall.position.set(4.6, 1.7, D / 2 - 0.01);
  hall.add(glassWall);
  cutaway.push(glassWall);

  // daylight through the south glass: a soft gradient card outside
  const dayTex = canvasTexture(256, 128, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#8fb7d8');
    grad.addColorStop(0.55, '#5d7f9e');
    grad.addColorStop(1, '#22303f');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
  });
  const daylight = new THREE.Mesh(
    new THREE.PlaneGeometry(9, H - 0.3),
    new THREE.MeshBasicMaterial({ map: dayTex, transparent: true, opacity: 0.42 })
  );
  daylight.position.set(4.6, H / 2, D / 2 + 0.16);
  daylight.rotation.y = Math.PI;
  hall.add(daylight);
  cutaway.push(daylight);

  // ceiling light strips + cove
  for (const z of [-3.6, 0, 3.6]) {
    box(hall, M.lightBar, 20.2, 0.04, 0.12, 0, H - 0.07, z);
    const halo = new THREE.Mesh(
      new THREE.PlaneGeometry(20.4, 0.9),
      new THREE.MeshBasicMaterial({ color: 0xcfe8d8, transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    halo.rotation.x = Math.PI / 2;
    halo.position.set(0, H - 0.09, z);
    hall.add(halo);
  }
  box(hall, M.accent, 0.05, 0.04, D - 0.6, -W / 2 + 0.2, H - 0.12, 0);
  box(hall, M.accent, 0.05, 0.04, D - 0.6, W / 2 - 0.2, H - 0.12, 0);

  // ---------- architectural detail ----------
  const detail = new THREE.Group();
  hall.add(detail);

  // wall panel seams
  for (let x = -10; x <= 10; x += 2.5) box(detail, M.wallDark, 0.035, H - 0.3, 0.02, x, H / 2, -D / 2 + 0.09);
  for (let z = -6; z <= 6; z += 2.4) {
    box(detail, M.wallDark, 0.02, H - 0.3, 0.035, -W / 2 + 0.09, H / 2, z);
    box(detail, M.wallDark, 0.02, H - 0.3, 0.035, W / 2 - 0.09, H / 2, z);
  }

  // ceiling cable runs
  cyl(detail, M.darkSteel, 0.028, 0.028, 20, 0, H - 0.22, -1.15, 'x', 8);
  cyl(detail, M.darkSteel, 0.028, 0.028, 20, 0, H - 0.22, 1.15, 'x', 8);

  // green cove along the low divider and behind the mirror line
  box(detail, M.accent, 7.4, 0.03, 0.05, -0.75, 1.07, 0.1);
  box(detail, M.accentDim, 8.0, 0.02, 0.03, 1.0, 0.09, -6.86);

  // soft floor-to-wall occlusion
  const aoTex = canvasTexture(8, 64, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.62)');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
  });
  const aoMat = new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false });
  const ao = (len, x, z, ry) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.8), aoMat);
    m.position.set(x, 0.4, z);
    m.rotation.y = ry;
    detail.add(m);
  };
  ao(W - 0.3, 0, -D / 2 + 0.11, 0);
  ao(W - 0.3, 0, D / 2 - 0.11, Math.PI);
  ao(D - 0.3, -W / 2 + 0.11, 0, Math.PI / 2);
  ao(D - 0.3, W / 2 - 0.11, 0, -Math.PI / 2);

  // hanging zone signs
  const labelTex = (text) => canvasTexture(512, 128, (g, w, h) => {
    g.fillStyle = 'rgba(9, 11, 10, 0.94)';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(200, 212, 206, 0.28)';
    g.lineWidth = 3;
    g.strokeRect(2, 2, w - 4, h - 4);
    g.fillStyle = '#e2ebe4';
    g.font = '600 46px Helvetica, Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.letterSpacing = '10px';
    g.fillText(text, w / 2, h / 2 + 2);
  });
  const hangSign = (text, x, z) => {
    const g = new THREE.Group();
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.36, 0.05), M.darkSteel);
    board.position.set(0, 3.15, 0);
    g.add(board);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.41, 0.32), new THREE.MeshBasicMaterial({ map: labelTex(text), transparent: false }));
    face.position.set(0, 3.15, 0.03);
    g.add(face);
    box(g, M.darkSteel, 0.02, 0.72, 0.02, -0.6, 3.69, 0);
    box(g, M.darkSteel, 0.02, 0.72, 0.02, 0.6, 3.69, 0);
    g.position.set(x, 0, z);
    hall.add(g);
  };
  hangSign('STRENGTH', 2.2, -2.6);
  hangSign('CARDIO', -2.6, 2.8);
  hangSign('FUNCTIONAL', 7.8, 3.2);

  // water station on the east wall of the functional zone
  const water = new THREE.Group();
  water.position.set(10.35, 0, 6.1);
  box(water, M.darkSteel, 0.46, 1.02, 0.46, 0, 0.51, 0);
  box(water, M.steel, 0.5, 0.05, 0.5, 0, 1.03, 0);
  cyl(water, M.glass, 0.15, 0.15, 0.4, 0, 1.26, 0, 'y', 14);
  box(water, M.chrome, 0.08, 0.04, 0.16, 0, 0.86, 0.24);
  for (let i = 0; i < 3; i++) cyl(water, M.chrome, 0.05, 0.05, 0.06, 0.14, 1.08 + i * 0.055, 0.05, 'y', 10);
  contact(water, 0.9, 0.9, 0, 0, 0.45);
  hall.add(water);

  // wall clock in the strength corner
  const clock = new THREE.Group();
  clock.position.set(-6.4, 3.05, -6.88);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.3, 28), new THREE.MeshStandardMaterial({ color: 0xe8eeea, roughness: 0.5, metalness: 0.1 }));
  clock.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.025, 8, 30), M.darkSteel);
  clock.add(rim);
  box(clock, M.wallDark, 0.018, 0.2, 0.01, 0, 0.06, 0.02);
  box(clock, M.wallDark, 0.14, 0.018, 0.01, 0.05, 0, 0.02);
  hall.add(clock);

  // ---------- equipment builders ----------
  const build = {
    desk(g) {
      box(g, M.darkSteel, 3.2, 0.95, 0.9, 0, 0.475, 0);
      box(g, M.chrome, 3.3, 0.06, 1.0, 0, 0.98, 0);
      box(g, M.steel, 1.6, 0.06, 0.55, 0, 1.03, 0.1);
      box(g, M.wallDark, 0.9, 1.15, 0.06, -1.1, 0.6, 0.5);
      const mon = box(g, M.screen, 0.42, 0.28, 0.03, 0.9, 1.18, 0.2);
      mon.rotation.x = -0.12;
      box(g, M.darkSteel, 0.5, 0.3, 0.06, 0.9, 1.18, 0.12);
      box(g, M.darkSteel, 0.38, 0.02, 0.13, 0.1, 1.02, 0.22);
      box(g, M.accentDim, 3.0, 0.02, 0.03, 0, 0.12, 0.46);
      // planter beside the desk
      box(g, M.darkSteel, 0.42, 0.42, 0.42, -1.55, 0.21, 0.3);
      const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 0), new THREE.MeshStandardMaterial({ color: 0x2c4a35, roughness: 0.85, flatShading: true }));
      leaf.position.set(-1.55, 0.6, 0.3);
      leaf.scale.set(1, 0.8, 1);
      g.add(leaf);
    },
    bench(g) {
      box(g, M.pad, 1.8, 0.12, 0.5, 0, 0.44, 0);
      box(g, M.darkSteel, 0.08, 0.38, 0.46, -0.7, 0.19, 0);
      box(g, M.darkSteel, 0.08, 0.38, 0.46, 0.7, 0.19, 0);
      contact(g, 2.2, 1.0, 0, 0, 0.45);
    },
    lockers(g) {
      box(g, M.darkSteel, 4.2, 1.95, 0.46, 0, 0.98, 0);
      for (let i = 0; i < 10; i++) {
        const x = -1.9 + i * 0.42;
        box(g, M.steel, 0.38, 1.78, 0.03, x, 0.99, 0.24);
        box(g, M.accentDim, 0.05, 0.05, 0.02, x + 0.12, 1.4, 0.26);
      }
      box(g, M.chrome, 4.3, 0.05, 0.52, 0, 1.96, 0);
      contact(g, 4.8, 1.0, 0, 0, 0.5);
    },
    rack(g) {
      const u = 0.07;
      for (const x of [-0.62, 0.62]) for (const z of [-0.62, 0.62]) box(g, M.steel, u, 2.4, u, x, 1.2, z);
      for (const z of [-0.62, 0.62]) box(g, M.steel, 1.31, u, u, 0, 2.4, z);
      box(g, M.chrome, 1.5, 0.05, 0.05, 0, 2.2, -0.62);
      // barbell + plates on the front uprights
      cyl(g, M.chrome, 0.022, 0.022, 2.2, 0, 1.42, 0.62, 'x', 10);
      for (const x of [-0.95, -0.86, 0.86, 0.95]) cyl(g, M.rubber, 0.22, 0.22, 0.05, x, 1.42, 0.62, 'x', 18);
      box(g, M.darkSteel, 0.5, 0.06, 0.4, 0.62, 0.5, -0.3);
      // plate storage on the rear uprights
      for (const x of [-0.62, 0.62]) {
        cyl(g, M.chrome, 0.02, 0.02, 0.34, x, 0.95, -0.78, 'z', 8);
        for (let i = 0; i < 3; i++) cyl(g, M.rubber, 0.21 - i * 0.015, 0.21 - i * 0.015, 0.035, x, 0.95, -0.9 + i * 0.05, 'z', 18);
      }
      contact(g, 2.2, 2.2, 0, 0, 0.6);
    },
    benchpress(g) {
      box(g, M.pad, 1.28, 0.12, 0.34, 0, 0.5, 0);
      box(g, M.darkSteel, 0.1, 0.44, 0.34, -0.55, 0.22, 0);
      box(g, M.darkSteel, 0.1, 0.44, 0.34, 0.55, 0.22, 0);
      for (const x of [-0.55, 0.55]) {
        box(g, M.steel, 0.07, 1.2, 0.07, x, 0.6, -0.72);
        box(g, M.steel, 0.07, 0.1, 0.2, x, 1.12, -0.66);
      }
      cyl(g, M.chrome, 0.02, 0.02, 2.0, 0, 1.18, -0.72, 'x', 10);
      for (const x of [-0.86, 0.86]) cyl(g, M.rubber, 0.2, 0.2, 0.05, x, 1.18, -0.72, 'x', 18);
      contact(g, 2.0, 2.4, 0, -0.3, 0.5);
    },
    cable(g) {
      for (const x of [-1.5, 1.5]) {
        box(g, M.darkSteel, 0.34, 2.3, 0.44, x, 1.15, 0);
        box(g, M.steel, 0.28, 1.35, 0.3, x, 0.9, 0);
        cyl(g, M.chrome, 0.1, 0.1, 0.06, x, 1.9, 0.22, 'z', 14);
      }
      box(g, M.steel, 3.2, 0.12, 0.16, 0, 2.32, 0);
      box(g, M.screen, 1.0, 0.34, 0.05, 0, 2.32, 0.1);
      contact(g, 3.8, 1.2, 0, 0, 0.5);
    },
    dumbbellrack(g) {
      for (let t = 0; t < 3; t++) {
        box(g, M.darkSteel, 3.6, 0.06, 0.52, 0, 0.42 + t * 0.34, 0);
        box(g, M.steel, 3.6, 0.04, 0.05, 0, 0.5 + t * 0.34, 0.26);
      }
      const geo = new THREE.CylinderGeometry(0.062, 0.062, 0.34, 10);
      geo.rotateZ(Math.PI / 2);
      const inst = new THREE.InstancedMesh(geo, M.rubber, 18);
      const m4 = new THREE.Matrix4();
      let i = 0;
      for (let t = 0; t < 3; t++) {
        for (let k = 0; k < 6; k++) {
          m4.makeTranslation(-1.5 + k * 0.6, 0.53 + t * 0.34, 0.02);
          inst.setMatrixAt(i++, m4);
        }
      }
      inst.instanceMatrix.needsUpdate = true;
      g.add(inst);
      contact(g, 4.0, 1.0, 0, 0, 0.45);
    },
    platetree(g) {
      box(g, M.darkSteel, 0.12, 1.4, 0.12, 0, 0.7, 0);
      box(g, M.darkSteel, 0.7, 0.06, 0.08, 0, 1.35, 0);
      for (let i = 0; i < 4; i++) cyl(g, M.rubber, 0.2 - i * 0.02, 0.2 - i * 0.02, 0.04, -0.22 + i * 0.15, 0.9, 0, 'x', 16);
      contact(g, 1.0, 1.0, 0, 0, 0.4);
    },
    mirror(g) {
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(8, 2.7), M.mirror);
      pane.position.set(0, 1.42, 0.02);
      g.add(pane);
      box(g, M.darkSteel, 8.2, 0.06, 0.06, 0, 2.8, 0.02);
      box(g, M.darkSteel, 8.2, 0.06, 0.06, 0, 0.06, 0.02);
    },
    treadmill(g) {
      box(g, M.darkSteel, 0.92, 0.2, 1.9, 0, 0.13, 0);
      box(g, M.rubber, 0.68, 0.04, 1.6, 0, 0.24, 0.05);
      box(g, M.steel, 0.1, 0.06, 1.5, -0.41, 0.26, 0.05);
      box(g, M.steel, 0.1, 0.06, 1.5, 0.41, 0.26, 0.05);
      box(g, M.darkSteel, 0.72, 1.1, 0.1, 0, 0.68, -0.86);
      const con = box(g, M.steel, 0.82, 0.3, 0.08, 0, 1.28, -0.8);
      con.rotation.x = -0.28;
      const scr = box(g, M.screen, 0.6, 0.2, 0.02, 0, 1.3, -0.76);
      scr.rotation.x = -0.28;
      contact(g, 1.5, 2.4, 0, 0, 0.5);
    },
    bike(g) {
      box(g, M.darkSteel, 0.5, 0.08, 1.15, 0, 0.06, 0);
      cyl(g, M.rubber, 0.26, 0.26, 0.09, 0, 0.42, -0.42, 'x', 18);
      box(g, M.darkSteel, 0.1, 0.6, 0.1, 0, 0.35, 0.1);
      box(g, M.pad, 0.34, 0.1, 0.28, 0, 0.78, 0.24);
      box(g, M.steel, 0.06, 0.55, 0.06, 0, 0.62, -0.3);
      box(g, M.steel, 0.5, 0.06, 0.06, 0, 0.98, -0.34);
      contact(g, 1.2, 1.6, 0, 0, 0.45);
    },
    rower(g) {
      box(g, M.darkSteel, 0.38, 0.12, 2.0, 0, 0.16, 0);
      box(g, M.rubber, 0.34, 0.08, 0.4, 0, 0.26, 0.2);
      box(g, M.darkSteel, 0.5, 0.36, 0.42, 0, 0.28, -0.85);
      box(g, M.screen, 0.24, 0.16, 0.02, 0, 0.5, -0.7);
      contact(g, 1.0, 2.4, 0, 0, 0.4);
    },
    turf(g) {
      box(g, M.turf, 6.4, 0.04, 3.0, 0, 0.02, 0);
      for (const x of [-2.1, 0, 2.1]) box(g, M.accentDim, 0.03, 0.005, 2.9, x, 0.045, 0);
    },
    rig(g) {
      for (const x of [-3, 3]) {
        box(g, M.steel, 0.1, 2.6, 0.1, x, 1.3, 0);
        box(g, M.darkSteel, 0.5, 0.1, 0.5, x, 0.05, 0);
      }
      box(g, M.steel, 6.1, 0.12, 0.12, 0, 2.6, 0);
      box(g, M.chrome, 6.0, 0.05, 0.05, 0, 2.28, 0);
      for (const x of [-1.2, 1.2]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.022, 8, 18), M.rubber);
        ring.position.set(x, 2.0, 0);
        g.add(ring);
        cyl(g, M.darkSteel, 0.012, 0.012, 0.35, x, 2.17, 0, 'y', 6);
      }
      contact(g, 6.4, 1.0, 0, 0, 0.5);
    },
    kettlebellrack(g) {
      for (let t = 0; t < 3; t++) {
        box(g, M.darkSteel, 2.4, 0.06, 0.5, 0, 0.36 + t * 0.34, 0);
      }
      const geo = new THREE.IcosahedronGeometry(0.11, 1);
      const inst = new THREE.InstancedMesh(geo, M.rubber, 9);
      const m4 = new THREE.Matrix4();
      let i = 0;
      for (let t = 0; t < 3; t++) {
        for (let k = 0; k < 3; k++) {
          m4.makeTranslation(-0.75 + k * 0.75, 0.47 + t * 0.34, 0);
          inst.setMatrixAt(i++, m4);
        }
      }
      inst.instanceMatrix.needsUpdate = true;
      g.add(inst);
      contact(g, 2.8, 1.0, 0, 0, 0.4);
    },
    mats(g) {
      for (let i = 0; i < 4; i++) box(g, M.mat, 1.4, 0.09, 1.0, 0, 0.05 + i * 0.1, 0);
      contact(g, 1.8, 1.4, 0, 0, 0.4);
    },
    sign(g) {
      const tex = makeSignTexture('FUSION FIT');
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(2.7, 0.5),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, color: 0xdcecff })
      );
      m.position.set(0, 3.4, 0);
      g.add(m);
      const glow = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 0.9),
        new THREE.MeshBasicMaterial({ color: 0x2f7dff, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      glow.position.set(0, 3.4, -0.02);
      g.add(glow);
    }
  };

  // ---------- place equipment ----------
  const zoneGroups = {};
  for (const item of EQUIPMENT) {
    const fn = build[item.kind];
    if (!fn) continue;
    const g = new THREE.Group();
    g.position.set(item.x, 0, item.z);
    g.rotation.y = item.rot || 0;
    fn(g);
    g.traverse((o) => { o.userData.zone = item.zone; o.userData.equipment = item.id; });
    if (!zoneGroups[item.zone]) {
      zoneGroups[item.zone] = new THREE.Group();
      root.add(zoneGroups[item.zone]);
    }
    zoneGroups[item.zone].add(g);
  }

  // ---------- lights ----------
  scene.add(new THREE.HemisphereLight(0xdfe9e2, 0x0b0e0c, 0.72));
  const key = new THREE.DirectionalLight(0xf7faf5, 2.0);
  key.position.set(-7, 14, 11);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x9fd8b6, 0.5);
  fill.position.set(8, 7, -9);
  scene.add(fill);
  const p1 = new THREE.PointLight(0xf3f8f3, 60, 22, 2); p1.position.set(0, 3.65, 0); scene.add(p1);
  const p2 = new THREE.PointLight(0xeaf6ee, 42, 18, 2); p2.position.set(-7.6, 3.5, 3.6); scene.add(p2);
  const p3 = new THREE.PointLight(0xeaf6ee, 38, 18, 2); p3.position.set(7.4, 3.5, -3.4); scene.add(p3);
  const pAccent = new THREE.PointLight(0x2fd07a, 7, 8, 2); pAccent.position.set(10.0, 1.1, 6.0); scene.add(pAccent);
  const pReception = new THREE.PointLight(0xeef6f0, 34, 16, 2); pReception.position.set(-8.4, 3.3, 4.2); scene.add(pReception);
  const pLocker = new THREE.PointLight(0xe6efe9, 26, 14, 2); pLocker.position.set(-8.6, 3.2, -4.2); scene.add(pLocker);
  const pCardio = new THREE.PointLight(0xf0f7f1, 30, 16, 2); pCardio.position.set(-1.6, 3.4, 4.6); scene.add(pCardio);

  // ---------- camera state ----------
  const state = {
    target: new THREE.Vector3(),
    yaw: 0, pitch: 0.5, dist: 20, fov: VIEWS.overview.fov
  };
  const tween = { active: false, start: 0, durMs: 1050, from: null, to: null };
  let currentView = 'overview';

  function readView(id) {
    const key = id === 'overview' && camera.aspect < 1.05 && VIEWS.overviewPortrait ? 'overviewPortrait' : id;
    const v = VIEWS[key] || VIEWS.overview;
    const pos = new THREE.Vector3().fromArray(v.pos);
    const target = new THREE.Vector3().fromArray(v.target);
    const off = pos.clone().sub(target);
    let dist = off.length();
    let fov = v.fov || 58;
    // a portrait phone sees a narrow horizontal slice: pull the dollhouse back
    // and widen the lens so the whole floor still fits in frame
    if (id === 'overview' && camera.aspect < 1.05) {
      dist *= Math.min(1.45, Math.max(1, 0.95 / camera.aspect));
    } else if (camera.aspect < 1.05) {
      // interior views on a portrait phone: widen the lens rather than moving the
      // camera back, which would push it through a wall
      fov = Math.min(82, fov + (1.05 - camera.aspect) * 30);
    }
    return {
      target,
      yaw: Math.atan2(off.x, off.z),
      pitch: Math.asin(THREE.MathUtils.clamp(off.y / dist, -1, 1)),
      dist,
      fov
    };
  }

  function applyCamera() {
    const p = new THREE.Vector3().setFromSphericalCoords(
      state.dist,
      Math.PI / 2 - state.pitch,
      state.yaw
    ).add(state.target);
    camera.position.copy(p);
    camera.lookAt(state.target);
    if (Math.abs(camera.fov - state.fov) > 0.01) {
      camera.fov = state.fov;
      camera.updateProjectionMatrix();
    }
  }

  function setView(id, { animate = true, immediate = false } = {}) {
    const v = readView(id);
    currentView = id;
    const cut = id === 'overview';
    cutaway.forEach((o) => { o.visible = !cut; });
    if (!animate || immediate) {
      Object.assign(state, v);
      applyCamera();
      return;
    }
    tween.from = { target: state.target.clone(), yaw: state.yaw, pitch: state.pitch, dist: state.dist, fov: state.fov };
    // shortest path around
    let ty = v.yaw;
    while (ty - state.yaw > Math.PI) ty -= Math.PI * 2;
    while (ty - state.yaw < -Math.PI) ty += Math.PI * 2;
    tween.to = { ...v, yaw: ty };
    tween.start = performance.now();
    tween.durMs = 1050;
    tween.active = true;
  }

  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  // ---------- interaction ----------
  let dragging = false, lastX = 0, lastY = 0, pinchDist = 0;
  let lastInput = performance.now();
  const pointers = new Map();
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function onPointerDown(e) {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
    dragging = true;
    lastX = e.clientX; lastY = e.clientY;
    lastInput = performance.now();
    canvas.classList.add('is-dragging');
  }
  function onPointerMove(e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size >= 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchDist) {
        state.dist = THREE.MathUtils.clamp(state.dist * (pinchDist / d), 3.2, 40);
      }
      pinchDist = d;
      lastInput = performance.now();
      return;
    }
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    state.yaw -= dx * 0.0055;
    state.pitch = THREE.MathUtils.clamp(state.pitch + dy * 0.0038, 0.05, 1.32);
    tween.active = false;
    lastInput = performance.now();
  }
  function onPointerUp(e) {
    pointers.delete(e.pointerId);
    if (pointers.size === 0) { dragging = false; pinchDist = 0; canvas.classList.remove('is-dragging'); }
  }
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('pointerleave', onPointerUp);

  // ---------- resize ----------
  function resize() {
    const parent = canvas.parentElement;
    const w = Math.max(1, parent.clientWidth);
    const h = Math.max(1, parent.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(() => {
    resize();
    if (currentView === 'overview') setView('overview', { animate: false });
  });
  ro.observe(canvas.parentElement);

  // ---------- loop ----------
  let frames = 0, slowFrames = 0, last = performance.now(), qualityChecked = false;
  const projVec = new THREE.Vector3();

  function project(pos) {
    projVec.set(pos[0], pos[1], pos[2]).project(camera);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    return {
      x: (projVec.x * 0.5 + 0.5) * w,
      y: (-projVec.y * 0.5 + 0.5) * h,
      visible: projVec.z < 1 && projVec.z > -1
    };
  }

  function frame(now) {
    const dt = Math.min(now - last, 60);
    last = now;

    if (tween.active) {
      const p = Math.min(1, (now - tween.start) / tween.durMs);
      const k = easeInOut(p);
      state.target.lerpVectors(tween.from.target, tween.to.target, k);
      state.yaw = tween.from.yaw + (tween.to.yaw - tween.from.yaw) * k;
      state.pitch = tween.from.pitch + (tween.to.pitch - tween.from.pitch) * k;
      state.dist = tween.from.dist + (tween.to.dist - tween.from.dist) * k;
      state.fov = tween.from.fov + (tween.to.fov - tween.from.fov) * k;
      if (p >= 1) tween.active = false;
    } else if (!dragging && !reduceMotion && now - lastInput > 6500) {
      state.yaw += dt * 0.000045;
    }
    applyCamera();

    renderer.render(scene, camera);

    if (onFrame) onFrame(project);

    // one-shot performance adaptation
    if (!qualityChecked) {
      frames++;
      if (dt > 30) slowFrames++;
      if (frames >= 90) {
        qualityChecked = true;
        if (slowFrames > 40 && renderer.getPixelRatio() > 1) {
          renderer.setPixelRatio(1);
          resize();
          if (onQuality) onQuality({ tier: 'reduced', dpr: 1, slowFrames });
        } else if (onQuality) {
          onQuality({ tier: quality.tier, dpr: renderer.getPixelRatio(), slowFrames });
        }
      }
    }
  }

  resize();
  setView('overview', { animate: false });
  renderer.setAnimationLoop(frame);

  return {
    renderer,
    setView,
    zoomBy(f) {
      state.dist = THREE.MathUtils.clamp(state.dist * f, 3.2, 40);
      lastInput = performance.now();
    },
    project,
    resize,
    get view() { return currentView; },
    dispose() {
      renderer.setAnimationLoop(null);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerUp);
      scene.traverse((o) => {
        if (o.geometry && o.geometry !== UNIT) o.geometry.dispose();
      });
      UNIT.dispose();
      Object.values(M).forEach((m) => m.dispose());
      env.dispose();
      renderer.dispose();
    }
  };
}
