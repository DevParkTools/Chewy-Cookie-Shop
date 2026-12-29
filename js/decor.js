'use strict';
const checkTex = makeTexture(128, (g, s) => {
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#fff1f1' : '#ff9aa6'; g.fillRect(x * s / 8, y * s / 8, s / 8, s / 8); }
});
checkTex.repeat.set(6, 6);
const decor = [];
const plant = new THREE.Group();
const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.18, 0.3, 10), new THREE.MeshStandardMaterial({ color: 0xc8643c }));
pot.position.y = 0.15;
const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), new THREE.MeshStandardMaterial({ color: 0x5dbb63 }));
leaf.position.y = 0.55;
plant.add(pot, leaf); plant.position.set(-1.9, 0, -2.0);
const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.9 }), 14);
{
  const dm = new THREE.Object3D(), cc = new THREE.Color(), pal = [0xff7a8a, 0xffd36e, 0x7ad7ff, 0xa6ff9c];
  for (let i = 0; i < 14; i++) { const t = i / 13; dm.position.set(-3 + 6 * t, 0.5 + Math.sin(t * 3.14) * -0.25 + 0.4, -3.1); dm.updateMatrix(); bulbs.setMatrixAt(i, dm.matrix); bulbs.setColorAt(i, cc.setHex(pal[i % 4])); }
}
const shelf = new THREE.Group();
const shelfBoard = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.5), new THREE.MeshStandardMaterial({ color: 0x9b6a3c }));
shelfBoard.position.y = 0.6;
const shelfLeg = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.6, 0.4), new THREE.MeshStandardMaterial({ color: 0xb98550 }));
shelfLeg.position.y = 0.3;
shelf.add(shelfBoard, shelfLeg);
for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 12), new THREE.MeshStandardMaterial({ color: 0xe0a458 })); m.position.set(-0.35 + i * 0.35, 0.68, 0); shelf.add(m); }
shelf.position.set(2.1, 0, -2.2);
const signTex = makeTexture(256, (g, s) => {
  g.fillStyle = '#ff6f91'; g.fillRect(0, 0, s, s * 0.5);
  g.fillStyle = '#fff'; g.font = 'bold 44px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('꾹꾹이 빵집', s / 2, s * 0.25);
});
signTex.repeat.set(1, 0.5);
signTex.wrapS = signTex.wrapT = THREE.ClampToEdgeWrapping;
const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.9), new THREE.MeshStandardMaterial({ map: signTex }));
sign.position.set(0, 1.1, -3.3);
const rug = new THREE.Mesh(new THREE.CircleGeometry(2.3, 32), new THREE.MeshStandardMaterial({ color: 0xff9fb3 }));
rug.rotation.x = -Math.PI / 2; rug.position.y = -0.005;
rug.receiveShadow = true;
const tower = new THREE.Group();
for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.4 - i * 0.07, 0.4 - i * 0.07, 0.12, 14), new THREE.MeshStandardMaterial({ color: i % 2 ? 0xd9a05a : 0xb9742a })); m.position.y = 0.06 + i * 0.13; tower.add(m); }
tower.position.set(2.1, 0, -1.3);
const balloons = new THREE.Group();
[0xff6f91, 0x6fc3ff, 0xffd166].forEach((c, i) => {
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), new THREE.MeshStandardMaterial({ color: c, roughness: 0.3 }));
  b.scale.y = 1.2; b.position.set(i * 0.3 - 0.3, 1.0 + (i % 2) * 0.15, 0);
  const l = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.0, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  l.position.set(i * 0.3 - 0.3, 0.5, 0);
  balloons.add(b, l);
});
balloons.position.set(-2.2, 0, -2.2);
const neonTex = makeTexture(256, (g, s) => {
  g.fillStyle = '#12121c'; g.fillRect(0, 0, s, s);
  g.shadowColor = '#ff4fa3'; g.shadowBlur = 18; g.fillStyle = '#ff9bd0'; g.font = 'bold 84px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('OPEN', s / 2, s / 2);
});
neonTex.wrapS = neonTex.wrapT = THREE.ClampToEdgeWrapping;
const neon = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ map: neonTex }));
neon.position.set(1.4, 1.5, -3.2);
const trophy = new THREE.Group();
const tBase = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.5), new THREE.MeshStandardMaterial({ color: 0x5a3a24 }));
tBase.position.y = 0.1;
const tCup = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.1, 0.4, 12), new THREE.MeshStandardMaterial({ color: 0xffd54a, metalness: 0.8, roughness: 0.25 }));
tCup.position.y = 0.45;
trophy.add(tBase, tCup);
trophy.position.set(-1.4, 0, -2.6);
const decorObjs = [null, plant, bulbs, shelf, sign, rug, tower, balloons, neon, trophy];
for (let i = 1; i < decorObjs.length; i++) { decorObjs[i].visible = false; scene.add(decorObjs[i]); }
function decorApply() {
  const d = save.decor;
  table.material.map = d & 1 ? checkTex : woodTex;
  table.material.needsUpdate = true;
  for (let i = 1; i < decorObjs.length; i++) decorObjs[i].visible = !!(d & (1 << i));
}

const oven = new THREE.Group();
const ovenMat = new THREE.MeshStandardMaterial({ color: 0x3a3a44, roughness: 0.6 });
const tray = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.05, 3.2), new THREE.MeshStandardMaterial({ color: 0x9a9aa6, metalness: 0.6, roughness: 0.4 }));
tray.position.y = -0.01; tray.receiveShadow = true;
const wallB = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.6, 0.2), ovenMat); wallB.position.set(0, 0.8, -1.9);
const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.6, 3.8), ovenMat); wallL.position.set(-1.9, 0.8, 0);
const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.6, 3.8), ovenMat); wallR.position.set(1.9, 0.8, 0);
const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.7), new THREE.MeshBasicMaterial({ color: 0xb8461a }));
glow.position.set(0, 0.7, -1.78);
oven.add(tray, wallB, wallL, wallR, glow);
oven.visible = false;
scene.add(oven);
const ovenLight = new THREE.PointLight(0xff8a3a, 0, 8);
ovenLight.position.set(0, 1.2, 0);
scene.add(ovenLight);
const env = { mix: 0, bgA: new THREE.Color(0xa9e8da), bgB: new THREE.Color(0x3a1f12), tmp: new THREE.Color() };
function envUpdate(dt, target) {
  env.mix += (target - env.mix) * (1 - Math.exp(-5 * dt));
  const m = env.mix;
  oven.visible = m > 0.03 && G.screen === 'play';
  scene.background.copy(env.bgA).lerp(env.bgB, m);
  hemi.intensity = lerp(1.0, 0.45, m);
  sun.intensity = lerp(1.7, 0.6, m);
  ovenLight.intensity = m * (2.2 + Math.sin(G.t * 12) * 0.25);
  table.visible = m < 0.5;
}
