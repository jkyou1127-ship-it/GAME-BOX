/* 오락실 1팩 6묶음 */
(() => {
  const S = window.STAGE; const A = window.PACK_API; if (!S || !A) return;
  const { ri } = A; const { W, H } = S;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const d2 = (ax, ay, bx, by) => (ax - bx) ** 2 + (ay - by) ** 2;
  const circ = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const txt = (c, s, x, y, col = '#9aa', size = 14) => { c.fillStyle = col; c.font = `${size}px sans-serif`; c.textAlign = 'center'; c.fillText(s, x, y); c.textAlign = 'left'; };
  const COLS = ['#e55', '#4d8', '#48f', '#fc4'];

  const riverhop = (a) => { let ps = []; let row = 0; let n = 0; let px = 0; const gen = () => { ps = Array.from({ length: 6 }, (_, i) => ({ x: Math.random() * W, w: 70 + Math.random() * 40, v: (i % 2 ? -1 : 1) * (50 + Math.random() * 60 + i * 6) })); }; gen(); px = W / 2; return {
    update(dt) { ps.forEach((p) => { p.x += p.v * dt; if (p.x > W + 20) p.x = -p.w; if (p.x < -p.w - 20) p.x = W; }); if (row > 0) { const p = ps[row - 1]; px += p.v * dt; if (px < 0 || px > W) a.end(); } },
    draw() { const c = a.c; c.fillStyle = '#1a3a5a'; c.fillRect(0, 60, W, 6 * 56); ps.forEach((p, i) => { c.fillStyle = '#a63'; c.fillRect(p.x, 360 - i * 56, p.w, 30); }); c.fillStyle = '#4a3'; c.fillRect(0, 392, W, 60); circ(c, px, row === 0 ? 400 : 360 - (row - 1) * 56 - 12, 11, '#fc4'); txt(c, `통나무가 겹칠 때 눌러 다음 줄로 뛰어요 · ${n}`, W / 2, 24); },
    down() { const target = ps[row]; if (!target) return; const ok = px > target.x - 4 && px < target.x + target.w + 4; if (ok) { row++; a.beep(500, 0.03); if (row >= 6) { row = 0; px = W / 2; n++; a.set(n); gen(); a.beep(900, 0.1); } } else a.end(); }, key(k) { if (k === ' ' || k === 'ArrowUp') { this.down(); return true; } } }; };

  const pinball = (a) => { let b = { x: 180, y: 60, vx: 40, vy: 0 }; let L = 0; let R = 0; let n = 0; const bum = [{ x: 110, y: 160, r: 22 }, { x: 250, y: 160, r: 22 }, { x: 180, y: 240, r: 22 }]; let tt = 0; return {
    update(dt) { tt += dt; b.vy += 500 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.x < 10) { b.x = 10; b.vx = Math.abs(b.vx); } if (b.x > W - 10) { b.x = W - 10; b.vx = -Math.abs(b.vx); } if (b.y < 10) { b.y = 10; b.vy = Math.abs(b.vy); } bum.forEach((u) => { const dx = b.x - u.x; const dy = b.y - u.y; const l = Math.hypot(dx, dy); if (l < u.r + 8) { b.vx = dx / l * 380; b.vy = dy / l * 380; n += 10; a.set(n); a.beep(600, 0.03); } }); L = Math.max(0, L - dt * 5); R = Math.max(0, R - dt * 5); const flip = (x0, dir, act) => { const x1 = x0 + dir * 70; const ytip = H - 60 - act * 50; const t = cl(((b.x - x0) / (x1 - x0)), 0, 1); const fy = (H - 60) + (ytip - (H - 60)) * t; if (b.x > Math.min(x0, x1) && b.x < Math.max(x0, x1) && Math.abs(b.y - fy) < 10 && b.vy > -50) { b.vy = -(380 + act * 380); b.vx += dir * -60 * (1 - t) + (b.x - 180) * -0.5; b.y = fy - 10; if (act > 0.2) { n += 1; a.set(n); a.beep(400, 0.02); } } }; flip(100, 1, L); flip(260, -1, R); if (b.y > H + 10) a.end(); },
    draw() { const c = a.c; bum.forEach((u) => circ(c, u.x, u.y, u.r, '#a6f')); c.strokeStyle = '#4cf'; c.lineWidth = 8; c.beginPath(); c.moveTo(100, H - 60); c.lineTo(170, H - 60 - L * 50); c.stroke(); c.beginPath(); c.moveTo(260, H - 60); c.lineTo(190, H - 60 - R * 50); c.stroke(); circ(c, b.x, b.y, 8, '#fff'); txt(c, '왼쪽 · 오른쪽 화면으로 날개를 쳐 올려요', W / 2, 24); void tt; },
    down(p) { if (p.x < W / 2) L = 1; else R = 1; }, key(k) { if (k === 'ArrowLeft') { L = 1; return true; } if (k === 'ArrowRight') { R = 1; return true; } } }; };

  const turret = (a) => { let ang = 0; let en = []; let sh = []; let sp = 1; let n = 0; return {
    update(dt) { ang += dt * 1.8; sp -= dt; if (sp <= 0) { const t = Math.random() * 6.28; en.push({ x: W / 2 + Math.cos(t) * 260, y: 240 + Math.sin(t) * 260 }); sp = Math.max(0.5, 1.2 - n * 0.02); } en.forEach((e) => { const dx = W / 2 - e.x; const dy = 240 - e.y; const l = Math.hypot(dx, dy); e.x += dx / l * (50 + n * 1.2) * dt; e.y += dy / l * (50 + n * 1.2) * dt; if (l < 24) { a.end(); } }); sh.forEach((s) => { s.x += Math.cos(s.a) * 520 * dt; s.y += Math.sin(s.a) * 520 * dt; }); for (const s of sh) for (const e of en) if (!e.dead && !s.dead && d2(s.x, s.y, e.x, e.y) < 16 * 16) { e.dead = s.dead = true; n++; a.set(n); a.beep(400, 0.03); } en = en.filter((e) => !e.dead); sh = sh.filter((s) => !s.dead && Math.abs(s.x - W / 2) < 300 && Math.abs(s.y - 240) < 300); },
    draw() { const c = a.c; en.forEach((e) => circ(c, e.x, e.y, 12, '#e55')); sh.forEach((s) => circ(c, s.x, s.y, 4, '#fff')); c.save(); c.translate(W / 2, 240); c.rotate(ang); c.fillStyle = '#4cf'; c.fillRect(0, -6, 34, 12); c.restore(); circ(c, W / 2, 240, 16, '#48f'); txt(c, '포탑이 돌아요. 적이 향한 방향에서 눌러 쏘세요', W / 2, 24); },
    down() { sh.push({ x: W / 2 + Math.cos(ang) * 30, y: 240 + Math.sin(ang) * 30, a: ang }); a.beep(200, 0.02); }, key(k) { if (k === ' ') { this.down(); return true; } } }; };

  const colorpair = (a) => { const N = 6; let g = []; let sel = -1; let tl = 60; let n = 0; const gen = () => { g = []; for (let i = 0; i < N * N / 2; i++) { const c = ri(4); g.push(c, c); } for (let i = g.length - 1; i > 0; i--) { const j = ri(i + 1); [g[i], g[j]] = [g[j], g[i]]; } }; gen(); const s = 52; const adj = (i, j) => Math.abs((i % N) - (j % N)) + Math.abs(Math.floor(i / N) - Math.floor(j / N)) === 1; return {
    update(dt) { tl -= dt; if (tl <= 0) a.end(); },
    draw() { const c = a.c; g.forEach((v, i) => { if (v >= 0) { c.fillStyle = COLS[v]; c.fillRect(24 + (i % N) * s, 80 + Math.floor(i / N) * s, s - 3, s - 3); if (i === sel) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(24 + (i % N) * s, 80 + Math.floor(i / N) * s, s - 3, s - 3); } } }); txt(c, `이웃한 같은 색 두 칸을 차례로 눌러 없애요 · ${Math.ceil(tl)}초 · ${n}판`, W / 2, 40, '#9aa', 12); },
    down(p) { const x = Math.floor((p.x - 24) / s); const y = Math.floor((p.y - 80) / s); if (x < 0 || y < 0 || x >= N || y >= N) return; const i = y * N + x; if (g[i] < 0) return; if (sel < 0) { sel = i; return; } if (sel !== i && adj(sel, i) && g[sel] === g[i]) { g[sel] = g[i] = -1; sel = -1; a.beep(600, 0.03); if (g.every((v) => v < 0)) { n++; a.set(n); tl += 15; gen(); a.beep(900, 0.1); } } else sel = i; } }; };

  const chainpop = (a) => { let bs = []; let ex = []; let used = false; let n = 0; let lv = 0; const gen = () => { bs = Array.from({ length: 14 + lv * 3 }, () => ({ x: 20 + Math.random() * (W - 40), y: 60 + Math.random() * (H - 120), vx: (Math.random() - 0.5) * 80, vy: (Math.random() - 0.5) * 80, r: 10 })); ex = []; used = false; }; gen(); let need = 4; return {
    update(dt) { bs.forEach((b) => { b.x += b.vx * dt; b.y += b.vy * dt; if (b.x < 10 || b.x > W - 10) b.vx = -b.vx; if (b.y < 50 || b.y > H - 10) b.vy = -b.vy; }); ex.forEach((e) => { e.t += dt; e.r = e.t < 0.4 ? 10 + e.t * 160 : Math.max(0, 74 - (e.t - 0.4) * 140); }); ex = ex.filter((e) => e.r > 0 || e.t < 0.4); for (const e of ex) for (let i = bs.length - 1; i >= 0; i--) if (d2(bs[i].x, bs[i].y, e.x, e.y) < (e.r + bs[i].r) ** 2) { const b = bs.splice(i, 1)[0]; ex.push({ x: b.x, y: b.y, t: 0, r: 10 }); n++; a.set(n); a.beep(300 + Math.min(20, n) * 30, 0.03); } if (used && !ex.length) { if (n >= need + lv * 0 && bs.length < 14 + lv * 3 - Math.floor((14 + lv * 3) * 0.5)) { lv++; need = n + 4; gen(); } else a.end(); } },
    draw() { const c = a.c; bs.forEach((b) => circ(c, b.x, b.y, b.r, '#4cf')); ex.forEach((e) => { c.strokeStyle = 'rgba(255,220,80,.8)'; c.lineWidth = 3; c.beginPath(); c.arc(e.x, e.y, Math.max(1, e.r), 0, 7); c.stroke(); }); txt(c, used ? '연쇄를 지켜보세요…' : `딱 한 번 눌러 연쇄 폭발! 절반 넘게 터뜨리면 다음 판 · ${lv + 1}판`, W / 2, 24, '#9aa', 12); },
    down(p) { if (used) return; used = true; ex.push({ x: p.x, y: p.y, t: 0, r: 10 }); } }; };

  const shapegate = (a) => { const SH = ['▲', '■', '●', '★']; let cur = 0; let wall = null; let n = 0; let sp = 1; const nx = () => { wall = { s: ri(4), y: -30 }; }; nx(); return {
    update(dt) { wall.y += (110 + n * 5) * dt; if (wall.y > H - 130) { if (wall.s === cur) { n++; a.set(n); a.beep(700, 0.04); nx(); } else a.end(); } void sp; },
    draw() { const c = a.c; c.fillStyle = '#334'; c.fillRect(0, wall.y, W, 40); c.fillStyle = '#000'; c.font = '36px sans-serif'; c.textAlign = 'center'; c.fillText(SH[wall.s], W / 2, wall.y + 32); c.fillStyle = '#fc4'; c.font = '60px sans-serif'; c.fillText(SH[cur], W / 2, H - 70); c.textAlign = 'left'; txt(c, '눌러서 모양을 바꿔 벽의 구멍 모양과 같게 해요 (스페이스도 돼요)', W / 2, 24, '#9aa', 12); },
    down() { cur = (cur + 1) % 4; a.beep(300 + cur * 70, 0.02); }, key(k) { if (k === ' ') { cur = (cur + 1) % 4; return true; } } }; };

  const missiledef = (a) => { let ms = []; let ex = []; let sp = 0.6; let n = 0; let ammo = 3; let hp = 3; return {
    update(dt) { sp -= dt; if (sp <= 0) { ms.push({ x: Math.random() * W, y: 0, tx: Math.random() * W, t: 0, dur: Math.max(2.5, 5 - n * 0.05) }); sp = Math.max(0.45, 1.2 - n * 0.015); } ms.forEach((m) => { m.t += dt; m.cx = m.x + (m.tx - m.x) * (m.t / m.dur); m.cy = (H - 20) * (m.t / m.dur); }); ex.forEach((e) => { e.t += dt; e.r = Math.sin(Math.min(1, e.t / 1.0) * Math.PI) * 50; }); ex = ex.filter((e) => e.t < 1); for (const m of ms) { for (const e of ex) if (d2(m.cx, m.cy, e.x, e.y) < (e.r + 4) ** 2) { m.dead = true; n++; a.set(n); a.beep(500, 0.03); } if (m.t >= m.dur && !m.dead) { m.dead = true; hp--; a.beep(120, 0.15); if (hp <= 0) { a.end(); return; } } } ms = ms.filter((m) => !m.dead); ammo = Math.min(3, ammo + dt * 0.8); },
    draw() { const c = a.c; ms.forEach((m) => { c.strokeStyle = 'rgba(255,100,100,.4)'; c.beginPath(); c.moveTo(m.x, 0); c.lineTo(m.cx, m.cy); c.stroke(); circ(c, m.cx, m.cy, 4, '#f66'); }); ex.forEach((e) => { circ(c, e.x, e.y, Math.max(1, e.r), 'rgba(255,220,80,.5)'); }); c.fillStyle = '#4d8'; c.fillRect(0, H - 14, W, 14); txt(c, `미사일 아래를 눌러 폭발을 만들어요 · 탄 ${Math.floor(ammo)} · 기지 ${'❤'.repeat(hp)}`, W / 2, 24, '#9aa', 12); },
    down(p) { if (ammo >= 1) { ammo -= 1; ex.push({ x: p.x, y: p.y, t: 0, r: 0 }); a.beep(250, 0.03); } } }; };

  const steady = (a) => { let t = 0; let px = W / 2; let dn = false; let on = 0; const cx = (y) => W / 2 + Math.sin((y + t * 80) * 0.02) * 90 + Math.sin((y + t * 80) * 0.045) * 35; const hw = () => Math.max(22, 48 - t * 0.5); return {
    update(dt) { t += dt; a.set(t * 5); if (!dn) { on += dt; if (on > 0.6) a.end(); } else on = 0; if (dn && Math.abs(px - cx(380)) > hw()) a.end(); },
    draw() { const c = a.c; c.fillStyle = 'rgba(80,200,255,.18)'; for (let y = 0; y < H; y += 6) c.fillRect(cx(y) - hw(), y, hw() * 2, 6); circ(c, px, 380, 8, dn ? '#4d8' : '#e66'); txt(c, '손가락을 대고 흘러가는 길 안에서 따라가요. 떼거나 벗어나면 끝', W / 2, 24, '#9aa', 12); },
    down(p) { dn = true; px = p.x; }, move(p) { px = p.x; }, up() { dn = false; } }; };

  S.reg([
    ['logjump', '강 건너기', '움직이는 통나무가 발밑에 올 때 눌러 한 줄씩 건너기', '통나무 가운데가 올 때까지 기다리세요.', [1, 3, 5], riverhop, 'sense'],
    ['flipperball', '핀볼', '왼쪽 · 오른쪽 화면으로 날개를 쳐서 공을 떨어뜨리지 않기', '공이 날개 끝에 닿을 때 치세요.', [60, 150, 300], pinball, 'reflex'],
    ['spinturret', '회전 포탑', '도는 포탑으로 사방에서 오는 적을 맞혀 막기', '포탑이 적 쪽으로 오기 조금 전에 누르세요.', [10, 25, 50], turret, 'sense'],
    ['pairclear', '짝 지우기', '이웃한 같은 색 두 칸을 눌러 판을 비우기. 60초', '가장자리부터 지우면 편해요.', [2, 4, 7], colorpair, 'brain'],
    ['chainburst', '연쇄 폭발', '딱 한 번 눌러 연쇄 폭발로 거품을 터뜨리기', '거품이 빽빽한 곳을 노리세요.', [8, 20, 40], chainpop, 'sense'],
    ['shapecycle', '모양 맞추기', '눌러서 모양을 바꿔 벽의 구멍과 같게 하기', '미리 바꿔 두면 여유가 생겨요.', [10, 25, 50], shapegate, 'reflex'],
    ['skyguard', '미사일 방어', '내려오는 미사일 앞에 폭발을 만들어 막기. 탄은 천천히 차요', '미사일의 앞쪽을 노려야 맞아요.', [10, 25, 45], missiledef, 'sense'],
    ['steadyline', '손 떨지 않기', '흘러가는 길 안에서 손가락을 따라가기', '큰 곡선은 손목 말고 팔로 움직이세요.', [60, 150, 300], steady, 'sense'],
  ]);
})();
