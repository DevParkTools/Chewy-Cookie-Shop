'use strict';
const dbg = { on: new URLSearchParams(location.search).get('debug') === '1', god: false };
function dbgBuild() {
  if (!dbg.on) return;
  show('dbg', true);
  const box = $('dbgBtns');
  const add = (key, fn) => { const b = document.createElement('button'); b.className = 'btn sm'; b.textContent = T(key); b.addEventListener('click', fn); box.appendChild(b); return b; };
  add('dbgGold', () => { save.gold += 500; store.save(save); updateGold(); });
  add('dbgNext', () => { save.level++; store.save(save); if (G.screen === 'play') startGame(G.daily); });
  add('dbgBig', () => { save.level = CONFIG.bigOrders[0]; store.save(save); if (G.screen === 'play') startGame(false); });
  add('dbgAll', () => { save.unlocked = 1023; save.tops = 15; store.save(save); refreshLocks(); });
  const g = add('dbgGod', () => { dbg.god = !dbg.god; g.classList.toggle('on', dbg.god); });
  SET.fpsShow = 1; $('fps').classList.remove('hide');
}
const fpsInfo = { acc: 0, n: 0, last: 0 };
function fpsUpdate(dt) {
  if (!SET.fpsShow && !dbg.on) return;
  fpsInfo.acc += dt; fpsInfo.n++;
  if (fpsInfo.acc < 0.5) return;
  let s = Math.round(fpsInfo.n / fpsInfo.acc) + ' fps · ' + (dt * 1000).toFixed(1) + ' ms';
  if (dbg.on) s += ' · dc ' + renderer.info.render.calls + ' · tri ' + renderer.info.render.triangles + ' · x' + view.scale.toFixed(2);
  $('fps').textContent = s;
  fpsInfo.acc = 0; fpsInfo.n = 0;
}

const recover = { t: 0 };
function recoverCheck(dt) {
  recover.t += dt;
  if (recover.t < 1) return;
  recover.t = 0;
  if (G.screen !== 'play') return;
  if (G.phase === 'pull' || G.phase === 'stamp') {
    let alive = 0;
    for (let k = 0; k < insideCount; k++) if (!tear[inside[k]]) alive++;
    if (alive < insideCount * CONFIG.autoRecover.minAlive) { releaseAll(); setPhase('pull'); kneadDough(); doughRefresh(); flash('recovered', 1400); }
  }
  if (G.phase !== 'stamp') G.stampId = -1;
  if (G.phase === 'bake' && doughMesh.visible) doughMesh.visible = false;
}

let clockReset = true, lastT = 0, acc = 0;
const perf = { n: 0, sum: 0 };
function perfSample(dt) {
  perf.sum += dt; perf.n++;
  if (perf.n < CONFIG.fps.sample) return;
  const fps = perf.n / perf.sum;
  perf.n = 0; perf.sum = 0;
  if (fps < CONFIG.fps.low && view.scale > CONFIG.pixelRatioMin) { view.scale = Math.max(CONFIG.pixelRatioMin, view.scale - CONFIG.fps.step); resize(); }
  else if (fps < CONFIG.fps.low && qualState.auto && qualState.level > 0) applyQuality(qualState.level - 1);
  else if (fps > CONFIG.fps.high && view.scale < (view.qMax || 1)) { view.scale = Math.min(view.qMax || 1, view.scale + CONFIG.fps.step * 0.5); resize(); }
}

function update(dt) {
  if (Versus.held) { fxUpdate(dt); return; }
  if (G.screen === 'ad') { adUpdate(dt); fxUpdate(dt); return; }
  if (G.screen !== 'pause') bgmUpdate();
  if (G.screen !== 'play' && G.screen !== 'result') { fxUpdate(dt); return; }
  if (G.screen === 'play') {
    acc += dt;
    let steps = 0;
    while (acc >= CONFIG.fixedStep && steps < CONFIG.maxSteps) {
      if (G.phase === 'pull' || G.phase === 'stamp') doughStep(CONFIG.fixedStep);
      acc -= CONFIG.fixedStep; steps++;
    }
    if (steps === CONFIG.maxSteps) acc = 0;
    joyUpdate(dt); recoverCheck(dt);
    if (G.rush) { if (G.phase !== 'ad') rushTick(dt); }
    else if (G.phase !== 'serve' && G.phase !== 'ad') {
      G.t += dt;
      const sec = Math.floor(G.t);
      if (sec !== G.tSec) { G.tSec = sec; $('tmr').textContent = '⏱ ' + sec; }
    }
    if (G.phase === 'pull' || G.phase === 'stamp') {
      if (dstat.dirty) { doughRefresh(); threadsUpdate(); }
      if (G.pullMoved) {
        G.pullSfxT -= dt;
        if (G.pullSfxT <= 0) { sfx('stretch', dstat.maxS); G.pullSfxT = 0.12; }
        G.pullMoved = false;
        if (dstat.maxS > G.maxPull) G.maxPull = dstat.maxS;
      }
    } else if (G.phase === 'bake') {
      G.bakeP += dt / CONFIG.bake.time;
      const p = Math.min(G.bakeP, 1.0), k = Math.min(p / CONFIG.bake.zoneMax, 1);
      bakeColor(p);
      const sz = CONFIG.cutter.size * (1 + 0.08 * k);
      cookie.scale.set(sz, Math.max(0.06, G.baseScaleY) * (1 + CONFIG.bake.puff * k), sz);
      $('cur').style.left = p * 100 + '%';
      setSizzle(true);
      if (dbg.god && G.bakeP > CONFIG.bake.zoneMax - 0.02) G.bakeP = CONFIG.bake.zoneMax - 0.02;
      if (G.bakeP >= 1.05) takeOut();
    } else if (G.phase === 'serve') {
      setSizzle(false);
      G.serveT += dt;
      cookie.rotation.y += dt * 2;
      if (G.serveT > (G.rush ? RUSH.serve : 1.8)) {
        if (G.rush) rushNext();
        else if (G.item + 1 < G.order.items.length) { G.item++; beginItem(); flash('item', 600); }
        else showResult();
      }
    }
  } else {
    cookie.rotation.y += dt * 1.6;
  }
  if (topMesh.visible) {
    const k = cookie.scale.x / CONFIG.cutter.size;
    topMesh.position.set(cookie.position.x, cookie.position.y + cookie.scale.y + 0.02, cookie.position.z);
    topMesh.rotation.y = cookie.rotation.y;
    topMesh.scale.set(k, 1, k);
  }
  fxUpdate(dt);
}

let lastRender = 0;
function frame(now) {
  requestAnimationFrame(frame);
  if (G.screen === 'error') return;
  const cap = SET.fps === 0 ? 30 : SET.fps === 1 ? 60 : 0;
  if (cap && now - lastRender < 1000 / cap - 1.5) return;
  lastRender = now;
  if (clockReset) { lastT = now; clockReset = false; }
  let dt = (now - lastT) / 1000;
  lastT = now;
  if (dt > CONFIG.maxDelta) dt = CONFIG.maxDelta;
  if (dt < 0) dt = 0;
  const ts = photo.slow ? CONFIG.photo.slow : 1;
  try {
    update(dt * ts);
    custUpdate(dt * ts);
    pawUpdate(dt * ts);
    envUpdate(dt, G.phase === 'bake' && G.screen === 'play' ? 1 : 0);
    camUpdate(dt);
    renderer.render(scene, camera);
    if (G.screen === 'play') perfSample(dt);
    fpsUpdate(dt);
  } catch (err) { showError(err && err.message ? err.message : 'error'); }
}

resize();
decorApply();
custSet(0);
cust.enter = 0;
applySettings();
refreshTexts();
buildSettingsOnce();
dbgBuild();
selectCutter(0);
setPhase('pull');
G.screen = 'intro';
show('intro', true);
requestAnimationFrame(frame);
window.__G = G;
window.__game = { SET: () => SET, photo, setPhoto, openSettings, cookie, camera, THREE, G, CONFIG, cutters, save: () => save, doughStep, primary, startGame, pauseGame, resumeGame, view, renderer, dstat, beginGrab, slots, takeOut, showRewardAd, endIntro, decorApply, unlockAch, openSlots, selectSlot, startRush, rushEnd, rushRankIdx, store, missionAdd, renderMissions, applyUpgrades, flavorUnlockAt, topUnlockAt, cutUnlockAt, achCheck, makeOrder };
