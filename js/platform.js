'use strict';
const qualState = { level: 2, auto: false };
let lowEnd = false;
try { lowEnd = (navigator.hardwareConcurrency || 8) <= CONFIG.lowEnd.cores || (navigator.deviceMemory || 8) <= CONFIG.lowEnd.memory; } catch (e) { lowEnd = false; }
function applyQuality(level) {
  const q = CONFIG.quality[level];
  qualState.level = level;
  view.scale = Math.min(view.scale, q.scale);
  view.qMax = q.scale;
  sun.castShadow = !!(q.shadow && SET.shadow);
  if (sun.shadow.mapSize.x !== q.map) { sun.shadow.mapSize.set(q.map, q.map); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
  fxLimit = Math.max(1, Math.min(FXN, q.fx));
  resize();
}
function applySettings() {
  audio.vol.master = SET.mv; audio.vol.bgm = SET.bv; audio.vol.sfx = SET.sv; audio.vib = !!SET.vib;
  audioApplyVol();
  if (lang !== SET.lang) { lang = SET.lang; refreshTexts(); if (settingsBuilt) refreshSettingsText(); }
  view.user = SET.rs;
  qualState.auto = SET.q === 3;
  applyQuality(SET.q === 3 ? (lowEnd ? 1 : 2) : SET.q);
  document.body.classList.toggle('cb', !!SET.cb);
  document.body.classList.toggle('one', !!SET.one);
  $('fps').classList.toggle('hide', !SET.fpsShow);
  applyJoy();
}

const photo = { on: false, angle: 0, slow: false };
const shake = { amp: 0 };
const camPresets = [[0, 1, 0.02], [0, 0.55, 0.85], [0.8, 0.7, 0.7]];
function setPhoto(on) {
  photo.on = on;
  document.body.classList.toggle('photo', on);
  show('photoBar', on);
  show('safe', on);
  if (!on) photo.slow = false;
  $('bSlow').classList.toggle('on', photo.slow);
  clockReset = true;
}
$('bSlow').addEventListener('click', () => { photo.slow = !photo.slow; $('bSlow').classList.toggle('on', photo.slow); });
$('bAngle').addEventListener('click', () => { photo.angle = (photo.angle + 1) % 3; });
$('bPhotoExit').addEventListener('click', () => setPhoto(false));
function photoCam() {
  const d = camBase.length() * 0.95, p = camPresets[photo.angle];
  camTP.set(p[0] * d, p[1] * d, p[2] * d);
  camTL.set(0, 0, -0.1);
}

function doShake(a) { shake.amp = Math.max(shake.amp, a); }
function shakeUpdate(dt) {
  if (shake.amp <= 0.001) { shake.amp = 0; return; }
  const a = shake.amp * (SET.shake ? 1 : 0);
  camera.position.x += (Math.random() - 0.5) * a;
  camera.position.y += (Math.random() - 0.5) * a;
  shake.amp *= Math.exp(-CONFIG.shake.decay * dt);
}

const joy = { on: false, id: -1, x: 0, z: 0, cx: 0, cy: 0, r: 1 };
function applyJoy() {
  const el = $('joy');
  const s = CONFIG.joy.base * SET.js;
  el.style.setProperty('--js', s + 'rem');
  el.style.left = SET.jx ? 'auto' : '1rem';
  el.style.right = SET.jx ? '1rem' : 'auto';
}
function joyShown() { return (SET.joyOn || SET.one) && G.screen === 'play' && G.phase === 'stamp'; }
const joyEl = $('joy'), knobEl = $('joyKnob');
joyEl.addEventListener('pointerdown', (e) => {
  e.preventDefault(); e.stopPropagation();
  const r = joyEl.getBoundingClientRect();
  joy.on = true; joy.id = e.pointerId; joy.cx = r.left + r.width / 2; joy.cy = r.top + r.height / 2; joy.r = r.width / 2;
  try { joyEl.setPointerCapture(e.pointerId); } catch (err) {}
  joyMove(e);
});
function joyMove(e) {
  let dx = (e.clientX - joy.cx) / joy.r, dy = (e.clientY - joy.cy) / joy.r;
  const l = Math.sqrt(dx * dx + dy * dy);
  if (l > 1) { dx /= l; dy /= l; }
  if (SET.jflip) dx = -dx;
  joy.x = l < CONFIG.joy.dead ? 0 : dx; joy.z = l < CONFIG.joy.dead ? 0 : dy;
  knobEl.style.transform = 'translate(' + (dx * (SET.jflip ? -1 : 1) * 40) + '%,' + dy * 40 + '%)';
}
joyEl.addEventListener('pointermove', (e) => { if (joy.on && e.pointerId === joy.id) joyMove(e); });
function joyEnd(e) { if (e.pointerId !== joy.id) return; joy.on = false; joy.id = -1; joy.x = 0; joy.z = 0; knobEl.style.transform = 'translate(0,0)'; }
joyEl.addEventListener('pointerup', joyEnd);
joyEl.addEventListener('pointercancel', joyEnd);
function joyUpdate(dt) {
  const vis = joyShown();
  if (vis === joyEl.classList.contains('hide')) show('joy', vis);
  if (!vis || !joy.on || (joy.x === 0 && joy.z === 0)) return;
  G.sx = clamp(G.sx + joy.x * CONFIG.joy.speed * SET.sens * dt, -3, 3);
  G.sz = clamp(G.sz + joy.z * CONFIG.joy.speed * SET.sens * dt, -3, 3);
  updateGhost();
}

let wake = null;
async function wakeOn() {
  try { if ('wakeLock' in navigator && !wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } } catch (e) { wake = null; }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && G.screen === 'play') wakeOn(); });

const fsEl = document.documentElement;
const fsOk = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
function toggleFs() {
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); }
    else (fsEl.requestFullscreen || fsEl.webkitRequestFullscreen).call(fsEl);
  } catch (e) {}
}
if (!fsOk) { show('bFs', false); } else $('bFs').addEventListener('click', toggleFs);

function showDialog(msg, withInput, okText, cancelText, onOk) {
  $('dlgMsg').textContent = msg;
  const ta = $('dlgTa');
  ta.classList.toggle('hide', !withInput);
  $('bDlgOk').textContent = okText; $('bDlgNo').textContent = cancelText;
  show('dlg', true);
  dlgOk = onOk;
}
let dlgOk = null;
$('bDlgOk').addEventListener('click', () => { const f = dlgOk; if (f && f() === false) return; show('dlg', false); dlgOk = null; });
$('bDlgNo').addEventListener('click', () => { show('dlg', false); dlgOk = null; });
function encodeSave() { return btoa(unescape(encodeURIComponent(JSON.stringify(save)))); }
function openExport() {
  showDialog(T('sExport'), true, T('copy'), T('sClose'), () => {
    const ta = $('dlgTa'); ta.select();
    try { navigator.clipboard.writeText(ta.value); } catch (e) { try { document.execCommand('copy'); } catch (e2) {} }
    flash('copied');
    return false;
  });
  $('dlgTa').value = encodeSave();
}
function openImport() {
  showDialog(T('sImport'), true, T('importGo'), T('sClose'), () => {
    try {
      const d = JSON.parse(decodeURIComponent(escape(atob($('dlgTa').value.trim()))));
      if (!d || typeof d !== 'object' || !(d.v >= 1) || typeof d.gold !== 'number') throw new Error('bad');
      save = store.fix(d);
      SET = save.settings;
      Object.assign(KB, SET.keys);
      SET.keys = KB;
      store.save(save);
      applySettings(); decorApply(); refreshTexts(); settingsBuilt = false; buildSettingsOnce();
      flash('importOk');
    } catch (e) { flash('importBad'); return false; }
  });
  $('dlgTa').value = '';
}
function askReset() {
  showDialog(T('resetAsk'), false, T('yes'), T('no'), () => {
    save = store.fresh();
    SET = save.settings;
    Object.assign(KB, SET.keys);
    SET.keys = KB;
    store.save(save);
    applySettings(); decorApply(); refreshTexts(); settingsBuilt = false; buildSettingsOnce();
    toTitle();
  });
}

function showError(msg) {
  if (G.screen === 'error') return;
  G.screen = 'error';
  $('errMsg').textContent = String(msg).slice(0, 300);
  $('errT').textContent = T('errTitle'); $('bRestart').textContent = T('restart');
  show('err', true);
}
window.addEventListener('error', (e) => showError(e.message || 'error'));
window.addEventListener('unhandledrejection', (e) => showError(e.reason && e.reason.message ? e.reason.message : 'rejection'));
$('bRestart').addEventListener('click', () => location.reload());
