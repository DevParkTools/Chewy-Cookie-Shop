'use strict';
$('bNext').addEventListener('click', () => { sfx('click'); startGame(false); });
$('bKnead').addEventListener('click', kneadAgain);
$('bStamp').addEventListener('click', () => { if (G.phase === 'pull') toStamp(); else if (G.phase === 'stamp') doStamp(); });
$('bOut').addEventListener('click', takeOut);
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); if (audio.ctx) { if (document.hidden) audio.ctx.suspend(); else audio.ctx.resume(); } });
window.addEventListener('blur', pauseGame);

function endIntro() { if (G.screen === 'intro') openSlots(); }
$('bCover').addEventListener('click', () => { sfx('click'); endIntro(); });
$('bSetCover').addEventListener('click', () => openSettings());
const MISSION_TARGET = [3, 3, 2, 6, 10, 3, 1, 60];
let missionKinds = [0, 1, 3];
function missionRoll() {
  const d = dayKey();
  if (save.mday !== d) { save.mday = d; save.mp0 = 0; save.mp1 = 0; save.mp2 = 0; save.mclaim = 0; }
  const r = rng(d * 31 + 7), pool = [0, 1, 2, 3, 4, 5, 6, 7];
  missionKinds = [];
  for (let i = 0; i < 3; i++) missionKinds.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
}
function missionAdd(kind, n) {
  missionRoll();
  for (let j = 0; j < 3; j++) if (missionKinds[j] === kind) save['mp' + j] = Math.min(MISSION_TARGET[kind], save['mp' + j] + n);
}
function claimMission(j) {
  const k = missionKinds[j];
  if ((save.mclaim & (1 << j)) || save['mp' + j] < MISSION_TARGET[k]) return;
  save.mclaim |= 1 << j;
  save.gold += CONFIG.missionReward;
  if ((save.mclaim & 7) === 7 && !(save.mclaim & 8)) { save.mclaim |= 8; save.gold += CONFIG.missionAllBonus; flash('mAll', 1400); }
  store.save(save);
  sfx('coin'); updateGold(); refreshTitle(); renderMissions();
}
const MS_ICON = ['🔥', '📋', '⭐', '🍪', '👆', '🍓', '👑', '🪙'];
const DEC_ICON = ['🧺', '🪴', '💡', '🗄️', '🪧', '🟫', '🍪', '🎈', '🌃', '🏆'];
const UP_ICON = ['🔥', '🛠️', '📣'];
function renderMissions() {
  missionRoll();
  const box = $('missions');
  box.textContent = '';
  const h = document.createElement('div');
  h.className = 'mh';
  h.textContent = '📅 ' + T('missions');
  box.appendChild(h);
  for (let j = 0; j < 3; j++) {
    const k = missionKinds[j], row = document.createElement('div');
    const v = save['mp' + j], tg = MISSION_TARGET[k];
    const done = v >= tg, got = !!(save.mclaim & (1 << j));
    row.className = 'ms' + (done ? ' done' : '');
    row.style.marginTop = '.3rem';
    row.innerHTML = '<div class="mi">' + MS_ICON[k] + '</div><div class="mb"><div class="mt">' + T('m' + k) + ' <small>' + v + '/' + tg + '</small></div><div class="bar"><i style="width:' + Math.round(100 * v / tg) + '%"></i></div></div>';
    if (got) { const s = document.createElement('span'); s.className = 'ok'; s.textContent = '✔'; row.appendChild(s); }
    else if (done) { const b = document.createElement('button'); b.className = 'btn big'; b.textContent = '🪙 ' + CONFIG.missionReward; b.addEventListener('click', () => claimMission(j)); row.appendChild(b); }
    box.appendChild(row);
  }
}
function rankOf() {
  const th = [1, 3, 6, 10, 15, 21];
  let r = 0;
  for (let i = 0; i < th.length; i++) if (save.plv >= th[i]) r = i;
  return r;
}
function achCheck() {
  if (save.cookies >= 50) unlockAch(8);
  if (save.perfects >= 10) unlockAch(9);
  if ((save.flavors & 15) === 15) unlockAch(10);
  if ((save.unlocked & 0xffff) === 0xffff) unlockAch(11);
  if ((save.decor & 1023) === 1023) unlockAch(12);
  if (save.upOven + save.upTable + save.upPromo >= 6) unlockAch(15);
}
const upKeys = ['upOven', 'upTable', 'upPromo'];
function applyUpgrades() {
  const B = CONFIG.bake;
  B.zoneMin = B.baseMin - save.upOven * B.zoneStep;
  B.zoneMax = B.baseMax + save.upOven * B.zoneStep;
  CONFIG.dough.tearRatio = 4.6 + save.upTable * CONFIG.tearStep;
}
function buyUp(i) {
  const lv = save[upKeys[i]];
  if (lv >= CONFIG.upMax) return;
  const c = CONFIG.upCost[lv];
  if (save.gold < c) { flash('cantBuy'); sfx('fail'); return; }
  save.gold -= c; save[upKeys[i]]++;
  store.save(save);
  applyUpgrades(); renderShop(); updateGold(); sfx('coin'); achCheck();
}
