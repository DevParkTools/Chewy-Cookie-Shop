'use strict';
function placeToppings(kind, ci) {
  topMesh.visible = kind > 0;
  if (!kind) return;
  const s = cutters[ci].samples, n = s.length / 2, size = CONFIG.cutter.size;
  const cnt = kind === 3 ? 6 : kind === 6 ? 9 : TC;
  for (let i = 0; i < TC; i++) {
    if (i >= cnt) { topDummy.scale.setScalar(0); topDummy.position.set(0, 0, 0); topDummy.rotation.set(0, 0, 0); }
    else {
      const k = (i * 7 + 3) % n;
      topDummy.position.set(s[k * 2] * size * 0.8, 0.01, -s[k * 2 + 1] * size * 0.8);
      topDummy.rotation.set(0, i * 1.7, 0);
      if (kind === 1) topDummy.scale.set(1.1, 0.7, 1.1);
      else if (kind === 2) topDummy.scale.set(0.45, 0.45, 1.7);
      else if (kind === 3) topDummy.scale.set(1.9, 0.6, 1.9);
      else if (kind === 4) topDummy.scale.set(1.7, 0.45, 0.9);
      else if (kind === 5) topDummy.scale.set(0.7, 0.5, 0.7);
      else if (kind === 6) topDummy.scale.set(1.35, 1.35, 1.35);
      else if (kind === 7) topDummy.scale.set(1.5, 0.18, 1.2);
      else topDummy.scale.set(0.4, 0.4, 0.4);
    }
    topDummy.updateMatrix();
    topMesh.setMatrixAt(i, topDummy.matrix);
    topMesh.setColorAt(i, topCol.setHex(kind === 2 ? sprinkleCols[i % 5] : topColors[kind]));
  }
  topMesh.instanceMatrix.needsUpdate = true;
  if (topMesh.instanceColor) topMesh.instanceColor.needsUpdate = true;
}

const cov = { frac: 0, thick: 0.2, ok: false };
function coverage(cx, cz, ci) {
  const c = cutters[ci], s = c.samples, size = CONFIG.cutter.size;
  let hit = 0, tsum = 0;
  const n = s.length / 2;
  for (let i = 0; i < n; i++) {
    const wx = cx + s[i * 2] * size, wz = cz - s[i * 2 + 1] * size;
    let best = 1e9, bi = -1;
    for (let k = 0; k < insideCount; k++) {
      const id = inside[k];
      const dx = px[id] - wx, dz = pz[id] - wz;
      const d = dx * dx + dz * dz;
      if (d < best) { best = d; bi = id; }
    }
    const lim = SP * 0.9 * Math.max(1, strch[bi]);
    if (bi >= 0 && !tear[bi] && best < lim * lim) { hit++; tsum += thick[bi]; }
  }
  cov.frac = n ? hit / n : 0;
  cov.thick = hit ? tsum / hit : DC.base;
  return cov.frac;
}

const FXN = 72;
const fxMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 6, 5), new THREE.MeshStandardMaterial({ color: 0xffffff }), FXN);
fxMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
fxMesh.frustumCulled = false;
fxMesh.setColorAt(0, new THREE.Color(1, 1, 1));
const fxPos = new Float32Array(FXN * 3), fxVel = new Float32Array(FXN * 3), fxLife = new Float32Array(FXN);
const fxDummy = new THREE.Object3D();
const fxColor = new THREE.Color();
let fxNext = 0, fxLimit = FXN;
scene.add(fxMesh);
for (let i = 0; i < FXN; i++) { fxDummy.position.set(0, -9, 0); fxDummy.scale.setScalar(0); fxDummy.updateMatrix(); fxMesh.setMatrixAt(i, fxDummy.matrix); fxMesh.setColorAt(i, fxColor.setHex(0xffffff)); }
function burst(x, y, z, n, hex) {
  n = Math.min(Math.round(n * SET.part), fxLimit);
  for (let k = 0; k < n; k++) {
    const i = fxNext; fxNext = (fxNext + 1) % fxLimit;
    fxPos[i * 3] = x; fxPos[i * 3 + 1] = y; fxPos[i * 3 + 2] = z;
    const a = Math.random() * 6.283, sp = 0.8 + Math.random() * 1.8;
    fxVel[i * 3] = Math.cos(a) * sp; fxVel[i * 3 + 1] = 1.5 + Math.random() * 2; fxVel[i * 3 + 2] = Math.sin(a) * sp;
    fxLife[i] = 0.7 + Math.random() * 0.4;
    fxMesh.setColorAt(i, fxColor.setHex(hex));
  }
  if (fxMesh.instanceColor) fxMesh.instanceColor.needsUpdate = true;
}
function fxUpdate(dt) {
  for (let i = 0; i < FXN; i++) {
    if (fxLife[i] <= 0) continue;
    fxLife[i] -= dt;
    fxVel[i * 3 + 1] -= 7 * dt;
    fxPos[i * 3] += fxVel[i * 3] * dt; fxPos[i * 3 + 1] += fxVel[i * 3 + 1] * dt; fxPos[i * 3 + 2] += fxVel[i * 3 + 2] * dt;
    if (fxPos[i * 3 + 1] < 0.03) { fxPos[i * 3 + 1] = 0.03; fxVel[i * 3 + 1] *= -0.3; }
    fxDummy.position.set(fxPos[i * 3], fxPos[i * 3 + 1], fxPos[i * 3 + 2]);
    fxDummy.scale.setScalar(fxLife[i] > 0 ? Math.min(1, fxLife[i] * 3) : 0);
    fxDummy.updateMatrix();
    fxMesh.setMatrixAt(i, fxDummy.matrix);
  }
  fxMesh.instanceMatrix.needsUpdate = true;
}
