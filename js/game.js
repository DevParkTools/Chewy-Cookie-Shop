'use strict';
function setPhase(p) {
  G.phase = p;
  const pl = p === 'pull' || p === 'stamp';
  show('cuts', pl); show('tops', pl); show('acts', pl); show('flv', pl && save.flavors > 1);
  show('bake', p === 'bake');
  cookie.visible = p === 'stamp' || p === 'bake' || p === 'serve';
  topMesh.visible = (p === 'bake' || p === 'serve') && G.top > 0;
  doughMesh.visible = pl;
  threads.visible = pl;
  if (p !== 'bake') setSizzle(false);
  refreshStampBtn();
  updateNeed();
}

function beginItem() {
  G.bakeP = 0; G.revived = false; G.maxPull = 1;
  kneadDough();
  cookie.rotation.set(0, 0, 0);
  cookieMat.opacity = 1;
  cookieMat.color.setHex(0xf1c27a);
  selectCutter(unlockedList(save.unlocked, cutters.length)[0]);
  selectTop(0);
  selectFlavor(0);
  setPhase('pull');
  doughRefresh();
}
function startGame(daily) {
  G.daily = !!daily;
  G.order = makeOrder(save.level, G.daily);
  G.item = 0; G.results.length = 0; G.t = 0; G.tSec = -1;
  wakeOn();
  custSet(G.order.cust);
  missionRoll();
  G.screen = 'play';
  show('title', false); show('slots', false); show('result', false); show('pause', false); show('shop', false);
  show('top', true); show('bot', true);
  $('say').textContent = sayOf(G.order);
  beginItem();
  flash(G.order.big ? 'bigOrder' : 'pullHint', 1600);
}

function updateGhost() {
  coverage(G.sx, G.sz, G.ci);
  cookie.position.set(G.sx, 0, G.sz);
  cookie.scale.set(CONFIG.cutter.size, Math.max(0.05, cov.thick), CONFIG.cutter.size);
  const good = cov.frac >= 0.85;
  cookieMat.opacity = good ? 0.8 : 0.5;
  cookieMat.color.setHex(good ? 0xf1c27a : 0xff8a8a);
}
function toStamp() { G.sx = 0; G.sz = 0; setPhase('stamp'); cookie.visible = true; updateGhost(); sfx('click'); }

function doStamp() {
  const f = coverage(G.sx, G.sz, G.ci);
  if (f < 0.85) { flash(f < 0.4 ? 'miss' : 'torn'); sfx('fail'); return; }
  cookie.scale.set(CONFIG.cutter.size, Math.max(0.06, cov.thick), CONFIG.cutter.size);
  cookie.position.set(G.sx, 0, G.sz);
  cookieMat.opacity = 1;
  cookieMat.color.setHex(0xf4dca8);
  flavorTint();
  burst(G.sx, 0.3, G.sz, 14, 0xf6d9a0);
  sfx('stamp'); doShake(CONFIG.shake.stamp);
  G.thickAvg = cov.thick; G.cover = f; G.baseScaleY = cov.thick;
  G.bakeP = 0; G.revived = false;
  placeToppings(G.top, G.ci);
  setPhase('bake');
  $('bakeT').textContent = T('bake');
  $('zone').style.left = CONFIG.bake.zoneMin * 100 + '%';
  $('zone').style.width = (CONFIG.bake.zoneMax - CONFIG.bake.zoneMin) * 100 + '%';
}

const cRaw = new THREE.Color(0xf4dca8), cGold = new THREE.Color(0xd49a4a), cBrown = new THREE.Color(0x7a4a22), cBurn = new THREE.Color(0x2a1a10);
function flavorTint() {
  cRaw.setHex(flavorPale[G.flavor]);
  cGold.setHex(flavorDough[G.flavor]).multiplyScalar(0.85);
  cBrown.copy(cGold).multiplyScalar(0.55);
}
function bakeColor(p) {
  const B = CONFIG.bake;
  if (p < B.zoneMin) return cookieMat.color.copy(cRaw).lerp(cGold, p / B.zoneMin * 0.6);
  if (p < B.zoneMax) return cookieMat.color.copy(cRaw).lerp(cGold, 0.6 + 0.4 * (p - B.zoneMin) / (B.zoneMax - B.zoneMin));
  if (p < B.burn) return cookieMat.color.copy(cGold).lerp(cBrown, (p - B.zoneMax) / (B.burn - B.zoneMax));
  return cookieMat.color.copy(cBrown).lerp(cBurn, clamp((p - B.burn) / (1 - B.burn), 0, 1));
}
function bakeScore(p) {
  const B = CONFIG.bake;
  if (p < B.zoneMin) return 0.2 + 0.5 * p / B.zoneMin;
  if (p <= B.zoneMax) return 1;
  if (p <= B.burn) return 1 - 0.5 * (p - B.zoneMax) / (B.burn - B.zoneMax);
  return 0.05;
}

function takeOut() {
  if (G.phase !== 'bake' || G.screen !== 'play') return;
  const p = Math.min(G.bakeP, 1);
  if (!G.rush && p > CONFIG.bake.burn && !G.revived) { offerAd(p); return; }
  finalizeItem(p);
}
function offerAd(p) {
  G.burntP = p;
  setPhase('ad');
  show('adOffer', true);
  sfx('fail'); vib(60);
  save.burnt++;
  unlockAch(2);
  custReact('bad');
}
function finalizeItem(p) {
  if (G.rush) { rushFinalize(p); return; }
  const B = CONFIG.bake, it = G.order.items[G.item];
  const r = orderThick[it.thick], th = G.thickAvg;
  const dist = th < r[0] ? r[0] - th : th > r[1] ? th - r[1] : 0;
  const thScore = clamp(1 - dist / 0.12, 0, 1);
  const topOk = it.top ? (G.top === it.top ? 1 : 0.6) : (G.top ? 0.85 : 1);
  const flvOk = G.flavor === (it.flavor || 0) ? 1 : 0.55;
  const acc = clamp(G.cover, 0, 1) * (G.ci === it.shape ? 1 : 0.35) * topOk * flvOk;
  if (flvOk < 1) flash('flavorMiss', 1100);
  save.cookies++;
  missionAdd(3, 1);
  if (G.top) missionAdd(5, 1);
  if (p >= B.zoneMin && p <= B.zoneMax) { save.perfects++; missionAdd(0, 1); }
  const fin = 0.5 * thScore + 0.5 * bakeScore(p);
  const state = p < B.zoneMin ? 'raw' : p <= B.zoneMax ? 'perfect' : p <= B.burn ? 'perfect' : 'burnt';
  G.results.push({ acc, fin, perfect: p >= B.zoneMin && p <= B.zoneMax });
  if (flvOk === 1) flash(state === 'perfect' ? 'perfect' : state, 1100);
  sfx(state === 'perfect' ? 'ding' : 'fail');
  setPhase('serve');
  G.serveT = 0;
  burst(G.sx, 0.5, G.sz, 18, 0xffe08a);
}

function showResult() {
  const o = G.order, n = G.results.length;
  let acc = 0, fin = 0, perf = 0;
  for (let i = 0; i < n; i++) { acc += G.results[i].acc; fin += G.results[i].fin; if (G.results[i].perfect) perf++; }
  acc /= n; fin /= n;
  const spd = clamp(1 - G.t / o.limit, 0, 1);
  const total = Math.round(100 * (CONFIG.score.wAcc * acc + CONFIG.score.wFin * fin + CONFIG.score.wSpd * spd));
  let tip = CONFIG.score.tipBase + Math.round(total * CONFIG.score.goldPerPoint);
  if (o.big) tip *= CONFIG.bonus.bigTip;
  if (o.vip) tip *= 2;
  tip = Math.round(tip * (1 + save.upPromo * CONFIG.promoStep));
  if (o.daily) tip *= CONFIG.bonus.daily;
  const lines = [];
  const perfBonus = perf * CONFIG.bonus.perfectBake;
  lines.push('🪙 +' + tip + ' ' + T('tipLine'));
  if (perf) lines.push('🔥 +' + perfBonus + ' ' + T('perfectCnt'));
  let gold = tip + perfBonus;
  let xp = CONFIG.xpPerOrder;
  if (!save.firstDone) { save.firstDone = true; gold += CONFIG.bonus.firstWin; xp = CONFIG.xpPerLevel; lines.push('🎁 +' + CONFIG.bonus.firstWin + ' ' + T('firstWin')); }
  save.xp += xp;
  while (save.xp >= CONFIG.xpPerLevel) { save.xp -= CONFIG.xpPerLevel; save.plv++; gold += CONFIG.bonus.levelUp; lines.push('🆙 ' + T('lvUp') + ' Lv' + save.plv + ' 🪙+' + CONFIG.bonus.levelUp); }
  if (o.daily) { save.daily = dayKey(); unlockAch(6); } else save.level++;
  for (let i = 0; i < cutters.length; i++) if (!(save.unlocked & (1 << i)) && save.level >= cutUnlockAt[i]) { save.unlocked |= 1 << i; lines.push('🔓 ' + T('unlockCut') + T('c' + i)); }
  for (let i = 1; i < topUnlockAt.length; i++) if (!(save.tops & (1 << i)) && save.level >= topUnlockAt[i]) { save.tops |= 1 << i; lines.push('🔓 ' + T('unlockTop') + T('t' + i)); }
  for (let i = 1; i < flavorUnlockAt.length; i++) if (!(save.flavors & (1 << i)) && save.level >= flavorUnlockAt[i]) { save.flavors |= 1 << i; lines.push('🔓 ' + T('unlockFlavor') + T('fl' + i)); }
  save.best = Math.max(save.best, total);
  if (!o.daily) missionAdd(1, 1);
  if (total >= 85) missionAdd(2, 1);
  if (o.big || o.vip) missionAdd(6, 1);
  missionAdd(7, tip);
  save.gold += gold;
  if (total >= 85) save.streak++; else save.streak = 0;
  store.save(save);
  updateGold(); refreshLocks();
  unlockAch(1);
  if (o.big) unlockAch(3);
  if (o.vip) unlockAch(13);
  if (total >= 98) unlockAch(14);
  achCheck();
  if (save.streak >= 3) unlockAch(7);
  if (save.gold >= 100) unlockAch(4);
  const stars = total >= 85 ? '⭐⭐⭐' : total >= 60 ? '⭐⭐' : total >= 30 ? '⭐' : '💦';
  const sn = total >= 85 ? 3 : total >= 60 ? 2 : total >= 30 ? 1 : 0;
  let sv = '';
  for (let i = 0; i < 3; i++) sv += '<svg viewBox="0 0 24 24" class="' + (i < sn ? 'on' : 'off') + '" stroke-width="1.4" stroke-linejoin="round"><path d="M12 2l3 6.5 7 .9-5.2 4.9 1.4 7L12 17.8 5.8 21.3l1.4-7L2 9.4l7-.9z"/></svg>';
  $('rT').innerHTML = '<div class="stars">' + sv + '</div><div class="rtot">' + total + '</div>';
  const brow = (e, k, v) => '<div class="br"><em>' + e + '</em><span>' + T(k) + '</span><div class="bt"><i style="width:' + Math.round(v * 100) + '%"></i></div><span class="bv">' + Math.round(v * 100) + '</span></div>';
  $('rS').innerHTML = brow('🎯', 'acc', acc) + brow('🔥', 'fin', fin) + brow('⚡', 'spd', spd);
  const kind = total >= 80 ? 'good' : total >= 45 ? 'mid' : 'bad';
  const c = CUST[o.cust][lang];
  $('rM').innerHTML = '<div class="rm"><div class="av" style="background:#' + CUST[o.cust].col.toString(16).padStart(6, '0') + '">' + CUST[o.cust].e + '</div><div><b>' + c.n + '</b>: ' + c[kind] + '<br>' + lines.join('<br>') + '</div></div>';
  custReact(kind);
  if (kind === 'good') { sfx('win'); vib([30, 40, 30]); burst(0, 1, -2.2, 24, 0xff7a9a); } else if (kind === 'bad') sfx('fail');
  sfx('coin');
  G.screen = 'result';
  show('result', true); show('top', false); show('bot', false);
}

function pauseGame() { if (G.screen !== 'play') return; joy.on = false; G.screen = 'pause'; show('pause', true); releaseAll(); setSizzle(false); }
function resumeGame() { if (G.screen !== 'pause') return; G.screen = 'play'; show('pause', false); clockReset = true; }
function toTitle() {
  if (G.rush) { backToCover(); return; }
  G.screen = 'title';
  show('title', true); show('slots', false); show('pause', false); show('result', false); show('top', false); show('bot', false); show('shop', false); show('adOffer', false);
  setPhase('pull'); setSizzle(false); releaseAll();
  refreshTitle(); renderMissions();
}
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const hitV = new THREE.Vector3();
function worldPoint(e) {
  ndc.set((e.clientX / view.w) * 2 - 1, -(e.clientY / view.h) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  return ray.ray.intersectPlane(plane, hitV) ? hitV : null;
}

const slots = [];
for (let i = 0; i < 3; i++) slots.push({ id: -1, n: 0, idx: new Int16Array(80), w: new Float32Array(80), lx: 0, lz: 0, side: 0 });
function pawSlot(i) {
  const a = slots[0].id !== -1 ? slots[0] : null, b = slots[1].id !== -1 ? slots[1] : null;
  if (a && b) return (a.lx < b.lx) === (i === 0) ? a : b;
  const s = a || b;
  return s && (s.side === 1) === (i === 1) ? s : null;
}
function slotFor(id) { for (let i = 0; i < slots.length; i++) if (slots[i].id === id) return slots[i]; return null; }
function releaseSlot(s) {
  for (let k = 0; k < s.n; k++) grabbed[s.idx[k]] = 0;
  s.n = 0; s.id = -1;
}
function releaseAll() { for (let i = 0; i < slots.length; i++) if (slots[i].id !== -1) releaseSlot(slots[i]); }

function beginGrab(s, x, z) {
  const r = DC.grabRadius, inv = 1 / (0.5 * r * r);
  let n = 0;
  for (let k = 0; k < insideCount && n < 80; k++) {
    const id = inside[k];
    if (grabbed[id] || tear[id]) continue;
    const dx = px[id] - x, dz = pz[id] - z;
    const w = Math.exp(-(dx * dx + dz * dz) * inv);
    if (w > 0.08) { s.idx[n] = id; s.w[n] = w; n++; }
  }
  if (n < 2) return false;
  for (let k = 0; k < n; k++) { grabbed[s.idx[k]] = 1; vx[s.idx[k]] = 0; vz[s.idx[k]] = 0; }
  s.n = n; s.lx = x; s.lz = z; s.side = x > 0 ? 1 : 0;
  return true;
}

canvas.addEventListener('pointerdown', (e) => {
  if (G.screen !== 'play') return;
  e.preventDefault();
  const p = worldPoint(e);
  if (!p) return;
  if (G.phase === 'pull') {
    if (slotFor(e.pointerId)) return;
    const s = slotFor(-1);
    if (!s) return;
    s.id = e.pointerId;
    if (!beginGrab(s, p.x, p.z)) { s.id = -1; return; }
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    if (save.pulls === 0 && !G.grabHinted) { G.grabHinted = true; save.pulls = 1; save.gold += 5; store.save(save); updateGold(); flash('chewy', 900); burst(p.x, 0.3, p.z, 10, 0xffd36e); sfx('coin'); vib(15); unlockAch(0); }
    sfx('pop'); missionAdd(4, 1);
  } else if (G.phase === 'stamp') {
    G.sx = clamp(p.x, -3, 3); G.sz = clamp(p.z, -3, 3);
    G.stampId = e.pointerId;
    updateGhost();
  }
});
canvas.addEventListener('pointermove', (e) => {
  if (G.screen !== 'play') return;
  const p = worldPoint(e);
  if (!p) return;
  if (G.phase === 'pull') {
    const s = slotFor(e.pointerId);
    if (!s || !s.n) return;
    let dx = p.x - s.lx, dz = p.z - s.lz;
    const l = Math.sqrt(dx * dx + dz * dz);
    if (l > 0.6) { dx *= 0.6 / l; dz *= 0.6 / l; }
    s.lx += dx; s.lz += dz;
    G.pullMoved = true;
    for (let k = 0; k < s.n; k++) {
      const id = s.idx[k];
      if (tear[id]) { grabbed[id] = 0; continue; }
      px[id] += dx * s.w[k] * SET.sens; pz[id] += dz * s.w[k] * SET.sens;
      const r2 = px[id] * px[id] + pz[id] * pz[id];
      if (r2 > 12) { const f = Math.sqrt(12 / r2); px[id] *= f; pz[id] *= f; }
      mx[id] = px[id]; mz[id] = pz[id];
    }
  } else if (G.phase === 'stamp' && G.stampId === e.pointerId) {
    G.sx = clamp(p.x, -3, 3); G.sz = clamp(p.z, -3, 3);
    updateGhost();
  }
});
function endPointer(e) {
  const s = slotFor(e.pointerId);
  if (s) { releaseSlot(s); sfx('boing'); }
  if (G.screen === 'play' && G.phase === 'stamp' && G.stampId === e.pointerId) { G.stampId = -1; doStamp(); }
}
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);
['contextmenu', 'gesturestart', 'gesturechange', 'dblclick'].forEach((n) => document.addEventListener(n, (e) => e.preventDefault()));
document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 || e.target === canvas) e.preventDefault(); }, { passive: false });

function primary() {
  if (G.screen === 'intro') startRush();
  else if (G.screen === 'title') startGame(false);
  else if (G.screen === 'result' && G.rush) startRush();
  else if (G.screen === 'result') { show('result', false); G.screen = 'play'; show('top', true); show('bot', true); startGame(false); }
  else if (G.screen === 'play') {
    if (G.phase === 'pull') toStamp();
    else if (G.phase === 'stamp') doStamp();
    else if (G.phase === 'bake') takeOut();
  } else if (G.screen === 'pause') resumeGame();
}
