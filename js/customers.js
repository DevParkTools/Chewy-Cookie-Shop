'use strict';
const EAR = [[0.6, 2.6], [0.7, 0.7], [1.1, 0.9], [0.8, 1.9], [0.01, 0.01], [0.9, 1.5], [0.7, 1.3], [1, 1.7], [0.7, 0.8], [1, 1]];
const custGrp = new THREE.Group();
const custBodyMat = new THREE.MeshStandardMaterial({ color: 0xffb6c1, roughness: 0.6 });
const custDark = new THREE.MeshStandardMaterial({ color: 0x2b1b12, roughness: 0.4 });
const custBody = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), custBodyMat);
custBody.scale.set(1, 0.9, 1); custBody.position.y = 0.45; custBody.castShadow = true;
const eyeGeo = new THREE.SphereGeometry(0.07, 8, 6);
const eyeL = new THREE.Mesh(eyeGeo, custDark), eyeR = new THREE.Mesh(eyeGeo, custDark);
eyeL.position.set(-0.17, 0.55, 0.43); eyeR.position.set(0.17, 0.55, 0.43);
const earGeo = new THREE.SphereGeometry(0.16, 8, 6);
const earL = new THREE.Mesh(earGeo, custBodyMat), earR = new THREE.Mesh(earGeo, custBodyMat);
earL.position.set(-0.32, 0.95, 0); earR.position.set(0.32, 0.95, 0);
earL.scale.set(0.8, 1.4, 0.8); earR.scale.set(0.8, 1.4, 0.8);
const custSnout = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshStandardMaterial({ color: 0xfff6ea, roughness: 0.7 }));
custSnout.scale.set(1.1, 0.8, 0.7); custSnout.position.set(0, 0.42, 0.42);
const custNose = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), custDark);
custNose.scale.set(1.3, 0.9, 0.8); custNose.position.set(0, 0.48, 0.56);
custGrp.add(custBody, eyeL, eyeR, earL, earR, custSnout, custNose);
custGrp.position.set(0, 0, -2.5);
scene.add(custGrp);
const pawMat = new THREE.MeshStandardMaterial({ color: 0xffa94d, roughness: 0.8 });
const pawWhite = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
const pawStripe = new THREE.MeshStandardMaterial({ color: 0xd9742a, roughness: 0.8 });
const toeGeo = new THREE.SphereGeometry(0.13, 10, 8);
const armGeo = new THREE.CylinderGeometry(0.24, 0.34, 4, 14);
armGeo.rotateX(Math.PI / 2);
armGeo.translate(0, 0.1, 2.1);
const palmGeo = new THREE.SphereGeometry(0.32, 16, 12);
const bandGeo = new THREE.TorusGeometry(0.29, 0.05, 6, 16, Math.PI);
function makePaw() {
  const p = new THREE.Group();
  const palm = new THREE.Mesh(palmGeo, pawWhite);
  palm.scale.set(1, 0.6, 1.05);
  p.add(palm, new THREE.Mesh(armGeo, pawMat));
  for (let i = 0; i < 4; i++) {
    const t = new THREE.Mesh(toeGeo, pawWhite);
    t.position.set(-0.24 + i * 0.16, 0, i % 3 ? -0.3 : -0.2);
    p.add(t);
  }
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Mesh(bandGeo, pawStripe);
    b.position.set(0, 0.1, 0.8 + i * 0.4);
    b.scale.setScalar(1 + i * 0.05);
    p.add(b);
  }
  p.traverse((o) => { o.castShadow = true; });
  scene.add(p);
  return p;
}
const paws = [makePaw(), makePaw()];
const pawState = { knead: 0, t: 0 };
function pawUpdate(dt) {
  const on = G.screen === 'play' && G.phase === 'pull';
  pawState.t += dt;
  if (pawState.knead > 0) pawState.knead -= dt;
  const k = 1 - Math.exp(-(on ? 18 : 7) * dt);
  for (let i = 0; i < 2; i++) {
    const p = paws[i], side = i ? 1 : -1;
    let x = side * 0.75, z = 1.75, y = 0.42;
    const s = on ? pawSlot(i) : null;
    if (s) { x = s.lx; z = s.lz + 0.12; y = 0.3; }
    else if (on && pawState.knead > 0) { x = side * 0.5; z = 0.2; y = 0.36 + Math.max(0, Math.sin(pawState.t * 13 + i * Math.PI)) * 0.4; }
    else if (on) y += Math.max(0, Math.sin(pawState.t * 4 + i * Math.PI)) * 0.12;
    else { z = 5.5; y = 0.8; }
    p.position.x += (x - p.position.x) * k;
    p.position.y += (y - p.position.y) * k;
    p.position.z += (z - p.position.z) * k;
    p.rotation.y = (side * 1.1 - p.position.x) * -0.12;
    p.visible = p.position.z < 5;
  }
}
const cust = { cur: 0, anim: 0, type: '', enter: 0 };
function custSet(i) {
  cust.cur = i % CUST.length;
  $('avatar').textContent = CUST[cust.cur].e;
  $('avatar').style.background = '#' + CUST[cust.cur].col.toString(16).padStart(6, '0');
  custBodyMat.color.setHex(CUST[cust.cur].col);
  const er = EAR[cust.cur];
  earL.scale.set(er[0], er[1], 0.7); earR.scale.set(er[0], er[1], 0.7);
  cust.enter = 1; cust.anim = 0; cust.type = '';
}
function custReact(type) { cust.type = type; cust.anim = 0; }
function custUpdate(dt) {
  if (cust.enter > 0) cust.enter = Math.max(0, cust.enter - dt * 1.6);
  const e = cust.enter * cust.enter;
  custGrp.position.x = -4 * e;
  cust.anim += dt;
  let y = Math.sin(cust.anim * 2) * 0.02, sx = 1, sy = 1, rz = 0;
  if (cust.type === 'good') { y = Math.abs(Math.sin(cust.anim * 9)) * 0.35; sy = 1 + Math.sin(cust.anim * 18) * 0.05; }
  else if (cust.type === 'bad') { rz = Math.sin(cust.anim * 30) * 0.12 * Math.max(0, 1 - cust.anim * 0.6); sx = 1.05; sy = 0.92; }
  else if (cust.type === 'mid') { rz = Math.sin(cust.anim * 4) * 0.08; }
  custGrp.position.y = y;
  custGrp.scale.set(sx, sy, 1);
  custGrp.rotation.z = rz;
}
