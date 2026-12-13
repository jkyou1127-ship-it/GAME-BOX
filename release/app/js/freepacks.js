/* GAME BOX 기본 게임팩 5개 × 20종 = 100종 (무료). 새싹 · 물방울 · 바람개비 · 반딧불 · 풍선 팩.
 * 과녁 · 피하기 · 기억 · 반응 · 리듬 틀을 테마와 난이도로 나눠 만들었어요. 수학 · 상식 게임은 없어요.
 */
(() => {
  const A = window.PACK_API; const P = window.PACK4; const R = window.RHYTHM_API; if (!A || !P || !R) return;
  const { lanes, timing, dev } = R; const { L3 } = P;
  const PTS = (b) => `최고 ${b.score}점`; const SEC = (b) => `최고 ${(b.score / 10).toFixed(1)}초`;
  const THEMES = [['새싹', '🌱', '🐛'], ['물방울', '💧', '🪨'], ['바람개비', '🍃', '🌪️'], ['반딧불', '✨', '🕷️'], ['풍선', '🎈', '📌']];
  const SL = ['톡톡', '작은 톡톡', '깡충', '통통', '와르르', '소나기', '구별', '가려내기', '살금살금', '피하기', '질주', '폭우', '네 칸', '여섯 칸', '거꾸로', '번쩍', '참기', '둘레길', '레인', '박자'];
  const T = (shape, mode, r, life, gap, hop, help) => ({ shape, mode, r, life, gap, hop, help });
  const TK = ['keep', 'tempo', 'every2', 'every3', 'every4'];
  const tkHelp = { keep: (b) => `박자 4번을 듣고 소리 없이 같은 속도로 8번 이어 쳐요 (${b} BPM).`, tempo: (b) => `${b} BPM 속도로 일정하게 13번 쳐요. 시작은 소리 없이 스스로 잡아요.`, every2: (b) => `박자 소리를 들으며 두 박에 한 번씩만 쳐요 (${b} BPM).`, every3: (b) => `박자 소리를 들으며 세 박에 한 번씩만 쳐요 (${b} BPM).`, every4: (b) => `박자 소리를 들으며 네 박에 한 번씩만 쳐요 (${b} BPM).` };
  THEMES.forEach(([tn, e1, e2], pi) => {
    const series = `기본 팩 ${pi + 1} · ${tn}`; const d = pi;
    const mk = (slot, cat, desc, tip, ref, build, fmt = PTS) => {
      const id = 'f' + L3(pi * 20 + slot); const name = `${tn} ${SL[slot]}`;
      A.add(id, cat, name, desc, tip, ref, build(id, name), fmt, { m: true, pc: true, series });
    };
    const bigR = 24 - d, smallR = 15;
    mk(0, 'reflex', `${e1} 하나씩 나타나요. 20초`, '나타난 자리를 바로 눌러요.', [10, 15, 20], (id, n) => P.targets(id, n, T(e1, 'single', bigR, 1500, 450, 400, `나타나는 ${e1}을 눌러 잡으세요.`)));
    mk(1, 'reflex', `작은 ${e1}을 하나씩. 20초`, '눈을 화면 가운데에 두세요.', [8, 13, 18], (id, n) => P.targets(id, n, T(e1, 'single', smallR, 1100, 480, 400, `작게 나타나는 ${e1}을 눌러 잡으세요.`)));
    mk(2, 'reflex', `깡충깡충 뛰는 ${e1} 잡기. 20초`, '뛰는 방향을 미리 읽으세요.', [9, 13, 17], (id, n) => P.targets(id, n, T(e1, 'moving', bigR, 1800, 420, 480, `뛰어다니는 ${e1}을 눌러 잡으세요.`)));
    mk(3, 'reflex', `빠르게 통통 튀는 ${e1}. 20초`, '속도에 눈을 맞추세요.', [8, 12, 16], (id, n) => P.targets(id, n, T(e1, 'moving', smallR + 2, 1500, 400, 340, `빠르게 튀는 ${e1}을 눌러 잡으세요.`)));
    mk(4, 'reflex', `와르르 나타나는 ${e1} 누르기. 20초`, '가까운 것부터 쓸어 담으세요.', [16, 22, 28], (id, n) => P.targets(id, n, T(e1, 'multi', bigR, 1700, 520, 400, `여기저기 나타나는 ${e1}을 최대한 많이 누르세요.`)));
    mk(5, 'reflex', `소나기처럼 빽빽한 ${e1}. 20초`, '한 번에 쓸어 가는 동선을 만드세요.', [14, 20, 26], (id, n) => P.targets(id, n, T(e1, 'multi', smallR + 3, 1400, 380, 400, `쏟아지는 ${e1}을 최대한 많이 누르세요.`)));
    mk(6, 'reflex', `${e1}만 누르고 💣은 참기. 20초`, '모양을 먼저 보고 누르세요.', [9, 13, 17], (id, n) => P.targets(id, n, T(e1, 'decoy', bigR, 1300, 480, 400, `${e1}은 누르고 💣은 누르지 마세요 (−3).`)));
    mk(7, 'reflex', `빠른 ${e1} 가려내기. 20초`, '실수가 점수를 깎아요. 천천히 정확히.', [8, 12, 16], (id, n) => P.targets(id, n, T(e1, 'decoy', smallR + 2, 1000, 380, 400, `${e1}은 누르고 💣은 누르지 마세요 (−3).`)));
    mk(8, 'reflex', `천천히 내리는 ${e2} 피하기`, '가운데에서 작게 움직이세요.', [150, 250, 350], (id, n) => P.dodgeGame(id, n, { item: e2, speed: 240, gap: 560 }), SEC);
    mk(9, 'reflex', `${e2} 피하기 (보통)`, '벽 쪽으로 몰리지 않게 하세요.', [140, 230, 330], (id, n) => P.dodgeGame(id, n, { item: e2, speed: 320, gap: 440 }), SEC);
    mk(10, 'reflex', `빠르게 떨어지는 ${e2}`, '좌우 끝을 비워 두세요.', [120, 210, 300], (id, n) => P.dodgeGame(id, n, { item: e2, speed: 420, gap: 380 }), SEC);
    mk(11, 'reflex', `쏟아지는 ${e2} 폭우`, '큰 움직임보다 작은 움직임이 좋아요.', [100, 190, 280], (id, n) => P.dodgeGame(id, n, { item: e2, speed: 380, gap: 260 }), SEC);
    mk(12, 'memory', '4칸 순서 기억', '리듬으로 외우세요.', [5, 8, 11], (id, n) => P.seqGame(id, n, { pads: 4, ms: 380, reverse: false }));
    mk(13, 'memory', '6칸 순서 기억', '색을 소리처럼 외우세요.', [4, 7, 10], (id, n) => P.seqGame(id, n, { pads: 6, ms: 340, reverse: false }));
    mk(14, 'memory', '4칸 거꾸로 기억', '마지막부터 거꾸로 눌러요.', [4, 6, 9], (id, n) => P.seqGame(id, n, { pads: 4, ms: 380, reverse: true }));
    mk(15, 'reflex', `${e1} 신호에 번쩍 누르기`, '손가락을 가볍게 올려 두세요.', [560, 660, 760], (id, n) => P.reactGame(id, n, { sym: e1, decoy: '', mode: 'plain', rounds: 5, help: `${e1}이 나타나는 순간 누르세요.` }));
    mk(16, 'reflex', `${e1}은 누르고 ${e2}은 참기`, '나쁜 신호엔 손을 떼세요.', [540, 640, 740], (id, n) => P.reactGame(id, n, { sym: e1, decoy: e2, mode: 'nogo', rounds: 6, help: `${e1}이 나오면 누르고 ${e2}이 나오면 누르지 마세요 (벌점 +0.3초).` }));
    const ln = 3 + (d % 3), g = 520 - d * 15, count = Math.min(40, Math.round(11000 / g));
    const make = (n) => () => { const o = []; let t = 1000, last = -1; for (let i = 0; i < count; i++) { let l; do { l = Math.floor(Math.random() * n); } while (n > 1 && l === last); last = l; o.push({ t, l }); t += g; } return o; };
    mk(17, 'rhythm', `${tn} 둘레길 (${ln}키 레인)`, '판정선 근처를 보세요.', [60, 76, 88], (id, n) => lanes(id, n, ln, make(ln), 1300, `${tn} 노트예요. 레인에 맞는 키를 눌러요.`));
    mk(18, 'rhythm', `${tn} 레인 (${ln + 1}키)`, '손가락마다 레인 하나씩.', [56, 72, 85], (id, n) => lanes(id, n, ln + 1, make(ln + 1), 1150, `${tn} 노트예요. 레인에 맞는 키를 눌러요.`));
    const kind = TK[pi % TK.length], bpm = 80 + pi * 10;
    mk(19, 'rhythm', `${kind === 'tempo' ? '템포 연타' : kind === 'keep' ? '박자 유지' : kind === 'every2' ? '두 박에 한 번' : kind === 'every3' ? '세 박에 한 번' : '네 박에 한 번'} (${bpm}BPM)`, '발로 박을 세면 정확해져요.', [45, 62, 78], (id, n) => timing(id, n, kind, tkHelp[kind](bpm), [bpm, bpm]));
  });
})();
