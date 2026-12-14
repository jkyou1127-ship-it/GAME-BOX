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
    ticks: { t: [800, 900, 960], u: '점' },
  };
  // 게임 팩(js/pack.js)의 목표 점수. 낮을수록 좋은 것은 ms 로 표시
  const PACK_LOW = window.PACK_LOW || [];
  for (const [id, t] of Object.entries(window.PACK_REF || {})) REF[id] = PACK_LOW.includes(id) ? { low: 1, t, u: 'ms' } : { t, u: t[2] > 100 ? '점' : '점' };
  const NAME = {}; // id → 이름 (app.js 가 채운다)
  const TIER = ['쉬움', '보통', '어려움'];
  // 추가팩 게임은 REF 대신 PACK_GOALS(점수 기준, 높을수록 좋음)를 써요
  const refOf = (g) => REF[g] || (window.PACK_GOALS && window.PACK_GOALS[g] ? { t: window.PACK_GOALS[g], u: '점' } : { t: [1e9, 1e9, 1e9], u: '점' });
  const meets = (g, score, tier) => { const r = refOf(g); return r.low ? score <= r.t[tier] : score >= r.t[tier]; };
  const goalText = (g, tier) => { const r = refOf(g); return `${r.t[tier]}${r.u} ${r.low ? '이하' : '이상'}`; };
  const STAGES = ['react', 'tap', 'stop', 'copy', 'aim', 'keys', 'bpm', 'schulte', 'dodge', 'trill', 'simon', 'flick']
    .map((g, i) => ({ g, tier: Math.min(2, Math.floor(i / 4)) }));

  let st = { runBest: {}, bossDay: '', bossWins: 0, courseBest: 0, taBest: 0, survBest: 0, special: [], stage: 0, arcadeBest: 0, day: '', missions: [], streak: 0, lastDone: '' };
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
  /* 특수 미션(기믹): 연속 · 첫 판 · 올라운더 · 퍼펙트 중 날짜마다 3개 */
  const GIMMICKS = {
    streak: { name: '연속 도전', text: (m) => `${NAME[m.g] || m.g} 보통 목표를 3판 연속 넘기기 (한 번이라도 못 넘기면 처음부터)`, need: 3 },
    first: { name: '첫 판 승부', text: (m) => `${NAME[m.g] || m.g} 오늘 첫 판에서 어려움 목표 넘기기 (한 번뿐이에요)` },
    all3: { name: '올라운더', text: () => '리듬 · 순발 · 감각 게임을 하나씩, 각각 쉬움 목표 넘기기', cats: ['rhythm', 'reflex', 'sense'] },
    two: { name: '더블 클리어', text: () => '서로 다른 게임 2개를 보통 목표로 연달아 넘기기 (중간에 실패하면 처음부터)', need: 2 },
  };
  function specialsOf(day) {
    const ids = Object.keys(REF), kinds = Object.keys(GIMMICKS), r = seeded('x' + day), out = [];
    while (out.length < 3) {
      const k = kinds[Math.floor(r() * kinds.length)]; if (out.some((m) => m.k === k)) continue;
      out.push({ k, g: ids[Math.floor(r() * ids.length)], n: 0, seen: [], done: false, failed: false });
    }
    return out;
  }
  function ensureDay() {
    const d = today();
    if (st.day !== d) { st.day = d; st.missions = missionsOf(d).map((m) => ({ ...m, done: false })); st.special = specialsOf(d); save(); }
    if (!st.special || !st.special.length) { st.special = specialsOf(d); save(); }
  }
  /* 아무 판이 끝날 때마다 특수 미션을 갱신한다 (모드를 따로 켜지 않아도 돼요) */
  function trackSpecial(id, score) {
    ensureDay();
    st.special.forEach((m) => {
      if (m.done || m.failed) return;
      const gm = GIMMICKS[m.k];
      if (m.k === 'streak' && id === m.g) { if (meets(id, score, 1)) { if (++m.n >= gm.need) m.done = true; } else m.n = 0; }
      else if (m.k === 'first' && id === m.g) { if (meets(id, score, 2)) m.done = true; else m.failed = true; }
      else if (m.k === 'all3') { const c = Modes.cat(id); if (c && !m.seen.includes(c) && meets(id, score, 0)) m.seen.push(c); if (m.seen.length >= 3) m.done = true; }
      else if (m.k === 'two') { if (meets(id, score, 1)) { if (!m.seen.includes(id)) m.seen.push(id); m.n = m.seen.length; if (m.n >= gm.need) m.done = true; } else { m.seen = []; m.n = 0; } }
    });
    save();
  }
  ensureDay();

  /* 지금 하고 있는 판: { mode, game, tier, ... } */
  let last = null; // 마지막 판이 모드 판이었으면 { mode, ok, msg }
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
  /* 서바이벌: 목숨 1개. 랜덤 게임을 이어서 깨는 만큼 점수. 3판마다 목표가 한 단계 어려워진다 */
  let surv = null;
  function startSurvival() { surv = { n: 0, tier: 0, over: false, log: [], last: '' }; nextSurvival(); }
  function nextSurvival() {
    if (!surv || surv.over) return;
    const ids = Object.keys(REF); let g; do { g = ids[Math.floor(Math.random() * ids.length)]; } while (surv.log.length && surv.log[surv.log.length - 1].g === g);
    surv.cur = g; sess = { mode: 'survival', g, tier: surv.tier }; MiniGames.open(g);
  }
  function nextArcade() {
    if (!arc || arc.over) return;
    if (arc.n >= arc.games.length || arc.lives <= 0) { arc.over = true; if (arc.points > st.arcadeBest) { st.arcadeBest = arc.points; arc.newBest = true; save(); } coin(Math.round(arc.points / 20), '아케이드'); onChange(); return; }
    sess = { mode: 'arcade', g: arc.games[arc.n], tier: 0 }; MiniGames.open(sess.g);
  }
  /* 코인: 상점(js/shop.js)이 있으면 모드를 끝낼 때 코인을 준다 */
  const coin = (n, why) => { if (n > 0 && window.Shop) window.Shop.add(n, why); };
  /* 보스전: 오늘의 보스 3판을 어려움 목표로 연속 클리어. 목숨 1개. 하루에 한 번 보상 */
  let boss = null;
  function startBoss() {
    const r = seeded('boss' + today()); const ids = Object.keys(REF), games = [];
    while (games.length < 3) { const g = ids[Math.floor(r() * ids.length)]; if (!games.includes(g)) games.push(g); }
    boss = { games, n: 0, over: false, won: false, log: [] }; nextBoss();
  }
  function nextBoss() { if (!boss || boss.over) return; sess = { mode: 'boss', g: boss.games[boss.n], tier: 2 }; MiniGames.open(sess.g); }
  /* 리듬 코스: 리듬 게임 5판을 보통 목표로 이어서. 목숨 2개 */
  let course = null;
  function startCourse() {
    const ids = Object.keys(REF).filter((g) => Modes.cat(g) === 'rhythm').sort(() => Math.random() - 0.5).slice(0, 5);
    course = { games: ids, n: 0, lives: 2, points: 0, log: [], over: false }; nextCourse();
  }
  function nextCourse() {
    if (!course || course.over) return;
    if (course.n >= course.games.length || course.lives <= 0) { course.over = true; if (course.points > st.courseBest) { st.courseBest = course.points; course.newBest = true; save(); } coin(Math.round(course.points / 8), '리듬 코스'); onChange(); return; }
    sess = { mode: 'course', g: course.games[course.n], tier: 1 }; MiniGames.open(sess.g);
  }
  /* 타임 어택: 5분 안에 랜덤 게임을 쉬움 목표로 최대한 많이 클리어. 실패해도 다음 게임으로 */
  let ta = null; const TA_SEC = 300;
  function startTA() { ta = { end: Date.now() + TA_SEC * 1000, n: 0, tries: 0, over: false, log: [] }; nextTA(); }
  function nextTA() {
    if (!ta || ta.over) return;
    if (Date.now() >= ta.end) { endTA(); return; }
    const ids = Object.keys(REF); let g; do { g = ids[Math.floor(Math.random() * ids.length)]; } while (ta.log.length && ta.log[ta.log.length - 1].g === g);
    ta.cur = g; sess = { mode: 'timeattack', g, tier: 0 }; MiniGames.open(g);
  }
  function endTA() { ta.over = true; if (ta.n > st.taBest) { st.taBest = ta.n; ta.newBest = true; save(); } coin(ta.n * 10, '타임 어택'); onChange(); }
  /* 코인으로 여는 모드 3개: 마라톤 · 리듬 러시 · 팩 챌린지. 상점에서 모드를 사야 열려요 */
  const owned = (id) => !!(window.Shop && window.Shop.owned(id));
  const packGames = () => (window.PACK_LIST || []).filter((g) => g.pack && owned(g.pack) && window.PACK_GOALS && window.PACK_GOALS[g.id]).map((g) => g.id);
  const playable = (g) => { if (!(REF[g] || (window.PACK_GOALS && window.PACK_GOALS[g]))) return false; const L = (window.PACK_LIST || []).find((x) => x.id === g); return !(L && L.pack && !owned(L.pack)); };
  const inCat = (k) => Object.keys(REF).filter((g) => Modes.cat(g) === k);
  const pickN = (arr, n) => arr.slice().sort(() => Math.random() - 0.5).slice(0, n);
  const T3 = (r) => (r.n < 3 ? 0 : r.n < 7 ? 1 : 2);
  /* req: 상점에서 사야 열리는 항목 id (없으면 무료). fixed: 시작할 때 판 목록을 정함 */
  const RUNS = {
    marathon: { name: '마라톤', desc: '랜덤 게임 10판을 이어서! 처음엔 쉬움, 갈수록 보통 · 어려움 목표예요. 목숨 3개.', lives: 3, total: 10, pool: () => Object.keys(REF), tier: T3, coin: 15, req: 'm_marathon' },
    rrush: { name: '리듬 러시', desc: '리듬 게임만 끝없이! 4판마다 목표가 올라가요. 목숨 2개.', lives: 2, total: 0, pool: () => inCat('rhythm'), tier: (r) => Math.min(2, Math.floor(r.n / 4)), coin: 12, req: 'm_rrush' },
    packrun: { name: '팩 챌린지', desc: '내가 산 추가팩의 게임만 5판 도전해요. 보통 목표, 목숨 3개.', lives: 3, total: 5, pool: packGames, tier: () => 1, coin: 12, req: 'm_packrun' },
    // 무료 5개
    reactrush: { name: '반응 러시', desc: '순발력 게임 8판. 쉬움에서 시작해 갈수록 올라가요. 목숨 3개.', lives: 3, total: 8, pool: () => inCat('reflex'), tier: (r) => (r.n < 3 ? 0 : r.n < 6 ? 1 : 2), coin: 14 },
    memcourse: { name: '기억 코스', desc: '기억 게임 5판, 보통 목표. 목숨 2개.', lives: 2, total: 5, pool: () => inCat('memory'), tier: () => 1, coin: 12 },
    sensemaster: { name: '감각 마스터', desc: '감각 게임 5판, 쉬움 → 보통. 목숨 3개.', lives: 3, total: 5, pool: () => inCat('sense'), tier: (r) => (r.n < 2 ? 0 : 1), coin: 10 },
    easyprac: { name: '쉬운 연습', desc: '쉬움 목표 10판. 목숨 없이 편하게 연습해요 (실패해도 다음 판).', lives: 99, total: 10, pool: () => Object.keys(REF), tier: () => 0, coin: 25 },
    daily5: { name: '데일리 5연전', desc: '오늘 정해진 5판을 보통 목표로. 목숨 2개. 하루 동안 같은 구성이에요.', lives: 2, total: 5, pool: () => Object.keys(REF), tier: () => 1, coin: 12, fixed: () => { const r = seeded('d5' + today()), ids = Object.keys(REF), o = []; while (o.length < 5) { const g = ids[Math.floor(r() * ids.length)]; if (!o.includes(g)) o.push(g); } return o; } },
    // 상점 5개
    oneshot: { name: '원 샷', desc: '목숨 1개! 보통 목표로 끝없이. 하나라도 놓치면 끝이에요.', lives: 1, total: 0, pool: () => Object.keys(REF), tier: (r) => (r.n < 6 ? 1 : 2), coin: 8, req: 'm_oneshot' },
    hardonly: { name: '하드 챌린지', desc: '어려움 목표 5판. 목숨 3개.', lives: 3, total: 5, pool: () => Object.keys(REF), tier: () => 2, coin: 8, req: 'm_hardonly' },
    rmaster: { name: '리듬 마스터', desc: '리듬 게임 5판을 어려움 목표로. 목숨 2개.', lives: 2, total: 5, pool: () => inCat('rhythm'), tier: () => 2, coin: 8, req: 'm_rmaster' },
    favrun: { name: '즐겨찾기 런', desc: '즐겨찾기(★)한 게임으로 최대 8판, 보통 목표. 목숨 3개. 즐겨찾기가 3개 이상 필요해요.', lives: 3, total: 8, pool: () => (Modes.favGames ? Modes.favGames() : []).filter(playable), tier: () => 1, coin: 12, req: 'm_favrun', min: 3 },
    allround: { name: '올라운더', desc: '순발 · 리듬 · 기억 · 감각 · 두뇌에서 한 판씩 5판, 보통 목표. 목숨 2개.', lives: 2, total: 5, pool: () => Object.keys(REF), tier: () => 1, coin: 12, req: 'm_allround', fixed: () => ['reflex', 'rhythm', 'memory', 'sense', 'brain'].map((k) => pickN(inCat(k), 1)[0]).filter(Boolean) },
  };
  const runs = {}; let curRun = '';
  const runOk = (k) => !RUNS[k].req || owned(RUNS[k].req);
  function startRun(k) {
    const c = RUNS[k]; if (!c || !runOk(k)) return false;
    const pool = c.pool(); if (pool.length < (c.min || 1)) return false;
    const games = c.fixed ? c.fixed() : null; if (games && !games.length) return false;
    runs[k] = { n: 0, lives: c.lives, points: 0, log: [], over: false, games, total: games ? games.length : c.total }; curRun = k; nextRun(k); return true;
  }
  function nextRun(k = curRun) {
    const r = runs[k], c = RUNS[k]; if (!r || r.over) return; curRun = k;
    if ((r.total && r.n >= r.total) || r.lives <= 0) {
      r.over = true; if (r.points > (st.runBest[k] || 0)) { st.runBest[k] = r.points; r.newBest = true; save(); } coin(Math.round(r.points / c.coin), c.name); onChange(); return;
    }
    let g;
    if (r.games) g = r.games[r.n];
    else { const ids = c.pool(); do { g = ids[Math.floor(Math.random() * ids.length)]; } while (ids.length > 1 && r.log.length && r.log[r.log.length - 1].g === g); }
    r.cur = g; sess = { mode: 'run', k, g, tier: c.tier(r) }; MiniGames.open(g);
  }
  MiniGames.onResult((rid, score) => {
    // 난이도 기록: 쉬움(ez)은 모드에 인정하지 않고, 어려움(hd)은 보통과 같은 게임으로 친다
    if (/ez$/.test(rid) && (REF[rid.slice(0, -2)] || (window.PACK_GOALS || {})[rid.slice(0, -2)])) return;
    const id = /hd$/.test(rid) && (REF[rid.slice(0, -2)] || (window.PACK_GOALS || {})[rid.slice(0, -2)]) ? rid.slice(0, -2) : rid;
    trackSpecial(id, score);
    last = null;
    if (!sess || sess.g !== id) return;
    const s = sess; sess = null;
    const ok = meets(id, score, s.tier);
    let msg;
    if (s.mode === 'stage') {
      if (ok) { if (s.i === st.stage && st.stage < STAGES.length) { st.stage++; coin(20, '스테이지'); } save(); msg = `스테이지 ${s.i + 1} 클리어!`; } else msg = `아쉬워요. 목표 ${goalText(id, s.tier)}`;
    } else if (s.mode === 'mission') {
      if (ok) { st.missions[s.i].done = true; coin(30, '오늘의 미션'); if (st.missions.every((m) => m.done) && st.lastDone !== st.day) { st.streak = (st.lastDone === prevDay(st.day) ? st.streak : 0) + 1; st.lastDone = st.day; } save(); msg = '미션 완료!'; } else msg = `아쉬워요. 목표 ${goalText(id, s.tier)}`;
    } else if (s.mode === 'survival') {
      if (ok) { surv.n++; surv.log.push({ g: id }); surv.tier = Math.min(2, Math.floor(surv.n / 3)); msg = `${surv.n}연속 클리어! 다음 목표: ${TIER[surv.tier]}`; if (surv.n > st.survBest) { st.survBest = surv.n; save(); } }
      else { surv.over = true; msg = `서바이벌 끝! ${surv.n}판 연속`; surv.cur = ''; coin(surv.n * 8, '서바이벌'); }
    } else if (s.mode === 'run') {
      const r = runs[s.k]; if (ok) { r.points += (s.tier + 1) * 100; msg = `+${(s.tier + 1) * 100}점 (${TIER[s.tier]} 목표 달성)`; } else { r.lives--; msg = `목표 ${goalText(id, s.tier)} 실패 · 목숨 -1`; }
      r.log.push({ g: id, ok, tier: s.tier }); r.n++;
    } else if (s.mode === 'boss') {
      if (ok) { boss.n++; boss.log.push(id); if (boss.n >= boss.games.length) { boss.over = true; boss.won = true; st.bossWins++; if (st.bossDay !== today()) { st.bossDay = today(); coin(100, '보스전'); boss.reward = true; } save(); msg = '보스 격파! 🎉'; } else msg = `${boss.n}번째 클리어! 다음 보스가 기다려요`; }
      else { boss.over = true; msg = `보스에게 졌어요. 목표 ${goalText(id, 2)}`; }
    } else if (s.mode === 'course') {
      if (ok) { course.points += 100; msg = '+100점 (코스 통과)'; } else { course.lives--; msg = `목표 ${goalText(id, 1)} 실패 · 목숨 -1`; }
      course.log.push({ g: id, ok }); course.n++;
    } else if (s.mode === 'timeattack') {
      ta.tries++; if (ok) ta.n++; ta.log.push({ g: id, ok }); msg = ok ? `클리어! ${ta.n}개째` : `아쉬워요 (목표 ${goalText(id, 0)})`;
      if (Date.now() >= ta.end) endTA();
    } else {
      let lvl = -1; for (let t = 2; t >= 0; t--) if (meets(id, score, t)) { lvl = t; break; }
      if (lvl >= 0) { arc.points += (lvl + 1) * 100; msg = `+${(lvl + 1) * 100}점 (${TIER[lvl]} 목표 달성)`; } else { arc.lives--; msg = `목표 ${goalText(id, 0)} 실패 · 목숨 -1`; }
      arc.log.push({ g: id, lvl }); arc.n++;
    }
    last = { mode: s.mode, ok, msg, k: s.k };
    onChange(msg);
  });
  function prevDay(day) { const [y, m, d] = day.split('-').map(Number); const t = new Date(y, m - 1, d - 1); return `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`; }
  const cancel = () => { sess = null; };
  const Modes = { cat: () => '' };
  return Object.defineProperties(Modes, Object.getOwnPropertyDescriptors({ STAGES, GIMMICKS, NAME, TIER, goalText, get st() { return st; }, get sess() { return sess; }, get arc() { return arc; }, get surv() { return surv; }, get last() { return last; }, startSurvival, nextSurvival, startRun, nextRun, RUNS, runOk, packGames, get runs() { return runs; }, resetRun(k) { delete runs[k]; }, startBoss, nextBoss, startCourse, nextCourse, startTA, nextTA, TA_SEC, get boss() { return boss; }, get course() { return course; }, get ta() { return ta; }, resetBoss() { boss = null; }, resetCourse() { course = null; }, resetTA() { ta = null; }, resetSurvival() { surv = null; }, startStage, startMission, startArcade, nextArcade, cancel, ensureDay, onChange(fn) { onChange = fn; }, resetArcade() { arc = null; } }));
})();
