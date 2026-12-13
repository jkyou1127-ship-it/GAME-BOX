/* GAME BOX 게임팩 5개 × 100종 = 500종: 무료 3팩(과일 · 동물 · 탈것) + 유료 2팩(보물 · 전설, 상점에서 코인으로).
 * 과녁 · 피하기 · 기억 · 반응 · 리듬 틀을 소재 · 크기 · 속도로 나눈 변형이에요. 수학 · 상식 게임은 없어요.
 * 팩 하나 = 과녁 36 · 피하기 18 · 기억 12 · 반응 12 · 레인 14 · 박자 8.
 */
(() => {
  const A = window.PACK_API; const P = window.PACK4; const R = window.RHYTHM_API; if (!A || !P || !R) return;
  const { lanes, timing } = R; const { L3 } = P;
  const PTS = (b) => `최고 ${b.score}점`; const SEC = (b) => `최고 ${(b.score / 10).toFixed(1)}초`;
  const GOALS = (window.PACK_GOALS = window.PACK_GOALS || {});
  const PACKS = [
    { key: 'g6', name: '기본 팩 6 · 과일', free: true, bad: '🐛', items: [['사과', '🍎'], ['딸기', '🍓'], ['포도', '🍇'], ['수박', '🍉'], ['레몬', '🍋'], ['복숭아', '🍑']] },
    { key: 'g7', name: '기본 팩 7 · 동물', free: true, bad: '🪤', items: [['고양이', '🐱'], ['강아지', '🐶'], ['토끼', '🐰'], ['판다', '🐼'], ['오리', '🦆'], ['여우', '🦊']] },
    { key: 'g8', name: '기본 팩 8 · 탈것', free: true, bad: '🚧', items: [['자동차', '🚗'], ['버스', '🚌'], ['기차', '🚆'], ['비행기', '✈️'], ['로켓', '🚀'], ['돛단배', '⛵']] },
    { key: 'g9', name: '보물 팩', free: false, price: 600, bad: '💣', items: [['금화', '🪙'], ['열쇠', '🗝️'], ['왕관', '👑'], ['반지', '💍'], ['보물지도', '🗺️'], ['선물상자', '🎁']] },
    { key: 'ga', name: '전설 팩', free: false, price: 800, bad: '☠️', items: [['용', '🐉'], ['유니콘', '🦄'], ['마법검', '⚔️'], ['방패', '🛡️'], ['성', '🏰'], ['마법봉', '🪄']] },
  ];
  const TK = [['keep', '박자 유지'], ['tempo', '템포 연타'], ['every2', '두 박에 한 번'], ['every3', '세 박에 한 번'], ['every4', '네 박에 한 번'], ['rest', '쉬는 박']];
  const tkHelp = { keep: (b) => `박자 4번을 듣고 소리 없이 같은 속도로 8번 이어 쳐요 (${b} BPM).`, tempo: (b) => `${b} BPM 속도로 일정하게 13번 쳐요. 시작은 소리 없이 스스로 잡아요.`, every2: (b) => `박자 소리를 들으며 두 박에 한 번씩만 쳐요 (${b} BPM).`, every3: (b) => `박자 소리를 들으며 세 박에 한 번씩만 쳐요 (${b} BPM).`, every4: (b) => `박자 소리를 들으며 네 박에 한 번씩만 쳐요 (${b} BPM).`, rest: (b) => `박자 소리 중 빠진 박에 쳐요 (${b} BPM).` };
  const T = (shape, mode, r, life, gap, hop, help) => ({ shape, mode, r, life, gap, hop, help });
  const shopPacks = []; let gi = 0;
  PACKS.forEach((pk, pi) => {
    const hard = pk.free ? 0 : 1; const ids = [];
    const mk = (cat, name, desc, tip, ref, build, fmt = PTS) => {
      const id = 'g' + L3(gi++); ids.push(id); const fn = build(id, name);
      if (pk.free) A.add(id, cat, name, desc, tip, ref, fn, fmt, { m: true, pc: true, series: pk.name });
      else { A.LIST.push({ id, cat, name, desc, tip, o: true, pack: pk.key, series: pk.name, m: true, pc: true }); GOALS[id] = ref; MiniGames.register(id, fn, fmt); }
    };
    // 과녁 36: 소재 6 × (하나씩 · 튀는 · 와르르) × (큰 · 작은)
    pk.items.forEach(([nm, e]) => {
      [['큰', 24 - hard * 2, 0], ['작은', 15 - hard, 1]].forEach(([sz, r, s]) => {
        mk('reflex', `${nm} 잡기 · ${sz} 하나씩`, `${e} 하나씩 나타나요. 20초`, '나타난 자리를 바로 눌러요.', s ? [8, 13, 18] : [10, 15, 20], (id, n) => P.targets(id, n, T(e, 'single', r, s ? 1100 : 1500, 470, 400, `나타나는 ${e}을 눌러 잡으세요.`)));
        mk('reflex', `${nm} 잡기 · ${sz} 튀는`, `이리저리 튀는 ${e} 잡기. 20초`, '튀는 방향을 먼저 읽으세요.', s ? [7, 11, 15] : [8, 12, 16], (id, n) => P.targets(id, n, T(e, 'moving', r, s ? 1500 : 1800, 420, s ? 360 : 480, `움직이는 ${e}을 눌러 잡으세요.`)));
        mk('reflex', `${nm} 잡기 · ${sz} 와르르`, `쏟아지는 ${e} 누르기. 20초`, '가까운 것부터 쓸어 담으세요.', s ? [14, 20, 26] : [16, 22, 28], (id, n) => P.targets(id, n, T(e, 'multi', r, s ? 1400 : 1700, s ? 380 : 520, 400, `나타나는 ${e}을 최대한 많이 누르세요.`)));
      });
    });
    // 피하기 18: 소재 6 × 속도 3
    pk.items.forEach(([nm, e]) => {
      [['느림', 240, 560, [150, 250, 350]], ['보통', 330, 420, [130, 220, 320]], ['빠름', 430, 330, [110, 200, 290]]].forEach(([sn, sp, gp, ref]) => {
        mk('reflex', `${nm} 피하기 · ${sn}`, `떨어지는 ${e}을 피해 오래 버티기 (${sn})`, '가운데에서 작게 움직이세요.', ref, (id, n) => P.dodgeGame(id, n, { item: e, speed: sp + hard * 25, gap: gp - hard * 20 }), SEC);
      });
    });
    // 기억 12: 칸 수 3 × 거꾸로 2 × 속도 2
    [4, 6, 9].forEach((pads) => [false, true].forEach((rev) => [['보통', 400], ['빠름', 280]].forEach(([sn, ms]) => {
      const b = pads === 4 ? 5 : pads === 6 ? 4 : 3; const nm = `${pk.name.split(' · ')[1] || pk.name.replace(' 팩', '')} ${pads}칸 ${rev ? '거꾸로 ' : ''}기억 · ${sn}`;
      mk('memory', nm, `${pads}칸 ${rev ? '거꾸로 ' : ''}순서 기억 (${sn})`, '리듬으로 외우세요.', [b + (rev ? 0 : 1), b + 3 + (rev ? 0 : 1), b + 6 + (rev ? 0 : 1)].map((x) => x - 1), (id, n) => P.seqGame(id, n, { pads, ms: ms - hard * 30, reverse: rev }));
    })));
    // 반응 12: 소재 6 × (기본 · 참기)
    pk.items.forEach(([nm, e]) => {
      mk('reflex', `${nm} 반응 · 기본`, `${e}이 나타나는 순간 누르기. 5번 평균`, '손가락을 가볍게 올려 두세요.', [560, 660, 760], (id, n) => P.reactGame(id, n, { sym: e, decoy: '', mode: 'plain', rounds: 5, help: `${e}이 나타나는 순간 누르세요.` }));
      mk('reflex', `${nm} 반응 · 참기`, `${e}만 누르고 ${pk.bad}은 참기. 6번 평균`, '나쁜 신호엔 손을 떼세요.', [540, 640, 740], (id, n) => P.reactGame(id, n, { sym: e, decoy: pk.bad, mode: 'nogo', rounds: 6, help: `${e}이 나오면 누르고 ${pk.bad}이 나오면 누르지 마세요 (벌점 +0.3초).` }));
    });
    // 레인 14: 키 6종(2·3·4·5·6·8) × 속도 2 + 초고속 2
    const tn = pk.name.split(' · ')[1] || pk.name.replace(' 팩', '');
    const lane = (n, sn, g, fall, ref) => {
      const count = Math.min(44, Math.round(11000 / g));
      mk('rhythm', `${tn} ${n}키 레인 · ${sn}`, `${n}개 레인 노트 (${sn})`, '판정선 근처를 보세요.', ref, (id, nm) => lanes(id, nm, n, () => { const o = []; let t = 1000, last = -1; for (let i = 0; i < count; i++) { let l; do { l = Math.floor(Math.random() * n); } while (n > 1 && l === last); last = l; o.push({ t, l }); t += g; } return o; }, fall, `${tn} 노트예요. 레인에 맞는 키를 눌러요.`));
    };
    [2, 3, 4, 5, 6, 8].forEach((n) => { lane(n, '보통', 420 - hard * 20, 1100, [60, 76, 88]); lane(n, '빠름', 300 - hard * 20, 820, [54, 70, 84]); });
    lane(4, '초고속', 230 - hard * 15, 640, [48, 64, 80]); lane(6, '초고속', 230 - hard * 15, 640, [46, 62, 78]);
    // 박자 8: 종류 6 + 2
    const tm = (kind, kn, bpm) => mk('rhythm', `${tn} ${kn} ${bpm}BPM`, `${kn} (${bpm}BPM)`, '발로 박을 세면 정확해져요.', [45, 62, 78], (id, n) => timing(id, n, kind, tkHelp[kind](bpm), [bpm, bpm]));
    TK.forEach(([k, kn], i) => tm(k, kn, 80 + pi * 8 + i * 4)); tm('keep', '박자 유지', 150 + pi * 4); tm('tempo', '템포 연타', 170 + pi * 3);
    if (!pk.free) shopPacks.push({ id: pk.key, name: pk.name, price: pk.price, desc: `${tn} 테마 게임 100종 (과녁 36 · 피하기 18 · 기억 12 · 반응 12 · 레인 14 · 박자 8). 새 상점 아이템이에요!`, games: ids, store: true });
  });
  window.SHOP_PACKS = (window.SHOP_PACKS || []).concat(shopPacks);
})();
