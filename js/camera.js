'use strict';
const camBase = new THREE.Vector3(), camLook = new THREE.Vector3(0, 0, -0.1), camTP = new THREE.Vector3(), camTL = new THREE.Vector3(), camCur = new THREE.Vector3(), camLC = new THREE.Vector3();
let camReady = false;
function camUpdate(dt) {
  camTP.copy(camBase); camTL.set(0, 0, -0.1);
  if (G.screen === 'intro' || G.screen === 'slots') {
    const a = performance.now() * 0.00028;
    camTP.set(Math.sin(a) * 1.6, camBase.y * 0.82, camBase.z * 0.92 + Math.cos(a) * 0.5); camTL.set(0, 0.25, -0.5);
  }
  if (G.screen === 'play' || G.screen === 'result') {
    if (G.phase === 'bake') { camTP.set(0, camBase.y * 0.78, camBase.z * 0.8); camTL.set(0, 0.2, -0.3); }
    else if (G.phase === 'serve') { camTP.copy(camBase).multiplyScalar(0.66); camTL.set(G.sx, 0.1, G.sz + (G.screen === 'result' ? 0.3 : 0.2)); }
  }
  if (photo.on) photoCam();
  if (!camReady) { camCur.copy(camTP); camLC.copy(camTL); camReady = true; }
  const k = 1 - Math.exp(-6 * dt);
  camCur.lerp(camTP, k); camLC.lerp(camTL, k);
  camera.position.copy(camCur);
  shakeUpdate(dt);
  camera.lookAt(camLC);
}

const threadGeo = new THREE.BufferGeometry();
const threadPos = new Float32Array(edgeCount * 6);
const threadAttr = new THREE.BufferAttribute(threadPos, 3).setUsage(THREE.DynamicDrawUsage);
threadGeo.setAttribute('position', threadAttr);
threadGeo.setDrawRange(0, 0);
const threads = new THREE.LineSegments(threadGeo, new THREE.LineBasicMaterial({ color: 0xfff0cf }));
threads.frustumCulled = false;
scene.add(threads);
function threadsUpdate() {
  let n = 0;
  for (let e = 0; e < edgeCount; e++) {
    const a = edgeAi[e], b = edgeBi[e];
    if (tear[a] || tear[b]) continue;
    const dx = px[a] - px[b], dz = pz[a] - pz[b];
    if (dx * dx + dz * dz > SP * SP * 2.6 * 2.6) {
      threadPos[n * 6] = px[a]; threadPos[n * 6 + 1] = thick[a] * 0.6; threadPos[n * 6 + 2] = pz[a];
      threadPos[n * 6 + 3] = px[b]; threadPos[n * 6 + 4] = thick[b] * 0.6; threadPos[n * 6 + 5] = pz[b];
      n++;
    }
  }
  threadGeo.setDrawRange(0, n * 2);
  threadAttr.needsUpdate = true;
}
