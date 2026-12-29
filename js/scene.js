'use strict';
let save = store.boot();

const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xa9e8da);
const camera = new THREE.PerspectiveCamera(CONFIG.camera.fov, 1, 0.1, 50);
const hemi = new THREE.HemisphereLight(0xfff4e0, 0xffc9d3, 1.0);
const sun = new THREE.DirectionalLight(0xffffff, 1.7);
sun.position.set(3, 6, 2);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -4; sun.shadow.camera.right = 4; sun.shadow.camera.top = 4; sun.shadow.camera.bottom = -4;
sun.shadow.normalBias = 0.06;
scene.add(hemi, sun);

function makeTexture(size, painter) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  painter(cv.getContext('2d'), size);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const woodTex = makeTexture(256, (g, s) => {
  g.fillStyle = '#8fdccb'; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 70; i++) { g.strokeStyle = 'rgba(255,255,' + (225 + (i % 5) * 6) + ',0.22)'; g.lineWidth = 1 + (i % 3); g.beginPath(); g.moveTo(0, i * 3.7); g.bezierCurveTo(s * 0.3, i * 3.7 + 6, s * 0.7, i * 3.7 - 6, s, i * 3.7); g.stroke(); }
});
woodTex.repeat.set(3, 3);
const doughTex = makeTexture(128, (g, s) => {
  g.fillStyle = '#fff4dc'; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 260; i++) { g.fillStyle = 'rgba(' + (200 + (i % 40)) + ',' + (160 + (i % 30)) + ',150,0.12)'; g.beginPath(); g.arc((i * 53) % s, (i * 97) % s, 1 + (i % 3), 0, 6.283); g.fill(); }
});
const table = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.85 }));
table.rotation.x = -Math.PI / 2;
table.position.y = -0.02;
table.receiveShadow = true;
scene.add(table);

const view = { w: 1, h: 1, pr: 1, scale: 1, user: 1 };
function resize() {
  const w = Math.max(160, window.innerWidth), h = Math.max(160, window.innerHeight);
  view.w = w; view.h = h;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, CONFIG.pixelRatioMax) * view.scale * view.user);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const c = CONFIG.camera;
  const need = 2 * CONFIG.dough.radius * 1.12;
  const vf = THREE.MathUtils.degToRad(c.fov);
  const dv = (need / 2) / Math.tan(vf / 2);
  const hf = 2 * Math.atan(Math.tan(vf / 2) * camera.aspect);
  const dh = (need / 2) / Math.tan(hf / 2);
  const d = Math.max(dv * 1.15, dh) * 1.12;
  camBase.set(0, Math.sin(c.tilt) * d, Math.cos(c.tilt) * d * 0.5 + 0.2);
  camera.position.copy(camBase);
  camera.lookAt(0, 0, -0.1);
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 120));
if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);

const DC = CONFIG.dough;
const GN = DC.grid + 1;
const GV = GN * GN;
const SP = (2 * DC.radius) / DC.grid;
