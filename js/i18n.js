'use strict';
const LANG = {
  ko: {
    title: '고양이 꾹꾹이 빵집', titleHtml: '<span>고양이</span><span>꾹꾹이</span><span>빵집</span>', tagline: '이불인 줄 알고 눌렀는데 반죽이었습니다', sub: '사장님은 고양이입니다. 환불은 없습니다.', start: '앞발 풀고 영업 시작', coverStart: '내 빵집',
    pause: '잠시 휴식', resume: '계속', toTitle: '로비로', knead: '꾹꾹이', stamp: '찍기', out: '꺼내기',
    stampOn: '위치를 잡고 손을 떼세요', bake: '굽는 중 — 초록 구간에서 꺼내세요', next: '다음 손님', gold: '골드',
    acc: '정확도', fin: '완성도', spd: '속도', total: '총점', tip: '팁',
    thick: '두툼하게', normal: '보통 두께', thin: '얇게',
    raw: '속이 아직 이불입니다', perfect: '골골골', burnt: '식빵 굽다 태웠습니다', torn: '발톱이 나왔습니다. 다시 꾹꾹', miss: '식탁을 찍었습니다',
    firstTip: '첫 주문 보너스', pullHint: '앞발로 반죽을 당기세요', chewy: '첫 꾹꾹이. +5🪙', tipLine: '팁', perfectCnt: '완벽한 굽기 보너스',
    c0: '원형', c1: '별', c2: '하트', c3: '사각', c4: '삼각', c5: '꽃', c6: '달', c7: '마름모', c8: '고양이', c9: '물고기', c10: '클로버', c11: '번개', c12: '구름', c13: '곰', c14: '물방울', c15: '왕관',
    t0: '토핑 없음', t1: '초코칩', t2: '스프링클', t3: '딸기잼', t4: '아몬드', t5: '코코넛', t6: '블루베리', t7: '금박', t8: '시나몬', topN: '토핑',
    fl0: '플레인', fl1: '초코', fl2: '말차', fl3: '딸기', flN: '반죽',
    skip: '건너뛰기', lvUp: '레벨 업', unlockCut: '새 틀 해금: ', unlockTop: '새 토핑 해금: ', unlockFlavor: '새 반죽 해금: ', firstWin: '첫 승리 보너스',
    bigOrder: '대형 주문', vipOrder: 'VIP 방문', dailyOrder: '일일 특별 주문', dailyDone: '오늘 분량은 끝났다',
    shop: '고양이 상점', shopDecor: '긁어도 되는 가구', shopUp: '장비 업그레이드', back: '뒤로', buy: '구매', owned: '보유', cantBuy: '골드가 부족하다', maxed: '최대',
    d0: '긁힌 식탁보', d1: '캣그라스 화분', d2: '잡고 싶은 전구', d3: '밀어서 떨어뜨릴 진열대', d4: '간판', d5: '털 묻은 러그', d6: '쿠키 캣타워', d7: '터뜨릴 풍선', d8: '네온 사인', d9: '황금 츄르 트로피',
    u0: '따뜻한 오븐', u1: '발톱 깎기', u2: '골골송 홍보', uD0: '완벽 구간이 넓어집니다', uD1: '반죽이 덜 찢어집니다', uD2: '팁이 늘어납니다',
    adTitle: '광고', adSkip: '건너뛰기', adClose: '닫기 ✕', adText: '탄 쿠키를 책상 밑으로 밀어 버릴까요? 광고 한 편이면 됩니다.', adWatch: '광고 보고 밀어 버리기', adNo: '모른 척 낸다', adRevive: '아무도 못 봤습니다', adFlee: '레이저 포인터처럼 도망갑니다',
    ach: '업적', a0: '첫 꾹꾹이', a1: '첫 손님', a2: '식빵 굽기의 달인', a3: '대형 주문 완수', a4: '츄르값 저금', a5: '가구 긁기 입문', a6: '오늘의 특별 손님', a7: '3성 행진',
    a8: '쿠키 50개', a9: '완벽한 냥이', a10: '맛의 팔레트', a11: '틀 수집가', a12: '가구 파괴자', a13: 'VIP 응대', a14: '만점', a15: '장비 투자',
    item: '다음 쿠키', pieces: '개 주문', rewards: '보상', xp: '경험치', plv: '가게 Lv', bakeDone: '다 구웠다', perfectBonus: '완벽 보너스',
    slotT: '세이브 슬롯', slotN: '슬롯', slotEmpty: '비어 있음', slotNew: '새로 시작', slotPlay: '이어하기', slotDel: '삭제', slotDelAsk: '이 슬롯의 진행 상황이 영구 삭제된다. 계속할까?', slotLast: '마지막 플레이', slotOrders: '주문', changeSlot: '슬롯 변경',
    startShift: '영업 시작', missions: '오늘의 미션', mClaim: '받기', mDone: '완료', mAll: '모든 미션 완료 보너스',
    m0: '완벽하게 구운 쿠키', m1: '주문 완료', m2: '3성 달성', m3: '쿠키 제작', m4: '반죽 당기기', m5: '토핑 올린 쿠키', m6: '대형·VIP 주문', m7: '팁 누적 골드',
    rank0: '길냥이', rank1: '임시 보호', rank2: '식빵 자세', rank3: '골골이', rank4: '집주인', rank5: '전설의 앞발', stat: '통계', cookiesMade: '만든 쿠키', best: '최고 점수',
    perfectNote: '골골송이 나옵니다', rawNote: '속이 덜 익었습니다', burntNote: '탄 맛이 납니다', flavorMiss: '반죽 종류가 다릅니다'
  },
  en: {
    title: 'Kitty Knead Bakery', titleHtml: '<span>Kitty</span><span>Knead</span><span>Bakery</span>', tagline: 'It thought the dough was a blanket', sub: 'The owner is a cat. No refunds.', start: 'Open shop', coverStart: 'Start',
    pause: 'Break time', resume: 'Resume', toTitle: 'Lobby', knead: 'Knead again', stamp: 'Stamp', out: 'Take out',
    stampOn: 'Aim, then release', bake: 'Baking — pull it out in the green', next: 'Next customer', gold: 'Gold',
    acc: 'Accuracy', fin: 'Finish', spd: 'Speed', total: 'Total', tip: 'Tip',
    thick: 'thick', normal: 'regular', thin: 'thin',
    raw: 'Underbaked', perfect: 'Perfect', burnt: 'Burnt', torn: 'The dough snapped. Knead it again', miss: 'The cutter is off the dough',
    firstTip: 'First order bonus', pullHint: 'Grab the dough and pull', chewy: 'Nicely chewy. +5🪙', tipLine: 'Tip', perfectCnt: 'Perfect bake bonus',
    c0: 'Round', c1: 'Star', c2: 'Heart', c3: 'Square', c4: 'Triangle', c5: 'Flower', c6: 'Moon', c7: 'Diamond', c8: 'Cat', c9: 'Fish', c10: 'Clover', c11: 'Bolt', c12: 'Cloud', c13: 'Bear', c14: 'Drop', c15: 'Crown',
    t0: 'No topping', t1: 'Choc chips', t2: 'Sprinkles', t3: 'Berry jam', t4: 'Almond', t5: 'Coconut', t6: 'Blueberry', t7: 'Gold leaf', t8: 'Cinnamon', topN: 'Topping',
    fl0: 'Plain', fl1: 'Choco', fl2: 'Matcha', fl3: 'Berry', flN: 'Dough',
    skip: 'Skip', lvUp: 'Level up', unlockCut: 'New cutter: ', unlockTop: 'New topping: ', unlockFlavor: 'New dough: ', firstWin: 'First win bonus',
    bigOrder: 'Big order', vipOrder: 'VIP visit', dailyOrder: 'Daily special', dailyDone: 'Done for today',
    shop: 'Shop', shopDecor: 'Decor', shopUp: 'Equipment upgrades', back: 'Back', buy: 'Buy', owned: 'Owned', cantBuy: 'Not enough gold', maxed: 'Max',
    d0: 'Checked cloth', d1: 'Plant', d2: 'Fairy lights', d3: 'Display shelf', d4: 'Sign', d5: 'Rug', d6: 'Cookie tower', d7: 'Balloons', d8: 'Neon sign', d9: 'Golden trophy',
    u0: 'Oven tuning', u1: 'Reinforced table', u2: 'Signage ads', uD0: 'Wider perfect zone', uD1: 'Dough tears less', uD2: 'Bigger tips',
    adTitle: 'AD', adSkip: 'Skip', adClose: 'Close ✕', adText: 'Watch one ad and the burnt cookie never happened. Convenient world.', adWatch: 'Watch ad, undo it', adNo: 'Serve it burnt', adRevive: 'It never happened', adFlee: 'The skip button is not easy to catch',
    ach: 'Achievements', a0: 'First touch', a1: 'Grand opening', a2: 'Master of flames', a3: 'Big order cleared', a4: 'First savings', a5: 'Decor beginner', a6: 'Special guest', a7: '3-star streak',
    a8: '50 cookies', a9: 'Perfectionist', a10: 'Flavor palette', a11: 'Cutter collector', a12: 'Interior designer', a13: 'VIP service', a14: 'Full marks', a15: 'Equipment investor',
    item: 'Next cookie', pieces: 'pieces', rewards: 'Rewards', xp: 'XP', plv: 'Shop Lv', bakeDone: 'Baked', perfectBonus: 'Perfect bonus',
    slotT: 'Save slots', slotN: 'Slot', slotEmpty: 'Empty', slotNew: 'New game', slotPlay: 'Continue', slotDel: 'Delete', slotDelAsk: 'This slot will be permanently erased. Continue?', slotLast: 'Last played', slotOrders: 'Orders', changeSlot: 'Change slot',
    startShift: 'Open shop', missions: 'Daily missions', mClaim: 'Claim', mDone: 'Done', mAll: 'All missions bonus',
    m0: 'Perfectly baked cookies', m1: 'Orders completed', m2: '3-star results', m3: 'Cookies made', m4: 'Dough pulls', m5: 'Topped cookies', m6: 'Big/VIP orders', m7: 'Tip gold earned',
    rank0: 'Apprentice', rank1: 'Baker', rank2: 'Senior baker', rank3: 'Artisan', rank4: 'Master', rank5: 'Legendary patissier', stat: 'Stats', cookiesMade: 'Cookies made', best: 'Best score',
    perfectNote: 'Bake was perfect', rawNote: 'Still raw inside', burntNote: 'Tastes burnt', flavorMiss: 'Wrong dough type'
  }
};
let lang = 'ko';
const T = (k) => LANG[lang][k] || LANG.ko[k] || k;

const store = {
  mem: {},
  ok: true,
  slot: -1,
  metaKey() { return CONFIG.saveKey + '_meta'; },
  slotKey(i) { return CONFIG.saveKey + '_s' + i; },
  read(key) {
    let raw = null;
    try { raw = localStorage.getItem(key); } catch (e) { this.ok = false; }
    if (raw === null && this.mem[key] !== undefined) raw = this.mem[key];
    if (raw === null || raw === undefined) return null;
    try { return JSON.parse(raw); } catch (e) { return null; }
  },
  write(key, obj) {
    const raw = JSON.stringify(obj);
    this.mem[key] = raw;
    if (!this.ok) return;
    try { localStorage.setItem(key, raw); } catch (e) { this.ok = false; }
  },
  remove(key) {
    delete this.mem[key];
    try { localStorage.removeItem(key); } catch (e) { this.ok = false; }
  },
  valid(d) { return !!d && typeof d === 'object' && d.v >= 1 && typeof d.gold === 'number' && isFinite(d.gold); },
  readSlot(i) { const d = this.read(this.slotKey(i)); return this.valid(d) ? this.fix(d) : null; },
  deleteSlot(i) { this.remove(this.slotKey(i)); if (this.slot === i) this.slot = -1; },
  boot() {
    const base = this.fresh();
    const m = this.read(this.metaKey());
    if (m && m.settings && typeof m.settings === 'object') { const t = this.fresh(); t.settings = m.settings; base.settings = this.fix(t).settings; }
    const old = this.read(CONFIG.saveKey);
    if (this.valid(old) && !this.valid(this.read(this.slotKey(0)))) {
      const d = this.fix(old);
      this.write(this.slotKey(0), d);
      if (!m) base.settings = d.settings;
    }
    return base;
  },
  fresh() {
    return { v: CONFIG.saveVersion, gold: 0, level: 0, firstDone: false, xp: 0, plv: 1, unlocked: 7, tops: 0, flavors: 1, decor: 0, ach: 0, daily: -1, streak: 0, pulls: 0, burnt: 0, upOven: 0, upTable: 0, upPromo: 0, cookies: 0, perfects: 0, best: 0, mday: -1, mp0: 0, mp1: 0, mp2: 0, mclaim: 0, created: 0, played: 0, settings: Object.assign({}, CONFIG.defaults, { keys: Object.assign({}, CONFIG.defaults.keys) }) };
  },
  fix(d) {
    const f = this.fresh();
    for (const k in f) if (k !== 'settings' && (typeof d[k] !== typeof f[k] || (typeof d[k] === 'number' && !isFinite(d[k])))) d[k] = f[k];
    const st = Object.assign({}, f.settings, d.settings), ks = Object.assign({}, f.settings.keys, st.keys);
    for (const k in f.settings) { if (k !== 'keys' && typeof st[k] !== typeof f.settings[k]) st[k] = f.settings[k]; }
    for (const k in f.settings.keys) if (typeof ks[k] !== 'string') ks[k] = f.settings.keys[k];
    st.keys = ks;
    ['mv', 'bv', 'sv', 'part'].forEach((k) => { st[k] = clamp(st[k], 0, 1); });
    st.rs = clamp(st.rs, 0.5, 1); st.js = clamp(st.js, 0.6, 1.6); st.sens = clamp(st.sens, 0.5, 2);
    st.q = clamp(Math.floor(st.q), 0, 3); st.fps = clamp(Math.floor(st.fps), 0, 2);
    if (st.lang !== 'ko' && st.lang !== 'en') st.lang = 'ko';
    d.settings = st;
    d.v = CONFIG.saveVersion;
    d.gold = Math.max(0, Math.floor(d.gold)); d.level = Math.max(0, Math.floor(d.level));
    d.unlocked |= 7; d.flavors |= 1;
    d.upOven = clamp(Math.floor(d.upOven), 0, CONFIG.upMax); d.upTable = clamp(Math.floor(d.upTable), 0, CONFIG.upMax); d.upPromo = clamp(Math.floor(d.upPromo), 0, CONFIG.upMax);
    return d;
  },
  save(d) {
    if (this.slot >= 0) { d.played = Date.now(); this.write(this.slotKey(this.slot), d); }
    this.write(this.metaKey(), { slot: this.slot, settings: d.settings });
  }
};
