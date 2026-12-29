'use strict';
function chalUrl() {
  const d = rushData(), n = ($('rkName').value || d.name || '').trim().slice(0, 12);
  const u = new URL(location.href);
  u.search = '';
  u.hash = '';
  u.searchParams.set('c', G.rush ? G.rush.score : 0);
  if (G.rush) u.searchParams.set('t', G.rush.type);
  if (n) u.searchParams.set('n', n);
  return u.toString();
}
function saveRushName() {
  const d = rushData();
  d.name = $('rkName').value.trim().slice(0, 12);
  store.write(rushKey, d);
}
function wrapLines(g, text, maxW) {
  const words = text.split(' '), lines = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}
function cardCanvas(H) {
  H = H || 1350;
  const R = G.rush, W = 1080, oy = (H - 1350) / 2, ty = R.type, col = TY_COLOR[ty], c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#5a1f38'); bg.addColorStop(1, '#c2486c');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const rg = g.createRadialGradient(W / 2, 520 + oy, 40, W / 2, 520 + oy, 620);
  rg.addColorStop(0, col + '88'); rg.addColorStop(1, col + '00');
  g.fillStyle = rg; g.fillRect(0, 0, W, H);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const font = (px, w) => { g.font = (w || 800) + ' ' + px + 'px system-ui,-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif'; };
  g.fillStyle = 'rgba(255,227,176,0.85)'; font(32, 700);
  g.fillText(T('cardEye').split('').join(' '), W / 2, 110 + oy);
  g.fillStyle = '#ffe3b0'; font(64, 900);
  g.fillText(T('title'), W / 2, 185 + oy);
  g.fillStyle = 'rgba(255,243,223,0.8)'; font(44, 700);
  g.fillText(T('cardMy'), W / 2, 310 + oy);
  font(230, 400); g.fillStyle = '#fff';
  g.fillText(TY_EMOJI[ty], W / 2, 455 + oy);
  g.shadowColor = col; g.shadowBlur = 50;
  g.fillStyle = '#fff3df'; font(T('ty' + ty + 'n').length > 7 ? 104 : 130, 900);
  g.fillText(T('ty' + ty + 'n'), W / 2, 685 + oy);
  g.shadowBlur = 0;
  font(46, 700); g.fillStyle = 'rgba(255,243,223,0.95)';
  const lines = wrapLines(g, T('ty' + ty + 'l'), 880);
  lines.slice(0, 3).forEach((l, i) => g.fillText(l, W / 2, 810 + oy + i * 64));
  g.fillStyle = col; font(58, 900);
  g.fillText(R.score + ' ' + T('rushScore') + ' · ' + T('rushRank' + rushRankIdx(R.score)), W / 2, 985 + oy);
  font(34, 700); g.fillStyle = 'rgba(255,243,223,0.75)';
  g.fillText(fmt('rushStat', { c: R.cookies, m: R.maxCombo, p: R.perfects }), W / 2, 1050 + oy);
  const nm = ($('rkName').value || '').trim();
  if (nm) { font(38, 700); g.fillStyle = '#ffd08a'; g.fillText(nm, W / 2, 1110 + oy); }
  g.fillStyle = '#ffe3b0'; font(60, 900);
  g.fillText(T('cardLine'), W / 2, 1185 + oy);
  g.fillStyle = col; font(40, 800);
  const tl = wrapLines(g, T('ty' + ty + 't'), 900);
  tl.slice(0, 2).forEach((l, i) => g.fillText(l, W / 2, 1250 + oy + i * 52));
  font(28, 600); g.fillStyle = 'rgba(255,243,223,0.5)';
  g.fillText(location.host + location.pathname.replace(/index\.html$/, ''), W / 2, 1325 + oy);
  return c;
}
function cardBlob(h) { return new Promise((res) => cardCanvas(h).toBlob(res, 'image/png')); }
function copyText(t) {
  try { navigator.clipboard.writeText(t); } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = t; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e2) {}
    ta.remove();
  }
  flashRaw(T('copied'), 900);
}
function shareText() {
  const R = G.rush;
  return fmt('shareText', { t: T('ty' + R.type + 'n'), e: TY_EMOJI[R.type], l: T('ty' + R.type + 'l'), s: R.score }) + ' ' + T('ty' + R.type + 't') + ' ' + chalUrl();
}
async function downloadCard(fmtKey) {
  const blob = await cardBlob(fmtKey === 'story' ? 1920 : 1350);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'kitty-knead-' + (G.rush ? G.rush.score : 0) + '.png';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
async function shareRush() {
  const text = shareText();
  try {
    if (navigator.share) {
      const blob = await cardBlob();
      const file = new File([blob], 'kitty-knead-challenge.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text }); return; }
      await navigator.share({ text });
      return;
    }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  copyText(text);
  downloadCard();
}
$('bRush').addEventListener('click', startRush);
$('bKnead').addEventListener('click', () => { pawState.knead = 0.9; });
$('bRush2').addEventListener('click', startRush);
$('bRushAgain').addEventListener('click', startRush);
$('bRushHome').addEventListener('click', () => { sfx('click'); backToCover(); });
$('bShare').addEventListener('click', shareRush);
$('bCard').addEventListener('click', () => downloadCard('feed'));
$('bStory').addEventListener('click', () => downloadCard('story'));
$('bLink').addEventListener('click', () => copyText(shareText()));
$('rkName').addEventListener('change', saveRushName);

Object.assign(LANG.ko, {
  settings: '설정', sMaster: '마스터 볼륨', sBgm: 'BGM 볼륨', sSfx: '효과음 볼륨', sVib: '진동', sQual: '그래픽 품질', sFps: '프레임 제한', sRes: '해상도 스케일',
  sShadow: '그림자', sPart: '파티클 양', sShake: '화면 흔들림', sJoyOn: '조이스틱(틀 이동)', sJoySize: '조이스틱 크기', sJoyPos: '조이스틱 위치', sJoyFlip: '조이스틱 좌우 반전',
  sSens: '감도', sOne: '한 손 모드', sCb: '색약 모드', sLang: '언어', sFpsShow: 'FPS 표시', sKeys: 'PC 키 설정', sPhoto: '촬영 모드', sHelp: '단축키 안내',
  sExport: '세이브 내보내기', sImport: '세이브 가져오기', sReset: '데이터 초기화', sClose: '닫기', on: '켜짐', off: '꺼짐', qLow: '낮음', qMid: '보통', qHigh: '높음', qAuto: '자동',
  f30: '30', f60: '60', fAuto: '자동', posL: '왼쪽', posR: '오른쪽', noVib: '이 기기는 진동을 지원하지 않아요',
  kPause: '일시정지', kAct: '확인/찍기/꺼내기', kKnead: '다시 뭉치기', kTop: '토핑 바꾸기', kFs: '전체화면', kPhoto: '촬영 모드', kHelp: '단축키 안내',
  pressKey: '키를 누르세요…', resetAsk: '현재 슬롯의 진행 상황이 모두 삭제됩니다. 되돌릴 수 없습니다.', yes: '삭제', no: '취소', copied: '복사했습니다', importOk: '가져왔습니다', importBad: '세이브 데이터가 올바르지 않습니다', importGo: '가져오기', copy: '복사',
  slow: '슬로모션', angle: '앵글', exit: '나가기', errTitle: '오류가 발생했습니다', restart: '다시 시작', helpBody: '마우스/터치: 반죽 당기기 · 틀 위치 잡기\n멀티터치: 두 손가락 동시 당기기\n1~0: 틀 선택 · 마우스 휠 없음',
  recovered: '반죽이 심하게 끊겨 다시 뭉쳤습니다', dbgGold: '+골드', dbgNext: '다음 주문', dbgGod: '무적', dbgBig: '대형 주문', dbgAll: '전부 해금'
});
