'use strict';
function adoptSave(d) {
  d.settings = SET;
  save = d;
  G.revived = false;
  decorApply(); applyUpgrades(); missionRoll();
  applySettings(); refreshTexts(); renderMissions();
}
function openSlots() {
  G.screen = 'slots';
  show('intro', false); show('title', false); show('slots', true);
  renderSlots();
}
function fmtDate(t) {
  if (!t) return '';
  const d = new Date(t);
  return d.getFullYear() + '.' + (d.getMonth() + 1) + '.' + d.getDate();
}
function renderSlots() {
  const box = $('slotList');
  box.textContent = '';
  const RI = ['🥄', '🥐', '🍪', '🎂', '🏆', '👑'];
  for (let i = 0; i < 3; i++) {
    const d = store.readSlot(i), row = document.createElement('div');
    row.className = 'slot' + (d ? '' : ' empty');
    row.setAttribute('role', 'button');
    if (d) {
      const ri = Math.min(5, [1, 3, 6, 10, 15, 21].filter((v) => d.plv >= v).length - 1);
      row.innerHTML = '<div class="av">' + RI[ri] + '</div><div class="si"><b>' + T('rank' + ri) + '</b> · Lv' + d.plv + '<div class="chips"><span>🪙 ' + d.gold + '</span><span>📋 ' + d.level + '</span><span>🏆 ' + countBits(d.ach) + '/16</span>' + (d.played ? '<span>🕒 ' + fmtDate(d.played) + '</span>' : '') + '</div></div>';
      const b = document.createElement('button');
      b.className = 'btn sd io'; b.setAttribute('data-ic', 'trash');
      b.setAttribute('aria-label', T('slotDel'));
      b.addEventListener('click', (e) => { e.stopPropagation(); showDialog(T('slotDelAsk'), false, T('yes'), T('no'), () => { store.deleteSlot(i); renderSlots(); }); });
      row.appendChild(b);
    } else {
      row.innerHTML = '<div class="av">＋</div><div class="si"><b>' + T('slotEmpty') + '</b><small>' + T('slotNew') + '</small></div>';
    }
    row.addEventListener('click', () => selectSlot(i));
    box.appendChild(row);
  }
}
function selectSlot(i) {
  sfx('click');
  const d = store.readSlot(i) || store.fresh();
  store.slot = i;
  adoptSave(d);
  store.save(save);
  G.screen = 'title';
  show('slots', false); show('title', true);
  refreshTitle();
}
$('bSlotBack').addEventListener('click', () => { sfx('click'); G.screen = 'intro'; show('slots', false); show('intro', true); });
$('bSlotChg').addEventListener('click', () => { sfx('click'); store.slot = -1; show('title', false); openSlots(); });
Object.assign(LANG.ko, {
  rushBtn: '⚡ 60초 챌린지', rushSub: '세이브 없이 바로 시작', rushGo: 'GO!', rushPerfect: 'PERFECT +2초', rushMiss: 'MISS',
  rushT: '60초 꾹꾹이', rushScore: '점', rushStat: '쿠키 {c}개 · 최고 콤보 x{m} · 골골 {p}',
  rushShare: '📤 친구에게 공유', rushCard: '🖼 카드 저장', rushLink: '🔗 링크 복사', rushAgain: '🔁 다시 도전', rushHome: '처음으로',
  rushName: '이름 (카드에 표시)', rushBest: '내 최고 기록', rushNew: '신기록!',
  
  rushRank0: '길냥이', rushRank1: '식빵 자세', rushRank2: '골골이', rushRank3: '집주인', rushRank4: '전설의 앞발',
  chalBanner: '{n}님이 {s}점을 기록했습니다. 넘어보세요.', chalWin: '{n}님의 {s}점을 넘었습니다', chalLose: '{n}님의 {s}점까지 {d}점 남았습니다', chalFriend: '친구',
  shareText: '쫀득 쿠키 가게 60초 챌린지 {s}점. 이 기록, 넘을 수 있나요?', cardLine: '이 기록, 넘을 수 있나요?', cardTag: '친구 한 명을 태그해 보세요', cardEye: '60 SECOND CHALLENGE',
  combo: 'COMBO'
});
Object.assign(LANG.en, {
  rushBtn: '⚡ 60-second challenge', rushSub: 'No save needed. Start now.', rushGo: 'GO!', rushPerfect: 'PERFECT +2s', rushMiss: 'MISS',
  rushT: '60-Second Challenge', rushScore: 'pts', rushStat: '{c} cookies · best combo x{m} · {p} perfect',
  rushShare: '📤 Share with a friend', rushCard: '🖼 Save card', rushLink: '🔗 Copy link', rushAgain: '🔁 Try again', rushHome: 'Home',
  rushName: 'Name (shown on card)', rushBest: 'Personal best', rushNew: 'New record!',
  rank0: 'Apprentice', rank1: 'Dough Adept', rank2: 'Chewy Artisan', rank3: 'Cookie Master', rank4: 'Legendary Baker', rank5: 'Legendary Baker',
  rushRank0: 'Apprentice', rushRank1: 'Dough Adept', rushRank2: 'Chewy Artisan', rushRank3: 'Cookie Master', rushRank4: 'Legendary Baker',
  chalBanner: '{n} scored {s}. Beat it.', chalWin: 'You beat {n}\'s {s}', chalLose: '{d} points short of {n}\'s {s}', chalFriend: 'A friend',
  shareText: 'Kitty Knead Bakery 60-second challenge: {s} pts. Can you beat it?', cardLine: 'Can you beat this?', cardTag: 'Tag a friend who can beat it', cardEye: '60 SECOND CHALLENGE',
  combo: 'COMBO'
});

Object.assign(LANG.ko, {
  rushBtn: '⚡ 60초 쿠키 성향 테스트', rushSub: '60초 꾹꾹이로 당신의 고양이 성격을 알려 드립니다',
  cardEye: '60 SECOND CAT TEST', cardLine: '이 고양이, 누가 떠오르나요?', cardMy: '내 안의 고양이는',
  rushStory: '📱 스토리 카드', chalType: '{n}님은 「{t}」 유형입니다. 당신은?',
  shareText: '내 안의 고양이는 「{t}」 {e} {l} (고양이 꾹꾹이 빵집 {s}점) 당신은?',
  ty0n: '발톱 못 숨기는 냥이', ty0l: '살살 누르라고 했지 뜯으라고는 안 했습니다.', ty0t: '소파 하나쯤 뜯어 본 친구를 태그하세요',
  ty1n: '식빵 태우는 냥이', ty1l: '따뜻해서 안 꺼냈습니다. 본인도 거기서 잤습니다.', ty1t: '알람을 다섯 번 끄는 친구를 태그하세요',
  ty2n: '눈치 백단 냥이', ty2l: '오븐이 띵 하기도 전에 숨었습니다.', ty2t: '소리만 나면 놀라는 친구를 태그하세요',
  ty3n: '우다다 냥이', ty3l: '한번 뛰면 벽에 닿아야 멈춥니다.', ty3t: '시작하면 못 멈추는 친구를 태그하세요',
  ty4n: '각 잡힌 식빵 냥이', ty4l: '쿠키 모서리까지 핥아서 정리했습니다.', ty4t: '칼각에 진심인 친구를 태그하세요',
  ty5n: '새벽 네 시 냥이', ty5l: '다들 잘 때 쿠키 아홉 판을 구웠습니다.', ty5t: '새벽에 제일 활발한 친구를 태그하세요',
  ty6n: '밥그릇 탐정 냥이', ty6l: '토핑만 골라 먹고 반죽은 남겼습니다.', ty6t: '고명부터 집어 먹는 친구를 태그하세요',
  ty7n: '햇볕 자리 냥이', ty7l: '쿠키는 아직입니다. 대신 잘 잤습니다.', ty7t: '누우면 안 일어나는 친구를 태그하세요'
});
Object.assign(LANG.en, {
  rushBtn: '⚡ 60-second knead test', rushSub: 'Knead for 60 seconds. Find your inner cat.',
  cardEye: '60 SECOND CAT TEST', cardLine: 'Who does this remind you of?', cardMy: 'My inner cat is',
  rushStory: '📱 Story card', chalType: '{n} is "{t}". What about you?',
  shareText: 'I am "{t}" {e} {l} (Kitty Knead Bakery, {s} pts) What are you?',
  ty0n: 'Claws Out Cat', ty0l: 'Told to press gently. Shredded it instead.', ty0t: 'Tag a friend who is exactly this cat',
  ty1n: 'Burnt Loaf Cat', ty1l: 'It was warm, so nobody got up.', ty1t: 'Tag a friend who is exactly this cat',
  ty2n: 'Jumpy Cat', ty2l: 'Hid before the oven even rang.', ty2t: 'Tag a friend who is exactly this cat',
  ty3n: 'Zoomies Cat', ty3l: 'Only stops upon reaching a wall.', ty3t: 'Tag a friend who is exactly this cat',
  ty4n: 'Perfect Loaf Cat', ty4l: 'Licked every corner into shape.', ty4t: 'Tag a friend who is exactly this cat',
  ty5n: '4 AM Cat', ty5l: 'Baked nine trays while you slept.', ty5t: 'Tag a friend who is exactly this cat',
  ty6n: 'Food Bowl Detective', ty6l: 'Ate the toppings, left the dough.', ty6t: 'Tag a friend who is exactly this cat',
  ty7n: 'Sunbeam Cat', ty7l: 'No cookies yet. Great nap though.', ty7t: 'Tag a friend who is exactly this cat'
});
Object.assign(LANG.ko, { rushBtn: '60초 꾹꾹이 테스트', rushShare: '친구에게 공유', rushCard: '카드 저장', rushStory: '스토리', rushLink: '링크 복사', rushAgain: '다시 도전', rushHome: '처음으로' });
Object.assign(LANG.en, { rushBtn: '60-second knead test', rushShare: 'Share with a friend', rushCard: 'Save card', rushStory: 'Story', rushLink: 'Copy link', rushAgain: 'Try again', rushHome: 'Home' });
Object.assign(LANG.ko, { secDecor: '긁어도 되는 가구', secUp: '장비 업그레이드' });
Object.assign(LANG.en, { secDecor: 'Decor', secUp: 'Upgrades' });
const TY_EMOJI = ['🙀', '😿', '😼', '😹', '😸', '😾', '😻', '😺'];
const TY_COLOR = ['#ff7a5c', '#ff9a3c', '#8fd3ff', '#ffe45e', '#9be07a', '#ffb04a', '#c58a5a', '#a8e6a1'];
