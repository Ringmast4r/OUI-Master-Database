// The README's moving picture: the Ringmast4r top hat floats over a database drum of three platters (the drum of this project's
// own logo, where a crown sits), and four streams of address cards wind down into it, one stream for each source the build merges.
// The hat is the one from the Ringmast4r profile page (same proportions, measured from the brand photo of the hat). The drum, the
// cards and the type on them are made here, in code. Every prefix on a card is a real one from LISTS/master_oui.txt.
//
// Everything repeats after exactly one loop, so the last frame meets the first: the hat turns once, every platter turns by one
// repeat of the type on its rim, and every card moves on to the place of the third one ahead.
//
// The canvas is TRANSPARENT; render_hero.py adds the ground, the reflection, the glow and the type.
// window.renderFrame(phase, layer): 'solid' = hat, drum and cards; 'mirror' = the same, upside down under the floor; 'fx' = rings
// on the floor and sparks (hidden where something solid is in front of them); 'mark' = hat and drum alone, for the foot strip.

import * as THREE from 'three';

const q = new URLSearchParams(location.search);
const W = +(q.get('w') || 1200), H = +(q.get('h') || 630);
const TAU = Math.PI * 2, ACCENT = 0x1E40AF, HOT = 0x60A5FA, PALE = 0x93C5FD, GOLD = 0xf2c36b;
const FLOOR = -1.22;
const canvas = document.getElementById('hero');
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: false });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.setClearColor(0x000000, 0);
renderer.autoClear = false;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(24, W / H, 0.1, 100);
camera.position.set(0, 2.05, 9.7);
camera.lookAt(0, -0.66, 0);
camera.updateMatrixWorld();
const camRight = V().setFromMatrixColumn(camera.matrixWorld, 0);
const world = new THREE.Group(); scene.add(world);            // everything solid; mirrored for the reflection
const flows = new THREE.Group(); world.add(flows);            // the four streams, so the foot strip can leave them out

// ---------- light: a dark room, a warm box above, blue strips left and right, a cold light from behind ----------
function stageEnv() {
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.010, 0.012, 0.020), side: THREE.BackSide })));
  const card = (w, h, x, y, z, rgb, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(...rgb).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  };
  card(7, 7, 0, 11, 1, [1, 0.96, 0.90], 3.4);
  card(9, 2.2, 0, 3.2, 12, [1, 0.94, 0.86], 2.0);
  card(3, 6, -8, 2, 7, [0.94, 0.97, 1], 1.9);
  card(1.4, 12, 9, 1, 2, [0.14, 0.36, 1], 5.2);
  card(1.4, 12, -9, 1, -2, [0.10, 0.30, 0.95], 4.2);
  card(4, 8, 3, 3, -10, [0.70, 0.80, 1], 2.0);
  card(20, 6, 0, -9, 0, [0.012, 0.03, 0.12], 1);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(env, 0.02).texture;
  pm.dispose();
  return tex;
}
scene.environment = stageEnv();
const key = new THREE.SpotLight(0xfff1dc, 80, 30, 0.5, 0.6, 1.2); key.position.set(0.5, 9, 3.5); key.target.position.set(0, 0, 0);
const rimB = new THREE.DirectionalLight(0x3b82f6, 2.2); rimB.position.set(5, 2, -4);
const rimW = new THREE.DirectionalLight(0xdfe9ff, 1.4); rimW.position.set(-4, 4, -5);
scene.add(key, key.target, rimB, rimW);

const M = o => new THREE.MeshPhysicalMaterial(o);
const gold = M({ color: 0xd9a64e, metalness: 1, roughness: 0.28, envMapIntensity: 1.25 });
const glow = (c, k = 1) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) }); m.toneMapped = false; return m; };
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- the drum: three platters, type running round each rim, light between them ----------
const DRUM_R = 1.12, PLATTER = 0.25, GAP = 0.055, DRUM_TOP = FLOOR + 3 * PLATTER + 2 * GAP;
const platters = [];
function rimType(words, k, colour) {
  // one repeat of the type; the rim shows it k times, so a turn of 1/k meets itself
  const c = document.createElement('canvas'); c.width = 2048; c.height = 128;
  const g = c.getContext('2d');
  g.font = '500 78px "DM Mono"'; g.textBaseline = 'middle'; g.textAlign = 'center';
  const step = c.width / words.length;
  words.forEach((w, i) => {
    g.fillStyle = colour; g.fillText(w, step * (i + 0.42), 68);
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(step * (i + 0.94), 66, 6, 0, TAU); g.fill();
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(k, 1); t.anisotropy = 8;
  return t;
}
function buildDrum(prefixes) {
  const shell = M({ color: 0x070a12, metalness: 0.92, roughness: 0.20, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.6 });
  const steel = M({ color: 0x9fb4d6, metalness: 1, roughness: 0.16, envMapIntensity: 1.9 });
  const b = 0.035, h = PLATTER;
  const profile = [new THREE.Vector2(0, -h / 2), new THREE.Vector2(DRUM_R - b, -h / 2)];
  for (let i = 1; i <= 8; i++) { const a = -Math.PI / 2 + i / 8 * Math.PI / 2; profile.push(new THREE.Vector2(DRUM_R - b + b * Math.cos(a), -h / 2 + b + b * Math.sin(a))); }
  for (let i = 1; i <= 8; i++) { const a = i / 8 * Math.PI / 2; profile.push(new THREE.Vector2(DRUM_R - b + b * Math.cos(a), h / 2 - b + b * Math.sin(a))); }
  profile.push(new THREE.Vector2(0, h / 2));
  const body = new THREE.LatheGeometry(profile, 160);
  const rows = [
    { words: ['TXT', 'CSV', 'TSV', 'JSON', 'XML', 'SQLITE', 'SQL', 'KISMET'], k: 3, dir: 1, colour: '#93C5FD' },
    { words: ['MA-L', 'MA-M', 'MA-S', 'IAB', 'CID'], k: 4, dir: -1, colour: '#ffffff' },
    { words: prefixes.slice(0, 5), k: 3, dir: 1, colour: '#9cc6ff' },
  ];
  rows.forEach((row, i) => {
    const g = new THREE.Group(); g.position.y = FLOOR + PLATTER / 2 + i * (PLATTER + GAP); world.add(g);
    g.add(new THREE.Mesh(body, shell));
    const band = new THREE.Mesh(new THREE.CylinderGeometry(DRUM_R + 0.004, DRUM_R + 0.004, h * 0.50, 160, 1, true),
      new THREE.MeshBasicMaterial({ map: rimType(row.words, row.k, row.colour), transparent: true, depthWrite: false, toneMapped: false }));
    g.add(band);
    for (const s of [-1, 1]) {
      const edge = new THREE.Mesh(new THREE.TorusGeometry(DRUM_R + 0.002, 0.0085, 8, 200), steel); edge.rotation.x = Math.PI / 2; edge.position.y = s * (h / 2 - b - 0.012); g.add(edge);
    }
    platters.push({ g, k: row.k, dir: row.dir });
  });
  // the light between the platters, and a line of it on the lid
  for (let i = 0; i < 2; i++) {
    const core = new THREE.Mesh(new THREE.CylinderGeometry(DRUM_R - 0.10, DRUM_R - 0.10, GAP + 0.02, 120, 1, true), glow(HOT, 1.25));
    core.position.y = FLOOR + PLATTER + GAP / 2 + i * (PLATTER + GAP); world.add(core);
  }
  const lid = new THREE.Mesh(new THREE.TorusGeometry(DRUM_R - 0.11, 0.007, 6, 200), glow(HOT, 1.2)); lid.rotation.x = Math.PI / 2; lid.position.y = DRUM_TOP + 0.004; world.add(lid);
}

// ---------- the hat (from the Ringmast4r profile page; crown base radius 1, brim at y = 0) ----------
const HAT_SCALE = 0.60, HAT_Y = DRUM_TOP + 0.085;
const CH = 1.62, TOP = 1.245, BRIM = 1.5;
const rc = y => 1 + (TOP - 1) * Math.pow(Math.max(0, y) / CH, 1.35);
const spin = new THREE.Group(); world.add(spin);
const hat = new THREE.Group(); hat.scale.setScalar(HAT_SCALE); spin.add(hat);
const feltTop = M({ color: 0x070709, roughness: 0.85, sheen: 0.5, sheenColor: 0x24222a, sheenRoughness: 0.6, envMapIntensity: 0.6, side: THREE.DoubleSide });
const felt = M({ color: 0x0b0b0e, roughness: 0.78, sheen: 1, sheenColor: 0x4a4650, sheenRoughness: 0.45, envMapIntensity: 0.9, side: THREE.DoubleSide });
const satin = M({ color: 0xa00c14, roughness: 0.32, sheen: 0.5, sheenColor: 0xd83a3a, sheenRoughness: 0.35, clearcoat: 0.2, clearcoatRoughness: 0.3,
  anisotropy: 0.75, anisotropyRotation: Math.PI / 2, envMapIntensity: 0.75 });
const goldCord = M({ color: 0xc89a4c, metalness: 0.85, roughness: 0.45, envMapIntensity: 1.1 });
const socket = M({ color: 0x050403, roughness: 0.6 });

function crown() {
  const pts = [];
  for (let i = 0; i <= 60; i++) { const y = -0.02 + (CH - 0.05 + 0.02) * i / 60; pts.push(new THREE.Vector2(rc(y), y)); }
  const f = 0.05, cx = rc(CH) - f, cy = CH - f;
  for (let i = 1; i <= 10; i++) { const a = i / 10 * Math.PI / 2; pts.push(new THREE.Vector2(cx + f * Math.cos(a), cy + f * Math.sin(a))); }
  const lid = [new THREE.Vector2(cx, CH)];
  for (let i = 1; i <= 12; i++) { const r = cx * (1 - i / 12); lid.push(new THREE.Vector2(r, CH + 0.012 * Math.sin(i / 12 * Math.PI / 2))); }
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 192), felt), new THREE.Mesh(new THREE.LatheGeometry(lid, 192), feltTop));
  return g;
}
const brimTop = r => 0.16 * Math.pow((r - 0.96) / (BRIM - 0.96), 2.6);
function brim() {
  const pts = [];
  for (let i = 0; i <= 40; i++) { const r = 0.96 + (BRIM - 0.96) * i / 40; pts.push(new THREE.Vector2(r, brimTop(r))); }
  const lip = 0.024, ly = brimTop(BRIM) - lip;
  for (let i = 1; i < 12; i++) { const a = Math.PI / 2 - i / 12 * Math.PI; pts.push(new THREE.Vector2(BRIM + lip * Math.cos(a), ly + lip * Math.sin(a))); }
  for (let i = 0; i <= 40; i++) { const r = BRIM - (BRIM - 0.96) * i / 40; pts.push(new THREE.Vector2(r, brimTop(r) - 2 * lip)); }
  pts.push(pts[0].clone());
  return new THREE.Mesh(new THREE.LatheGeometry(pts, 192), felt);
}
const PHI = 60 * Math.PI / 180;
function bandShape(y0, y1) {
  const rr = rc((y0 + y1) / 2), Sx = PHI * rr, rcorner = Math.min(0.11, (y1 - y0) / 2);
  const clip = s => {
    const e = Math.abs(s) - (Sx - rcorner);
    if (e <= 0) return [y0, y1];
    const dy = rcorner - Math.sqrt(Math.max(0, rcorner * rcorner - e * e));
    return [y0 + dy, y1 - dy];
  };
  return { rr, Sx, rcorner, clip };
}
function band(y0, y1) {
  const { rr, Sx, clip } = bandShape(y0, y1);
  const NU = 160, NV = 20, P = [], UV = [], I = [];
  for (let i = 0; i <= NU; i++) {
    const s = -Sx + 2 * Sx * i / NU, phi = s / rr;
    const [a, b] = clip(s * 0.999);
    const end = Math.min(1, (Sx - Math.abs(s)) / 0.12);
    for (let j = 0; j <= NV; j++) {
      const v = j / NV, y = a + (b - a) * v;
      const r = rc(y) + 0.008 + 0.022 * Math.sin(Math.PI * v) * Math.sqrt(end);
      P.push(r * Math.sin(phi), y, r * Math.cos(phi)); UV.push(i / NU, v);
    }
  }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  g.setIndex(I); g.computeVertexNormals();
  return new THREE.Mesh(g, satin);
}
function rope(y0, y1) {
  const { rr, Sx, rcorner } = bandShape(y0, y1);
  const pad = 0.02, outline = [];
  const X = Sx + pad, Y0 = y0 - pad, Y1 = y1 + pad, R = rcorner + pad;
  const seg = (ax, ay, bx, by, n) => { for (let i = 0; i < n; i++) outline.push([ax + (bx - ax) * i / n, ay + (by - ay) * i / n]); };
  const arc = (cx, cy, a0, n) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI / 2; outline.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); } };
  seg(-X + R, Y0, X - R, Y0, 300); arc(X - R, Y0 + R, -Math.PI / 2, 30);
  seg(X, Y0 + R, X, Y1 - R, 30); arc(X - R, Y1 - R, 0, 30);
  seg(X - R, Y1, -X + R, Y1, 300); arc(-X + R, Y1 - R, Math.PI / 2, 30);
  seg(-X, Y1 - R, -X, Y0 + R, 30); arc(-X + R, Y0 + R, Math.PI, 30);
  const rho = 0.013, lift = 0.02;
  const pos = outline.map(([s, y]) => { const phi = s / rr, r = rc(y) + lift; return V(r * Math.sin(phi), y, r * Math.cos(phi)); });
  const n = pos.length, group = new THREE.Group();
  let len = 0; for (let i = 0; i < n; i++) len += pos[i].distanceTo(pos[(i + 1) % n]);
  const twists = Math.round(len / 0.055);
  for (let k = 0; k < 3; k++) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const p = pos[i], t = pos[(i + 1) % n].clone().sub(pos[(i - 1 + n) % n]).normalize();
      const out = V(p.x, 0, p.z).normalize();
      const nrm = out.clone().sub(t.clone().multiplyScalar(out.dot(t))).normalize();
      const bin = V().crossVectors(t, nrm);
      const th = i / n * twists * TAU + k * TAU / 3;
      pts.push(p.clone().addScaledVector(nrm, rho * Math.cos(th)).addScaledVector(bin, rho * Math.sin(th)));
    }
    group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), Math.round(n * 1.6), rho * 0.95, 6, true), gold));
  }
  return group;
}
function skull() {
  const g = new THREE.Group();
  const add = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); g.add(m); };
  const ball = new THREE.SphereGeometry(1, 24, 16), box = new THREE.BoxGeometry(1, 1, 1);
  add(ball, gold, 0, 0.012, 0, 0.05, 0.054, 0.028);
  add(ball, gold, -0.024, -0.012, 0.01, 0.02, 0.018, 0.018); add(ball, gold, 0.024, -0.012, 0.01, 0.02, 0.018, 0.018);
  add(box, gold, 0, -0.034, 0.006, 0.034, 0.02, 0.022);
  add(ball, socket, -0.019, 0.002, 0.024, 0.017, 0.019, 0.01); add(ball, socket, 0.019, 0.002, 0.024, 0.017, 0.019, 0.01);
  add(ball, socket, 0, -0.018, 0.026, 0.007, 0.01, 0.006);
  add(box, socket, 0, -0.033, 0.0175, 0.03, 0.0028, 0.002);
  for (let i = -2; i <= 2; i++) add(box, socket, i * 0.0066, -0.033, 0.0175, 0.0016, 0.015, 0.002);
  return g;
}
function fringe() {
  const rng = mulberry32(5), P = [], N = [], I = [];
  for (let k = 0; k < 300; k++) {
    const phi = rng() * TAU, r = 0.99 + rng() * 0.02, L = 0.2 + rng() * 0.34, dphi = (rng() - 0.5) * 0.6, pts = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6, rr = r + L * t, ph = phi + dphi * t * t + (rng() - 0.5) * 0.03;
      pts.push(V(rr * Math.sin(ph), brimTop(Math.min(rr, BRIM)) + 0.012 + 0.03 * Math.sin(t * Math.PI) * rng() + (i === 0 ? 0.03 : 0), rr * Math.cos(ph)));
    }
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.0055 + rng() * 0.003, 5, false);
    const base = P.length / 3;
    P.push(...geo.attributes.position.array); N.push(...geo.attributes.normal.array);
    for (const x of geo.index.array) I.push(base + x);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setIndex(I);
  return new THREE.Mesh(g, goldCord);
}
function buildHat() {
  hat.add(crown(), brim());
  for (const [y0, y1] of [[1.14, 1.4], [0.7, 0.96], [0.26, 0.52]]) {
    hat.add(band(y0, y1), rope(y0, y1));
    const { rr, Sx } = bandShape(y0, y1), ym = (y0 + y1) / 2;
    for (const side of [-1, 1]) {
      const phi = side * (Sx - 0.15) / rr, r = rc(ym) + 0.055;
      const s = skull(); s.position.set(r * Math.sin(phi), ym, r * Math.cos(phi)); s.rotation.y = phi * 0.35; s.scale.setScalar(2.0);
      hat.add(s);
    }
  }
  hat.add(fringe());
}

// ---------- the four streams: address cards winding down into the drum, each on a thin line of light ----------
// Which stream is which source is not said: the picture must not rank them.
// Each stream comes down from above the picture, steeply at first, and runs its last turn low, level with the platters: so
// that where it passes in front, it passes over the top of the hat or under its brim, and the hat is never crossed.
const CARDS = 26, ADVANCE = 3, ROWS = 16, R_FAR = 4.3, Y_FAR = 3.1, SWEEP = 1.30 * TAU;
const streams = [];
const path = (s, u) => {                                        // u = 0 far out, 1 at the drum
  const e = 1 - u, r = DRUM_R + 0.05 + (R_FAR - DRUM_R) * Math.pow(e, 1.25), a = s.aEnd - SWEEP * e;
  return V(r * Math.cos(a), s.yEnd + (Y_FAR - s.yEnd) * Math.pow(e, 3.4), r * Math.sin(a));
};
function cardAtlas(prefixes) {
  // one row for each prefix: a dark card with a bright edge and the prefix on it
  const cw = 512, ch = 144, c = document.createElement('canvas'); c.width = cw; c.height = ch * ROWS;
  const g = c.getContext('2d');
  g.font = '500 78px "DM Mono"'; g.textBaseline = 'middle'; g.textAlign = 'center';
  for (let i = 0; i < ROWS; i++) {
    const y = i * ch, r = 30;
    g.beginPath(); g.roundRect(6, y + 6, cw - 12, ch - 12, r); g.fillStyle = '#0a1226'; g.fill();
    g.lineWidth = 7; g.strokeStyle = '#ffffff'; g.stroke();
    g.fillStyle = '#ffffff'; g.fillText(prefixes[i % prefixes.length], cw / 2, y + ch / 2 + 4);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function buildStreams(prefixes) {
  const atlas = cardAtlas(prefixes);
  const slots = [FLOOR + PLATTER + GAP / 2, FLOOR + 2 * PLATTER + 1.5 * GAP];     // the two lines of light between the platters
  [0xffffff, HOT, GOLD, PALE].forEach((colour, i) => {
    const s = { aEnd: (130 + 90 * i) / 360 * TAU, yEnd: slots[(i + 1) % 2] };      // the cards go in at the slots, a quarter turn apart
    const geo = new THREE.PlaneGeometry(0.40, 0.1125);
    const rows = new Float32Array(CARDS); for (let j = 0; j < CARDS; j++) rows[j] = (j * 5 + i * 3) % ROWS;
    geo.setAttribute('aRow', new THREE.InstancedBufferAttribute(rows, 1));
    const mat = new THREE.MeshBasicMaterial({ map: atlas, color: new THREE.Color(colour).multiplyScalar(1.25), alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: false });
    mat.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aRow;')
        .replace('#include <uv_vertex>', `#include <uv_vertex>\n  vMapUv.y = ( vMapUv.y + aRow ) / ${ROWS}.0;`);
    };
    s.cards = new THREE.InstancedMesh(geo, mat, CARDS); s.cards.frustumCulled = false; flows.add(s.cards);
    const pts = []; for (let k = 0; k <= 220; k++) pts.push(path(s, k / 220));
    const line = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 440, 0.0048, 5, false),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(colour).multiplyScalar(0.62), toneMapped: false }));
    flows.add(line);
    streams.push(s);
  });
}
const place = new THREE.Matrix4(), ax = V(), ay = V(), az = V(), up = V(0, 1, 0);
function setStreams(p) {
  for (const s of streams) {
    for (let j = 0; j < CARDS; j++) {
      const u = ((j + ADVANCE * p) % CARDS) / CARDS, at = path(s, u);
      ax.copy(path(s, Math.min(1, u + 0.004))).sub(path(s, Math.max(0, u - 0.004))).normalize();
      if (ax.dot(camRight) < 0) ax.negate();                    // the type always reads from left to right
      az.crossVectors(ax, up).normalize(); ay.crossVectors(az, ax).normalize();
      const k = Math.min(1, u / 0.10) * Math.min(1, (1 - u) / 0.10);   // comes out of the dark, is taken in by the drum
      at.addScaledVector(az, 0.014);                               // in front of its line of light, which would strike the type through
      place.makeBasis(ax.multiplyScalar(k), ay.multiplyScalar(k), az).setPosition(at);
      s.cards.setMatrixAt(j, place);
    }
    s.cards.instanceMatrix.needsUpdate = true;
  }
}

// ---------- fx: rings on the floor, sparks rising from it ----------
const fx = new THREE.Group(); scene.add(fx);
const ringMat = (c, o) => { const m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide }); m.toneMapped = false; return m; };
const flat = (r0, r1, mat, y) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 200), mat); m.rotation.x = -Math.PI / 2; m.position.y = FLOOR + y; fx.add(m); return m; };
flat(2.96, 3.005, ringMat(0x3B82F6, 0.62), 0.002); flat(3.12, 3.133, ringMat(0xffffff, 0.22), 0.002);
const rings = [0, 1 / 3, 2 / 3].map(off => ({ m: flat(0.986, 1, ringMat(HOT, 0), 0.003), off }));
function sprite() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.30, 'rgba(255,255,255,.85)'); r.addColorStop(0.6, 'rgba(255,255,255,.20)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
}
const SPARKS = 300, hot = new THREE.Color(0xeaf2ff), mid = new THREE.Color(0x3B82F6), cold = new THREE.Color(0x0c1f5c), tint = new THREE.Color();
const sparkGeo = new THREE.BufferGeometry();
sparkGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SPARKS * 3), 3)); sparkGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(SPARKS * 4), 4));
const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ size: 0.16, map: sprite(), transparent: true, depthWrite: false, toneMapped: false, vertexColors: true }));   // three.js counts point sizes as if the lens were 90 degrees wide
sparks.frustumCulled = false; fx.add(sparks);
const rnd = mulberry32(41), seeds = Array.from({ length: SPARKS }, () => [rnd(), rnd(), rnd(), rnd(), rnd()]);
function setSparks(p) {
  const v = V();
  seeds.forEach((s, i) => {                                      // born and gone within the loop, once or twice
    const t = (p * (1 + Math.floor(s[4] * 2)) + s[0]) % 1, a = s[1] * TAU, r = 1.3 + 2.2 * s[2];
    v.set(Math.sin(a) * r + 0.10 * Math.sin(TAU * (t * 2 + s[0])), FLOOR + t * (0.7 + 1.9 * s[3]), Math.cos(a) * r * 0.8);
    const age = 0.2 + 0.8 * t, alpha = 0.85 * Math.min(1, t * 8) * (1 - t) ** 1.1;
    tint.copy(hot).lerp(mid, Math.min(1, age * 2.2)).lerp(cold, Math.max(0, age * 1.6 - 0.6));
    sparkGeo.attributes.position.setXYZ(i, v.x, v.y, v.z); sparkGeo.attributes.color.setXYZW(i, tint.r, tint.g, tint.b, alpha);
  });
  sparkGeo.attributes.position.needsUpdate = true; sparkGeo.attributes.color.needsUpdate = true;
}

function setPhase(p) {
  spin.position.set(0, HAT_Y + 0.020 * Math.sin(p * TAU * 2), 0);
  spin.rotation.set(0, TAU * p - 0.62 * Math.sin(TAU * p), 0);      // one turn, slow while face-on
  for (const d of platters) d.g.rotation.y = d.dir * p * TAU / d.k;  // by one repeat of its type
  setStreams(p);
  for (const r of rings) { const t = (p + r.off) % 1; r.m.scale.setScalar(1.9 + t * 1.6); r.m.material.opacity = Math.pow(1 - t, 1.5) * 0.7 * Math.min(1, t * 8); }
  setSparks(p);
}

const depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
window.renderFrame = (p, layer = 'solid') => {
  setPhase(p); renderer.clear();
  if (layer === 'fx') {
    fx.visible = false; world.visible = true; scene.overrideMaterial = depthOnly; renderer.render(scene, camera); scene.overrideMaterial = null;
    fx.visible = true; world.visible = false; renderer.render(scene, camera); world.visible = true;
  } else {
    const upside = layer === 'mirror'; fx.visible = false; flows.visible = layer !== 'mark';
    world.scale.y = upside ? -1 : 1; world.position.y = upside ? 2 * FLOOR : 0; world.updateMatrixWorld(true);
    renderer.render(scene, camera);
    world.scale.y = 1; world.position.y = 0; world.updateMatrixWorld(true); flows.visible = true;
  }
  return canvas.toDataURL('image/png');
};
window.floorY = () => { const v = V(0, FLOOR, 0).project(camera); return (1 - v.y) / 2 * H; };
window.glInfo = () => { const gl = renderer.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); };

try {
  await document.fonts.load('500 78px "DM Mono"');
  // prefixes.txt: sixteen prefixes as they stand in LISTS/master_oui.txt, written by collect_facts.py
  const prefixes = (await (await fetch('prefixes.txt')).text()).trim().split(/\s+/);
  if (prefixes.length < 16) throw new Error('prefixes.txt holds fewer than 16 prefixes');
  buildDrum(prefixes); buildHat(); buildStreams(prefixes); setPhase(0); document.body.dataset.ready = '1';
} catch (e) { document.body.dataset.error = String(e && e.stack || e); }
