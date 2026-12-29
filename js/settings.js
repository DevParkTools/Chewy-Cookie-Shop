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
function persistSettings() { save.settings = SET; store.save(save); }
function keyLabel(code) { return code.replace('Key', '').replace('Digit', '').replace('Arrow', '→'); }
function showHelp() {
  $('helpT').textContent = T('sHelp');
  $('bHelpClose').textContent = T('sClose');
  let h = T('helpBody') + '\n';
  for (let i = 0; i < keyActions.length; i++) h += T(keyActions[i][1]) + ': ' + keyLabel(KB[keyActions[i][0]]) + '\n';
  $('helpBody').textContent = h;
  show('help', true);
}
function openSettings(tab) { DPSettings.open(tab); }
function closeSettings() { DPSettings.close(); }
