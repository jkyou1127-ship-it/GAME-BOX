/* 오락실 1팩 2묶음: 규칙이 서로 다른 오락실 게임. 공통 틀은 stage1.js 의 arcade */
(() => {
  const S = window.STAGE; const A = window.PACK_API; if (!S || !A) return;
  const { ri } = A; const { W, H } = S;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const d2 = (ax, ay, bx, by) => (ax - bx) ** 2 + (ay - by) ** 2;
  const circ = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };

  const balloon = (a) => { let bs = []; let sp = 0.9; let miss = 0; let n = 0; return {
    update(dt) { sp -= dt; if (sp <= 0) { bs.push({ x: 30 + Math.random() * (W - 60), y: H + 30, v: 70 + Math.random() * 60 + n * 2, h: ri(360) }); sp = Math.max(0.35, 0.9 - n * 0.02); } bs.forEach((b) => { b.y -= b.v * dt; }); const out = bs.filter((b) => b.y < -30); miss += out.length; bs = bs.filter((b) => b.y >= -30); if (miss >= 3) a.end(); },
    draw() { bs.forEach((b) => circ(a.c, b.x, b.y, 24, `hsl(${b.h},70%,60%)`)); a.c.fillStyle = '#e66'; a.c.font = '16px sans-serif'; a.c.fillText('❤'.repeat(3 - miss), 40, 24); },
    down(p) { for (let i = bs.length - 1; i >= 0; i--) if (d2(p.x, p.y, bs[i].x, bs[i].y) < 30 * 30) { bs.splice(i, 1); n++; a.set(n); a.beep(500 + n * 6, 0.03); break; } } }; };

  const starcatch = (a) => { let px = W / 2; let it = []; let sp = 0.5; let n = 0; const mv = (p) => { px = cl(p.x, 30, W - 30); }; return {
    update(dt) { sp -= dt; if (sp <= 0) { it.push({ x: 20 + Math.random() * (W - 40), y: -10, v: 140 + n * 3, bomb: Math.random() < 0.22 + Math.min(0.2, n * 0.004) }); sp = Math.max(0.28, 0.6 - n * 0.008); } it.forEach((s) => { s.y += s.v * dt; }); for (const s of it) { if (s.y > H - 50 && s.y < H - 20 && Math.abs(s.x - px) < 36) { if (s.bomb) { a.end(); return; } s.y = 9999; n++; a.set(n); a.beep(800, 0.03); } } it = it.filter((s) => s.y < H + 20); },
    draw() { const c = a.c; it.forEach((s) => circ(c, s.x, s.y, 10, s.bomb ? '#e44' : '#fd4')); c.fillStyle = '#4cf'; c.fillRect(px - 36, H - 40, 72, 12); }, move: mv, down: mv }; };

  const shooter = (a) => { let px = W / 2; let sh = []; let en = []; let fire = 0; let sp = 1; let n = 0; let miss = 0; const mv = (p) => { px = cl(p.x, 16, W - 16); }; return {
    update(dt) { fire -= dt; if (fire <= 0) { sh.push({ x: px, y: H - 50 }); fire = 0.22; } sp -= dt; if (sp <= 0) { en.push({ x: 20 + Math.random() * (W - 40), y: -10, v: 60 + n * 1.5, hp: 1 }); sp = Math.max(0.4, 1 - n * 0.015); } sh.forEach((s) => { s.y -= 520 * dt; }); en.forEach((e) => { e.y += e.v * dt; });
      for (const s of sh) for (const e of en) if (!e.dead && !s.dead && d2(s.x, s.y, e.x, e.y) < 18 * 18) { e.dead = s.dead = true; n++; a.set(n); a.beep(300, 0.03); } sh = sh.filter((s) => !s.dead && s.y > -10); const gone = en.filter((e) => e.y > H); miss += gone.length; en = en.filter((e) => !e.dead && e.y <= H); if (miss >= 3) a.end(); },
    draw() { const c = a.c; c.fillStyle = '#4cf'; c.beginPath(); c.moveTo(px, H - 56); c.lineTo(px - 14, H - 30); c.lineTo(px + 14, H - 30); c.fill(); c.fillStyle = '#fff'; sh.forEach((s) => c.fillRect(s.x - 1, s.y, 3, 10)); en.forEach((e) => circ(c, e.x, e.y, 13, '#e66')); c.fillStyle = '#e66'; c.fillText('❤'.repeat(3 - miss), 20, 24); }, move: mv, down: mv }; };

  const juggle = (a) => { let x = W / 2; let y = 120; let vx = 40; let vy = 0; let n = 0; return {
    update(dt) { vy += 700 * dt; x += vx * dt; y += vy * dt; if (x < 20 || x > W - 20) { vx = -vx; x = cl(x, 20, W - 20); } if (y > H + 20) a.end(); },
    draw() { circ(a.c, x, y, 20, '#fc4'); a.c.fillStyle = '#9aa'; a.c.fillText('공 아래를 눌러 위로 튕겨요', 90, 20); },
    down(p) { if (d2(p.x, p.y, x, y) < 55 * 55 && p.y > y - 10) { vy = -520 - Math.min(150, n * 3); vx = (x - p.x) * 8; n++; a.set(n); a.beep(500, 0.03); } } }; };

  const pong = (a) => { let px = W / 2; let ax = W / 2; let bx = W / 2; let by = 200; let vx = 150; let vy = 220; let n = 0; const mv = (p) => { px = cl(p.x, 35, W - 35); }; return {
    update(dt) { ax += cl(bx - ax, -1, 1) * Math.min(Math.abs(bx - ax) * 6, 150 + n * 6) * dt; bx += vx * dt; by += vy * dt; if (bx < 8 || bx > W - 8) { vx = -vx; bx = cl(bx, 8, W - 8); }
      if (by < 36 && vy < 0 && Math.abs(bx - ax) < 38) { vy = -vy; vx += (bx - ax) * 2; } else if (by < 0) { vy = Math.abs(vy); n += 1; a.set(n); }
      if (by > H - 36 && vy > 0 && Math.abs(bx - px) < 38) { vy = -Math.abs(vy) * 1.04; vx = (bx - px) * 6; a.beep(400, 0.03); n++; a.set(n); } if (by > H + 10) a.end(); },
    draw() { const c = a.c; c.fillStyle = '#e66'; c.fillRect(ax - 35, 20, 70, 8); c.fillStyle = '#4cf'; c.fillRect(px - 35, H - 28, 70, 8); circ(c, bx, by, 7, '#fff'); }, move: mv, down: mv }; };

  const ringgate = (a) => { let ang = 0; let w = 2.4; let dot = null; let n = 0; const CX = W / 2; const CY = 170; const R = 70; const gap = 0.9; return {
    update(dt) { ang += w * dt; if (dot) { dot.y -= 700 * dt; const dy = Math.abs(dot.y - CY); if (!dot.hit && dy < 6) { dot.hit = true; const g = ((-Math.PI / 2 - ang) % (Math.PI * 2) + Math.PI * 4) % (Math.PI * 2); const nearGap = Math.min(g, Math.PI * 2 - g) < gap / 2; if (!nearGap && Math.abs(dot.x - CX) < R) { a.end(); return; } } if (dot.y < 20) { dot = null; n++; a.set(n); w += 0.12; a.beep(700, 0.05); } } },
    draw() { const c = a.c; c.strokeStyle = '#4cf'; c.lineWidth = 10; c.beginPath(); c.arc(CX, CY, R, ang + gap / 2, ang + Math.PI * 2 - gap / 2); c.stroke(); circ(c, CX, dot ? dot.y : H - 40, 8, '#fd4'); c.fillStyle = '#9aa'; c.fillText('틈이 위로 올 때 눌러 발사', 100, H - 10); },
    down() { if (!dot) dot = { x: CX, y: H - 40 }; } }; };

  const lander = (a) => { let y = 30; let vy = 0; let x = W / 2; let fuel = 100; let held = false; let padX = 40 + Math.random() * (W - 160); let n = 0; return {
    update(dt) { vy += 120 * dt; if (held && fuel > 0) { vy -= 330 * dt; fuel -= 28 * dt; } y += vy * dt; if (y > H - 40) { if (vy < 55 && x > padX && x < padX + 80) { n++; a.set(n); a.beep(900, 0.1); y = 30; vy = 0; fuel = Math.min(100, fuel + 40); padX = 20 + Math.random() * (W - 120); x = 40 + Math.random() * (W - 80); } else a.end(); } },
    draw() { const c = a.c; c.fillStyle = '#4d8'; c.fillRect(padX, H - 36, 80, 6); c.fillStyle = '#fff'; c.fillRect(x - 8, y - 12, 16, 16); if (held && fuel > 0) { c.fillStyle = '#fa4'; c.fillRect(x - 3, y + 4, 6, 10); } c.fillStyle = '#9aa'; c.fillText(`연료 ${Math.max(0, Math.round(fuel))}  속도 ${Math.round(vy)}`, 10, 20); c.fillText('꾹 누르면 위로 분사 · 천천히 착륙', 80, H - 8); },
    down() { held = true; }, up() { held = false; }, key(k, d) { if (k === ' ' || k === 'ArrowUp') { held = d; return true; } } }; };

  const dodgeorb = (a) => { let px = W / 2; let py = H - 80; let bl = []; let t = 0; let sp = 0; const mv = (p) => { px = cl(p.x, 10, W - 10); py = cl(p.y, 10, H - 10); }; return {
    update(dt) { t += dt; a.set(t * 10); sp -= dt; if (sp <= 0) { const k = 8 + Math.floor(t / 5); const o = Math.random() * 6.28; for (let i = 0; i < k; i++) { const an = o + (i / k) * 6.28; bl.push({ x: W / 2, y: 120, vx: Math.cos(an) * (90 + t * 2), vy: Math.sin(an) * (90 + t * 2) }); } sp = 1.2; } bl.forEach((b) => { b.x += b.vx * dt; b.y += b.vy * dt; }); bl = bl.filter((b) => b.x > -10 && b.x < W + 10 && b.y > -10 && b.y < H + 10); for (const b of bl) if (d2(b.x, b.y, px, py) < 11 * 11) { a.end(); return; } },
    draw() { bl.forEach((b) => circ(a.c, b.x, b.y, 5, '#f66')); circ(a.c, W / 2, 120, 10, '#a6f'); circ(a.c, px, py, 6, '#4cf'); }, move: mv, down: mv }; };

  const shield = (a) => { let ang = 0; let ps = []; let sp = 0.8; let n = 0; const CX = W / 2; const CY = H / 2; const pt = (p) => { ang = Math.atan2(p.y - CY, p.x - CX); }; return {
    update(dt) { sp -= dt; if (sp <= 0) { const an = Math.random() * 6.28; ps.push({ x: CX + Math.cos(an) * 260, y: CY + Math.sin(an) * 260, an, d: 260 }); sp = Math.max(0.35, 0.8 - n * 0.012); } for (const p of ps) { p.d -= (90 + n * 2.5) * dt; p.x = CX + Math.cos(p.an) * p.d; p.y = CY + Math.sin(p.an) * p.d; if (p.d < 62 && p.d > 40) { let df = Math.abs(((p.an - ang + Math.PI * 3) % (Math.PI * 2)) - Math.PI); df = Math.PI - df; if (df < 0.6) { p.dead = true; n++; a.set(n); a.beep(600, 0.03); } } else if (p.d <= 30) { a.end(); return; } } ps = ps.filter((p) => !p.dead); },
    draw() { const c = a.c; circ(c, CX, CY, 22, '#fc4'); c.strokeStyle = '#4cf'; c.lineWidth = 8; c.beginPath(); c.arc(CX, CY, 52, ang - 0.6, ang + 0.6); c.stroke(); ps.forEach((p) => circ(c, p.x, p.y, 6, '#f66')); }, move: pt, down: pt }; };

  const swipedir = (a) => { const D = [[1, 0, '→'], [-1, 0, '←'], [0, 1, '↓'], [0, -1, '↑']]; let cur = D[ri(4)]; let tl = 1.6; let n = 0; let sx = 0; let sy = 0; let dn = false; return {
    update(dt) { tl -= dt; if (tl <= 0) a.end(); },
    draw() { const c = a.c; c.fillStyle = '#fff'; c.font = '120px sans-serif'; c.textAlign = 'center'; c.fillText(cur[2], W / 2, 240); c.fillStyle = '#4cf'; c.fillRect(30, 380, (W - 60) * cl(tl / Math.max(0.55, 1.6 - n * 0.03), 0, 1), 10); c.font = '16px sans-serif'; c.fillStyle = '#9aa'; c.fillText('화살표 방향으로 쓸어 넘기세요 (방향키도 돼요)', W / 2, 420); c.textAlign = 'left'; },
    down(p) { dn = true; sx = p.x; sy = p.y; },
    up(p) { if (!dn) return; dn = false; const dx = p.x - sx; const dy = p.y - sy; if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return; const m = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]; this.try(m); },
    try(m) { if (m[0] === cur[0] && m[1] === cur[1]) { n++; a.set(n); cur = D[ri(4)]; tl = Math.max(0.55, 1.6 - n * 0.03); a.beep(600, 0.03); } else a.end(); },
    key(k) { const m = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[k]; if (m) { this.try(m); return true; } } }; };

  const colorlane = (a) => { const COL = ['#e55', '#4d8', '#48f']; let b = null; let n = 0; const spawn = () => { b = { lane: ri(3), col: ri(3), y: -20 }; }; spawn(); return {
    update(dt) { b.y += (130 + n * 5) * dt; if (b.y > H - 40) a.end(); },
    draw() { const c = a.c; for (let i = 0; i < 3; i++) { c.fillStyle = COL[i]; c.fillRect(i * (W / 3) + 4, H - 36, W / 3 - 8, 30); } circ(c, b.lane * (W / 3) + W / 6, b.y, 18, COL[b.col]); c.fillStyle = '#9aa'; c.fillText('공 색과 같은 색 칸을 누르세요 (1 2 3)', 60, 20); },
    pick(i) { if (i === b.col) { n++; a.set(n); a.beep(500 + i * 120, 0.04); spawn(); } else a.end(); },
    down(p) { if (p.y > H - 120) this.pick(Math.floor(p.x / (W / 3))); }, key(k) { if (k === '1' || k === '2' || k === '3') { this.pick(Number(k) - 1); return true; } } }; };

  const balance = (a) => { let th = 0; let w = 0; let t = 0; let dir = 0; return {
    update(dt) { t += dt; a.set(t * 5); w += (th * (2.2 + t * 0.05) + (Math.sin(t * 1.7) + Math.sin(t * 0.9)) * 0.35 + dir * -2.6) * dt; w *= 0.985; th += w * dt; if (Math.abs(th) > 1.1) a.end(); },
    draw() { const c = a.c; c.save(); c.translate(W / 2, 330); c.rotate(th); c.strokeStyle = '#fc4'; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -180); c.stroke(); circ(c, 0, -180, 14, '#e66'); c.restore(); c.fillStyle = '#556'; c.fillRect(W / 2 - 60, 330, 120, 10); c.fillStyle = '#9aa'; c.fillText('쓰러지는 쪽의 반대편을 누르세요', 70, 420); },
    down(p) { dir = p.x < W / 2 ? -1 : 1; }, up() { dir = 0; }, key(k, d) { if (k === 'ArrowLeft') { dir = d ? -1 : 0; return true; } if (k === 'ArrowRight') { dir = d ? 1 : 0; return true; } } }; };

  const traffic = (a) => { let lane = 1; let cars = []; let sp = 0.6; let t = 0; return {
    update(dt) { t += dt; a.set(t * 5); sp -= dt; if (sp <= 0) { cars.push({ l: ri(3), y: -40 }); if (Math.random() < 0.4) cars.push({ l: ri(3), y: -40 }); sp = Math.max(0.35, 0.8 - t * 0.01); } cars.forEach((c) => { c.y += (200 + t * 4) * dt; }); cars = cars.filter((c) => c.y < H + 40); for (const c of cars) if (c.l === lane && c.y > H - 110 && c.y < H - 50) { a.end(); return; } },
    draw() { const c = a.c; c.strokeStyle = '#445'; c.setLineDash([12, 12]); [W / 3, 2 * W / 3].forEach((x) => { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }); c.setLineDash([]); cars.forEach((o) => { c.fillStyle = '#e66'; c.fillRect(o.l * (W / 3) + 30, o.y, W / 3 - 60, 50); }); c.fillStyle = '#4cf'; c.fillRect(lane * (W / 3) + 30, H - 100, W / 3 - 60, 50); },
    down(p) { lane = cl(lane + (p.x < W / 2 ? -1 : 1), 0, 2); }, key(k) { if (k === 'ArrowLeft') { lane = cl(lane - 1, 0, 2); return true; } if (k === 'ArrowRight') { lane = cl(lane + 1, 0, 2); return true; } } }; };

  const stickbridge = (a) => { let st = 'idle'; let len = 0; let fall = 0; let px = 60; let cur = { x: 20, w: 80 }; let nxt; let n = 0; let walk = 0; const mk = () => { const w = 30 + ri(60); nxt = { x: cur.x + cur.w + 40 + ri(120), w }; }; mk(); return {
    update(dt) { if (st === 'grow') len += 220 * dt; else if (st === 'fall') { fall += dt * 3; if (fall >= 1.57) { fall = 1.57; const e = cur.x + cur.w + len; if (e >= nxt.x && e <= nxt.x + nxt.w) { st = 'walk'; walk = cur.x + cur.w - 8; } else { st = 'drop'; walk = cur.x + cur.w - 8; } } } else if (st === 'walk') { walk += 260 * dt; if (walk >= nxt.x + nxt.w - 10) { n++; a.set(n); a.beep(800, 0.06); cur = nxt; const sh = cur.x; cur = { x: 20, w: cur.w }; void sh; mk(); len = 0; fall = 0; st = 'idle'; } } else if (st === 'drop') { walk += 200 * dt; if (walk > cur.x + cur.w + len + 10) { a.end(); } } },
    draw() { const c = a.c; c.fillStyle = '#556'; c.fillRect(cur.x, 330, cur.w, 150); c.fillRect(nxt.x, 330, nxt.w, 150); c.strokeStyle = '#fc4'; c.lineWidth = 6; c.save(); c.translate(cur.x + cur.w, 330); c.rotate(st === 'idle' || st === 'grow' ? 0 : fall); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -len); c.stroke(); c.restore(); const px2 = st === 'walk' || st === 'drop' ? walk : cur.x + cur.w - 18; circ(c, px2, st === 'drop' && walk > cur.x + cur.w + len ? 330 + (walk - cur.x - cur.w - len) * 6 : 318, 8, '#4cf'); c.fillStyle = '#9aa'; c.fillText('꾹 눌러 다리를 늘리고, 떼면 쓰러져요', 70, 60); void px; },
    down() { if (st === 'idle') { st = 'grow'; len = 0; } }, up() { if (st === 'grow') { st = 'fall'; fall = 0; } }, key(k, d) { if (k === ' ') { if (d) this.down(); else this.up(); return true; } } }; };

  const shell = (a) => { let cups = [0, 1, 2]; let ball = 1; let ph = 'show'; let t = 0; let swaps = 3; let done = 0; let n = 0; let pos = [0, 1, 2]; let sw = null; const X = (i) => 70 + i * 110; return {
    update(dt) { t += dt; if (ph === 'show' && t > 1.2) { ph = 'shuffle'; t = 0; } if (ph === 'shuffle') { if (!sw) { if (done >= swaps) { ph = 'pick'; return; } let i = ri(3); let j = (i + 1 + ri(2)) % 3; sw = { i, j, p: 0 }; } sw.p += dt * (3 + n * 0.5); if (sw.p >= 1) { const tmp = pos[sw.i]; pos[sw.i] = pos[sw.j]; pos[sw.j] = tmp; sw = null; done++; } } },
    draw() { const c = a.c; for (let i = 0; i < 3; i++) { let x = X(pos[i]); let y = 250; if (sw && (i === sw.i || i === sw.j)) { const o = i === sw.i ? sw.j : sw.i; x = X(pos[i]) + (X(pos[o]) - X(pos[i])) * sw.p; y -= Math.sin(sw.p * Math.PI) * (i === sw.i ? 40 : -40); } c.fillStyle = '#c84'; c.beginPath(); c.moveTo(x - 36, y + 50); c.lineTo(x - 26, y - 30); c.lineTo(x + 26, y - 30); c.lineTo(x + 36, y + 50); c.fill(); if (ph === 'show' && i === ball) circ(c, x, y + 62, 12, '#fff'); } c.fillStyle = '#9aa'; c.textAlign = 'center'; c.fillText(ph === 'pick' ? '공이 있는 컵을 누르세요' : ph === 'show' ? '공 위치를 기억하세요' : '섞는 중…', W / 2, 150); c.textAlign = 'left'; },
    down(p) { if (ph !== 'pick') return; for (let i = 0; i < 3; i++) if (Math.abs(p.x - X(pos[i])) < 40 && Math.abs(p.y - 250) < 70) { if (i === ball) { n++; a.set(n); a.beep(800, 0.1); swaps = 3 + n; done = 0; ball = ri(3); ph = 'show'; t = 0; } else a.end(); } } }; };

  const lightsout = (a) => { const N = 5; let g; let tl = 90; let n = 0; const gen = () => { g = Array.from({ length: N * N }, () => false); for (let i = 0; i < 6 + n; i++) tog(ri(N), ri(N)); if (g.every((v) => !v)) tog(2, 2); }; const tog = (x, y) => { [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const X = x + dx; const Y = y + dy; if (X >= 0 && Y >= 0 && X < N && Y < N) g[Y * N + X] = !g[Y * N + X]; }); }; gen(); return {
    update(dt) { tl -= dt; if (tl <= 0) a.end(); },
    draw() { const c = a.c; const s = 62; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { c.fillStyle = g[y * N + x] ? '#fd4' : '#223'; c.fillRect(25 + x * s, 40 + y * s, s - 6, s - 6); } c.fillStyle = '#9aa'; c.fillText(`남은 시간 ${Math.ceil(tl)}초 · 눌러서 모두 끄기 (누른 칸과 상하좌우가 바뀌어요)`, 10, 24); },
    down(p) { const s = 62; const x = Math.floor((p.x - 25) / s); const y = Math.floor((p.y - 40) / s); if (x < 0 || y < 0 || x >= N || y >= N) return; tog(x, y); a.beep(400, 0.02); if (g.every((v) => !v)) { n++; a.set(n); tl += 8; gen(); a.beep(900, 0.1); } } }; };

  const tictac = (a) => { let b = Array(9).fill(0); let n = 0; let turn = 1; let msg = ''; const L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]; const win = (p) => L.some((l) => l.every((i) => b[i] === p)); const fin = (r) => { if (r === 'w') { n++; a.set(n); msg = '이겼어요!'; b = Array(9).fill(0); } else if (r === 'd') { msg = '비겼어요'; b = Array(9).fill(0); } else { a.end(); } };
    const find = (p) => { for (const l of L) { const v = l.map((i) => b[i]); if (v.filter((x) => x === p).length === 2 && v.includes(0)) return l[v.indexOf(0)]; } return -1; };
    return { update() {}, draw() { const c = a.c; c.strokeStyle = '#789'; c.lineWidth = 3; for (let i = 1; i < 3; i++) { c.beginPath(); c.moveTo(30 + i * 100, 60); c.lineTo(30 + i * 100, 360); c.stroke(); c.beginPath(); c.moveTo(30, 60 + i * 100); c.lineTo(330, 60 + i * 100); c.stroke(); } c.font = '70px sans-serif'; c.textAlign = 'center'; b.forEach((v, i) => { if (v) { c.fillStyle = v === 1 ? '#4cf' : '#f66'; c.fillText(v === 1 ? 'O' : 'X', 80 + (i % 3) * 100, 130 + Math.floor(i / 3) * 100); } }); c.font = '16px sans-serif'; c.fillStyle = '#9aa'; c.fillText(`${msg || '내 차례 (O)'}  · 연승 ${n}`, W / 2, 420); c.textAlign = 'left'; },
      down(p) { const x = Math.floor((p.x - 30) / 100); const y = Math.floor((p.y - 60) / 100); if (x < 0 || y < 0 || x > 2 || y > 2 || b[y * 3 + x]) return; b[y * 3 + x] = 1; if (win(1)) { fin('w'); return; } if (b.every((v) => v)) { fin('d'); return; } let m = find(2); if (m < 0) m = find(1); if (m < 0 || Math.random() < 0.18) { const e = b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0); m = e[ri(e.length)]; } b[m] = 2; if (win(2)) { fin('l'); return; } if (b.every((v) => v)) fin('d'); void turn; } }; };

  const mines = (a) => { const N = 8; const M = 10; let mine; let open; let flag; let started = false; let opened = 0; let mode = 0; const cs = 40; const nb = (x, y) => { const o = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && x + dx >= 0 && y + dy >= 0 && x + dx < N && y + dy < N) o.push([x + dx, y + dy]); return o; }; mine = Array(N * N).fill(false); open = Array(N * N).fill(false); flag = Array(N * N).fill(false);
    const cnt = (x, y) => nb(x, y).filter(([X, Y]) => mine[Y * N + X]).length;
    const reveal = (x, y) => { const st = [[x, y]]; while (st.length) { const [X, Y] = st.pop(); const i = Y * N + X; if (open[i] || flag[i]) continue; open[i] = true; opened++; if (cnt(X, Y) === 0) nb(X, Y).forEach((q) => st.push(q)); } a.set(opened); };
    return { update() {}, draw() { const c = a.c; c.font = '20px sans-serif'; c.textAlign = 'center'; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; c.fillStyle = open[i] ? '#334' : '#678'; c.fillRect(20 + x * cs, 40 + y * cs, cs - 2, cs - 2); if (open[i] && cnt(x, y)) { c.fillStyle = ['', '#4cf', '#4d8', '#fc4', '#f84', '#f66', '#f6f', '#fff', '#fff'][cnt(x, y)]; c.fillText(String(cnt(x, y)), 20 + x * cs + cs / 2, 40 + y * cs + 27); } if (flag[i]) { c.fillStyle = '#f66'; c.fillText('⚑', 20 + x * cs + cs / 2, 40 + y * cs + 27); } } c.font = '14px sans-serif'; c.fillStyle = '#9aa'; c.fillText(`지뢰 ${M}개 · ${mode ? '깃발 모드' : '열기 모드'} (아래를 눌러 바꿔요)`, W / 2, 400); c.fillStyle = '#556'; c.fillRect(110, 420, 140, 36); c.fillStyle = '#fff'; c.fillText(mode ? '⚑ → 열기로' : '열기 → ⚑로', W / 2, 443); c.textAlign = 'left'; },
      down(p) { if (p.y > 415) { mode ^= 1; return; } const x = Math.floor((p.x - 20) / cs); const y = Math.floor((p.y - 40) / cs); if (x < 0 || y < 0 || x >= N || y >= N) return; const i = y * N + x; if (mode) { if (!open[i]) flag[i] = !flag[i]; return; } if (flag[i] || open[i]) return; if (!started) { started = true; let k = 0; while (k < M) { const m = ri(N * N); if (!mine[m] && Math.abs(m % N - x) > 1 || !mine[m] && Math.abs(Math.floor(m / N) - y) > 1) { if (!mine[m]) { mine[m] = true; k++; } } } } if (mine[i]) { a.end(); return; } reveal(x, y); if (opened >= N * N - M) { a.set(opened + 30); a.end(); } } }; };

  const archery = (a) => { let t = 0; let shots = 0; let tot = 0; let hold = null; return {
    update(dt) { t += dt; if (hold && (hold.t -= dt) <= 0) { hold = null; shots++; if (shots >= 5) a.end(); } },
    draw() { const c = a.c; const cx = W / 2; const cy = 200; [100, 75, 50, 25].forEach((r, i) => circ(c, cx, cy, r, ['#fff', '#4cf', '#e55', '#fd4'][i])); const x = cx + Math.sin(t * 1.9) * 80 + Math.sin(t * 3.1) * 40; const y = cy + Math.cos(t * 1.4) * 70 + Math.cos(t * 2.7) * 35; this.x = x; this.y = y; c.strokeStyle = '#000'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 14, y); c.lineTo(x + 14, y); c.moveTo(x, y - 14); c.lineTo(x, y + 14); c.stroke(); if (hold) circ(c, hold.x, hold.y, 4, '#000'); c.fillStyle = '#9aa'; c.fillText(`화살 ${5 - shots}발 남음 · 흔들리는 조준이 과녁 가운데에 올 때 누르세요`, 12, 24); },
    down() { if (hold || shots >= 5) return; const d = Math.sqrt(d2(this.x, this.y, W / 2, 200)); const pts = d < 25 ? 10 : d < 50 ? 7 : d < 75 ? 4 : d < 100 ? 2 : 0; tot += pts; a.set(tot); hold = { x: this.x, y: this.y, t: 0.5 }; a.beep(300 + pts * 50, 0.05); }, key(k) { if (k === ' ') { this.down(); return true; } } }; };

  const putt = (a) => { let bx = 60; let by = 400; let vx = 0; let vy = 0; let hx = 200; let hy = 100; let n = 0; let strokes = 0; let drag = null; const newHole = () => { hx = 40 + Math.random() * (W - 80); hy = 60 + Math.random() * 160; }; newHole(); return {
    update(dt) { bx += vx * dt; by += vy * dt; const f = Math.pow(0.35, dt); vx *= f; vy *= f; if (bx < 10 || bx > W - 10) { vx = -vx; bx = cl(bx, 10, W - 10); } if (by < 10 || by > H - 10) { vy = -vy; by = cl(by, 10, H - 10); } const sp = Math.hypot(vx, vy); if (sp < 6) { vx = vy = 0; } if (d2(bx, by, hx, hy) < 14 * 14 && sp < 260) { n++; a.set(n); a.beep(900, 0.1); strokes = 0; newHole(); bx = 40 + Math.random() * (W - 80); by = H - 60; vx = vy = 0; } else if (sp === 0 && strokes >= 3) a.end(); },
    draw() { const c = a.c; circ(c, hx, hy, 14, '#000'); circ(c, bx, by, 8, '#fff'); if (drag) { c.strokeStyle = '#fc4'; c.lineWidth = 3; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + (bx - drag.x), by + (by - drag.y)); c.stroke(); } c.fillStyle = '#9aa'; c.fillText(`${3 - strokes}번 남음 · 당겼다 놓으면 반대 방향으로 굴러가요`, 20, 24); },
    down(p) { if (!vx && !vy) drag = p; }, move(p) { if (drag) drag = p; }, up(p) { if (!drag) return; const dx = (bx - p.x) * 5; const dy = (by - p.y) * 5; const sp = Math.hypot(dx, dy); drag = null; if (sp < 30) return; const k = Math.min(1, 520 / sp); vx = dx * k; vy = dy * k; strokes++; } }; };

  const gravflip = (a) => { let up = false; let y = 0; let t = 0; let obs = []; let sp = 0.8; const T = 70; return {
    update(dt) { t += dt; a.set(t * 5); const v = 200 + t * 6; sp -= dt; if (sp <= 0) { obs.push({ x: W + 10, top: Math.random() < 0.5 }); sp = 0.6 + Math.random() * 0.6 + 100 / v; } obs.forEach((o) => { o.x -= v * dt; }); obs = obs.filter((o) => o.x > -30); y += ((up ? 1 : 0) - y) * Math.min(1, dt * 14); for (const o of obs) if (o.x < 90 && o.x > 50 && (o.top ? y > 0.5 : y <= 0.5)) { a.end(); return; } },
    draw() { const c = a.c; c.fillStyle = '#334'; c.fillRect(0, T, W, 4); c.fillRect(0, H - T, W, 4); const py = H - T - 20 - y * (H - 2 * T - 20); c.fillStyle = '#4cf'; c.fillRect(60, py, 20, 20); c.fillStyle = '#e66'; obs.forEach((o) => c.fillRect(o.x, o.top ? T + 4 : H - T - 34, 22, 30)); c.fillStyle = '#9aa'; c.fillText('누르면 천장 ↔ 바닥으로 뒤집혀요', 80, 40); },
    down() { up = !up; a.beep(400, 0.03); }, key(k) { if (k === ' ') { up = !up; return true; } } }; };

  const slice = (a) => { let fr = []; let sp = 0.5; let n = 0; let miss = 0; let dn = false; let lp = null; return {
    update(dt) { sp -= dt; if (sp <= 0) { fr.push({ x: 40 + Math.random() * (W - 80), y: H + 20, vx: (Math.random() - 0.5) * 80, vy: -(420 + Math.random() * 120), bomb: Math.random() < 0.2 }); sp = Math.max(0.35, 0.8 - n * 0.01); } fr.forEach((f) => { f.vy += 520 * dt; f.x += f.vx * dt; f.y += f.vy * dt; }); const gone = fr.filter((f) => f.y > H + 30 && f.vy > 0); gone.forEach((f) => { if (!f.bomb) miss++; }); fr = fr.filter((f) => !(f.y > H + 30 && f.vy > 0)); if (miss >= 3) a.end(); },
    draw() { fr.forEach((f) => circ(a.c, f.x, f.y, 20, f.bomb ? '#222' : '#f84')); a.c.fillStyle = '#e66'; a.c.fillText('❤'.repeat(3 - miss), 20, 24); fr.filter((f) => f.bomb).forEach((f) => { a.c.fillStyle = '#f44'; a.c.fillText('✕', f.x - 5, f.y + 5); }); },
    cut(p) { for (let i = fr.length - 1; i >= 0; i--) { const f = fr[i]; if (d2(p.x, p.y, f.x, f.y) < 28 * 28) { if (f.bomb) { a.end(); return; } fr.splice(i, 1); n++; a.set(n); a.beep(700, 0.03); } } },
    down(p) { dn = true; lp = p; this.cut(p); }, move(p) { if (dn) { this.cut(p); lp = p; } }, up() { dn = false; void lp; } }; };

  const zigzag = (a) => { let bx = 0; let dir = 1; let dist = 0; let pts = []; for (let i = 0; i < 80; i++) pts.push(0); let c0 = 0; let t = 0; const seg = 40; const cx = (d) => { const i = Math.floor(d / seg); return (pts[i] + (pts[i + 1] - pts[i]) * ((d % seg) / seg)); }; let cur = 0; for (let i = 1; i < 400; i++) { cur = cl(cur + (Math.random() < 0.5 ? -1 : 1) * (50 + Math.random() * 40), -110, 110); pts[i] = cur; } const sp = 170; return {
    update(dt) { t += dt; dist += sp * dt; bx += dir * 130 * dt; a.set(dist / 20); const hw = Math.max(26, 54 - t * 0.4); if (Math.abs(bx - cx(dist)) > hw) a.end(); },
    draw() { const c = a.c; const hw = Math.max(26, 54 - t * 0.4); c.strokeStyle = '#4cf'; c.lineWidth = 2; for (const s of [-1, 1]) { c.beginPath(); for (let y = 0; y <= 440; y += 10) { const d = dist + (H - 90 - y); const x = W / 2 + cx(Math.max(0, d)) + s * hw; if (y === 0) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); } circ(c, W / 2 + bx, H - 90, 9, '#fc4'); void c0; },
    down() { dir = -dir; }, key(k) { if (k === ' ') { dir = -dir; return true; } } }; };

  const bounceup = (a) => { let x = W / 2; let y = H - 60; let vy = -500; let cam = 0; let pl = [{ x: W / 2 - 35, y: H - 30 }]; for (let i = 1; i < 14; i++) pl.push({ x: Math.random() * (W - 70), y: H - 30 - i * 70 }); let best = 0; const mv = (p) => { x = cl(p.x, 10, W - 10); }; return {
    update(dt) { vy += 900 * dt; y += vy * dt; if (vy > 0) for (const p of pl) if (y > p.y - 4 && y < p.y + 14 && x > p.x - 8 && x < p.x + 78 && y - vy * dt <= p.y + 2) { vy = -520; a.beep(500, 0.02); } if (y < cam + 220) cam = y - 220; let top = Math.min(...pl.map((p) => p.y)); while (top > cam - 40) { top -= 55 + Math.random() * 35; pl.push({ x: Math.random() * (W - 70), y: top }); } pl = pl.filter((p) => p.y < cam + H + 40); best = Math.max(best, -cam / 10); a.set(best); if (y > cam + H + 20) a.end(); },
    draw() { const c = a.c; c.fillStyle = '#4d8'; pl.forEach((p) => c.fillRect(p.x, p.y - cam, 70, 8)); circ(c, x, y - cam - 8, 9, '#fc4'); }, move: mv, down: mv, key(k, d) { if (k === 'ArrowLeft') { x = cl(x - 30, 10, W - 10); return true; } if (k === 'ArrowRight') { x = cl(x + 30, 10, W - 10); return true; } void d; } }; };

  S.reg([
    ['balloonpop', '풍선 터뜨리기', '떠오르는 풍선이 위로 사라지기 전에 눌러 터뜨리기. 3개를 놓치면 끝', '가장 높이 올라간 풍선부터 누르세요.', [10, 25, 45], balloon, 'reflex'],
    ['starcatch', '별 받기', '떨어지는 별을 바구니로 받고 폭탄은 피하기 (마우스 · 손가락 따라 움직임)', '폭탄이 보이면 옆으로 비켜요.', [10, 25, 45], starcatch, 'reflex'],
    ['starshoot', '별 사격', '자동으로 쏘는 우주선을 움직여 내려오는 적을 막기. 3마리가 지나가면 끝', '가운데에서 좌우로 조금씩 움직이세요.', [10, 25, 50], shooter, 'reflex'],
    ['ballkick', '공 튕기기', '떨어지는 공 아래를 눌러 위로 튕겨 올리기. 떨어뜨리면 끝', '공 가운데 아래쪽을 누르면 곧게 올라가요.', [8, 20, 40], juggle, 'reflex'],
    ['pongduel', '퐁 대결', '컴퓨터와 퐁. 내 쪽으로 오는 공을 받아 넘기기', '패들 끝에 맞히면 비스듬히 가요.', [5, 12, 25], pong, 'reflex'],
    ['ringgate', '회전 관문', '빙글 도는 고리의 틈이 위로 올 때 눌러 점을 통과시키기', '틈이 올라오는 걸 보고 조금 일찍 누르세요.', [3, 8, 16], ringgate, 'sense'],
    ['moonland', '달 착륙', '꾹 눌러 분사하며 발판에 천천히 내려앉기. 빠르면 부서져요', '떨어지기 전에 미리 조금씩 분사하세요.', [2, 5, 10], lander, 'sense'],
    ['orbdodge', '탄막 피하기', '가운데에서 퍼지는 탄을 피해 오래 버티기 (마우스 · 손가락)', '탄 사이 빈틈으로 천천히 움직이세요.', [60, 150, 300], dodgeorb, 'reflex'],
    ['guardcore', '방패 지키기', '사방에서 오는 탄을 방패로 막기. 방패는 누른 방향을 향해요', '탄이 오는 쪽을 미리 가리키세요.', [10, 25, 50], shield, 'reflex'],
    ['swipearrow', '쓸어 넘기기', '화살표 방향으로 쓸어 넘기기. 점점 시간이 짧아져요 (방향키도 돼요)', '길게 쓸 필요 없이 짧고 빠르게!', [10, 25, 45], swipedir, 'reflex'],
    ['lanecolor', '색 칸 맞추기', '떨어지는 공의 색과 같은 색 칸을 누르기 (1 2 3 키도 돼요)', '공이 내려오는 동안 색만 보세요.', [10, 25, 45], colorlane, 'reflex'],
    ['poletilt', '막대 균형', '쓰러지는 막대를 반대쪽을 눌러 세워 두기', '짧게 자주 눌러야 안 흔들려요.', [150, 350, 700], balance, 'sense'],
    ['lanedrive', '차선 변경', '세 차선에서 내려오는 차를 피하기. 왼쪽 · 오른쪽 절반을 눌러 이동', '앞의 차가 아니라 그 뒤 빈 차선을 보세요.', [100, 250, 500], traffic, 'reflex'],
    ['stickhop', '다리 놓기', '꾹 눌러 막대를 늘리고 놓아 다음 발판에 닿게 하기', '발판까지 거리를 눈으로 재 두세요.', [3, 8, 16], stickbridge, 'sense'],
    ['cupfind', '컵 속 공 찾기', '컵을 섞은 뒤 공이 든 컵 고르기. 갈수록 많이 섞어요', '눈으로 공이 든 컵만 끝까지 따라가세요.', [3, 7, 12], shell, 'memory'],
    ['lightout', '불 끄기 퍼즐', '눌러서 5×5 불을 모두 끄기. 누른 칸과 상하좌우가 바뀌어요. 90초', '위에서부터 한 줄씩 끄는 순서를 찾아보세요.', [2, 4, 7], lightsout, 'brain'],
    ['oxduel', '틱택토 대결', '컴퓨터와 틱택토. 비기면 계속, 지면 끝. 이긴 판 수가 점수', '가운데와 모서리를 먼저 잡으세요.', [1, 3, 6], tictac, 'brain'],
    ['minefield', '지뢰 찾기', '8×8 판에서 지뢰 10개를 피해 칸 열기. 깃발 모드로 표시도 해요', '숫자가 0이면 주변이 한꺼번에 열려요.', [15, 35, 54], mines, 'brain'],
    ['bowshot', '양궁', '흔들리는 조준이 과녁 한가운데에 올 때 눌러 5발 쏘기', '흔들림의 한쪽 끝에서 돌아올 때를 노리세요.', [20, 33, 42], archery, 'sense'],
    ['puttgolf', '골프 퍼팅', '당겼다 놓아 공을 굴려 구멍에 넣기. 한 구멍에 3번까지', '약하게 여러 번보다 한 번에 알맞게!', [2, 5, 9], putt, 'sense'],
    ['gravflip', '중력 뒤집기', '달리는 칸이 천장과 바닥을 오가요. 장애물을 반대편으로 피하기', '장애물이 닿기 전에 미리 누르세요.', [60, 150, 300], gravflip, 'reflex'],
    ['fruitcut', '과일 베기', '날아오르는 과일을 쓸어 베기. 폭탄은 베면 끝, 과일 3개를 놓쳐도 끝', '손가락을 길게 긋듯이 움직이세요.', [10, 25, 50], slice, 'reflex'],
    ['zigzagrun', '지그재그 달리기', '누르면 방향이 바뀌는 공으로 구불구불한 길 안에 머물기', '길이 꺾이기 직전에 바꾸세요.', [30, 80, 160], zigzag, 'sense'],
    ['skyjump', '하늘 점프', '자동으로 뛰는 캐릭터를 좌우로 움직여 발판을 밟고 높이 오르기', '발판 바로 위에서 움직이면 안정적이에요.', [30, 80, 160], bounceup, 'reflex'],
  ]);
})();
