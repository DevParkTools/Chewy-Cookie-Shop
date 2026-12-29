'use strict';
const topUnlockAt = [0, 1, 3, 6, 9, 13, 18, 24, 31];
const flavorUnlockAt = [0, 5, 11, 21];
function unlockedList(mask, n) { const a = []; for (let i = 0; i < n; i++) if (mask & (1 << i)) a.push(i); return a; }
function dayKey() { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); }
function makeOrder(level, daily) {
  const L = level % CONFIG.levels, tier = Math.floor(level / CONFIG.levels);
  const r = rng(daily ? dayKey() * 7919 + 17 : level * 977 + 13);
  const shapes = unlockedList(save.unlocked, cutters.length);
  const tops = unlockedList(save.tops | 1, topUnlockAt.length);
  const flv = unlockedList(save.flavors | 1, flavorUnlockAt.length);
  const big = !daily && CONFIG.bigOrders.indexOf(L) >= 0;
  const vip = !daily && CONFIG.vipOrders.indexOf(L) >= 0;
  const n = daily ? 2 : big ? 3 : vip ? 2 : 1;
  const items = [];
  for (let i = 0; i < n; i++) {
    const first = level === 0 && !daily;
    const shape = first ? 0 : shapes[Math.floor(r() * shapes.length)];
    let thick = first ? 'normal' : ['normal', 'thick', 'thin'][Math.floor(r() * (L < 2 ? 2 : 3))];
    if (L === 1) thick = 'thick';
    const useTop = daily || L >= 3 ? r() < (daily || big || vip ? 0.8 : 0.5) : false;
    const top = useTop && tops.length > 1 ? tops[1 + Math.floor(r() * (tops.length - 1))] : 0;
    const flavor = !first && L >= 5 && flv.length > 1 && r() < 0.45 ? flv[1 + Math.floor(r() * (flv.length - 1))] : 0;
    items.push({ shape, thick, top, flavor });
  }
  const cust = daily ? 5 : vip ? 6 + (L % 4) : (level % 6);
  return { level, daily: !!daily, big, vip, items, cust, limit: CONFIG.score.timeLimit * n * (1 + tier * 0.1) * (1 + Math.min(0.3, L * 0.004)) };
}
function itemText(it) {
  return (it.flavor ? T('fl' + it.flavor) + ' ' : '') + T('c' + it.shape) + ' · ' + T(it.thick) + (it.top ? ' · ' + T('t' + it.top) : '');
}
function needText(o) {
  let s = '';
  for (let i = 0; i < o.items.length; i++) s += (i ? '  /  ' : '') + (o.items.length > 1 ? (i + 1) + '. ' : '') + itemText(o.items[i]);
  return s;
}
function sayOf(o) {
  const c = CUST[o.cust][lang];
  return (o.big ? '🔥 ' + T('bigOrder') + ' ' : o.vip ? '👑 ' + T('vipOrder') + ' ' : o.daily ? '⭐ ' + T('dailyOrder') + ' ' : '') + c.n + ': ' + c.ask;
}

const G = { flavor: 0, screen: 'title', phase: 'pull', ci: 0, top: 0, order: null, item: 0, results: [], t: 0, tSec: -1, bakeP: 0, sx: 0, sz: 0, serveT: 0, grabHinted: false, stampId: -1, revived: false, thickAvg: 0.3, cover: 1, baseScaleY: 0.3, daily: false, adT: 0, adReady: false, adFlee: 0, adCb: null, maxPull: 1, pullSfxT: 0 };
const orderThick = { thick: [0.3, 0.5], normal: [0.22, 0.38], thin: [0.05, 0.2] };
const topEmoji = ['🚫', '🍫', '🌈', '🍓', '🌰', '🥥', '🫐', '✨', '🟤'];
const flvEmoji = ['🍪', '🍫', '🍵', '🍓'];
const flvBtns = [];

let toastTimer = 0;
