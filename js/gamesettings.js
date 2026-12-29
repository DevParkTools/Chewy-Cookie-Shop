const catSet = () => SET;
DPQuality.seed(['low', 'mid', 'high', 'auto'][SET.q]);
DPQuality.onChange(() => applyQuality());
DPSettings.setup({
  theme: { bg: '#fff3e6', text: '#4b2a2a', accent: '#ff4d7d', accentText: '#fff', line: '#4b2a2a', off: '#d9bfae' },
  onChange: () => { applySettings(); persistSettings(); },
  rows: () => [
    setRow('sound', 'range', '전체 소리', catSet, 'mv'),
    setRow('sound', 'range', '배경음', catSet, 'bv'),
    setRow('sound', 'range', '효과음', catSet, 'sv', { done: () => sfx('click') }),
    setFlag('screen', '특수 효과', () => GFX, 'on', { hint: '꺼지면 화면이 단순해지고 배터리를 아낍니다' }),
    setFlag('screen', '화면 흔들림', catSet, 'shake'),
    setRow('screen', 'range', '효과 양', catSet, 'part', { step: .25 }),
    setFlag('screen', '그림자', catSet, 'shadow'),
    setFlag('screen', '색약 모드', catSet, 'cb'),
    setRow('screen', 'choice', '프레임 제한', catSet, 'fps', { options: [[2, '자동'], [0, '30'], [1, '60']], hint: '30으로 낮추면 배터리를 아낍니다' }),
    setRow('control', 'range', '감도', catSet, 'sens', { min: .5, max: 2, step: .1 }),
    setFlag('control', '틀 옮기는 조이스틱', catSet, 'joyOn'),
    setRow('control', 'range', '버튼 크기', catSet, 'js', { min: .6, max: 1.6, step: .1 }),
    setFlag('control', '왼손 모드', catSet, 'jx', { get: () => !SET.jx, set: (v) => { SET.jx = v ? 0 : 1; }, hint: '조이스틱을 왼쪽에 둡니다' }),
    setFlag('control', '조이스틱 좌우 반전', catSet, 'jflip'),
    setFlag('control', '한 손 모드', catSet, 'one'),
    setFlag('control', '진동', catSet, 'vib', { when: () => vibrateOk }),
    ...keyActions.map((a) => setKey(T(a[1]), a[0], () => KB, keyLabel, persistSettings)),
    setRow('game', 'choice', '언어', catSet, 'lang', { options: [['ko', '한국어'], ['en', 'English']] }),
    { tab: 'game', type: 'button', label: '촬영 모드', text: '켜기', close: true, when: () => !Versus.on, run: () => setPhoto(true) },
    { tab: 'game', type: 'button', label: '단축키 안내', text: '보기', close: true, when: () => !IS_TOUCH, run: showHelp },
    { tab: 'game', type: 'button', label: '세이브 내보내기', text: '열기', close: true, run: openExport },
    { tab: 'game', type: 'button', label: '세이브 가져오기', text: '열기', close: true, run: openImport },
    { tab: 'game', type: 'button', label: '데이터 초기화', text: '초기화', close: true, run: askReset }
  ]
});
applySettings();
