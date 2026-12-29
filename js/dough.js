'use strict';
const inside = new Int16Array(GV);
let insideCount = 0;
const ox = new Float32Array(GV), oz = new Float32Array(GV);
const px = new Float32Array(GV), pz = new Float32Array(GV);
const vx = new Float32Array(GV), vz = new Float32Array(GV);
const mx = new Float32Array(GV), mz = new Float32Array(GV);
const tx = new Float32Array(GV), tz = new Float32Array(GV);
const tear = new Uint8Array(GV);
const thick = new Float32Array(GV);
const strch = new Float32Array(GV);
const grabbed = new Uint8Array(GV);
const nb = new Int16Array(GV * 4).fill(-1);
const edgeA = [], edgeB = [];
const posArr = new Float32Array(GV * 3);
const colArr = new Float32Array(GV * 3);
const tearArr = new Float32Array(GV);
const uvArr = new Float32Array(GV * 2);
const idxList = [];
for (let j = 0; j < GN; j++) {
  for (let i = 0; i < GN; i++) {
    const id = j * GN + i;
    ox[id] = -DC.radius + i * SP;
    oz[id] = -DC.radius + j * SP;
    uvArr[id * 2] = i / DC.grid;
    uvArr[id * 2 + 1] = j / DC.grid;
  }
}
const inCircle = new Uint8Array(GV);
for (let id = 0; id < GV; id++) {
  if (ox[id] * ox[id] + oz[id] * oz[id] <= (DC.radius + 0.001) * (DC.radius + 0.001)) { inCircle[id] = 1; inside[insideCount++] = id; }
}
for (let j = 0; j < GN; j++) {
  for (let i = 0; i < GN; i++) {
    const id = j * GN + i;
    if (!inCircle[id]) continue;
    if (i > 0 && inCircle[id - 1]) nb[id * 4] = id - 1;
    if (i < GN - 1 && inCircle[id + 1]) nb[id * 4 + 1] = id + 1;
    if (j > 0 && inCircle[id - GN]) nb[id * 4 + 2] = id - GN;
    if (j < GN - 1 && inCircle[id + GN]) nb[id * 4 + 3] = id + GN;
    if (i < GN - 1 && inCircle[id + 1]) { edgeA.push(id); edgeB.push(id + 1); }
    if (j < GN - 1 && inCircle[id + GN]) { edgeA.push(id); edgeB.push(id + GN); }
    if (i < GN - 1 && j < GN - 1) {
      const a = id, b = id + 1, c = id + GN, d = id + GN + 1;
      if (inCircle[b] && inCircle[c] && inCircle[d]) idxList.push(a, c, b, b, c, d);
    }
  }
}
const edgeCount = edgeA.length;
const edgeAi = Int16Array.from(edgeA), edgeBi = Int16Array.from(edgeB);

const doughGeo = new THREE.BufferGeometry();
const posAttr = new THREE.BufferAttribute(posArr, 3).setUsage(THREE.DynamicDrawUsage);
const colAttr = new THREE.BufferAttribute(colArr, 3).setUsage(THREE.DynamicDrawUsage);
const tearAttr = new THREE.BufferAttribute(tearArr, 1).setUsage(THREE.DynamicDrawUsage);
doughGeo.setAttribute('position', posAttr);
doughGeo.setAttribute('color', colAttr);
doughGeo.setAttribute('aTear', tearAttr);
doughGeo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
doughGeo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(GV * 3), 3).setUsage(THREE.DynamicDrawUsage));
doughGeo.setIndex(idxList);
const doughMat = new THREE.MeshStandardMaterial({ map: doughTex, vertexColors: true, roughness: 0.55, side: THREE.DoubleSide });
doughMat.onBeforeCompile = (sh) => {
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aTear;\nvarying float vTear;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTear=aTear;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTear;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(vTear>0.5) discard;');
};
const doughMesh = new THREE.Mesh(doughGeo, doughMat);
doughMesh.castShadow = true;
doughMesh.receiveShadow = true;
doughMesh.frustumCulled = false;
scene.add(doughMesh);

const dstat = { tears: 0, maxS: 1, dirty: true };
function kneadDough() {
  for (let k = 0; k < insideCount; k++) {
    const id = inside[k];
    px[id] = mx[id] = ox[id]; pz[id] = mz[id] = oz[id];
    vx[id] = vz[id] = 0; tear[id] = 0; grabbed[id] = 0;
  }
  dstat.tears = 0; dstat.dirty = true;
}
kneadDough();

function doughStep(dt) {
  const spring = DC.spring, damp = DC.damp, pl = DC.plastic, sm = DC.smooth;
  for (let k = 0; k < insideCount; k++) {
    const id = inside[k];
    if (grabbed[id]) continue;
    const gx = ox[id] + (mx[id] - ox[id]) * pl, gz = oz[id] + (mz[id] - oz[id]) * pl;
    vx[id] = (vx[id] + (gx - px[id]) * spring * dt) * damp;
    vz[id] = (vz[id] + (gz - pz[id]) * spring * dt) * damp;
  }
  for (let k = 0; k < insideCount; k++) {
    const id = inside[k];
    let sx = 0, sz = 0, c = 0;
    for (let n = 0; n < 4; n++) {
      const j = nb[id * 4 + n];
      if (j < 0) continue;
      sx += px[j]; sz += pz[j]; c++;
    }
    tx[id] = c ? sx / c - px[id] : 0;
    tz[id] = c ? sz / c - pz[id] : 0;
  }
  for (let k = 0; k < insideCount; k++) {
    const id = inside[k];
    if (grabbed[id]) continue;
    px[id] += vx[id] * dt + tx[id] * sm;
    pz[id] += vz[id] * dt + tz[id] * sm;
  }
  for (let e = 0; e < edgeCount && !dbg.god; e++) {
    const a = edgeAi[e], b = edgeBi[e];
    if (tear[a] && tear[b]) continue;
    const dx = px[a] - px[b], dz = pz[a] - pz[b];
    if (dx * dx + dz * dz > SP * SP * DC.tearRatio * DC.tearRatio) {
      tear[a] = 1; tear[b] = 1;
      mx[a] = ox[a]; mz[a] = oz[a]; mx[b] = ox[b]; mz[b] = oz[b];
      grabbed[a] = 0; grabbed[b] = 0;
      dstat.tears++;
      onTear((px[a] + px[b]) * 0.5, (pz[a] + pz[b]) * 0.5);
    }
  }
  dstat.dirty = true;
}

const doughCol = new THREE.Color(0xffeac0), paleCol = new THREE.Color(0xfffbef);
const flavorDough = [0xffeac0, 0x8a5a3a, 0x9cc46f, 0xf7a8b8], flavorPale = [0xfffbef, 0xb98058, 0xcfe6a8, 0xffdde4];
function setFlavorColors(f) { doughCol.setHex(flavorDough[f]); paleCol.setHex(flavorPale[f]); dstat.dirty = true; }
function doughRefresh() {
  let maxS = 1;
  for (let k = 0; k < insideCount; k++) {
    const id = inside[k];
    let s = 0, c = 0;
    for (let n = 0; n < 4; n++) {
      const j = nb[id * 4 + n];
      if (j < 0) continue;
      const dx = px[id] - px[j], dz = pz[id] - pz[j];
      s += Math.sqrt(dx * dx + dz * dz); c++;
    }
    s = c ? s / c / SP : 1;
    strch[id] = s;
    if (s > maxS) maxS = s;
    const t = clamp(DC.base / (s * s), DC.minThick, DC.base * 1.4);
    thick[id] = t;
    posArr[id * 3] = px[id]; posArr[id * 3 + 1] = t; posArr[id * 3 + 2] = pz[id];
    const pale = clamp(1 - t / DC.base, 0, 1);
    colArr[id * 3] = lerp(doughCol.r, paleCol.r, pale);
    colArr[id * 3 + 1] = lerp(doughCol.g, paleCol.g, pale);
    colArr[id * 3 + 2] = lerp(doughCol.b, paleCol.b, pale);
    tearArr[id] = tear[id];
  }
  dstat.maxS = maxS;
  posAttr.needsUpdate = true; colAttr.needsUpdate = true; tearAttr.needsUpdate = true;
  doughGeo.computeVertexNormals();
  dstat.dirty = false;
}
doughRefresh();

function arcPts(pts, cx, cy, r, a0, a1, n) {
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
}
function polyPts(pts, verts, sub) {
  const n = verts.length / 2;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    for (let k = 0; k < sub; k++) { const t = k / sub; pts.push(lerp(verts[i * 2], verts[j * 2], t), lerp(verts[i * 2 + 1], verts[j * 2 + 1], t)); }
  }
}
