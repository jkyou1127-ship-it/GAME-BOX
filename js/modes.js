/* GAME BOX 모드: 스테이지(차례로 깨기) · 미션(오늘의 과제) · 아케이드(랜덤 5판, 목숨 3개).
 * 게임은 그대로 두고, 판이 끝날 때 MiniGames.onResult 로 받은 점수가 목표를 넘었는지만 본다. 진행은 이 기기에 저장한다. */
const Modes = (() => {
  const KEY = 'moum.modes';
  /* 목표 점수 [쉬움, 보통, 어려움]. low: 낮을수록 좋음. 게임마다 점수 단위가 달라서 하나씩 정했다 */
  const REF = {
    react: { low: 1, t: [450, 350, 280], u: 'ms' }, color: { low: 1, t: [30000, 24000, 19000], u: 'ms' }, schulte: { low: 1, t: [60000, 40000, 28000], u: 'ms' },
    tap: { t: [30, 45, 60], u: '번' }, stop: { t: [3, 6, 10], u: '번' }, copy: { t: [150, 280, 400], u: '점' }, trill: { t: [30, 45, 60], u: '타' },
    hold: { t: [150, 280, 400], u: '점' }, speed: { t: [300, 500, 700], u: '점' }, circle: { t: [50, 70, 85], u: '%' }, knob: { t: [30, 50, 70], u: '%' },
    pitch: { t: [4, 8, 14], u: '번' }, simon: { t: [3, 6, 9], u: '점' }, bpm: { t: [40, 60, 80], u: '점' }, flick: { t: [8, 16, 24], u: '점' },
    aim: { t: [8, 14, 20], u: '개' }, dodge: { t: [100, 250, 450], u: '점' }, keys: { t: [10, 18, 26], u: '개' }, pmatch: { t: [30, 50, 70], u: '점' },
    ticks: { t: [800, 900, 960], u: '점' }, mathrush: { t: [5, 10, 15], u: '점' },
  };
  const NAME = {}; // id → 이름 (app.js 가 채운다)
  const TIER = ['쉬움', '보통', '어려움'];
  const meets = (g, score, tier) => (REF[g].low ? score <= REF[g].t[tier] : score >= REF[g].t[tier]);
  const goalText = (g, tier) => `${REF[g].low ? '' : ''}${REF[g].t[tier]}${REF[g].u} ${REF[g].low ? '이하' : '이상'}`;
  const STAGES = ['react', 'tap', 'stop', 'copy', 'aim', 'keys', 'bpm', 'schulte', 'dodge', 'mathrush', 'simon', 'flick']
    .map((g, i) => ({ g, tier: Math.min(2, Math.floor(i / 4)) }));

  let st = { stage: 0, arcadeBest: 0, day: '', missions: [], streak: 0, lastDone: '' };
  try { st = Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* 기본값 */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* 무시 */ } };

  /* 오늘의 미션 3개: 날짜로 정해져서 하루 동안 같다 */
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  function seeded(seed) { let h = 0; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0; return () => { h = (h * 1664525 + 1013904223) >>> 0; return h / 4294967296; }; }
  function missionsOf(day) {
    const ids = Object.keys(REF), r = seeded(day), out = [];
    while (out.length < 3) { const g = ids[Math.floor(r() * ids.length)]; if (!out.some((m) => m.g === g)) out.push({ g, tier: out.length === 0 ? 0 : out.length === 1 ? 1 : 2 }); }
    return out;
  }
  function ensureDay() {
    const d = today();
    if (st.day !== d) { st.day = d; st.missions = missionsOf(d).map((m) => ({ ...m, done: false })); save(); }
  }
  ensureDay();

  /* 지금 하고 있는 판: { mode, game, tier, ... } */
  let sess = null, arc = null, onChange = () => {};
  function startStage(i) {
    if (i > st.stage) return;
    sess = { mode: 'stage', i, g: STAGES[i].g, tier: STAGES[i].tier }; MiniGames.open(sess.g);
  }
  function startMission(i) { ensureDay(); const m = st.missions[i]; if (!m || m.done) return; sess = { mode: 'mission', i, g: m.g, tier: m.tier }; MiniGames.open(m.g); }
  function startArcade() {
    const ids = Object.keys(REF).sort(() => Math.random() - 0.5).slice(0, 5);
    arc = { games: ids, n: 0, lives: 3, points: 0, log: [], over: false };
    nextArcade();
  }
  function nextArcade() {
    if (!arc || arc.over) return;
    if (arc.n >= arc.games.length || arc.lives <= 0) { arc.over = true; if (arc.points > st.arcadeBest) { st.arcadeBest = arc.points; arc.newBest = true; save(); } onChange(); return; }
    sess = { mode: 'arcade', g: arc.games[arc.n], tier: 0 }; MiniGames.open(sess.g);
  }
  MiniGames.onResult((id, score) => {
    if (!sess || sess.g !== id) return;
    const s = sess; sess = null;
    const ok = meets(id, score, s.tier);
    let msg;
    if (s.mode === 'stage') {
      if (ok) { if (s.i === st.stage && st.stage < STAGES.length) st.stage++; save(); msg = `스테이지 ${s.i + 1} 클리어!`; } else msg = `아쉬워요. 목표 ${goalText(id, s.tier)}`;
    } else if (s.mode === 'mission') {
      if (ok) { st.missions[s.i].done = true; if (st.missions.every((m) => m.done) && st.lastDone !== st.day) { st.streak = (st.lastDone === prevDay(st.day) ? st.streak : 0) + 1; st.lastDone = st.day; } save(); msg = '미션 완료!'; } else msg = `아쉬워요. 목표 ${goalText(id, s.tier)}`;
    } else {
      let lvl = -1; for (let t = 2; t >= 0; t--) if (meets(id, score, t)) { lvl = t; break; }
      if (lvl >= 0) { arc.points += (lvl + 1) * 100; msg = `+${(lvl + 1) * 100}점 (${TIER[lvl]} 목표 달성)`; } else { arc.lives--; msg = `목표 ${goalText(id, 0)} 실패 · 목숨 -1`; }
      arc.log.push({ g: id, lvl }); arc.n++;
    }
    onChange(msg);
    setTimeout(() => { if (document.body.classList.contains('mg-open')) MiniGames.close(); onChange(); }, 1600);
  });
  function prevDay(day) { const [y, m, d] = day.split('-').map(Number); const t = new Date(y, m - 1, d - 1); return `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`; }
  const cancel = () => { sess = null; };
  return { STAGES, NAME, TIER, goalText, get st() { return st; }, get arc() { return arc; }, startStage, startMission, startArcade, nextArcade, cancel, ensureDay, onChange(fn) { onChange = fn; }, resetArcade() { arc = null; } };
})();
