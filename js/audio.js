'use strict';
function onTear(x, z) { if (G.rush) G.rush.torn++; burst(x, 0.2, z, 8, 0xf6d9a0); flash('torn'); sfx('tear'); doShake(CONFIG.shake.tear); }

const audio = { ctx: null, master: null, bgmG: null, sfxG: null, voices: [], vi: 0, bgmV: [], noiseG: null, filt: null, next: 0, step: 0, vol: { master: CONFIG.audio.master, bgm: CONFIG.audio.bgm, sfx: CONFIG.audio.sfx }, vib: true, sizz: false };
const vibrateOk = typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
function vib(ms) { if (vibrateOk && audio.vib) navigator.vibrate(ms); }
function audioApplyVol() {
  if (!audio.ctx) return;
  audio.master.gain.value = audio.vol.master;
  audio.bgmG.gain.value = audio.vol.bgm * 0.35;
  audio.sfxG.gain.value = audio.vol.sfx;
}
function audioInit() {
  if (audio.ctx) { if (audio.ctx.state === 'suspended') audio.ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try {
    const c = new AC();
    audio.ctx = c;
    audio.master = c.createGain(); audio.bgmG = c.createGain(); audio.sfxG = c.createGain();
    audio.bgmG.connect(audio.master); audio.sfxG.connect(audio.master); audio.master.connect(c.destination);
    const mk = (type, dest) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = type; g.gain.value = 0; o.connect(g); g.connect(dest); o.start();
      return { o, g };
    };
    for (let i = 0; i < CONFIG.audio.voices; i++) audio.voices.push(mk(i % 2 ? 'square' : 'triangle', audio.sfxG));
    for (let i = 0; i < 3; i++) audio.bgmV.push(mk(i === 0 ? 'triangle' : 'sine', audio.bgmG));
    const buf = c.createBuffer(1, c.sampleRate, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf; src.loop = true;
    audio.filt = c.createBiquadFilter(); audio.filt.type = 'bandpass'; audio.filt.frequency.value = 2000; audio.filt.Q.value = 1.2;
    audio.noiseG = c.createGain(); audio.noiseG.gain.value = 0;
    src.connect(audio.filt); audio.filt.connect(audio.noiseG); audio.noiseG.connect(audio.sfxG); src.start();
    audio.next = c.currentTime + 0.1;
    audioApplyVol();
  } catch (e) { audio.ctx = null; }
}
function tone(f, dur, vol, slide) {
  const c = audio.ctx;
  if (!c) return;
  const v = audio.voices[audio.vi++ % audio.voices.length], t = c.currentTime;
  v.o.frequency.cancelScheduledValues(t);
  v.o.frequency.setValueAtTime(f, t);
  if (slide) v.o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + dur);
  v.g.gain.cancelScheduledValues(t);
  v.g.gain.setValueAtTime(0.0001, t);
  v.g.gain.linearRampToValueAtTime(vol, t + 0.012);
  v.g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
}
function noiseHit(dur, f, vol) {
  const c = audio.ctx;
  if (!c) return;
  const t = c.currentTime;
  audio.filt.frequency.cancelScheduledValues(t);
  audio.filt.frequency.setValueAtTime(f, t);
  audio.noiseG.gain.cancelScheduledValues(t);
  audio.noiseG.gain.setValueAtTime(vol, t);
  audio.noiseG.gain.exponentialRampToValueAtTime(0.0001, t + dur);
}
function setSizzle(on) {
  const c = audio.ctx;
  if (!c || audio.sizz === on) return;
  audio.sizz = on;
  const t = c.currentTime;
  audio.filt.frequency.cancelScheduledValues(t);
  audio.filt.frequency.setValueAtTime(5200, t);
  audio.noiseG.gain.cancelScheduledValues(t);
  audio.noiseG.gain.linearRampToValueAtTime(on ? 0.12 : 0.0001, t + 0.15);
}
const SFX = {
  click: () => tone(660, 0.07, 0.15, 880),
  pop: () => tone(300, 0.12, 0.25, 700),
  stretch: (s) => tone(160 + (s - 1) * 240, 0.1, 0.1, 200 + (s - 1) * 300),
  tear: () => { noiseHit(0.18, 3200, 0.35); tone(520, 0.14, 0.18, 120); vib(25); },
  stamp: () => { tone(140, 0.16, 0.4, 60); noiseHit(0.08, 900, 0.3); vib(30); },
  ding: () => { tone(880, 0.25, 0.25); setTimeout(() => tone(1320, 0.4, 0.22), 90); },
  coin: () => { tone(988, 0.08, 0.2); setTimeout(() => tone(1319, 0.2, 0.2), 70); },
  fail: () => { tone(300, 0.3, 0.25, 110); setTimeout(() => tone(200, 0.35, 0.25, 80), 140); },
  win: () => { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.28, 0.22), i * 90)); },
  boing: () => tone(220, 0.35, 0.25, 520)
};
function sfx(name, a) { if (audio.ctx && SFX[name]) SFX[name](a); }
const bgmNotes = [[48, 55, 64, 67, 72, 67, 64, 55], [45, 52, 60, 64, 69, 64, 60, 52], [41, 48, 57, 60, 65, 60, 57, 48], [43, 50, 59, 62, 67, 62, 59, 50]];
const midiF = (m) => 440 * Math.pow(2, (m - 69) / 12);
function bgmUpdate() {
  const c = audio.ctx;
  if (!c || c.state !== 'running') return;
  if (audio.next < c.currentTime - 0.5) audio.next = c.currentTime + 0.05;
  const stepDur = 0.2;
  while (audio.next < c.currentTime + 0.25) {
    const bar = Math.floor(audio.step / 8) % 4, k = audio.step % 8, n = bgmNotes[bar][k], t = audio.next;
    const m = audio.bgmV[1], b = audio.bgmV[0];
    m.o.frequency.setValueAtTime(midiF(n + 12), t);
    m.g.gain.cancelScheduledValues(t);
    m.g.gain.setValueAtTime(0.0001, t);
    m.g.gain.linearRampToValueAtTime(0.5, t + 0.02);
    m.g.gain.exponentialRampToValueAtTime(0.0001, t + stepDur * 0.9);
    if (k % 4 === 0) {
      b.o.frequency.setValueAtTime(midiF(bgmNotes[bar][0] - 12), t);
      b.g.gain.cancelScheduledValues(t);
      b.g.gain.setValueAtTime(0.0001, t);
      b.g.gain.linearRampToValueAtTime(0.7, t + 0.02);
      b.g.gain.exponentialRampToValueAtTime(0.0001, t + stepDur * 3.5);
    }
    audio.next += stepDur; audio.step++;
  }
}
function unlockAudio() { audioInit(); }
['pointerdown', 'keydown', 'touchend'].forEach((n) => window.addEventListener(n, unlockAudio, { passive: true }));

const CUST = [
  { e: '🐰', col: 0xffb6c1, ko: { n: '토끼 손님', ask: '당근 맛 있나요? 없으면 있는 척이라도 해 주세요.', good: '귀가 저절로 접히는 맛이네요.', mid: '당근은 없지만 참겠습니다.', bad: '당근도 없고 맛도 없습니다.' }, en: { n: 'Rabbit', ask: 'Any carrot flavour?', good: 'My ears folded by themselves.', mid: 'No carrots, but fine.', bad: 'No carrots, no taste.' } },
  { e: '🦦', col: 0xb08968, ko: { n: '수달 손님', ask: '조개로 계산해도 되나요?', good: '배 위에 올려놓고 먹겠습니다.', mid: '조개 한 개 값은 하네요.', bad: '돌로 깨 보려다 포기했습니다.' }, en: { n: 'Otter', ask: 'Do you take clams?', good: 'Eating this on my belly.', mid: 'Worth one clam.', bad: 'Could not crack it with a rock.' } },
  { e: '🐸', col: 0x8fd694, ko: { n: '개구리 손님', ask: '파리 토핑은 따로 파시나요?', good: '혀가 먼저 나갔습니다.', mid: '파리만 있었으면 완벽했습니다.', bad: '다시 연못으로 가겠습니다.' }, en: { n: 'Frog', ask: 'Do you sell fly topping?', good: 'My tongue got there first.', mid: 'Only a fly was missing.', bad: 'Back to the pond.' } },
  { e: '🐶', col: 0xf0c987, ko: { n: '강아지 손님', ask: '던져 주시면 물어 오겠습니다.', good: '꼬리로 진열대를 쓰러뜨렸습니다.', mid: '마당에 묻어 두겠습니다.', bad: '고양이한테 산 제가 잘못이죠.' }, en: { n: 'Dog', ask: 'Throw it, I will fetch.', good: 'My tail knocked over the shelf.', mid: 'I will bury this one.', bad: 'My fault for buying from a cat.' } },
  { e: '🐧', col: 0x9fb8d6, ko: { n: '펭귄 손님', ask: '남극까지 포장되나요?', good: '미끄러져서 재방문하겠습니다.', mid: '조금 뜨겁네요. 저한테는요.', bad: '얼음이 더 맛있습니다.' }, en: { n: 'Penguin', ask: 'Can you pack it to Antarctica?', good: 'Sliding back for more.', mid: 'A bit hot. For me.', bad: 'Ice tastes better.' } },
  { e: '🐱', col: 0x6b6b7a, ko: { n: '옆집 고양이', ask: '여기 원래 제 자리인데요.', good: '인정합니다. 자리는 안 내줍니다.', mid: '제 앞발이 더 낫네요.', bad: '책상 밑으로 밀었습니다.' }, en: { n: 'Neighbour Cat', ask: 'This is my spot, actually.', good: 'Fine, it is good. Still my spot.', mid: 'My paws do it better.', bad: 'I pushed it off the table.' } },
  { e: '🦉', col: 0xb89b72, ko: { n: '올빼미 손님', ask: '지금 새벽인 줄 알고 왔습니다.', good: '고개가 한 바퀴 돌아갔습니다.', mid: '낮에 먹기엔 괜찮네요.', bad: '졸려서 맛을 모르겠습니다.' }, en: { n: 'Owl', ask: 'I thought it was 3 AM.', good: 'My head turned all the way.', mid: 'Fine for daytime.', bad: 'Too sleepy to taste.' } },
  { e: '🦊', col: 0xe8894a, ko: { n: '여우 손님', ask: '저 포도는 분명 실 겁니다. 쿠키 주세요.', good: '포도보다 낫네요.', mid: '어차피 별로 안 먹고 싶었습니다.', bad: '이 쿠키는 분명 십니다.' }, en: { n: 'Fox', ask: 'Those grapes are surely sour. Cookie, please.', good: 'Better than grapes.', mid: 'I did not want it anyway.', bad: 'This cookie is surely sour.' } },
  { e: '🦔', col: 0xc9a27a, ko: { n: '고슴도치 손님', ask: '등에 꽂아 갈 테니 여러 개 주세요.', good: '가시마다 하나씩 꽂겠습니다.', mid: '꽂기에는 좋습니다.', bad: '꽂자마자 부서졌습니다.' }, en: { n: 'Hedgehog', ask: 'Several please, I carry them on my back.', good: 'One for every spike.', mid: 'It sticks well.', bad: 'It broke on my spikes.' } },
  { e: '🐹', col: 0xf6cf9a, ko: { n: '햄스터 손님', ask: '볼에 넣어 갈 거라 포장은 됐습니다.', good: '양쪽 볼이 다 찼습니다.', mid: '한쪽 볼만 채웠습니다.', bad: '볼에서 다시 꺼냈습니다.' }, en: { n: 'Hamster', ask: 'No bag needed, I have cheeks.', good: 'Both cheeks are full.', mid: 'One cheek only.', bad: 'Took it back out.' } }
];
