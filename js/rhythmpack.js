/* 리듬 마스터팩 (70코인): 낙하 레인이 아닌, 입력 규칙이 서로 다른 리듬 게임 */
(() => {
  const S = window.STAGE; const A = window.PACK_API; if (!S || !A) return;
  const { ri } = A; const { W } = S;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const d2 = (ax, ay, bx, by) => (ax - bx) ** 2 + (ay - by) ** 2;
  const R = (a, b) => a + Math.random() * (b - a);
  const circ = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const ring = (c, x, y, r, col, w = 3) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); };
  const txt = (c, s, x, y, col = '#9aa', size = 14) => { c.fillStyle = col; c.font = `${size}px sans-serif`; c.textAlign = 'center'; c.fillText(s, x, y); c.textAlign = 'left'; };
  const REG = S.newPack('rhy6', '리듬 마스터팩', '유료 팩(70코인). 떨어지는 노트가 아닌, 위치 · 방향 · 색 · 음 · 기억 · 반대편처럼 입력 규칙이 서로 다른 리듬 게임이에요.', 0, 70);
  const PAD4 = (i) => ({ x: 35 + (i % 2) * 150, y: 120 + Math.floor(i / 2) * 150, w: 140, h: 130 });
  const padAt = (p) => { for (let i = 0; i < 4; i++) { const q = PAD4(i); if (p.x >= q.x && p.x <= q.x + q.w && p.y >= q.y && p.y <= q.y + q.h) return i; } return -1; };
  const dirOf = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0));
  const ARROW = ['↑', '→', '↓', '←'];
  const PC = ['#e55', '#4c6', '#48f', '#fc4'];

  /* 박자 엔진: 노트 시간표 → 판정. cfg 로 입력 규칙만 바꿔요 */
  const gen = (cfg) => (a) => {
    const ctl = { bpm: cfg.bpm }; const lead = cfg.lead || 1.2; const N = cfg.n || 40; const sched = cfg.sched ? cfg.sched() : null;
    let T = -1.4; let nextT = 0.7; let idx = 0; let notes = []; let score = 0; let lives = cfg.lives || 5; let combo = 0; let fb = ''; let fbT = 0; let endT = 0; let over = false; let sx = 0; let sy = 0; let active = null;
    const fin = () => { if (!over) { over = true; a.end(); } };
    const lose = (why) => { lives--; combo = 0; fb = why; fbT = 0.5; a.beep(120, 0.08); if (lives <= 0) fin(); };
    const spawn = () => { while (idx < N) { let t; let spec; if (sched) { if (idx >= sched.length) { idx = N; break; } spec = sched[idx]; t = spec.t; } else { t = nextT; spec = cfg.mk(idx); } if (t - lead > T) break; (Array.isArray(spec) ? spec : [spec]).forEach((s) => notes.push({ t, i: idx, done: false, cnt: 0, ...s })); idx++; if (!sched) nextT += cfg.gap ? cfg.gap(idx, ctl.bpm) : 60 / ctl.bpm; } };
    const grade = (e) => (e < 0.07 ? 3 : e < 0.13 ? 2 : 1);
    const reward = (n, e) => { n.done = true; const pts = grade(e); score += pts; combo++; fb = pts === 3 ? 'PERFECT' : pts === 2 ? 'GOOD' : 'OK'; fbT = 0.5; a.set(score); a.beep(600 + pts * 100, 0.05); if (cfg.onJudge) cfg.onJudge(pts, ctl); };
    const sec = cfg.second || 0; const off = cfg.off || 0;
    const tap = (p) => {
      if (over) return;
      const near = notes.filter((n) => !n.done && !n.free && Math.abs(T - n.t - (n.f1 ? sec : 0)) < 0.22);
      const ok = near.filter((n) => (cfg.hit ? cfg.hit(p, n) : true));
      if (!ok.length) { if (near.length) { fb = '×'; fbT = 0.3; combo = 0; } return; }
      ok.sort((x, y) => Math.abs(T - x.t - (x.f1 ? sec : 0)) - Math.abs(T - y.t - (y.f1 ? sec : 0)));
      const n = ok[0];
      if (n.decoy) { n.done = true; lose('×'); return; }
      if (sec) { if (!n.f1) { n.f1 = true; n.e1 = Math.abs(T - n.t); a.beep(500, 0.03); return; } reward(n, (n.e1 + Math.abs(T - n.t - sec)) / 2); return; }
      if (cfg.burst) { n.cnt++; if (n.cnt === 1) n.e1 = Math.abs(T - n.t); a.beep(400 + n.cnt * 60, 0.03); if (n.cnt >= cfg.burst) reward(n, n.e1); return; }
      if (cfg.mode === 'drag') { n.drag = true; active = n; n.e1 = Math.abs(T - n.t); a.beep(500, 0.03); return; }
      reward(n, Math.abs(T - n.t - off));
    };
    return {
      update(dt) {
        if (over) return; T += dt; spawn();
        notes.forEach((n) => { if (!n.ticked && T >= n.t) { n.ticked = true; if (!n.decoy && cfg.tick !== false) a.beep(n.f || cfg.freq || 660, 0.04); } if (!n.done && !n.free && !n.decoy && T > n.t + (sec || (cfg.burst ? 0.5 : 0) || (cfg.mode === 'drag' ? cfg.dur : 0)) + 0.22) { n.done = true; lose('MISS'); if (cfg.onJudge) cfg.onJudge(0, ctl); } else if (!n.done && (n.decoy || n.free) && T > n.t + 0.25) n.done = true; });
        notes = notes.filter((n) => !(n.done && T > n.t + 0.7)); if (fbT > 0) fbT -= dt;
        if (idx >= N && notes.every((n) => n.done)) { endT += dt; if (endT > 0.8) fin(); }
      },
      draw() { const c = a.c; if (cfg.bg) cfg.bg(c, T); notes.forEach((n) => { if (n.done && !n.free) return; cfg.draw(c, n, (n.t - T) / lead, T); }); txt(c, cfg.help, W / 2, 62, '#9aa', 12); txt(c, `점수 ${score}  ${'♥'.repeat(Math.max(0, lives))}  콤보 ${combo}`, W / 2, 470, '#fff', 14); if (fbT > 0) txt(c, fb, W / 2, 96, fb === 'PERFECT' ? '#fc4' : fb === 'GOOD' ? '#4d8' : '#e66', 22); },
      down(p) { sx = p.x; sy = p.y; if (cfg.mode !== 'swipe') tap(p); },
      up(p) {
        if (cfg.mode === 'swipe') { const dx = p.x - sx; const dy = p.y - sy; if (dx * dx + dy * dy < 900) return; tap({ x: p.x, y: p.y, sx, sy, dir: dirOf(dx, dy) }); }
        if (cfg.mode === 'drag' && active && !active.done) { const n = active; active = null; const e = Math.abs(T - n.t - cfg.dur); if (e < 0.25 && d2(p.x, p.y, n.x2, n.y2) < 50 * 50) reward(n, (n.e1 + e) / 2); else { n.done = true; lose('MISS'); } }
      },
      key(k, d) { if (!d) return; if (cfg.key) { const p = cfg.key(k); if (p) { tap(p); return true; } } if (k === ' ') { tap({ x: 180, y: 260 }); return true; } },
    };
  };
  window.RHY = { gen };
  const approach = (c, x, y, k, col = '#4cf') => { if (k > 1.05) return; circ(c, x, y, 20, 'rgba(120,120,160,.35)'); ring(c, x, y, 20 + 70 * Math.max(0, k), col); };

  const G = [];
  const add = (id, name, desc, tip, goals, cfg) => G.push([id, name, desc, tip, goals, gen(cfg), 'rhythm']);
  const GO = [40, 70, 95];

  add('shrinkring', '수축 원', '아무 곳에나 뜨는 원. 바깥 고리가 안쪽 원과 맞닿을 때 그 원을 누르기', '고리가 원에 닿는 순간 소리가 나요.', GO, { bpm: 100, mk: () => ({ x: R(50, 310), y: R(130, 410) }), help: '고리가 원에 닿을 때 그 원을 눌러요', draw: (c, n, k) => approach(c, n.x, n.y, k), hit: (p, n) => d2(p.x, p.y, n.x, n.y) < 38 * 38 });

  add('sidehit', '사방에서 오는 노트', '위 · 오른쪽 · 아래 · 왼쪽에서 가운데로 오는 노트. 온 방향의 화면 쪽을 누르기', '노트가 온 쪽을 눌러요.', GO, { bpm: 96, mk: () => ({ dir: ri(4) }), help: '노트가 오는 방향 쪽 화면을 눌러요', bg: (c) => { ring(c, 180, 260, 36, '#667'); }, draw: (c, n, k) => { const v = [[0, -1], [1, 0], [0, 1], [-1, 0]][n.dir]; const r = 36 + 130 * Math.max(0, k); circ(c, 180 + v[0] * r, 260 + v[1] * r, 14, PC[n.dir]); }, hit: (p, n) => dirOf(p.x - 180, p.y - 260) === n.dir });

  add('swipebeat', '쓸어 박자', '가운데 화살표가 고리에 닿을 때 그 방향으로 쓸어 넘기기', '화살표 방향대로 짧게 쓸어요.', GO, { bpm: 90, mode: 'swipe', mk: () => ({ dir: ri(4) }), help: '화살표가 고리에 닿을 때 그 방향으로 쓸어요', bg: (c) => { ring(c, 180, 260, 50, '#667'); }, draw: (c, n, k) => { txt(c, ARROW[n.dir], 180, 260 + 14 + 0, PC[n.dir], 40 + 90 * Math.max(0, k)); }, hit: (p, n) => p.dir === n.dir });

  add('hiddenring', '사라지는 원', '고리가 줄어들다 중간에 사라져요. 닿을 시간을 짐작해 원이 있던 자리를 누르기', '속으로 박자를 세요.', GO, { bpm: 90, mk: () => ({ x: R(50, 310), y: R(130, 410) }), help: '고리가 사라진 뒤에도 박자에 맞춰 원 자리를 눌러요', draw: (c, n, k) => { if (k > 0.45 && k < 1.05) approach(c, n.x, n.y, k); else if (k <= 0.45 && k > -0.2) circ(c, n.x, n.y, 4, 'rgba(255,255,255,.25)'); }, hit: (p, n) => d2(p.x, p.y, n.x, n.y) < 40 * 40 });

  add('colorpad', '색 패드', '위에서 내려오는 색 공과 같은 색 버튼을 공이 바닥 선에 닿을 때 누르기', '공 색과 버튼 색을 먼저 맞춰 놓으세요.', GO, { bpm: 90, lead: 1.1, mk: () => ({ c: ri(4) }), help: '공이 선에 닿을 때 같은 색 버튼을 눌러요', bg: (c) => { PC.forEach((col, i) => { c.fillStyle = col; c.globalAlpha = 0.7; c.fillRect(12 + i * 86, 400, 80, 60); c.globalAlpha = 1; }); c.strokeStyle = '#889'; c.beginPath(); c.moveTo(20, 370); c.lineTo(340, 370); c.stroke(); }, draw: (c, n, k) => circ(c, 180, 370 - 260 * Math.max(0, k), 16, PC[n.c]), hit: (p, n) => p.y >= 395 && Math.floor((p.x - 12) / 86) === n.c });

  add('drumpad', '드럼 패드', '네 개의 패드 중 곧 번쩍일 패드를 번쩍이는 순간 누르기. 패드마다 소리가 달라요', '번쩍이기 전에 커지는 테두리를 보세요.', GO, { bpm: 92, lead: 0.7, mk: () => { const z = ri(4); return { z, f: [330, 440, 550, 700][z] }; }, help: '테두리가 가득 차는 순간 그 패드를 눌러요', bg: (c) => { for (let i = 0; i < 4; i++) { const q = PAD4(i); c.fillStyle = '#223'; c.fillRect(q.x, q.y, q.w, q.h); } }, draw: (c, n, k) => { const q = PAD4(n.z); const g = cl(1 - k / 1.0, 0, 1); c.strokeStyle = PC[n.z]; c.lineWidth = 3 + 8 * g; c.strokeRect(q.x + 4, q.y + 4, q.w - 8, q.h - 8); if (k < 0.04) { c.fillStyle = PC[n.z]; c.globalAlpha = 0.6; c.fillRect(q.x, q.y, q.w, q.h); c.globalAlpha = 1; } }, hit: (p, n) => padAt(p) === n.z });

  add('goldonly', '금빛 노트만', '금색 원은 누르고 붉은 원은 누르지 않기. 잘못 누르면 목숨 -1', '붉은 원은 그냥 지나가게 두세요.', GO, { bpm: 96, mk: () => (Math.random() < 0.3 ? { x: R(50, 310), y: R(130, 410), decoy: true } : { x: R(50, 310), y: R(130, 410) }), help: '금색 원만 눌러요. 붉은 원은 누르지 말아요', draw: (c, n, k) => approach(c, n.x, n.y, k, n.decoy ? '#e44' : '#fc4'), hit: (p, n) => d2(p.x, p.y, n.x, n.y) < 38 * 38 });

  add('farside', '반대편 두드리기', '왼쪽에 노트가 오면 오른쪽 화면을, 오른쪽에 오면 왼쪽 화면을 누르기', '노트의 반대로, 머릿속으로 뒤집어요.', GO, { bpm: 92, mk: () => ({ side: ri(2) }), help: '노트가 있는 쪽의 반대편 화면을 눌러요', bg: (c) => { ring(c, 90, 260, 30, '#667'); ring(c, 270, 260, 30, '#667'); }, draw: (c, n, k) => { const x = n.side ? 270 : 90; circ(c, x, 260, 14 + 40 * Math.max(0, k), n.side ? '#4cf' : '#fc4'); }, hit: (p, n) => (p.x < 180 ? 0 : 1) !== n.side });

  add('pointmirror', '점대칭 누르기', '원이 뜨면 가운데를 기준으로 정반대 자리를 누르기', '가운데 점을 중심으로 대칭이에요.', GO, { bpm: 84, mk: () => ({ x: R(50, 310), y: R(150, 370) }), help: '고리가 닿을 때 가운데 기준 정반대 자리를 눌러요', bg: (c) => circ(c, 180, 260, 4, '#889'), draw: (c, n, k) => approach(c, n.x, n.y, k, '#c6f'), hit: (p, n) => d2(p.x, p.y, 360 - n.x, 520 - n.y) < 42 * 42 });

  add('threetwo', '삼 대 이 박자', '왼쪽은 세 박, 오른쪽은 두 박 간격으로 따로 떨어져요. 각각 자기 쪽을 누르기', '왼손 오른손이 가끔 같이 떨어져요.', [30, 55, 80], (() => { const mk = () => { const L = []; for (let n = 0; n < 24; n++) L.push({ t: 0.8 + n * 0.9, side: 0 }); for (let n = 0; n < 36; n++) L.push({ t: 0.8 + n * 0.6, side: 1 }); L.sort((x, y) => x.t - y.t || x.side - y.side); return L.slice(0, 44); }; return { bpm: 100, n: 44, lead: 1.2, sched: mk, tick: true, help: '왼쪽 3박 · 오른쪽 2박 노트를 각자 눌러요', bg: (c) => { ring(c, 90, 340, 28, '#667'); ring(c, 270, 340, 28, '#667'); }, draw: (c, n, k) => circ(c, n.side ? 270 : 90, 340 - 240 * Math.max(0, k), 16, n.side ? '#4cf' : '#fc4'), hit: (p, n) => (p.x < 180 ? 0 : 1) === n.side, freq: 520 }; })());

  add('pitchzone', '음 따라 누르기', '들리는 음이 높으면 위쪽, 중간이면 가운데, 낮으면 아래쪽 화면을 누르기. 눈으로는 박자만 보여요', '높은 소리일수록 위쪽이에요.', GO, { bpm: 80, lead: 0.3, mk: () => { const z = ri(3); return { z, f: [320, 520, 840][z] }; }, help: '들린 음 높이대로 위 · 가운데 · 아래를 눌러요 (소리를 켜세요)', bg: (c) => { [100, 230, 360].forEach((y, i) => { c.fillStyle = ['#2a1d3a', '#1d2a3a', '#1d3a2a'][i]; c.fillRect(0, y, W, 130); }); }, draw: (c, n, k) => { if (k < 0.15 && k > -0.1) circ(c, 180, 40, 10, '#fff'); }, hit: (p, n) => (p.y < 230 ? 2 : p.y < 360 ? 1 : 0) === n.z });

  add('chasebeat', '신나는 연결', '잘 칠수록 박자가 빨라지고, 놓치면 느려져요. 가운데 어디든 누르기', '퍼펙트를 이어 가면 점점 빨라져요.', GO, { bpm: 80, mk: () => ({}), help: '고리가 닿을 때 누르세요. 퍼펙트면 빨라져요', draw: (c, n, k) => approach(c, 180, 270, k, '#fc4'), onJudge: (pts, ctl) => { ctl.bpm = cl(ctl.bpm + (pts === 3 ? 6 : pts === 2 ? 2 : -8), 60, 190); } });

  add('slashbeat', '베기 박자', '원이 고리에 닿는 순간 손가락으로 원을 베고 지나가기', '원 한가운데를 지나는 선으로 쓸어요.', GO, { bpm: 84, mode: 'swipe', mk: () => ({ x: R(70, 290), y: R(150, 390) }), help: '고리가 닿을 때 원을 가로질러 쓸어요', draw: (c, n, k) => approach(c, n.x, n.y, k, '#4d8'), hit: (p, n) => { const dx = p.x - p.sx; const dy = p.y - p.sy; const l2 = dx * dx + dy * dy || 1; const u = cl(((n.x - p.sx) * dx + (n.y - p.sy) * dy) / l2, 0, 1); return d2(n.x, n.y, p.sx + dx * u, p.sy + dy * u) < 40 * 40; } });

  add('twicetap', '두 번 두드리기', '노트마다 두 번: 닿을 때 한 번, 반 박 뒤에 한 번', '따-닥! 두 번째는 반 박 뒤예요.', [35, 60, 85], { bpm: 80, second: 0.37, n: 36, mk: () => ({ x: R(60, 300), y: R(150, 390) }), help: '고리가 닿을 때 한 번, 곧바로 한 번 더 눌러요', draw: (c, n, k) => { approach(c, n.x, n.y, k, '#fc4'); if (n.f1) circ(c, n.x, n.y, 10, '#4d8'); }, hit: (p, n) => d2(p.x, p.y, n.x, n.y) < 44 * 44 });

  add('burstbeat', '연타 박자', '노트가 닿으면 세 번 연달아 빠르게 누르기', '손가락을 미리 세워 두세요.', [30, 55, 80], { bpm: 70, burst: 3, n: 30, mk: () => ({}), help: '고리가 닿는 순간부터 세 번 연타해요', draw: (c, n, k) => { approach(c, 180, 270, k, '#e66'); txt(c, `×${3 - n.cnt}`, 180, 282, '#fff', 30); } });

  add('railbeat', '레일 끌기', '시작점에서 눌러 박자에 맞춰 끝점까지 끌고 가서 떼기', '끝점에 닿는 순간 놓아요.', [25, 45, 65], { bpm: 70, mode: 'drag', dur: 0.5, n: 28, mk: () => { const x = R(60, 300); const y = R(160, 380); return { x, y, x2: cl(x + R(-120, 120), 40, 320), y2: cl(y + R(-100, 100), 140, 400) }; }, help: '고리가 닿을 때 시작점을 눌러 끝점까지 끌고 떼요', draw: (c, n, k) => { c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 8; c.beginPath(); c.moveTo(n.x, n.y); c.lineTo(n.x2, n.y2); c.stroke(); approach(c, n.x, n.y, k, '#4cf'); circ(c, n.x2, n.y2, 12, '#fc4'); }, hit: (p, n) => d2(p.x, p.y, n.x, n.y) < 44 * 44 });

  /* 악보: 점이 지나갈 때만 누르고 쉼표에서는 누르지 않기 */
  add('sheetplay', '악보 연주', '한눈에 보이는 악보. 움직이는 커서가 ● 위일 때만 누르고 쉼표(−)에서는 쉬기', '악보를 미리 읽어 두세요.', [40, 65, 90], (() => { const mk = () => { const L = []; const bars = 8; for (let b = 0; b < bars; b++) for (let k = 0; k < 8; k++) { const note = Math.random() < 0.6; L.push({ t: 1 + (b * 8 + k) * 0.4, slot: k, bar: b, decoy: !note }); } return L; }; return { bpm: 150, n: 64, lead: 2.8, sched: mk, tick: false, help: '● 에서만 눌러요. − 에서는 쉬어요', draw: (c, n, k, T) => { const rowY = 150 + (n.bar % 4) * 70; const x = 30 + n.slot * 38; if (k > 2.7) return; circ(c, x, rowY, 14, n.decoy ? '#223' : '#fc4'); if (n.decoy) txt(c, '−', x, rowY + 6, '#889', 18); if (k <= 0.12 && k > -0.12) ring(c, x, rowY, 20, '#fff'); }, hit: () => true, freq: 700 }; })());

  /* 메아리 패드: 보여 준 패드 4개를 같은 박자로 따라 누르기 */
  add('echopad', '메아리 패드', '패드 네 개가 차례로 번쩍이는 걸 보고, 다음 네 박 동안 같은 순서로 누르기', '번쩍인 순서를 입으로 외워요.', [40, 70, 95], (() => { const mk = () => { const L = []; for (let ph = 0; ph < 7; ph++) { const seq = [ri(4), ri(4), ri(4), ri(4)]; const t0 = 1 + ph * 4.8; seq.forEach((z, j) => L.push({ t: t0 + j * 0.6, z, free: true, f: 440 + z * 110 })); seq.forEach((z, j) => L.push({ t: t0 + 2.6 + j * 0.6, z, f: 440 + z * 110 })); } return L; }; return { bpm: 100, n: 56, lead: 0.3, sched: mk, help: '번쩍이는 패드를 외웠다가, 같은 박자로 눌러요', bg: (c) => { for (let i = 0; i < 4; i++) { const q = PAD4(i); c.fillStyle = '#223'; c.fillRect(q.x, q.y, q.w, q.h); } }, draw: (c, n, k) => { if (n.free && k < 0.15 && k > -0.35) { const q = PAD4(n.z); c.fillStyle = PC[n.z]; c.globalAlpha = 0.75; c.fillRect(q.x, q.y, q.w, q.h); c.globalAlpha = 1; } }, hit: (p, n) => padAt(p) === n.z }; })());

  REG(G);

  /* ---------------- 길이 기억 누르기 · 박자 따라 끌기 · 레인 피하기 (직접 만든 규칙) ---------------- */
  const holdmem = (a) => { let ph = 'show'; let t = 0; let beats = 2; let dur = 1; let held = -1; let n = 0; let lives = 3; let score = 0; let msg = ''; let ticks = 0; const BEAT = 0.5; const start = () => { ph = 'show'; t = 0; ticks = 0; beats = 1 + ri(4); dur = beats * BEAT; held = -1; }; start(); return {
    update(dt) { t += dt; if (ph === 'show') { while (ticks <= beats && t >= ticks * BEAT) { a.beep(520, 0.03); ticks++; } if (t > dur + 0.8) { ph = 'go'; t = 0; } } if (held >= 0) held += dt; },
    draw() { const c = a.c; txt(c, ph === 'show' ? '이 길이를 기억하세요' : held >= 0 ? '길이가 되면 떼세요!' : '같은 길이만큼 꾹 눌렀다 떼요', W / 2, 120, '#fff', 18); c.fillStyle = '#223'; c.fillRect(30, 220, 300, 30); if (ph === 'show') { c.fillStyle = '#fc4'; c.fillRect(30, 220, Math.min(dur, t) / BEAT * 75, 30); } if (held >= 0) { c.fillStyle = '#4cf'; c.fillRect(30, 220, Math.min(300, held / BEAT * 75), 30); } txt(c, msg, W / 2, 330, '#9aa', 16); txt(c, `점수 ${score} · ${'♥'.repeat(lives)} · ${n} / 10판`, W / 2, 440, '#fff', 14); },
    down() { if (ph === 'go' && held < 0) held = 0; }, up() { if (ph !== 'go' || held < 0) return; const e = Math.abs(held - dur); const pts = e < 0.12 ? 3 : e < 0.25 ? 2 : e < 0.4 ? 1 : 0; held = -1; n++; if (pts) { score += pts; a.set(score); msg = `${['', 'OK', 'GOOD', 'PERFECT'][pts]} (오차 ${e.toFixed(2)}초)`; a.beep(500 + pts * 150, 0.05); } else { lives--; msg = `차이가 커요 (오차 ${e.toFixed(2)}초)`; a.beep(120, 0.1); } if (lives <= 0 || n >= 10) { a.end(); return; } start(); } }; };

  const hopfollow = (a) => { let T = 0; let pos = { x: 180, y: 260 }; let from = { x: 180, y: 260 }; let to = { x: 180, y: 260 }; let nextHop = 1; let pt = null; let lives = 5; let score = 0; let hopT = 0; let checked = true; let n = 0; const BEAT = 0.8; return {
    update(dt) { T += dt; if (T >= nextHop) { from = { ...to }; to = { x: R(50, 310), y: R(130, 410) }; hopT = T; nextHop += BEAT; checked = false; a.beep(600, 0.03); n++; } const k = cl((T - hopT) / 0.2, 0, 1); pos = { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k }; if (!checked && T - hopT > 0.45) { checked = true; if (pt && d2(pt.x, pt.y, pos.x, pos.y) < 46 * 46) { score++; a.set(score); a.beep(800, 0.04); } else { lives--; a.beep(120, 0.08); if (lives <= 0) a.end(); } } if (n >= 41 && T > nextHop - 0.2) a.end(); },
    draw() { const c = a.c; circ(c, pos.x, pos.y, 16, '#fc4'); ring(c, pos.x, pos.y, 46, 'rgba(255,255,255,.25)', 2); if (pt) circ(c, pt.x, pt.y, 10, '#4cf'); txt(c, '공이 한 박마다 뛰어요. 손가락을 대고 따라가요', W / 2, 62, '#9aa', 12); txt(c, `점수 ${score}  ${'♥'.repeat(lives)}`, W / 2, 470, '#fff', 14); },
    down(p) { pt = { x: p.x, y: p.y }; }, move(p) { if (pt) pt = { x: p.x, y: p.y }; }, up() { pt = null; } }; };

  const laneswitch = (a) => { let T = -1; let lane = 1; let idx = 0; let obs = []; let score = 0; let lives = 4; let nextT = 1; const GAP = 0.65; const N = 40; return {
    update(dt) { T += dt; while (idx < N && nextT - 1.1 <= T) { obs.push({ t: nextT, l: ri(3), done: false }); nextT += GAP; idx++; } obs.forEach((o) => { if (!o.done && T >= o.t) { o.done = true; if (o.l !== lane) { score++; a.set(score); a.beep(700, 0.03); } else { lives--; a.beep(120, 0.1); if (lives <= 0) a.end(); } } }); obs = obs.filter((o) => T < o.t + 0.4); if (idx >= N && T > nextT) a.end(); },
    draw() { const c = a.c; for (let i = 0; i < 3; i++) { c.fillStyle = '#1d2230'; c.fillRect(40 + i * 100, 90, 90, 330); } obs.forEach((o) => { const k = (o.t - T) / 1.1; circ(c, 85 + o.l * 100, 380 - 280 * Math.max(0, k), 22, '#e55'); }); c.fillStyle = '#4cf'; c.fillRect(55 + lane * 100, 370, 60, 36); txt(c, '떨어지는 붉은 공을 피해요. 왼쪽 · 오른쪽 화면을 눌러 옮겨요', W / 2, 62, '#9aa', 11); txt(c, `점수 ${score}  ${'♥'.repeat(lives)}`, W / 2, 460, '#fff', 14); },
    down(p) { lane = cl(lane + (p.x < 180 ? -1 : 1), 0, 2); a.beep(300, 0.02); }, key(k, d) { if (!d) return; if (k === 'ArrowLeft') { lane = cl(lane - 1, 0, 2); return true; } if (k === 'ArrowRight') { lane = cl(lane + 1, 0, 2); return true; } } }; };

  REG([
    ['holdmem', '길이 기억 누르기', '막대가 차오르는 길이를 보고 외웠다가 같은 길이만큼 꾹 눌렀다 떼기', '박자 소리를 하나 둘 세어 두세요.', [12, 20, 26], holdmem, 'rhythm'],
    ['hopfollow', '박자 따라 끌기', '한 박마다 뛰는 공을 손가락으로 계속 따라가기', '다음 자리를 보기 전에 손가락을 먼저 움직여요.', [20, 32, 40], hopfollow, 'rhythm'],
    ['beatdodge', '박자 피하기', '박자에 맞춰 떨어지는 붉은 공을 레인을 옮겨 피하기', '세 레인 중 비는 곳을 미리 정해요.', [22, 32, 38], laneswitch, 'rhythm'],
  ]);
})();
