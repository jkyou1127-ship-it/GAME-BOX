/* GAME BOX 추가팩 2: 코인으로 사는 테마 팩 20종 × 게임 10종 = 200종.
 * 팩마다 테마(별빛 · 바다 …)가 있고, 과녁 · 피하기 · 기억 · 반응 · 리듬 틀을 테마와 난이도로 나눠 만든다.
 * 추가팩 게임은 모드 목표(REF)에 넣지 않고 window.PACK_GOALS 에만 넣는다. 그래서 산 팩의 게임만 '팩 챌린지' 모드에 나와요.
 * 수학 · 상식 게임은 넣지 않는다.
 */
(() => {
  const A = window.PACK_API; const P = window.PACK4; const R = window.RHYTHM_API; if (!A || !P || !R) return;
  const { lanes, timing, dev } = R; const { L3 } = P;
  const PTS = (b) => `최고 ${b.score}점`; const SEC = (b) => `최고 ${(b.score / 10).toFixed(1)}초`;
  const GOALS = (window.PACK_GOALS = window.PACK_GOALS || {});
  const THEMES = [
    ['별빛', '⭐', '🌠'], ['바다', '🐟', '🌊'], ['숲', '🍄', '🍂'], ['화산', '🔥', '🌋'], ['얼음', '❄️', '🧊'],
    ['우주', '🪐', '☄️'], ['사막', '🌵', '🦂'], ['정글', '🍌', '🐍'], ['도시', '🚕', '🚧'], ['구름', '☁️', '🌧️'],
    ['번개', '⚡', '🌩️'], ['보석', '💎', '🪨'], ['꽃밭', '🌸', '🐝'], ['가을', '🍁', '🍃'], ['겨울', '⛄', '🌨️'],
    ['밤하늘', '🌙', '🦇'], ['사탕', '🍬', '🍭'], ['로봇', '🤖', '⚙️'], ['해적', '🏴‍☠️', '🦜'], ['마법', '🪄', '🔮'],
  ];
  const SLOTS = ['콕콕', '번쩍', '소나기', '가려내기', '피하기', '폭풍', '기억', '신호', '레인', '박자'];
  const TK = [['keep', '박자 유지'], ['tempo', '템포 연타'], ['every2', '두 박에 한 번'], ['every3', '세 박에 한 번'], ['every4', '네 박에 한 번'], ['rest', '쉬는 박']];
  const tkHelp = { keep: (b) => `박자 4번을 듣고 소리 없이 같은 속도로 8번 이어 쳐요 (${b} BPM).`, tempo: (b) => `${b} BPM 속도로 일정하게 13번 쳐요. 시작은 소리 없이 스스로 잡아요.`, every2: (b) => `박자 소리를 들으며 두 박에 한 번씩만 쳐요 (${b} BPM).`, every3: (b) => `박자 소리를 들으며 세 박에 한 번씩만 쳐요 (${b} BPM).`, every4: (b) => `박자 소리를 들으며 네 박에 한 번씩만 쳐요 (${b} BPM).`, rest: (b) => `박자 소리 중 빠진 박에 쳐요 (${b} BPM).` };
  const T = (shape, mode, r, life, gap, hop, help) => ({ shape, mode, r, life, gap, hop, help });
  const packs = [];
  const reg = (pack, series, id, cat, name, desc, tip, ref, fn, fmt) => {
    A.LIST.push({ id, cat, name, desc, tip, o: true, pack, series, m: true, pc: true });
    GOALS[id] = ref; MiniGames.register(id, fn, fmt);
  };
  THEMES.forEach(([tn, e1, e2], pi) => {
    const pack = 'tp' + L3(pi); const series = `${tn} 팩`; const d = pi; const ids = [];
    const mk = (slot, cat, desc, tip, ref, build, fmt = PTS) => {
      const id = 'q' + L3(pi * 10 + slot); const name = `${tn} ${SLOTS[slot]}`; ids.push(id);
      reg(pack, series, id, cat, name, desc, tip, ref, build(id, name), fmt);
    };
    const r = Math.max(13, 22 - Math.floor(d / 3));
    mk(0, 'reflex', `${e1} 하나씩 나타나는 과녁 누르기. 20초`, '나타난 자리를 바로 눌러요.', [9, 14, 19], (id, n) => P.targets(id, n, T(e1, 'single', r, 1300 - d * 15, 500, 400, `나타나는 ${e1}을 눌러 잡으세요.`)));
    mk(1, 'reflex', `이리저리 움직이는 ${e1} 잡기. 20초`, '움직이는 방향을 먼저 읽으세요.', [8, 12, 16], (id, n) => P.targets(id, n, T(e1, 'moving', r, 1700 - d * 15, 420, 420 - d * 6, `움직이는 ${e1}을 눌러 잡으세요.`)));
    mk(2, 'reflex', `우수수 쏟아지는 ${e1} 누르기. 20초`, '가까운 것부터 쓸어 담으세요.', [14, 20, 26], (id, n) => P.targets(id, n, T(e1, 'multi', r - 1, 1500, 460 - d * 6, 400, `여기저기 나타나는 ${e1}을 최대한 많이 누르세요.`)));
    mk(3, 'reflex', `${e1}은 누르고 💣은 참기. 20초`, '모양을 먼저 보고 누르세요.', [8, 12, 16], (id, n) => P.targets(id, n, T(e1, 'decoy', r, 1200 - d * 10, 430, 400, `${e1}은 누르고 💣은 누르지 마세요 (−3).`)));
    mk(4, 'reflex', `떨어지는 ${e2}을 피해 오래 버티기`, '가운데에서 작게 움직이세요.', [120, 220, 320], (id, n) => P.dodgeGame(id, n, { item: e2, speed: 300 + d * 10, gap: 460 - d * 6 }), SEC);
    mk(5, 'reflex', `빽빽한 ${e2} 피하기 (빠름)`, '벽 쪽으로 몰리지 않게 가운데를 지키세요.', [110, 200, 290], (id, n) => P.dodgeGame(id, n, { item: e2, speed: 380 + d * 10, gap: 300 - d * 3 }), SEC);
    mk(6, 'memory', `${3 + (d % 3) * 3 + (d > 9 ? 1 : 0)}칸 순서 기억`, '소리와 색을 같이 외우세요.', [4, 6, 8], (id, n) => P.seqGame(id, n, { pads: [4, 6, 9, 12][d % 4], ms: 360 - d * 5, reverse: d % 2 === 1 }));
    mk(7, 'reflex', `${e1} 신호를 보고 누르기 (${d % 2 ? '참기 포함' : '5번'})`, '손가락을 가볍게 올려 두세요.', [560, 660, 760], (id, n) => P.reactGame(id, n, d % 2 ? { sym: e1, decoy: e2, mode: 'nogo', rounds: 6, help: `${e1}이 나오면 누르고 ${e2}이 나오면 누르지 마세요 (벌점 +0.3초).` } : { sym: e1, decoy: '', mode: 'plain', rounds: 5, help: `${e1}이 나타나는 순간 누르세요.` }));
    const ln = 3 + (d % 4), g = 480 - d * 8, count = Math.min(44, Math.round(11000 / g));
    mk(8, 'rhythm', `${ln}개 레인 노트 (${tn} 패턴)`, '판정선 근처를 보세요.', [58, 74, 86], (id, n) => lanes(id, n, ln, () => { const o = []; let t = 1000, last = -1; for (let i = 0; i < count; i++) { let l; do { l = Math.floor(Math.random() * ln); } while (ln > 1 && l === last); last = l; o.push({ t, l }); t += g; } return o; }, 1250 - d * 12, `${tn} 노트예요. 레인에 맞는 키를 눌러요.`));
    const [kind, kn] = TK[d % TK.length]; const bpm = 70 + d * 5;
    mk(9, 'rhythm', `${kn} (${bpm}BPM)`, '발로 박을 세면서 하면 정확해져요.', [45, 62, 78], (id, n) => timing(id, n, kind, tkHelp[kind](bpm), [bpm, bpm]));
    packs.push({ id: pack, name: series, price: 200 + d * 15, desc: `${tn} 테마 게임 10종: 과녁 4 · 피하기 2 · 기억 · 반응 · 리듬 2. 난이도는 ${d < 7 ? '무난' : d < 14 ? '조금 어려움' : '어려움'}해요.`, games: ids });
  });
  window.SHOP_PACKS = (window.SHOP_PACKS || []).concat(packs);
})();
