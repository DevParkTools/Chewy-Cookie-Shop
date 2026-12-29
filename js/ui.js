'use strict';
function flash(key, ms) {
  const el = $('toast');
  el.textContent = T(key);
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms || 900);
}
function show(id, on) { $(id).classList.toggle('hide', !on); }

const cutBtns = [], topBtns = [];
for (let i = 0; i < cutters.length; i++) {
  const b = document.createElement('button');
  b.className = 'btn sm';
  b.addEventListener('click', () => { sfx('click'); selectCutter(i); });
  $('cuts').appendChild(b);
  cutBtns.push(b);
}
for (let i = 0; i < 4; i++) {
  const b = document.createElement('button');
  b.className = 'btn sm';
  b.addEventListener('click', () => { sfx('click'); selectFlavor(i); });
  $('flv').appendChild(b);
  flvBtns.push(b);
}
for (let i = 0; i < topEmoji.length; i++) {
  const b = document.createElement('button');
  b.className = 'btn sm';
  b.addEventListener('click', () => { sfx('click'); selectTop(i); });
  $('tops').appendChild(b);
  topBtns.push(b);
}
function refreshLocks() {
  for (let i = 0; i < cutBtns.length; i++) {
    const open = !!(save.unlocked & (1 << i));
    cutBtns[i].innerHTML = '<i>' + cutEmoji[i] + '</i><span>' + T('c' + i) + '</span>';
    cutBtns[i].classList.toggle('hide', !open);
  }
  for (let i = 0; i < 4; i++) {
    flvBtns[i].innerHTML = '<i>' + flvEmoji[i] + '</i><span>' + T('fl' + i) + '</span>';
    flvBtns[i].classList.toggle('hide', !(save.flavors & (1 << i)));
  }
  show('flv', (G.phase === 'pull' || G.phase === 'stamp') && save.flavors > 1);
  for (let i = 0; i < topEmoji.length; i++) {
    const open = i === 0 || !!(save.tops & (1 << i));
    topBtns[i].innerHTML = '<i>' + topEmoji[i] + '</i><span>' + T('t' + i) + '</span>';
    topBtns[i].classList.toggle('hide', !open);
  }
}
const RANK_ICON = ['🥄', '🥐', '🍪', '🎂', '🏆', '👑'];
function refreshTitle() {
  $('tInfo').innerHTML = '<span class="chip">🪙 ' + save.gold + '</span><span class="chip">🏠 ' + T('plv') + ' ' + save.plv + '</span><span class="chip">🏆 ' + countBits(save.ach) + '/16</span>';
  $('rankBadge').textContent = RANK_ICON[rankOf()];
  $('xpBar').firstElementChild.style.width = Math.min(100, Math.round(100 * save.xp / CONFIG.xpPerLevel)) + '%';
  $('bRush2').textContent = T('rushBtn');
  $('bSlotChg').textContent = T('changeSlot');
  $('bRush').textContent = T('rushBtn');
  $('bShare').textContent = T('rushShare'); $('bCard').textContent = T('rushCard'); $('bStory').textContent = T('rushStory'); $('bLink').textContent = T('rushLink'); $('bRushAgain').textContent = T('rushAgain'); $('bRushHome').textContent = T('rushHome'); $('rkName').placeholder = T('rushName');
  $('rushSub').textContent = chal.t >= 0 ? fmt('chalType', { n: chal.n || T('chalFriend'), t: T('ty' + chal.t + 'n') }) : chal.s ? fmt('chalBanner', { n: chal.n || T('chalFriend'), s: chal.s }) : T('rushSub');
  $('rank').textContent = T('rank' + rankOf()) + ' · ' + T('plv') + ' ' + save.plv;
  $('bDaily').textContent = T('dailyOrder') + (save.daily === dayKey() ? ' ✔' : '');
  $('bShop').textContent = T('shop');
}
function countBits(v) { let n = 0; while (v) { n += v & 1; v >>= 1; } return n; }
function refreshTexts() {
  $('cvT').innerHTML = T('titleHtml'); $('cvTag').textContent = T('tagline'); $('bCover').textContent = T('coverStart');
  $('slotT').textContent = T('slotT'); $('bSlotBack').textContent = T('back');
  $('tT').textContent = T('title'); $('tS').textContent = T('sub'); $('bStart').textContent = T('start');
  $('pT').textContent = T('pause'); $('bResume').textContent = T('resume'); $('bToTitle').textContent = T('toTitle');
  $('bKnead').textContent = T('knead'); $('bOut').textContent = T('out'); $('bNext').textContent = T('next');
  $('bAdWatch').textContent = T('adWatch'); $('bAdNo').textContent = T('adNo'); $('adOfferT').textContent = T('adText');
  $('adTitle').textContent = T('adTitle'); $('shopT').textContent = T('shop'); $('bShopBack').textContent = T('back'); $('bSkipIntro').textContent = T('skip');
  refreshLocks(); refreshStampBtn(); refreshTitle();
  if (G.order) { $('say').textContent = sayOf(G.order); updateNeed(); }
  updateGold();
}
function refreshStampBtn() { $('bStamp').textContent = G.phase === 'stamp' ? T('stampOn') : T('stamp'); }
function updateGold() { $('gold').textContent = '🪙 ' + save.gold; }
function nchip(e, t) { return '<span class="nc"><em>' + e + '</em>' + t + '</span>'; }
function needHtml(it) {
  let h = nchip(cutEmoji[it.shape], T('c' + it.shape)) + '<span class="nc"><b class="th th' + (it.thick === 'thin' ? 1 : it.thick === 'thick' ? 3 : 2) + '"></b>' + T(it.thick) + '</span>';
  if (it.top) h += nchip(topEmoji[it.top], T('t' + it.top));
  if (it.flavor) h += nchip(flvEmoji[it.flavor], T('fl' + it.flavor));
  return h;
}
function updateNeed() {
  if (!G.order) return;
  const it = G.order.items[G.item];
  $('need').innerHTML = (G.order.items.length > 1 ? '<b>' + (G.item + 1) + '/' + G.order.items.length + '</b> ' : '') + needHtml(it) + (G.phase === 'pull' ? '<div class="nhint">' + T('pullHint') + '</div>' : '');
}

function selectCutter(i) {
  if (!(save.unlocked & (1 << i))) return;
  G.ci = i;
  cookie.geometry = cutters[i].geo;
  for (let k = 0; k < cutBtns.length; k++) cutBtns[k].classList.toggle('on', k === i);
  if (G.phase === 'stamp') updateGhost();
}
function selectFlavor(i) {
  if (!(save.flavors & (1 << i))) return;
  G.flavor = i;
  setFlavorColors(i);
  for (let k = 0; k < flvBtns.length; k++) flvBtns[k].classList.toggle('on', k === i);
}
function selectTop(i) {
  if (i && !(save.tops & (1 << i))) return;
  G.top = i;
  for (let k = 0; k < topBtns.length; k++) topBtns[k].classList.toggle('on', k === i);
}
