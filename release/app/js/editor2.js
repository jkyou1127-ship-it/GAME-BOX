/* 에디터 확장팩 (10코인): 에디터에서 만들 수 있는 게임 틀 10종 더. editor.js 보다 먼저 불러와요 */
(() => {
  const rr = (a, b) => a + Math.random() * (b - a);
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const d2 = (ax, ay, bx, by) => (ax - bx) ** 2 + (ay - by) ** 2;
  const circ = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fill(); };
  const txt = (c, s, x, y, col = '#9aa', size = 14) => { c.fillStyle = col; c.font = `${size}px sans-serif`; c.textAlign = 'center'; c.fillText(s, x, y); c.textAlign = 'left'; };
  const hearts = (c, n) => { c.fillStyle = '#fff'; c.font = '16px sans-serif'; c.fillText('♥'.repeat(Math.max(0, n)), 14, 82); };
  const X = {};

  X.xballoon = { name: '풍선 키우기', icon: '🎈', desc: '누르고 있으면 풍선이 커져요. 터지기 전에 손을 떼면 크기만큼 점수.', p: [['터지는 한계', 1, 5, 3], ['라운드 수', 3, 10, 6]], goals: (p) => [p[1] * 20, p[1] * 35, p[1] * 50],
    mk: (p) => (a) => { let round = 0; let score = 0; let r = 20; let lim; let hold = false; let state = 'idle'; let t = 0; const mk = () => { r = 20; lim = rr(30 + p[0] * 20, 60 + p[0] * 24); state = 'idle'; hold = false; }; mk(); return {
      update(dt) { if (state === 'idle' && hold) { r += 38 * dt; if (r >= lim) { state = 'pop'; t = 1; a.beep(120, 0.2); round++; } } else if (state !== 'idle') { t -= dt; if (t <= 0) { if (round >= p[1]) a.end(); else mk(); } } },
      draw() { const c = a.c; if (state !== 'pop') circ(c, 180, 300, r, '#e66'); txt(c, `${Math.min(round + 1, p[1])}/${p[1]} · 합계 ${score}`, 180, 90, '#fff', 15); },
      down() { if (state === 'idle') hold = true; }, up() { if (state === 'idle' && hold) { hold = false; score += Math.round(r - 20); a.set(score); round++; state = 'ok'; t = 0.8; a.beep(400, 0.08); } } }; } };

  X.xsignal = { name: '신호등 건너기', icon: '🚦', desc: '초록불일 때만 누르고 걸어가요. 빨간불에 걷다 들키면 끝.', p: [['초록불 길이', 1, 5, 3], ['빨간불 길이', 1, 5, 3], ['걷는 속도', 1, 5, 3]], goals: (p) => [15 + p[2] * 4, 35 + p[2] * 8, 60 + p[2] * 12],
    mk: (p) => (a) => { let green = true; let t = 2; let dist = 0; let hold = false; let grace = 0; return {
      update(dt) { t -= dt; if (t <= 0) { green = !green; t = green ? rr(0.6 + p[0] * 0.5, 1.2 + p[0] * 0.6) : rr(0.5 + p[1] * 0.4, 1 + p[1] * 0.5); grace = 0.25; } if (grace > 0) grace -= dt; if (hold && green) { dist += (40 + p[2] * 15) * dt; a.set(Math.floor(dist / 10)); } if (hold && !green && grace <= 0) { a.beep(120, 0.2); a.end(); } },
      draw() { const c = a.c; c.fillStyle = '#222'; c.fillRect(255, 150, 70, 120); circ(c, 290, 190, 22, green ? '#333' : '#e33'); circ(c, 290, 240, 22, green ? (t < 0.5 ? '#fc3' : '#3d5') : '#333'); circ(c, 120, 300, 16, hold ? '#4cf' : '#7ab'); txt(c, `${Math.floor(dist / 10)}m`, 180, 90, '#fff', 18); },
      down() { hold = true; }, up() { hold = false; } }; } };

  X.xtorch = { name: '손전등 찾기', icon: '🔦', desc: '어두운 방에서 손전등으로 비춰 숨은 보석을 눌러 주워요.', p: [['빛 크기', 1, 5, 3], ['보석 수', 3, 8, 5], ['시간(초)', 20, 60, 40]], goals: (p) => [Math.round(p[1] * 1.6), p[1] * 3, p[1] * 5],
    mk: (p) => (a) => { const R = 30 + p[0] * 10; let gems = []; let lx = 180; let ly = 280; let n = 0; let tl = p[2]; const mk = () => { gems = Array.from({ length: p[1] }, () => ({ x: rr(30, 330), y: rr(120, 440) })); }; mk(); return {
      update(dt) { tl -= dt; if (tl <= 0) a.end(); },
      draw() { const c = a.c; gems.forEach((g) => { if (d2(g.x, g.y, lx, ly) < R * R) circ(c, g.x, g.y, 9, '#4ef'); }); c.fillStyle = 'rgba(0,0,6,.96)'; c.beginPath(); c.rect(0, 100, 360, 380); c.arc(lx, ly, R, 0, Math.PI * 2, true); c.fill('evenodd'); txt(c, `보석 ${n} · ${Math.ceil(tl)}초`, 180, 90, '#fff', 15); },
      down(pt) { lx = pt.x; ly = pt.y; const i = gems.findIndex((g) => d2(g.x, g.y, lx, ly) < 18 * 18); if (i >= 0) { gems.splice(i, 1); n++; a.set(n); a.beep(900, 0.05); if (!gems.length) { tl += 5; mk(); } } }, move(pt) { lx = pt.x; ly = pt.y; } }; } };

  X.xmagnet = { name: '자석 구슬', icon: '🧲', desc: '손가락 자석으로 쇠구슬을 끌어 별을 먹고 가시를 피해요.', p: [['끌림 세기', 1, 5, 3], ['가시 수', 0, 8, 4], ['시간(초)', 20, 60, 35], ['목숨', 1, 5, 3]], goals: (p) => [8, 16, 26],
    mk: (p) => (a) => { let b = { x: 180, y: 300, vx: 0, vy: 0 }; let fx = null; let stars = []; let mines = []; let n = 0; let lives = p[3]; let tl = p[2]; let inv = 0; const mk = () => { stars = Array.from({ length: 4 }, () => ({ x: rr(30, 330), y: rr(130, 440) })); mines = Array.from({ length: p[1] }, () => ({ x: rr(30, 330), y: rr(130, 440) })).filter((m) => d2(m.x, m.y, b.x, b.y) > 70 * 70); }; mk(); return {
      update(dt) { tl -= dt; inv -= dt; if (tl <= 0) { a.end(); return; } if (fx) { b.vx += (fx.x - b.x) * (3 + p[0] * 3) * dt; b.vy += (fx.y - b.y) * (3 + p[0] * 3) * dt; } b.vx *= 1 - 1.2 * dt; b.vy *= 1 - 1.2 * dt; b.x = cl(b.x + b.vx * dt, 12, 348); b.y = cl(b.y + b.vy * dt, 108, 462); stars = stars.filter((s) => { if (d2(s.x, s.y, b.x, b.y) < 22 * 22) { n++; a.set(n); a.beep(900, 0.04); return false; } return true; }); if (!stars.length) { tl += 4; mk(); } if (inv <= 0 && mines.some((m) => d2(m.x, m.y, b.x, b.y) < 20 * 20)) { lives--; inv = 1; a.beep(130, 0.15); if (lives <= 0) a.end(); } },
      draw() { const c = a.c; stars.forEach((s) => circ(c, s.x, s.y, 8, '#fc4')); mines.forEach((m) => circ(c, m.x, m.y, 10, '#c44')); circ(c, b.x, b.y, 11, '#9ab'); hearts(c, lives); txt(c, `별 ${n} · ${Math.ceil(tl)}초`, 220, 82, '#fff', 14); },
      down(pt) { fx = { x: pt.x, y: pt.y }; }, move(pt) { if (fx) fx = { x: pt.x, y: pt.y }; }, up() { fx = null; } }; } };

  X.xspring = { name: '스프링 점프', icon: '🦘', desc: '누르고 있으면 힘이 모여요. 놓으면 점프해 다음 기둥에 내려앉아요.', p: [['기둥 간격', 1, 5, 3], ['기둥 폭', 1, 5, 3], ['충전 시간', 1, 5, 3]], goals: (p) => [4, 9, 15],
    mk: (p) => (a) => { let pil; let px = 0; let hold = false; let pw = 0; let jump = null; let n = 0; const gap = () => rr(30 + p[0] * 15, 80 + p[0] * 28); const wd = () => rr(20 + p[1] * 10, 40 + p[1] * 12); const mk = () => { pil = [{ x: 0, w: 70 }]; for (let i = 0; i < 8; i++) { const q = pil[pil.length - 1]; pil.push({ x: q.x + q.w + gap(), w: wd() }); } }; mk(); return {
      update(dt) { if (hold && !jump) pw = Math.min(1, pw + dt / (0.5 + p[2] * 0.25)); if (jump) { jump.t += dt / 0.6; if (jump.t >= 1) { const x = jump.to; const land = pil.find((q, i) => i > 0 && x >= q.x && x <= q.x + q.w); if (land) { const sh = land.x; pil.forEach((q) => { q.x -= sh; }); pil.splice(0, pil.indexOf(land)); n++; a.set(n); a.beep(700, 0.05); while (pil.length < 9) { const q = pil[pil.length - 1]; pil.push({ x: q.x + q.w + gap(), w: wd() }); } px = Math.min(20, land.w - 6); jump = null; } else { a.beep(120, 0.2); a.end(); } } } },
      draw() { const c = a.c; pil.forEach((q) => { c.fillStyle = '#556'; c.fillRect(30 + q.x, 380, q.w, 100); }); const x = jump ? 30 + jump.from + (jump.to - jump.from) * jump.t : 30 + px; const y = jump ? 365 - Math.sin(jump.t * Math.PI) * (60 + (jump.to - jump.from) * 0.3) : 365; circ(c, x, y, 12, '#4cf'); c.fillStyle = '#334'; c.fillRect(120, 440, 120, 8); c.fillStyle = '#4c6'; c.fillRect(120, 440, 120 * pw, 8); txt(c, `건넌 기둥 ${n}`, 180, 90, '#fff', 15); },
      down() { if (!jump) { hold = true; pw = 0; } }, up() { if (!hold || jump) return; hold = false; jump = { t: 0, from: px, to: px + 30 + pw * 230 }; a.beep(500, 0.05); } }; } };

  X.xdelay = { name: '지연 커서', icon: '⏳', desc: '내 커서는 손가락보다 늦게 따라와요. 동전을 먹고 빨간 공을 피해요.', p: [['지연 시간', 1, 5, 3], ['공 수', 1, 6, 3], ['목숨', 1, 5, 3]], goals: (p) => [8, 16, 26],
    mk: (p) => (a) => { const trail = []; let cx = 180; let cy = 300; let fx = 180; let fy = 300; let t = 0; let coins = []; const balls = Array.from({ length: p[1] }, () => ({ x: rr(40, 320), y: rr(120, 420), vx: rr(-90, 90), vy: rr(-90, 90) })); let n = 0; let lives = p[2]; let inv = 0; const add = () => coins.push({ x: rr(30, 330), y: rr(120, 440) }); add(); add(); const D = 0.15 + p[0] * 0.12; return {
      update(dt) { t += dt; trail.push([t, fx, fy]); while (trail.length > 2 && trail[1][0] < t - D) trail.shift(); cx = trail[0][1]; cy = trail[0][2]; inv -= dt; balls.forEach((b) => { b.x += b.vx * dt; b.y += b.vy * dt; if (b.x < 12 || b.x > 348) b.vx = -b.vx; if (b.y < 100 || b.y > 450) b.vy = -b.vy; if (inv <= 0 && d2(b.x, b.y, cx, cy) < 22 * 22) { lives--; inv = 1.2; a.beep(130, 0.15); if (lives <= 0) a.end(); } }); coins = coins.filter((q) => { if (d2(q.x, q.y, cx, cy) < 22 * 22) { n++; a.set(n); a.beep(800, 0.04); add(); return false; } return true; }); },
      draw() { const c = a.c; coins.forEach((q) => circ(c, q.x, q.y, 9, '#fc4')); balls.forEach((b) => circ(c, b.x, b.y, 12, '#e55')); circ(c, fx, fy, 5, 'rgba(255,255,255,.3)'); circ(c, cx, cy, 11, '#4cf'); hearts(c, lives); },
      down(pt) { fx = pt.x; fy = pt.y; }, move(pt) { fx = pt.x; fy = pt.y; } }; } };

  X.xswing = { name: '그네 밀기', icon: '🎠', desc: '그네가 맨 아래에서 앞으로 나갈 때 눌러야 높이 올라가요. 엇박에 누르면 힘이 빠져요.', p: [['시간(초)', 15, 40, 25], ['바람 저항', 1, 5, 3]], goals: (p) => [30, 50, 70],
    mk: (p) => (a) => { let th = 0.15; let om = 0; let tl = p[0]; let peak = 0; return {
      update(dt) { tl -= dt; if (tl <= 0) { a.end(); return; } om += -7 * Math.sin(th) * dt * 4; th += om * dt * 4; om *= 1 - (0.04 * p[1]) * dt; const deg = Math.abs(th) * 57.3; if (deg > peak) { peak = deg; a.set(Math.round(peak)); } },
      draw() { const c = a.c; const x = 180 + Math.sin(th) * 200; const y = 130 + Math.cos(th) * 200; c.strokeStyle = '#ccd'; c.beginPath(); c.moveTo(180, 130); c.lineTo(x, y); c.stroke(); circ(c, x, y, 14, '#4cf'); txt(c, `최고 ${Math.round(peak)}° · ${Math.ceil(tl)}초`, 180, 90, '#fff', 15); },
      down() { const good = Math.abs(th) < 0.35 && Math.abs(om) > 0.05; if (good) { om += (om >= 0 ? 1 : -1) * 0.55; a.beep(600, 0.04); } else { om *= 0.8; a.beep(150, 0.05); } } }; } };

  X.xumbrella = { name: '우산 쓰기', icon: '☂️', desc: '빗방울이 바람에 날려 내려요. 우산을 좌우로 끌어 맞지 않게 막아요.', p: [['우산 크기', 1, 5, 3], ['비의 양', 1, 5, 3], ['바람 세기', 0, 5, 2], ['목숨', 1, 5, 3]], goals: (p) => [15, 30, 50],
    mk: (p) => (a) => { let ux = 180; let tx = 180; let drops = []; let sp = 0; let wind = 0; let wt = 2; let n = 0; let lives = p[3]; let inv = 0; const half = 20 + p[0] * 8; return {
      update(dt) { ux += (tx - ux) * Math.min(1, dt * 10); wt -= dt; if (wt <= 0) { wind = rr(-1, 1) * p[2] * 40; wt = rr(1.5, 3); } sp -= dt; inv -= dt; if (sp <= 0) { drops.push({ x: rr(20, 340), y: 100 }); sp = Math.max(0.12, 0.8 - p[1] * 0.1); } drops.forEach((d) => { d.y += 200 * dt; d.x += wind * dt; }); drops = drops.filter((d) => { if (d.y > 400 && d.y < 425 && Math.abs(d.x - ux) < half) { n++; a.set(n); return false; } if (d.y > 438 && Math.abs(d.x - ux) < 16 && inv <= 0) { lives--; inv = 0.8; a.beep(130, 0.15); if (lives <= 0) a.end(); return false; } return d.y < 470 && d.x > -20 && d.x < 380; }); },
      draw() { const c = a.c; c.strokeStyle = '#9cf'; drops.forEach((d) => { c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(d.x - wind * 0.06, d.y - 12); c.stroke(); }); c.fillStyle = '#e66'; c.beginPath(); c.arc(ux, 420, half, Math.PI, 0); c.fill(); circ(c, ux, 445, 12, '#4cf'); hearts(c, lives); txt(c, `막은 빗방울 ${n}`, 220, 82, '#fff', 14); },
      down(pt) { tx = pt.x; }, move(pt) { tx = pt.x; } }; } };

  X.xstick = { name: '막대 세우기', icon: '🪄', desc: '수레를 좌우로 움직여 막대가 쓰러지지 않게 세워요. 오래 버틸수록 높은 점수.', p: [['흔들림', 1, 5, 3], ['수레 속도', 1, 5, 3]], goals: (p) => [10, 25, 45],
    mk: (p) => (a) => { let th = 0.05; let om = 0; let cx = 180; let cv = 0; let tx = 180; let t = 0; let bump = 1.5; return {
      update(dt) { t += dt; const nx = cx + cl(tx - cx, -(200 + p[1] * 80) * dt, (200 + p[1] * 80) * dt); const nv = (nx - cx) / dt; const acc = (nv - cv) / dt; cv = nv; cx = nx; om += (11 * Math.sin(th) - acc * 0.012 * Math.cos(th)) * dt; om *= 1 - 0.1 * dt; th += om * dt; bump -= dt; if (bump <= 0) { om += rr(-0.15, 0.15) * p[0]; bump = rr(1.5, 3); } a.set(Math.floor(t)); if (Math.abs(th) > 1.2) a.end(); },
      draw() { const c = a.c; c.fillStyle = '#556'; c.fillRect(cx - 34, 410, 68, 10); c.strokeStyle = '#fc4'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx, 410); c.lineTo(cx + Math.sin(th) * 220, 410 - Math.cos(th) * 220); c.stroke(); txt(c, `${Math.floor(t)}초`, 180, 90, '#fff', 16); },
      down(pt) { tx = pt.x; }, move(pt) { tx = pt.x; } }; } };

  X.xsize = { name: '몸집 바꾸기', icon: '🔄', desc: '눌러서 작아졌다 커져요. 좁은 틈은 작게, 벽은 크게 지나가요.', p: [['속도', 1, 5, 3], ['간격', 1, 5, 3], ['목숨', 1, 5, 3]], goals: (p) => [10, 22, 38],
    mk: (p) => (a) => { let big = false; let items = []; let sp = 0.8; let n = 0; let lives = p[2]; return {
      update(dt) { sp -= dt; if (sp <= 0) { items.push({ x: 380, gap: Math.random() < 0.5 }); sp = Math.max(0.5, 2.4 - p[1] * 0.35 - n * 0.01); } const v = 90 + p[0] * 35 + n * 2; items.forEach((i) => { i.x -= v * dt; }); items = items.filter((i) => { if (i.x < 90 && i.x > 50 && !i.hit) { if ((i.gap && big) || (!i.gap && !big)) { i.hit = true; lives--; a.beep(130, 0.15); if (lives <= 0) a.end(); } } if (i.x < 40 && !i.done && !i.hit) { i.done = true; n++; a.set(n); a.beep(600, 0.03); } return i.x > -30; }); },
      draw() { const c = a.c; c.fillStyle = '#223'; c.fillRect(0, 300, 360, 8); items.forEach((i) => { if (i.gap) { c.fillStyle = '#c75'; c.fillRect(i.x - 14, 120, 28, 150); c.fillRect(i.x - 14, 285, 28, 15); } else { c.fillStyle = '#889'; c.fillRect(i.x - 14, 210, 28, 90); } }); const r = big ? 36 : 12; circ(c, 70, 300 - r, r, big ? '#e84' : '#4cf'); hearts(c, lives); txt(c, `${n}`, 220, 82, '#fff', 15); },
      down() { big = !big; a.beep(big ? 250 : 500, 0.03); } }; } };

  window.EDITOR_X = X;
})();
