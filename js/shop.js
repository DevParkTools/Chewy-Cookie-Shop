'use strict';
$('bAdSkip').addEventListener('pointerdown', (e) => { e.preventDefault(); if (!G.adReady && G.adFlee < CONFIG.ad.flee) adMoveSkip(); });
$('bAdSkip').addEventListener('click', () => { if (G.adReady) adFinish(); else if (G.adFlee < CONFIG.ad.flee) adMoveSkip(); });
$('bAdWatch').addEventListener('click', () => {
  show('adOffer', false);
  showRewardAd((ok) => {
    if (!ok) return;
    G.revived = true; G.bakeP = 0.66;
    bakeColor(0.66);
    flash('adRevive', 1300); sfx('win');
    setPhase('bake');
    finalizeItem(0.66);
  });
});
$('bAdNo').addEventListener('click', () => { show('adOffer', false); setPhase('bake'); finalizeItem(1); });

function renderShop() {
  const box = $('shopList');
  box.textContent = '';
  const nd = CONFIG.decorPrices.length;
  $('shopGold').textContent = '🪙 ' + save.gold;
  const sec = (t) => { const d = document.createElement('div'); d.className = 'sec'; d.textContent = t; box.appendChild(d); };
  sec('🛋️ ' + T('secDecor'));
  for (let i = 0; i < nd; i++) {
    const own = !!(save.decor & (1 << i)), b = document.createElement('button');
    b.className = 'card' + (own ? ' own' : '');
    b.innerHTML = '<div class="ci">' + DEC_ICON[i] + '</div><div class="cn">' + T('d' + i) + '</div><div class="cp">' + (own ? T('owned') : '🪙 ' + CONFIG.decorPrices[i]) + '</div>';
    b.addEventListener('click', () => buyDecor(i));
    box.appendChild(b);
  }
  sec('⚙️ ' + T('secUp'));
  for (let i = 0; i < 3; i++) {
    const lv = save[upKeys[i]], max = lv >= CONFIG.upMax, b = document.createElement('button');
    let pips = '';
    for (let k = 0; k < CONFIG.upMax; k++) pips += '<b class="' + (k < lv ? 'on' : '') + '"></b>';
    b.className = 'card wide' + (max ? ' own' : '');
    b.innerHTML = '<div class="ci">' + UP_ICON[i] + '</div><div class="ct"><div class="cn">' + T('u' + i) + ' <small>Lv' + lv + '</small></div><div class="cd">' + T('uD' + i) + '</div><div class="pips">' + pips + '</div></div><div class="cp">' + (max ? T('maxed') : '🪙 ' + CONFIG.upCost[lv]) + '</div>';
    b.addEventListener('click', () => buyUp(i));
    box.appendChild(b);
  }
}
function buyDecor(i) {
  if (save.decor & (1 << i)) return;
  if (save.gold < CONFIG.decorPrices[i]) { flash('cantBuy'); sfx('fail'); return; }
  save.gold -= CONFIG.decorPrices[i];
  save.decor |= 1 << i;
  store.save(save);
  decorApply(); renderShop(); refreshTitle(); updateGold();
  sfx('coin'); unlockAch(5); achCheck();
}
$('bShop').addEventListener('click', () => { sfx('click'); renderShop(); show('shop', true); });
$('bShopBack').addEventListener('click', () => { sfx('click'); show('shop', false); refreshTitle(); });
$('bDaily').addEventListener('click', () => { if (save.daily === dayKey()) { flash('dailyDone'); sfx('fail'); } else { sfx('click'); startGame(true); } });

window.addEventListener('keydown', (e) => {
  if (rebindBtn) {
    e.preventDefault();
    if (e.code !== 'Escape') {
      for (const k in KB) if (KB[k] === e.code && k !== rebindAct) KB[k] = KB[rebindAct];
      KB[rebindAct] = e.code;
      persistSettings();
    }
    rebindBtn = null; refreshSettingsText();
    return;
  }
  if (e.repeat || G.screen === 'error') return;
  const k = e.code;
  const dlgOpen = !$('dlg').classList.contains('hide');
  if (k === KB.pause || k === 'Escape') {
    if (dlgOpen) show('dlg', false);
    else if (!$('help').classList.contains('hide')) show('help', false);
    else if (!$('settings').classList.contains('hide')) closeSettings();
    else if (photo.on) setPhoto(false);
    else if (G.screen === 'slots') $('bSlotBack').click();
    else if (G.screen === 'play') pauseGame();
    else if (G.screen === 'pause') resumeGame();
    return;
  }
  if (dlgOpen || !$('settings').classList.contains('hide')) return;
  if (k === KB.fs) { toggleFs(); return; }
  if (k === KB.photo) { setPhoto(!photo.on); return; }
  if (k === KB.help) { show('help', $('help').classList.contains('hide')); return; }
  if (k === KB.act || k === 'Enter') { if (G.screen === 'ad') return; e.preventDefault(); primary(); }
  else if (G.screen === 'play') {
    if (k === KB.knead) kneadAgain();
    else if (k.startsWith('Digit')) { const n = (+k.slice(5) + 9) % 10; selectCutter(n); }
    else if (k === KB.top) { let n = (G.top + 1) % topEmoji.length; while (n && !(save.tops & (1 << n))) n = (n + 1) % topEmoji.length; selectTop(n); }
  }
});
$('bStart').addEventListener('click', () => { sfx('click'); startGame(false); });
$('bPause').addEventListener('click', pauseGame);
$('bResume').addEventListener('click', resumeGame);
$('bToTitle').addEventListener('click', toTitle);
$('bSetTitle').addEventListener('click', () => openSettings());
$('bSetPause').addEventListener('click', () => openSettings());
$('bSetClose').addEventListener('click', () => closeSettings());
$('bHelpClose').addEventListener('click', () => show('help', false));
