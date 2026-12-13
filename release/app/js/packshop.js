/* GAME BOX 추가팩 (상점에서 코인으로 구매): 리듬 패턴 팩 — 새 규칙의 리듬 게임 10종.
 * 같은 게임을 속도만 바꿔 늘리지 않고, 패턴(규칙)이 다른 것만 넣었어요. 난이도(쉬움 · 보통 · 어려움)는 게임 안에서 골라요.
 * 추가팩 게임은 모드 목표(REF)에 넣지 않고 window.PACK_GOALS 에만 넣어서, 산 팩의 게임만 '팩 챌린지' 모드에 나와요.
 */
(() => {
  const A = window.PACK_API; const R = window.RHYTHM_API; if (!A || !R) return;
  const { ri, shuffle } = A; const { lanes, seq, dev, PTS, GAP } = R;
  const PACK = 'pat1'; const SERIES = '리듬 패턴 팩';
  const GOALS = (window.PACK_GOALS = window.PACK_GOALS || {});
  const rnd = (n) => ri(n);
  const reg = (id, name, desc, tip, ref, n, make, fall, help) => {
    A.LIST.push({ id, cat: 'rhythm', name, desc, tip, o: true, pack: PACK, series: SERIES, ...dev, diff: true });
    GOALS[id] = ref; const fn = lanes(id, name, n, make, fall, help);
    MiniGames.register(id, fn, PTS); MiniGames.register(id + 'ez', fn, PTS); MiniGames.register(id + 'hd', fn, PTS);
  };
  const g = (base, lv) => Math.round(base * GAP[lv]);
  const REFH = [45, 62, 78];
  reg('rskip', '건너뛰기 노트', '한 칸씩 건너뛰며 내려오는 노트 (D F J K)', '인접한 손가락을 건너뛰는 이동에 익숙해지세요.', REFH, 4, (lv) => seq(4, 30, g(380, lv), (i) => [[0, 2, 1, 3, 0, 3][i % 6]]), 1050, '건너뛰는 패턴의 노트 30개.');
  reg('rmirror', '대칭 노트', '양끝 둘 또는 안쪽 둘이 동시에 내려오는 노트 (D F J K)', '두 손의 같은 손가락(검지끼리, 새끼끼리)을 함께 내리세요.', [46, 62, 78], 4, (lv) => seq(4, 20, g(560, lv), (i) => (rnd(2) ? [0, 3] : [1, 2])), 1150, '좌우 대칭으로 동시에 내려와요.');
  reg('rtrill', '트릴 노트', '두 레인을 번갈아 빠르게 치다가 다음 두 레인으로 넘어가기 (D F J K)', '손가락 두 개를 흔들듯이 치세요. 넘어가는 순간만 눈으로 보세요.', REFH, 4, (lv) => seq(4, 40, g(280, lv), (i) => [(Math.floor(i / 8) * 2) % 4 + (i % 2)]), 950, '두 레인을 번갈아 치는 트릴이에요.');
  reg('rzigzag', '지그재그 노트', '바깥 안쪽을 건너뛰며 오가는 노트 (D F J K)', '한 칸씩 건너뛰는 손가락 이동에 익숙해지세요.', REFH, 4, (lv) => seq(4, 32, g(360, lv), (i) => [[0, 2, 1, 3][i % 4]]), 1000, '건너뛰는 패턴의 노트 32개.');
  reg('rinout', '안팎 노트', '바깥에서 안쪽으로 모이는 노트 (D F J K)', '두 손을 동시에 쓰는 느낌으로, 바깥 → 안쪽 순서를 외우세요.', REFH, 4, (lv) => seq(4, 32, g(360, lv), (i) => [[0, 3, 1, 2][i % 4]]), 1000, '바깥에서 안쪽으로 모이는 노트 32개.');
  reg('rburst', '3연타 노트', '같은 레인 노트가 세 번 연달아 내려오기 (D F J K)', '세 번을 한 덩어리로 느끼고 다음 레인으로 넘어가세요.', REFH, 4, (lv) => { const o = []; let t = 1000; const gp = g(430, lv); for (let b = 0; b < 9; b++) { const l = rnd(4); for (let k = 0; k < 3; k++) { o.push({ t, l }); t += Math.round(gp * 0.45); } t += gp; } return o; }, 1000, '같은 레인이 세 번씩 내려와요.');
  reg('rstream', '연타 스트림', '한 레인에서 네 번 연타 후 옆 레인으로 (D F J K)', '손가락을 빠르게 두드리고 다음 줄로 넘어가요.', [42, 60, 76], 4, (lv) => seq(4, 40, g(260, lv), (i) => [Math.floor(i / 4) % 4]), 900, '한 레인 네 번 연타가 이어져요.');
  reg('roffnote', '엇박 노트', '길고 짧은 간격이 번갈아 나오는 노트 (D F J K)', '"따-단 따-단" 하는 불규칙한 박을 입으로 따라 해 보세요.', REFH, 4, (lv) => { const o = []; let t = 1000; const gp = g(400, lv); for (let i = 0; i < 28; i++) { o.push({ t, l: rnd(4) }); t += Math.round(gp * (i % 2 ? 0.55 : 1.25)); } return o; }, 1050, '간격이 길고 짧게 번갈아 나와요.');
  reg('rtriplet', '셋잇단 노트', '한 박을 셋으로 쪼갠 노트 (D F J K)', '"하나-둘-셋" 하고 세 번이 한 박이에요.', [42, 60, 76], 4, (lv) => { const o = []; let t = 1000; const gp = g(660, lv); for (let b = 0; b < 10; b++) { for (let k = 0; k < 3; k++) o.push({ t: t + Math.round((gp / 3) * k), l: rnd(4) }); t += gp; } return o; }, 1000, '세 개씩 묶여 내려와요.');
  reg('rvary', '변속 노트', '간격이 제멋대로 바뀌는 노트 (D F J K)', '박자 대신 내려오는 노트를 보고 반응하세요.', REFH, 4, (lv) => { const o = []; let t = 1000; const gp = g(400, lv); for (let i = 0; i < 30; i++) { o.push({ t, l: rnd(4) }); t += Math.round(gp * (0.6 + Math.random() * 0.9)); } return o; }, 1050, '간격이 계속 바뀌는 노트 30개.');
  const ids = ['rskip', 'rmirror', 'rtrill', 'rzigzag', 'rinout', 'rburst', 'rstream', 'roffnote', 'rtriplet', 'rvary'];
  window.SHOP_PACKS = [
    { id: PACK, name: SERIES, price: 300, desc: '새 규칙의 리듬 게임 10종: 5키 · 8키 · 트릴 · 지그재그 · 안팎 · 3연타 · 연타 스트림 · 엇박 · 셋잇단 · 변속. 난이도는 게임 안에서 골라요.', games: ids, store: true },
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
