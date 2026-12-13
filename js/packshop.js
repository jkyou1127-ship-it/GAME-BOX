/* GAME BOX 추가팩 (상점에서 코인으로 구매). 지금은 '어드벤처 팩' 하나, 게임 10종.
 * 추가팩 게임은 모드의 목표(REF)에 넣지 않아서, 사기 전에는 모드에 나오지 않아요.
 * 틀은 js/pack4.js 의 PACK4 엔진을 어렵게 바꿔 쓴다.
 */
(() => {
  const A = window.PACK_API; const P = window.PACK4; if (!A || !P) return;
  const { K, best } = A; const PTS = (b) => `최고 ${b.score}점`;
  const SEC = (b) => `최고 ${(b.score / 10).toFixed(1)}초`;
  const PACK = 'adv1'; const SERIES = '어드벤처 팩';
  const reg = (id, cat, name, desc, tip, fn, fmt = PTS) => {
    A.LIST.push({ id, cat, name, desc, tip, o: true, pack: PACK, series: SERIES, m: true, pc: true });
    MiniGames.register(id, fn, fmt);
  };
  const T = (shape, mode, r, life, gap, hop, help) => ({ shape, mode, r, life, gap, hop, help });
  reg('pkmeteor', 'reflex', '유성우 대피', '쏟아지는 유성우를 피하기. 오래 버틸수록 좋아요', '화면 가운데에서 작게 움직이세요.', P.dodgeGame('pkmeteor', '유성우 대피', { item: '☄️', speed: 380, gap: 260 }), SEC);
  reg('pkthunder', 'reflex', '번개 사냥꾼', '이리저리 튀는 작은 번개를 눌러 잡기. 20초', '번개는 움직이는 방향을 먼저 읽으세요.', P.targets('pkthunder', '번개 사냥꾼', T('⚡', 'moving', 16, 1500, 400, 380, '이리저리 튀는 번개를 눌러 잡으세요.')));
  reg('pkgolden', 'reflex', '황금 사과', '아주 잠깐 나타나는 작은 황금 사과를 누르기. 20초', '눈을 화면 가운데에 두고 시야 끝으로 찾으세요.', P.targets('pkgolden', '황금 사과', T('🍎', 'single', 14, 850, 600, 400, '잠깐 나타나는 황금 사과를 눌러 잡으세요.')));
  reg('pkmines', 'reflex', '지뢰밭 정리', '지뢰(💣)를 피해 보물만 누르기. 20초', '보물과 지뢰를 먼저 구분한 뒤 누르세요.', P.targets('pkmines', '지뢰밭 정리', T('💎', 'decoy', 20, 1100, 420, 400, '나타나는 💎 은 누르고 💣 지뢰는 누르지 마세요 (−3).')));
  reg('pkmaze', 'memory', '기억의 미궁', '16칸이 거꾸로 이어지는 순서 기억 (빠르게)', '소리의 높낮이를 단서로 쓰세요.', P.seqGame('pkmaze', '기억의 미궁', { pads: 16, ms: 240, reverse: true }));
  reg('pkflash', 'reflex', '번쩍 신호 챔피언', '⚡ 에만 반응, 💣 에는 참기. 10번 평균', '💣 이 나올 땐 손가락을 완전히 떼세요.', P.reactGame('pkflash', '번쩍 신호 챔피언', { sym: '⚡', decoy: '💣', mode: 'nogo', rounds: 10, help: '⚡ 이 나타나면 누르고 💣 이 나오면 누르지 마세요 (벌점 +0.3초).' }));
  reg('pkextreme', 'reflex', '극한 위치 찾기', '세 칸 중 켜진 칸을 가장 빨리 누르기. 10번 평균', '세 칸을 한눈에 보세요. 하나씩 보면 늦어요.', P.reactGame('pkextreme', '극한 위치 찾기', { sym: '🎯', decoy: '', mode: 'pos', rounds: 10, help: '세 칸 중 🎯 이 켜진 칸을 누르세요.' }));
  reg('pkdeep', 'reflex', '심해 탐험', '상어를 피해 깊은 바다에서 오래 버티기', '상어는 점점 빨라져요. 침착하게 작은 움직임으로.', P.dodgeGame('pkdeep', '심해 탐험', { item: '🦈', speed: 340, gap: 300 }), SEC);
  reg('pkshower', 'reflex', '별똥별 사냥', '쏟아지는 별똥별을 최대한 많이 잡기. 20초', '화면 가운데를 중심으로 가까운 별부터 잡으세요.', P.targets('pkshower', '별똥별 사냥', T('⭐', 'multi', 16, 1000, 380, 400, '여기저기 떨어지는 별똥별을 최대한 많이 눌러 잡으세요.')));
  reg('pkecho', 'memory', '메아리 기억', '12칸 순서 기억 (빠르게)', '리듬으로 외우면 길게 갈 수 있어요.', P.seqGame('pkecho', '메아리 기억', { pads: 12, ms: 230, reverse: false }));

  window.PACK_GOALS = Object.assign(window.PACK_GOALS || {}, { pkmeteor: [150, 250, 350], pkthunder: [8, 12, 16], pkgolden: [6, 9, 12], pkmines: [8, 12, 16], pkmaze: [3, 5, 7], pkflash: [550, 650, 750], pkextreme: [550, 650, 750], pkdeep: [150, 250, 350], pkshower: [14, 20, 26], pkecho: [4, 6, 8] });
  window.SHOP_PACKS = [
    { id: PACK, name: '어드벤처 팩', price: 300, desc: '유성우 · 번개 · 심해 · 미궁… 더 빠르고 더 어려운 도전 게임 10종이 열려요.', games: ['pkmeteor', 'pkthunder', 'pkgolden', 'pkmines', 'pkmaze', 'pkflash', 'pkextreme', 'pkdeep', 'pkshower', 'pkecho'] },
    { id: 'rpass', name: 'Rhythm Pass', price: 150, desc: '리듬 게임 BGM(Candy Coated Sprint)과 일반 게임 BGM(Final Lap)을 모든 게임에서 골라 들을 수 있어요. 게임 화면의 🎵 로 켜고 끄고 🔀 로 곡을 바꿔요. (패스가 없어도 리듬 게임은 Candy, 다른 게임은 Final Lap 이 기본으로 나와요.)', games: [] },
    { id: 'bgm3', name: 'BGM · Midnight Arcade Run', price: 200, desc: '새 BGM 한 곡이 모든 게임에서 추가돼요. 게임 화면의 🔀 로 곡을 바꿔요.', games: [] },
    { id: 'bgm4', name: 'BGM · Victory Lap', price: 200, desc: '새 BGM 한 곡이 모든 게임에서 추가돼요. 게임 화면의 🔀 로 곡을 바꿔요.', games: [] },
    { id: 'm_marathon', kind: 'mode', name: '모드 · 마라톤', price: 400, desc: '랜덤 게임 10판을 이어서! 처음엔 쉬움, 갈수록 보통 · 어려움 목표예요. 목숨 3개. 마라톤 탭이 열려요.', games: [] },
    { id: 'm_rrush', kind: 'mode', name: '모드 · 리듬 러시', price: 400, desc: '리듬 게임만 끝없이 이어요. 목숨 2개, 4판마다 목표가 올라가요. 리듬 러시 탭이 열려요.', games: [] },
    { id: 'm_packrun', kind: 'mode', name: '모드 · 팩 챌린지', price: 500, desc: '내가 산 추가팩의 게임만 모아 5판 도전해요. 목숨 3개. 팩을 하나 이상 가지고 있어야 해요. 팩 챌린지 탭이 열려요.', games: [] },
    { id: 'm_oneshot', kind: 'mode', name: '모드 · 원 샷', price: 500, desc: '목숨 1개로 끝없이! 보통 목표, 하나라도 놓치면 끝이에요. 원 샷 모드가 열려요.', games: [], store: true },
    { id: 'm_hardonly', kind: 'mode', name: '모드 · 하드 챌린지', price: 600, desc: '어려움 목표로만 5판. 목숨 3개. 하드 챌린지 모드가 열려요.', games: [], store: true },
    { id: 'm_rmaster', kind: 'mode', name: '모드 · 리듬 마스터', price: 600, desc: '리듬 게임 5판을 어려움 목표로. 목숨 2개. 리듬 마스터 모드가 열려요.', games: [], store: true },
    { id: 'm_favrun', kind: 'mode', name: '모드 · 즐겨찾기 런', price: 500, desc: '즐겨찾기한 게임으로 도전해요. 즐겨찾기 3개 이상이 필요해요. 즐겨찾기 런 모드가 열려요.', games: [], store: true },
    { id: 'm_allround', kind: 'mode', name: '모드 · 올라운더', price: 700, desc: '순발 · 리듬 · 기억 · 감각 · 두뇌에서 한 판씩 5판. 올라운더 모드가 열려요.', games: [], store: true },
  ];
})();
