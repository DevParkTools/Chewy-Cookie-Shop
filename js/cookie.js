'use strict';
function unionPts(pts, c, flatY) {
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * 6.2832, dx = Math.cos(a), dy = Math.sin(a);
    let best = 0;
    for (let k = 0; k < c.length; k += 3) {
      const ox2 = -c[k], oy2 = -c[k + 1], b = ox2 * dx + oy2 * dy, cc = ox2 * ox2 + oy2 * oy2 - c[k + 2] * c[k + 2], disc = b * b - cc;
      if (disc >= 0) { const t = -b + Math.sqrt(disc); if (t > best) best = t; }
    }
    pts.push(dx * best, Math.max(flatY, dy * best));
  }
}
function shapePts(kind) {
  const pts = [];
  if (kind === 0) for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.2832; pts.push(Math.cos(a), Math.sin(a)); }
  else if (kind === 1) for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.2832 + 1.5708, r = i % 2 ? 0.48 : 1; pts.push(Math.cos(a) * r, Math.sin(a) * r); }
  else if (kind === 2) for (let i = 0; i < 48; i++) { const t = (i / 48) * 6.2832; pts.push(16 * Math.pow(Math.sin(t), 3) / 17, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17 + 0.05); }
  else if (kind === 3) for (let i = 0; i < 48; i++) { const t = (i / 48) * 6.2832, c = Math.cos(t), sn = Math.sin(t); pts.push(Math.sign(c) * Math.pow(Math.abs(c), 0.35) * 0.9, Math.sign(sn) * Math.pow(Math.abs(sn), 0.35) * 0.9); }
  else if (kind === 4) polyPts(pts, [0, 1.05, -0.95, -0.7, 0.95, -0.7], 6);
  else if (kind === 5) for (let i = 0; i < 70; i++) { const t = (i / 70) * 6.2832, r = 0.72 + 0.28 * Math.cos(5 * t); pts.push(Math.cos(t) * r, Math.sin(t) * r); }
  else if (kind === 6) { arcPts(pts, 0, 0, 1, 0.8226, 6.2832 - 0.8226, 20); arcPts(pts, 0.42, 0, 0.78, -1.2394, -5.0438, 16); }
  else if (kind === 7) polyPts(pts, [0, 1.1, 0.75, 0, 0, -1.1, -0.75, 0], 4);
  else if (kind === 8) {
    const d = 0.0174533, cy = -0.1, r = 0.88;
    pts.push(Math.cos(108 * d) * r, cy + Math.sin(108 * d) * r, -0.68, 1.0);
    arcPts(pts, 0, cy, r, 152 * d, 388 * d, 20);
    pts.push(0.68, 1.0, Math.cos(72 * d) * r, cy + Math.sin(72 * d) * r);
  }
  else if (kind === 9) {
    for (let i = 0; i <= 16; i++) { const t = -2.2 + (4.4 * i) / 16; pts.push(0.2 + 0.8 * Math.cos(t), 0.5 * Math.sin(t)); }
    pts.push(-0.95, 0.65, -0.7, 0, -0.95, -0.65);
  }
  else if (kind === 10) for (let i = 0; i < 72; i++) { const t = (i / 72) * 6.2832, r = 0.42 + 0.58 * Math.pow(Math.abs(Math.cos(2 * t)), 0.55); pts.push(Math.cos(t) * r, Math.sin(t) * r); }
  else if (kind === 11) polyPts(pts, [0.3, 1, -0.5, 0, -0.05, 0, -0.3, -1, 0.5, 0.1, 0.05, 0.1, 0.55, 0.95], 2);
  else if (kind === 12) unionPts(pts, [-0.55, -0.05, 0.5, 0, 0.2, 0.65, 0.58, -0.05, 0.48], -0.45);
  else if (kind === 13) unionPts(pts, [0, -0.1, 0.8, -0.62, 0.62, 0.32, 0.62, 0.62, 0.32], -9);
  else if (kind === 14) for (let i = 0; i < 48; i++) { const t = (i / 48) * 6.2832; pts.push(1.05 * Math.sin(t) * Math.sin(t / 2), -Math.cos(t) * 0.95 - 0.05); }
  else polyPts(pts, [-0.9, -0.6, -0.9, 0.4, -0.45, -0.05, 0, 0.7, 0.45, -0.05, 0.9, 0.4, 0.9, -0.6], 3);
  return pts;
}
function insidePoly(pts, x, y) {
  let r = false;
  const n = pts.length / 2;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = pts[i * 2], yi = pts[i * 2 + 1], xj = pts[j * 2], yj = pts[j * 2 + 1];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) r = !r;
  }
  return r;
}
const cutters = [];
const extrude = { depth: 1, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 2, curveSegments: 6 };
function buildCutter(kind, nameKey) {
  const pts = shapePts(kind);
  const sh = new THREE.Shape();
  sh.moveTo(pts[0], pts[1]);
  for (let i = 1; i < pts.length / 2; i++) sh.lineTo(pts[i * 2], pts[i * 2 + 1]);
  const geo = new THREE.ExtrudeGeometry(sh, extrude);
  geo.rotateX(-Math.PI / 2);
  const sm = [];
  for (let a = -1; a <= 1.0001; a += 0.16) for (let b = -1; b <= 1.0001; b += 0.16) if (insidePoly(pts, a, b)) sm.push(a, b);
  return { geo, samples: Float32Array.from(sm), nameKey };
}
for (let i = 0; i < 16; i++) cutters.push(buildCutter(i, 'c' + i));
const cutEmoji = ['⚪', '⭐', '❤️', '⬛', '🔺', '🌸', '🌙', '🔷', '🐱', '🐟', '🍀', '⚡', '☁️', '🐻', '💧', '👑'];

const cookieMat = new THREE.MeshStandardMaterial({ color: 0xf1c27a, roughness: 0.7, transparent: true, opacity: 1 });
const cookie = new THREE.Mesh(cutters[0].geo, cookieMat);
cookie.castShadow = true;
cookie.visible = false;
scene.add(cookie);

const TC = CONFIG.top.count;
const topMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 6, 5), new THREE.MeshStandardMaterial({ roughness: 0.5 }), TC);
topMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
topMesh.frustumCulled = false;
topMesh.visible = false;
scene.add(topMesh);
const topDummy = new THREE.Object3D();
const topCol = new THREE.Color();
const sprinkleCols = [0xff5d8f, 0x4fc3f7, 0xffd54f, 0x81c784, 0xba68c8];
const topColors = [0, 0x3a2012, 0, 0xc2183f, 0xd2a679, 0xfdfdf5, 0x3f5bd6, 0xffd54a, 0x8a4b1f];
