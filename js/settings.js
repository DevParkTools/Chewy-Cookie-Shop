'use strict';
Object.assign(LANG.en, {
  settings: 'Settings', sMaster: 'Master volume', sBgm: 'BGM volume', sSfx: 'SFX volume', sVib: 'Vibration', sQual: 'Graphics quality', sFps: 'Frame cap', sRes: 'Resolution scale',
  sShadow: 'Shadows', sPart: 'Particles', sShake: 'Screen shake', sJoyOn: 'Joystick (move cutter)', sJoySize: 'Joystick size', sJoyPos: 'Joystick position', sJoyFlip: 'Flip joystick X',
  sSens: 'Sensitivity', sOne: 'One-hand mode', sCb: 'Color-blind mode', sLang: 'Language', sFpsShow: 'Show FPS', sKeys: 'PC key bindings', sPhoto: 'Photo mode', sHelp: 'Shortcuts',
  sExport: 'Export save', sImport: 'Import save', sReset: 'Reset data', sClose: 'Close', on: 'On', off: 'Off', qLow: 'Low', qMid: 'Medium', qHigh: 'High', qAuto: 'Auto',
  f30: '30', f60: '60', fAuto: 'Auto', posL: 'Left', posR: 'Right', noVib: 'This device has no vibration',
  kPause: 'Pause', kAct: 'Confirm/Stamp/Take out', kKnead: 'Knead again', kTop: 'Next topping', kFs: 'Fullscreen', kPhoto: 'Photo mode', kHelp: 'Shortcuts',
  pressKey: 'Press a key…', resetAsk: 'This slot will be erased. This cannot be undone.', yes: 'Erase', no: 'No', copied: 'Copied', importOk: 'Imported', importBad: 'Invalid save data', importGo: 'Import', copy: 'Copy',
  slow: 'Slow-mo', angle: 'Angle', exit: 'Exit', errTitle: 'An error occurred', restart: 'Restart', helpBody: 'Mouse/touch: pull dough, place cutter\nMulti-touch: pull with two fingers\n1-0: pick cutter',
  recovered: 'The dough was torn apart and has been kneaded again', dbgGold: '+Gold', dbgNext: 'Next order', dbgGod: 'God', dbgBig: 'Big order', dbgAll: 'Unlock all'
});
let SET = save.settings;
const KB = SET.keys;
const keyActions = [['pause', 'kPause'], ['act', 'kAct'], ['knead', 'kKnead'], ['top', 'kTop'], ['fs', 'kFs'], ['photo', 'kPhoto'], ['help', 'kHelp']];
const qNames = ['qLow', 'qMid', 'qHigh', 'qAuto'];
const schema = [
  { k: 'mv', t: 'r', min: 0, max: 1, step: 0.05, l: 'sMaster' }, { k: 'bv', t: 'r', min: 0, max: 1, step: 0.05, l: 'sBgm' }, { k: 'sv', t: 'r', min: 0, max: 1, step: 0.05, l: 'sSfx' },
  { k: 'vib', t: 'b', l: 'sVib', needVib: true },
  { k: 'q', t: 's', opts: qNames, l: 'sQual' }, { k: 'fps', t: 's', opts: ['f30', 'f60', 'fAuto'], l: 'sFps' },
  { k: 'rs', t: 'r', min: 0.5, max: 1, step: 0.05, l: 'sRes' }, { k: 'shadow', t: 'b', l: 'sShadow' }, { k: 'part', t: 'r', min: 0, max: 1, step: 0.25, l: 'sPart' }, { k: 'shake', t: 'b', l: 'sShake' },
  { k: 'joyOn', t: 'b', l: 'sJoyOn' }, { k: 'js', t: 'r', min: 0.6, max: 1.6, step: 0.1, l: 'sJoySize' }, { k: 'jx', t: 's', opts: ['posL', 'posR'], l: 'sJoyPos' }, { k: 'jflip', t: 'b', l: 'sJoyFlip' },
  { k: 'sens', t: 'r', min: 0.5, max: 2, step: 0.1, l: 'sSens' }, { k: 'one', t: 'b', l: 'sOne' }, { k: 'cb', t: 'b', l: 'sCb' },
  { k: 'lang', t: 's', opts: ['ko', 'en'], names: ['한국어', 'English'], l: 'sLang' }, { k: 'fpsShow', t: 'b', l: 'sFpsShow' }
];
const rowEls = [];
let rebindBtn = null, rebindAct = '';

function persistSettings() { save.settings = SET; store.save(save); }
function keyLabel(code) { return code.replace('Key', '').replace('Digit', '').replace('Arrow', '→'); }
function buildSettings() {
  const body = $('setBody');
  body.textContent = '';
  rowEls.length = 0;
  for (let i = 0; i < schema.length; i++) {
    const it = schema[i];
    if (it.needVib && !vibrateOk) continue;
    const row = document.createElement('div');
    row.className = 'srow';
    const lab = document.createElement('span');
    row.appendChild(lab);
    let ctl;
    if (it.t === 'r') {
      ctl = document.createElement('input');
      ctl.type = 'range'; ctl.min = it.min; ctl.max = it.max; ctl.step = it.step; ctl.value = SET[it.k];
      ctl.addEventListener('input', () => { SET[it.k] = +ctl.value; applySettings(); persistSettings(); });
    } else {
      ctl = document.createElement('button');
      ctl.className = 'btn sm';
      ctl.addEventListener('click', () => {
        if (it.t === 'b') SET[it.k] = SET[it.k] ? 0 : 1;
        else if (it.k === 'lang') SET.lang = SET.lang === 'ko' ? 'en' : 'ko';
        else SET[it.k] = (SET[it.k] + 1) % it.opts.length;
        applySettings(); persistSettings(); sfx('click');
        refreshSettingsText();
      });
    }
    row.appendChild(ctl);
    body.appendChild(row);
    rowEls.push({ it, lab, ctl });
  }
  const kh = document.createElement('div');
  kh.className = 'shead'; kh.id = 'kHead';
  body.appendChild(kh);
  for (let i = 0; i < keyActions.length; i++) {
    const row = document.createElement('div');
    row.className = 'srow';
    const lab = document.createElement('span');
    const b = document.createElement('button');
    b.className = 'btn sm';
    b.addEventListener('click', () => beginRebind(keyActions[i][0], b));
    row.append(lab, b);
    body.appendChild(row);
    keyActions[i][2] = lab; keyActions[i][3] = b;
  }
  const act = document.createElement('div');
  act.className = 'row';
  [['bPhoto', 'sPhoto', () => { closeSettings(); setPhoto(true); }], ['bHelp', 'sHelp', () => show('help', true)], ['bExport', 'sExport', openExport], ['bImport', 'sImport', openImport], ['bReset', 'sReset', askReset]].forEach((x) => {
    const b = document.createElement('button');
    b.className = 'btn sm'; b.id = x[0]; b.dataset.k = x[1];
    b.addEventListener('click', x[2]);
    act.appendChild(b);
  });
  body.appendChild(act);
  Versus.rotateButton('btn sm', act.lastChild);
  refreshSettingsText();
}
function refreshSettingsText() {
  $('setT').textContent = T('settings');
  $('bSetClose').textContent = T('sClose');
  for (let i = 0; i < rowEls.length; i++) {
    const r = rowEls[i], it = r.it;
    r.lab.textContent = T(it.l);
    if (it.t === 'b') { r.ctl.textContent = SET[it.k] ? T('on') : T('off'); r.ctl.classList.toggle('on', !!SET[it.k]); }
    else if (it.t === 's') r.ctl.textContent = it.names ? it.names[SET[it.k] === 'en' ? 1 : 0] : T(it.opts[SET[it.k]]);
  }
  if (!vibrateOk) $('vibNote').textContent = T('noVib');
  $('kHead').textContent = T('sKeys');
  for (let i = 0; i < keyActions.length; i++) { keyActions[i][2].textContent = T(keyActions[i][1]); keyActions[i][3].textContent = keyLabel(KB[keyActions[i][0]]); }
  const bs = $('setBody').querySelectorAll('button[data-k]');
  for (let i = 0; i < bs.length; i++) bs[i].textContent = T(bs[i].dataset.k);
  $('helpT').textContent = T('sHelp'); $('bHelpClose').textContent = T('sClose');
  let h = T('helpBody') + '\n';
  for (let i = 0; i < keyActions.length; i++) h += T(keyActions[i][1]) + ': ' + keyLabel(KB[keyActions[i][0]]) + '\n';
  $('helpBody').textContent = h;
}
function beginRebind(a, b) {
  if (rebindBtn) rebindBtn.textContent = keyLabel(KB[rebindAct]);
  rebindBtn = b; rebindAct = a;
  b.textContent = T('pressKey');
}
function openSettings() { buildSettingsOnce(); show('settings', true); }
function closeSettings() { show('settings', false); rebindBtn = null; }
let settingsBuilt = false;
function buildSettingsOnce() { if (!settingsBuilt) { buildSettings(); settingsBuilt = true; } else refreshSettingsText(); }
