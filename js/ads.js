'use strict';
function kneadAgain() { if (G.phase === 'pull' || G.phase === 'stamp') { setPhase('pull'); kneadDough(); doughRefresh(); sfx('pop'); } }

let adTimerShown = -1;
function showRewardAd(onDone) {
  G.screen = 'ad';
  G.adCb = onDone; G.adT = CONFIG.ad.seconds; G.adReady = false; G.adFlee = 0; adTimerShown = -1;
  const b = $('bAdSkip');
  b.style.left = ''; b.style.top = ''; b.style.right = '0.8rem'; b.style.bottom = '';
  b.textContent = T('adSkip') + ' ' + CONFIG.ad.seconds;
  show('ad', true);
}
function adMoveSkip() {
  const b = $('bAdSkip');
  const w = view.w, h = view.h;
  b.style.right = 'auto';
  b.style.left = Math.floor(Math.random() * Math.max(1, w - 140)) + 'px';
  b.style.top = Math.floor(80 + Math.random() * Math.max(1, h - 240)) + 'px';
  G.adFlee++;
  flash('adFlee', 600);
}
function adFinish() {
  show('ad', false);
  G.screen = 'play';
  const cb = G.adCb; G.adCb = null;
  clockReset = true;
  if (cb) cb(true);
}
function adUpdate(dt) {
  if (G.adReady) return;
  G.adT -= dt;
  const s = Math.max(0, Math.ceil(G.adT));
  if (s !== adTimerShown) { adTimerShown = s; $('adCount').textContent = s > 0 ? String(s) : '✔'; }
  if (G.adT <= 0) { G.adReady = true; const b = $('bAdSkip'); b.textContent = T('adClose'); b.style.right = '0.8rem'; b.style.left = ''; b.style.top = '0.8rem'; }
}
