'use strict';
Versus.setup({
  game: 'Chewy-Cookie-Shop', title: '꾹꾹이 대전', desc: '60초 동안 쿠키를 더 잘 구운 고양이가 이깁니다. 250점마다 상대 반죽에 털이 날립니다.',
  rule: 'score', time: 60, aiScore: [400, 850, 1500], aiStep: 5, attackEvery: 250, attackText: '옆집 고양이가 털갈이를 합니다',
  theme: { accent: '#ff4d7d', accentInk: '#fff', bg: '#fff3e6', ink: '#4b2a2a', line: '#4b2a2a', font: 'Title,system-ui,sans-serif' },
  getScore: () => (G.rush ? G.rush.score : 0),
  onPrepare: () => {
    startRush();
    G.rush.left = 1e6;
  },
  onStart: () => {},
  onAttack: (n) => { Versus.splat('🧶', Math.min(10, 4 + n * 2)); Versus.splat('🐾', 4); sfx('fail'); },
  onEnd: () => { setSizzle(false); releaseAll(); },
  onExit: backToCover
});
Versus.button('btn', '⚔️ 꾹꾹이 대전', $('bCover'));
Versus.rotateTitle($('intro'));
