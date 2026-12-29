'use strict';
const CONFIG = {
  saveKey: 'jjondeuk_cookie_save',
  saveVersion: 3,
  slots: 3,
  fixedStep: 1 / 60,
  maxDelta: 0.1,
  maxSteps: 4,
  pixelRatioMax: 2,
  pixelRatioMin: 0.6,
  dough: { grid: 20, radius: 1.6, base: 0.3, spring: 38, damp: 0.86, smooth: 0.18, plastic: 0.82, grabRadius: 0.55, tearRatio: 4.6, minThick: 0.03, maxVerts: 600 },
  cutter: { size: 0.9, samples: 56 },
  bake: { time: 4.2, baseMin: 0.55, baseMax: 0.75, zoneMin: 0.55, zoneMax: 0.75, burn: 0.9, puff: 0.35, zoneStep: 0.03 },
  score: { wAcc: 0.4, wFin: 0.35, wSpd: 0.25, timeLimit: 40, tipBase: 4, firstTip: 30, goldPerPoint: 0.12 },
  camera: { fov: 42, tilt: 1.05, dist: 6.2 },
  fps: { sample: 30, low: 38, high: 56, step: 0.1 },
  levels: 40,
  bigOrders: [9, 19, 29, 39],
  vipOrders: [14, 24, 34],
  upCost: [60, 120, 200, 320],
  upMax: 4,
  tearStep: 0.4,
  promoStep: 0.12,
  missionReward: 45,
  missionAllBonus: 80,
  ad: { seconds: 5, flee: 3 },
  xpPerOrder: 30,
  xpPerLevel: 90,
  bonus: { firstWin: 60, levelUp: 40, perfectBake: 8, bigTip: 3, daily: 3 },
  audio: { master: 0.7, bgm: 0.5, sfx: 0.8, voices: 10 },
  decorPrices: [40, 70, 110, 160, 220, 300, 380, 470, 580, 800],
  top: { count: 22 },
  defaults: { mv: 0.7, bv: 0.5, sv: 0.8, vib: 1, q: 3, fps: 2, rs: 1, shadow: 1, part: 1, shake: 1, js: 1, jx: 1, jflip: 0, joyOn: 0, sens: 1, one: 0, cb: 0, lang: 'ko', fpsShow: 0, keys: { pause: 'Escape', act: 'Space', knead: 'KeyR', top: 'KeyT', fs: 'KeyF', photo: 'KeyP', help: 'KeyH' } },
  quality: [{ scale: 0.7, shadow: 0, fx: 24, map: 512 }, { scale: 0.85, shadow: 1, fx: 48, map: 1024 }, { scale: 1, shadow: 1, fx: 72, map: 1024 }],
  joy: { base: 7, speed: 2.6, dead: 0.12 },
  photo: { slow: 0.3 },
  shake: { decay: 7, tear: 0.05, stamp: 0.08 },
  autoRecover: { minAlive: 0.25 },
  lowEnd: { cores: 4, memory: 4 }
};

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
