'use strict';
function rushType(R) {
  const avg = R.cookies ? R.sum / R.cookies : 0;
  if (R.torn >= 3) return 0;
  if (R.burnt >= 2) return 1;
  if (R.raw >= 2) return 2;
  if (R.maxCombo >= 6) return 3;
  if (avg >= 88 && R.cookies >= 3) return 4;
  if (R.cookies >= 9) return 5;
  if (R.cookies && R.top / R.cookies >= 0.5) return 6;
  return 7;
}
const RUSH = { time: 60, bonus: 2, serve: 0.75, baseBake: CONFIG.bake.time };
const rushKey = CONFIG.saveKey + '_rush';
const chalParams = new URLSearchParams(location.search);
const chalT = parseInt(chalParams.get('t'), 10);
const chal = { s: Math.max(0, parseInt(chalParams.get('c'), 10) || 0), n: (chalParams.get('n') || '').slice(0, 12), t: chalT >= 0 && chalT < 8 ? chalT : -1 };
function fmt(k, o) { let s = T(k); for (const p in o) s = s.split('{' + p + '}').join(o[p]); return s; }
function rushData() {
  const d = store.read(rushKey);
  return d && typeof d.best === 'number' ? d : { best: 0, name: '' };
}
function flashRaw(text, ms) {
  const el = $('toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms || 900);
}
function comboPop(text, big) {
  const el = $('comboPop');
  el.textContent = text;
  el.classList.toggle('big', !!big);
  el.classList.remove('go');
  void el.offsetWidth;
  el.classList.add('go');
}
function rushRankIdx(s) { return s < 400 ? 0 : s < 900 ? 1 : s < 1400 ? 2 : s < 2000 ? 3 : 4; }
function rushOrder() {
  const first = G.rush.n === 0;
  const shape = first ? 0 : Math.floor(Versus.rand() * 10);
  const topRoll = Versus.rand();
  const topKind = 1 + Math.floor(Versus.rand() * 3);
  const top = !first && topRoll < 0.4 ? topKind : 0;
  G.rush.n++;
  return { level: 0, daily: false, big: false, vip: false, items: [{ shape, thick: 'normal', top, flavor: 0 }], cust: Math.floor(Math.random() * CUST.length), limit: 30 };
}
function updateRushHud() {
  const R = G.rush;
  $('rScore').textContent = R.score;
  $('rCombo').textContent = R.combo >= 2 ? 'x' + R.combo + ' ' + T('combo') : '';
}
function startRush() {
  sfx('click');
  const d = store.fresh();
  d.unlocked = 1023; d.tops = 15; d.flavors = 1; d.firstDone = true;
  store.slot = -1;
  adoptSave(d);
  CONFIG.bake.time = RUSH.baseBake * 0.62;
  G.rush = { left: RUSH.time, score: 0, combo: 0, maxCombo: 0, n: 0, cookies: 0, perfects: 0, sec: -1, raw: 0, burnt: 0, torn: 0, top: 0, sum: 0, type: 7 };
  G.daily = false;
  G.order = rushOrder();
  G.item = 0; G.results.length = 0; G.t = 0; G.tSec = -1;
  wakeOn();
  custSet(G.order.cust);
  G.screen = 'play';
  show('intro', false); show('title', false); show('slots', false); show('result', false); show('pause', false); show('shop', false); show('rush', false);
  show('top', true); show('bot', true); show('rushHud', true);
  $('say').textContent = sayOf(G.order);
  $('tmr').textContent = '⏱ ' + RUSH.time;
  updateRushHud();
  beginItem();
  flashRaw(T('rushGo'), 900);
  comboPop(T('rushGo'), true);
}
function rushNext() {
  G.order = rushOrder();
  G.item = 0; G.results.length = 0;
  custSet(G.order.cust);
  $('say').textContent = sayOf(G.order);
  beginItem();
}
function rushTick(dt) {
  const R = G.rush;
  R.left -= dt;
  const sec = Math.max(0, Math.ceil(R.left));
  if (sec !== R.sec) {
    R.sec = sec;
    $('tmr').textContent = '⏱ ' + sec;
    $('tmr').classList.toggle('warn', sec <= 10);
    if (sec <= 5 && sec > 0) sfx('click');
  }
  if (R.left <= 0) rushEnd();
}
function rushFinalize(p) {
  const B = CONFIG.bake, it = G.order.items[0], R = G.rush;
  const r = orderThick[it.thick], th = G.thickAvg;
  const dist = th < r[0] ? r[0] - th : th > r[1] ? th - r[1] : 0;
  const thScore = clamp(1 - dist / 0.12, 0, 1);
  const topOk = it.top ? (G.top === it.top ? 1 : 0.6) : (G.top ? 0.85 : 1);
  const acc = clamp(G.cover, 0, 1) * (G.ci === it.shape ? 1 : 0.35) * topOk;
  const fin = 0.5 * thScore + 0.5 * bakeScore(p);
  const s = Math.round(100 * (0.5 * acc + 0.5 * fin));
  const perfect = p >= B.zoneMin && p <= B.zoneMax;
  const good = s >= 70;
  if (p < B.zoneMin) R.raw++;
  if (p > B.burn) R.burnt++;
  if (G.top) R.top++;
  R.sum += s;
  R.combo = good ? R.combo + 1 : 0;
  if (R.combo > R.maxCombo) R.maxCombo = R.combo;
  const mult = R.combo > 1 ? Math.min(3, 1 + 0.25 * (R.combo - 1)) : 1;
  const pts = Math.round(s * mult);
  R.score += pts; R.cookies++;
  if (perfect) { R.perfects++; R.left += RUSH.bonus; }
  G.results.push({ acc, fin, perfect });
  if (good) {
    sfx('ding'); if (R.combo >= 3) sfx('win'); sfx('coin');
    comboPop('+' + pts + (R.combo >= 2 ? '\nx' + R.combo + ' ' + T('combo') : ''), R.combo >= 3);
    if (R.combo >= 3) doShake(CONFIG.shake.stamp * 1.4);
    if (R.combo >= 2) Look.kick(Math.min(1, 0.4 + R.combo * 0.1));
  } else { sfx('fail'); comboPop(T('rushMiss'), false); }
  if (perfect) setTimeout(() => flashRaw(T('rushPerfect'), 700), 350);
  setPhase('serve');
  G.serveT = 0;
  burst(G.sx, 0.5, G.sz, 16 + Math.min(R.combo, 10) * 5, good ? 0xffd54a : 0xc9a27a);
  updateRushHud();
}
function rushEnd() {
  const R = G.rush;
  if (!R || G.screen === 'result') return;
  G.screen = 'result';
  setSizzle(false); releaseAll();
  $('tmr').classList.remove('warn');
  const d = rushData();
  const isNew = R.score > d.best;
  if (isNew) d.best = R.score;
  const nameEl = $('rkName');
  if (!nameEl.value) nameEl.value = d.name || '';
  store.write(rushKey, d);
  const ri = rushRankIdx(R.score);
  R.type = rushType(R);
  $('rkTitle').textContent = T('cardMy');
  $('rkType').innerHTML = '<span class="tb" style="--c:' + TY_COLOR[R.type] + '">' + TY_EMOJI[R.type] + '</span><span class="tn">' + T('ty' + R.type + 'n') + '</span>';
  $('rkType').style.color = TY_COLOR[R.type];
  $('rkLine').textContent = T('ty' + R.type + 'l');
  $('rkRank').textContent = R.score + ' ' + T('rushScore') + ' · ' + T('rushRank' + ri);
  $('rkStats').innerHTML = '<span>🍪 ' + R.cookies + '</span><span>⚡ x' + R.maxCombo + '</span><span>🔥 ' + R.perfects + '</span><span>🏅 ' + R.score + '</span>';
  let vs = (isNew ? '🎉 ' + T('rushNew') + ' · ' : '') + T('rushBest') + ' ' + d.best;
  if (chal.s) {
    const n = chal.n || T('chalFriend');
    vs += '\n' + (R.score > chal.s ? '🏆 ' + fmt('chalWin', { n, s: chal.s }) : fmt('chalLose', { n, s: chal.s, d: chal.s - R.score + 1 }));
  }
  $('rkVs').textContent = vs;
  show('top', false); show('bot', false); show('rushHud', false); show('rush', true);
  sfx(ri >= 2 ? 'win' : 'ding');
  burst(0, 1, -1.5, 36, 0xffd54a);
  vib([30, 40, 30]);
}
function rushStop() {
  G.rush = null;
  CONFIG.bake.time = RUSH.baseBake;
  $('tmr').classList.remove('warn');
  show('rushHud', false); show('rush', false);
}
function backToCover() {
  rushStop();
  G.screen = 'intro';
  show('top', false); show('bot', false); show('result', false); show('pause', false); show('adOffer', false);
  show('title', false); show('slots', false); show('intro', true);
  setPhase('pull'); setSizzle(false); releaseAll();
  refreshTexts();
}
