'use strict';
const ACH = [];
for (let i = 0; i < 16; i++) ACH.push({ id: i, k: 'a' + i });
const achQueue = [];
let achBusy = false;
function achNext() {
  if (achBusy || !achQueue.length) return;
  achBusy = true;
  const el = $('ach');
  el.textContent = '🏆 ' + T('ach') + ': ' + T(achQueue.shift()) + '  🪙+25';
  el.classList.add('show');
  sfx('win');
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => { achBusy = false; achNext(); }, 250); }, 1800);
}
function unlockAch(i) {
  if (save.ach & (1 << i)) return false;
  save.ach |= 1 << i;
  save.gold += 25;
  store.save(save);
  updateGold();
  achQueue.push(ACH[i].k);
  achNext();
  return true;
}

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const cutUnlockAt = [0, 0, 0, 2, 4, 6, 8, 10, 12, 15, 17, 20, 23, 26, 30, 34];
