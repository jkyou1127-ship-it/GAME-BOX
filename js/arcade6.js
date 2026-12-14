/* 오락실 2팩 · 3팩에 게임 5종씩 더하기 (새 규칙만) */
(() => {
  const S = window.STAGE; const A = window.PACK_API; if (!S || !A) return;
  const { W, H } = S;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const rr = (a, b) => a + Math.random() * (b - a);
  const d2 = (ax, ay, bx, by) => (ax - bx) ** 2 + (ay - by) ** 2;
  const circ = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const txt = (c, s, x, y, col = '#9aa', size = 14) => { c.fillStyle = col; c.font = `${size}px sans-serif`; c.textAlign = 'center'; c.fillText(s, x, y); c.textAlign = 'left'; };
  const into = (packId, list) => { const P = window.SHOP_PACKS; const p = P.find((x) => x.id === packId); if (!p) return; const R = S.newPack(packId, p.name, p.desc, 0, p.price); const tmp = P.pop(); R(list); void tmp; list.forEach((d) => { if (!p.games.includes(d[0])) p.games.push(d[0]); }); };

  /* ---------- 오락실 2팩 ---------- */
  /* 되돌아 걷기: 누르면 방향이 바뀌어요. 동전을 먹고 가시를 피해요 */
  const edgewalk = (a) => { const L = 30; const R = 330; const Y = 300; let x = 180; let dir = 1; let coin = rr(60, 300); let n = 0; let sp = 90; const sp2 = []; const addSpike = () => sp2.push({ x: rr(40, 320), v: (Math.random() < 0.5 ? -1 : 1) * rr(40, 90) }); addSpike(); return {
    update(dt) { x += dir * sp * dt; if (x < L - 8 || x > R + 8) { a.end(); return; } if (Math.abs(x - coin) < 14) { n++; a.set(n); a.beep(700, 0.05); coin = rr(50, 310); sp = Math.min(170, sp + 4); if (sp2.length < Math.min(4, 1 + Math.floor(n / 4))) addSpike(); } sp2.forEach((s) => { s.x += s.v * dt; if (s.x < L || s.x > R) s.v = -s.v; if (Math.abs(s.x - x) < 14) a.end(); }); },
    draw() { const c = a.c; c.fillStyle = '#556'; c.fillRect(L, Y + 12, R - L, 8); circ(c, coin, Y - 2, 8, '#fc4'); sp2.forEach((s) => { c.fillStyle = '#e55'; c.beginPath(); c.moveTo(s.x - 11, Y + 12); c.lineTo(s.x, Y - 12); c.lineTo(s.x + 11, Y + 12); c.fill(); }); circ(c, x, Y, 11, '#4cf'); txt(c, dir > 0 ? '▶' : '◀', x, Y + 4, '#012', 11); },
    down() { dir = -dir; a.beep(300, 0.03); } }; };

  /* 리본 따라가기: 굽이치는 리본 위에 손가락을 올려 두기 */
  const ribbon = (a) => { let t = 0; let px = 180; let off = 0; const f = (u) => 180 + 95 * Math.sin(u * 0.011) + 45 * Math.sin(u * 0.029 + 1); return {
    update(dt) { t += dt; const half = Math.max(24, 52 - t * 0.5); const sp = 110 + t * 3; off += sp * dt; a.set(t * 3); const cx = f(380 - off); if (Math.abs(px - cx) > half) { this.m = (this.m || 0) + dt * 1.4; a.beep(120, 0.02); if (this.m >= 1) a.end(); } else this.m = Math.max(0, (this.m || 0) - dt * 0.5); this.half = half; },
    draw() { const c = a.c; const half = this.half || 52; c.fillStyle = '#2a6'; for (let y = 60; y < 450; y += 6) { const cx = f(y - off); c.fillRect(cx - half, y, half * 2, 7); } circ(c, px, 380, 10, this.m > 0.4 ? '#e55' : '#fff'); c.fillStyle = '#334'; c.fillRect(30, 462, 300, 6); c.fillStyle = '#e55'; c.fillRect(30, 462, 300 * Math.min(1, this.m || 0), 6); },
    down(p) { px = cl(p.x, 10, W - 10); }, move(p) { px = cl(p.x, 10, W - 10); } }; };

  /* 모양 따라 그리기: 보이는 모양을 한 번에 그려요. 가까울수록 높은 점수 */
  const copyshape = (a) => { const CX = 180; const CY = 250; const poly = (pts, close) => { const o = []; const q = close ? pts.concat([pts[0]]) : pts; for (let i = 0; i < q.length - 1; i++) for (let k = 0; k < 20; k++) o.push([q[i][0] + (q[i + 1][0] - q[i][0]) * k / 20, q[i][1] + (q[i + 1][1] - q[i][1]) * k / 20]); return o; };
    const SHAPES = [() => Array.from({ length: 80 }, (_, i) => [CX + 90 * Math.cos(i / 80 * 6.283), CY + 90 * Math.sin(i / 80 * 6.283)]), () => poly([[CX - 80, CY - 80], [CX + 80, CY - 80], [CX + 80, CY + 80], [CX - 80, CY + 80]], true), () => poly([[CX, CY - 95], [CX + 95, CY + 70], [CX - 95, CY + 70]], true), () => poly([[CX, CY - 100], [CX + 30, CY - 30], [CX + 100, CY - 25], [CX + 45, CY + 20], [CX + 60, CY + 95], [CX, CY + 55], [CX - 60, CY + 95], [CX - 45, CY + 20], [CX - 100, CY - 25], [CX - 30, CY - 30]], true), () => poly([[CX - 90, CY + 60], [CX - 45, CY - 60], [CX, CY + 60], [CX + 45, CY - 60], [CX + 90, CY + 60]], false), () => Array.from({ length: 80 }, (_, i) => [CX - 95 + i * 190 / 79, CY + 70 * Math.sin(i / 79 * 6.283)])];
    let order = SHAPES.map((_, i) => i).sort(() => Math.random() - 0.5); let round = 0; let ideal = SHAPES[order[0]](); let pts = []; let drawing = false; let total = 0; let msg = ''; let wait = 0; return {
      update(dt) { if (wait > 0) { wait -= dt; if (wait <= 0) { if (round >= 5) a.end(); else { ideal = SHAPES[order[round]](); pts = []; msg = ''; } } } },
      draw() { const c = a.c; c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 8; c.beginPath(); ideal.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); c.strokeStyle = '#4cf'; c.lineWidth = 4; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); txt(c, `${Math.min(round + 1, 5)}/5`, 180, 80, '#fff', 16); if (msg) txt(c, msg, 180, 440, '#fc4', 18); },
      down(p) { if (wait > 0) return; drawing = true; pts = [[p.x, p.y]]; }, move(p) { if (drawing) pts.push([p.x, p.y]); },
      up() { if (!drawing) return; drawing = false; if (pts.length < 12) { pts = []; msg = '더 길게 그려 주세요'; return; } let d = 0; pts.forEach((p) => { let m = 1e9; ideal.forEach((q) => { m = Math.min(m, d2(p[0], p[1], q[0], q[1])); }); d += Math.sqrt(m); }); d /= pts.length; let cv = 0; ideal.forEach((q) => { let m = 1e9; pts.forEach((p) => { m = Math.min(m, d2(p[0], p[1], q[0], q[1])); }); cv += Math.sqrt(m); }); cv /= ideal.length; const s = Math.max(0, Math.round(100 - (d + cv) * 2.4)); total += s; a.set(total); msg = `${s}점`; round++; wait = 1.2; a.beep(400 + s * 4, 0.1); } }; };

  /* 뜨거운 공: 빨갛게 달아오른 공을 눌러 다른 공에게 넘겨요 */
  const hotball = (a) => { const N = 6; const bs = Array.from({ length: N }, () => ({ x: rr(40, 320), y: rr(110, 420), vx: rr(-90, 90), vy: rr(-90, 90) })); let hot = 0; let n = 0; let fuse = 3.2; let max = 3.2; return {
    update(dt) { bs.forEach((b) => { b.x += b.vx * dt; b.y += b.vy * dt; if (b.x < 24 || b.x > 336) { b.vx = -b.vx; b.x = cl(b.x, 24, 336); } if (b.y < 90 || b.y > 440) { b.vy = -b.vy; b.y = cl(b.y, 90, 440); } }); fuse -= dt; if (fuse <= 0) a.end(); },
    draw() { const c = a.c; bs.forEach((b, i) => { circ(c, b.x, b.y, 22, i === hot ? `hsl(${Math.max(0, fuse / max * 50)},90%,55%)` : '#5a7'); }); const b = bs[hot]; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(b.x, b.y, 28, -1.57, -1.57 + 6.28 * Math.max(0, fuse / max)); c.stroke(); },
    down(p) { let i = bs.findIndex((b) => d2(p.x, p.y, b.x, b.y) < 30 * 30); if (i < 0) return; if (i === hot) { n++; a.set(n); a.beep(600, 0.05); let j; do { j = Math.floor(Math.random() * N); } while (j === hot); hot = j; max = Math.max(1.15, 3.2 - n * 0.07); fuse = max; bs.forEach((b2) => { b2.vx *= 1.015; b2.vy *= 1.015; }); } else { fuse -= 0.5; a.beep(150, 0.05); } } }; };

  /* 고리 던지기: 좌우로 움직이는 말뚝에 맞춰 고리를 던져요 (날아가는 동안 말뚝도 움직여요) */
  const ringtoss = (a) => { let t = 0; let ring = null; let throws = 0; let score = 0; let msg = ''; const T = 0.5; const peg = (tt) => 180 + 130 * Math.sin(tt * (1.4 + throws * 0.1) + 1); const me = (tt) => 180 + 140 * Math.sin(tt * 1.1); return {
    update(dt) { t += dt; if (ring) { ring.k += dt / T; if (ring.k >= 1) { const dx = Math.abs(ring.x - peg(t)); const s = dx < 9 ? 15 : dx < 20 ? 10 : 0; score += s; a.set(score); msg = s ? `+${s}` : '빗나감'; a.beep(s ? 700 : 150, 0.1); ring = null; if (throws >= 10) a.end(); } } },
    draw() { const c = a.c; c.fillStyle = '#556'; c.fillRect(20, 150, 320, 4); const px = peg(t); c.fillStyle = '#c96'; c.fillRect(px - 4, 120, 8, 36); circ(c, px, 118, 6, '#fc4'); circ(c, me(t), 440, 9, '#4cf'); if (ring) { const y = 430 - 290 * ring.k; c.strokeStyle = '#e55'; c.lineWidth = 4; c.beginPath(); c.ellipse(ring.x, y, 14, 6, 0, 0, 7); c.stroke(); } txt(c, `${throws}/10  ${msg}`, 180, 90, '#fff', 15); },
    down() { if (ring || throws >= 10) return; throws++; ring = { x: me(t), k: 0 }; a.beep(300, 0.04); } }; };

  into('arc2', [
    ['edgewalk', '되돌아 걷기', '저절로 걷는 친구의 방향을 눌러 바꿔요. 동전을 먹고 가시와 낭떠러지를 피하기', '끝에 가기 전에 미리 돌려 두세요.', [8, 18, 32], edgewalk, 'reflex'],
    ['ribbonride', '리본 따라가기', '굽이치는 리본 안에 손가락을 올려 두기. 벗어난 시간이 차면 끝', '앞쪽 굽이를 미리 보세요.', [30, 70, 130], ribbon, 'sense'],
    ['copyshape', '모양 따라 그리기', '희미한 모양을 한 번에 따라 그려요. 5판, 가까울수록 높은 점수', '천천히 그려도 괜찮아요.', [200, 300, 380], copyshape, 'sense'],
    ['hotball', '뜨거운 공', '빨갛게 달아오른 공을 눌러 다른 공에게 넘기기. 식으면 터져요', '다른 공은 누르지 마세요.', [8, 18, 32], hotball, 'reflex'],
    ['ringtoss', '고리 던지기', '움직이는 말뚝에 고리를 던져 걸기. 날아가는 동안 말뚝도 움직여요. 10번', '말뚝보다 조금 앞을 노려요.', [50, 90, 125], ringtoss, 'sense'],
  ]);

  /* ---------- 오락실 3팩 ---------- */
  /* 나방과 불빛: 손가락 불빛으로 나방을 위쪽 번개판으로 끌고 가요 */
  const moth = (a) => { let lx = 180; let ly = 300; const ms = Array.from({ length: 7 }, () => ({ x: rr(30, 330), y: rr(200, 440), vx: 0, vy: 0, a: rr(0, 6) })); let n = 0; let tl = 45; return {
    update(dt) { tl -= dt; if (tl <= 0) { a.end(); return; } ms.forEach((m) => { m.a += dt * 3; const dx = lx - m.x; const dy = ly - m.y; const d = Math.sqrt(dx * dx + dy * dy) + 0.01; const f = d < 160 ? 170 : 0; m.vx += ((dx / d) * f + Math.cos(m.a) * 50 - m.vx) * 2.2 * dt; m.vy += ((dy / d) * f + Math.sin(m.a * 1.3) * 50 - m.vy) * 2.2 * dt; m.x = cl(m.x + m.vx * dt, 10, 350); m.y = cl(m.y + m.vy * dt, 40, 450); if (m.y < 100 && m.x > 110 && m.x < 250) { n++; a.set(n); a.beep(900, 0.05); m.x = rr(30, 330); m.y = rr(340, 440); m.vx = 0; m.vy = 0; } }); },
    draw() { const c = a.c; c.fillStyle = '#58f'; c.fillRect(110, 52, 140, 48); txt(c, '⚡ 번개판', 180, 82, '#fff', 15); const g = a.c.createRadialGradient(lx, ly, 4, lx, ly, 150); g.addColorStop(0, 'rgba(255,240,150,.45)'); g.addColorStop(1, 'rgba(255,240,150,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); circ(c, lx, ly, 8, '#ffe'); ms.forEach((m) => circ(c, m.x, m.y, 6, '#cbd')); txt(c, `${Math.ceil(tl)}초`, 320, 80, '#fff', 14); },
    down(p) { lx = p.x; ly = p.y; }, move(p) { lx = p.x; ly = p.y; } }; };

  /* 낙하산 착지: 알맞은 때 낙하산을 펴서 움직이는 배에 사뿐히 내려요 */
  const chute = (a) => { let n = 0; let boatX = 180; let bd = 1; let m; const spawn = () => { m = { x: rr(60, 300), y: 60, v: 0, open: false }; }; spawn(); let msg = ''; return {
    update(dt) { boatX += bd * (70 + n * 8) * dt; if (boatX < 50 || boatX > 310) bd = -bd; m.v = m.open ? m.v + (60 - m.v) * Math.min(1, dt * 3) : m.v + 300 * dt; m.y += m.v * dt; if (m.y >= 410) { const onBoat = Math.abs(m.x - boatX) < 52; if (onBoat && m.v < 150) { n++; a.set(n); a.beep(800, 0.1); msg = '안착!'; spawn(); } else { a.end(); } } },
    draw() { const c = a.c; c.fillStyle = '#146'; c.fillRect(0, 430, W, 50); c.fillStyle = '#c85'; c.fillRect(boatX - 50, 416, 100, 14); circ(c, m.x, m.y, 8, '#fc4'); if (m.open) { c.fillStyle = '#e55'; c.beginPath(); c.arc(m.x, m.y - 24, 30, Math.PI, 0); c.fill(); } txt(c, `속도 ${Math.round(m.v)} ${m.v < 150 ? '' : '(너무 빨라요)'}`, 180, 90, m.v < 150 ? '#4c6' : '#e55', 14); if (msg) txt(c, msg, 180, 120, '#fc4', 16); },
    down() { if (!m.open) { m.open = true; a.beep(500, 0.06); } } }; };

  /* 크레인 뽑기: 오가는 집게를 눌러 내리고 상품을 집어요. 폭탄은 조심! */
  const crane = (a) => { let t = 0; let claw = null; let tries = 8; let score = 0; const prizes = []; const fill = () => { prizes.length = 0; const xs = [40, 100, 160, 220, 280, 330].sort(() => Math.random() - 0.5); xs.forEach((x, i) => { const bomb = i === 0 || (i === 1 && Math.random() < 0.5); const big = !bomb && Math.random() < 0.3; prizes.push({ x: x + rr(-8, 8), r: big ? 20 : 13, v: bomb ? -3 : big ? 5 : 2, bomb }); }); }; fill(); let msg = ''; return {
    update(dt) { t += dt; const cx = 180 + 150 * Math.sin(t * (1.3 + (8 - tries) * 0.08)); if (claw) { claw.k += dt * (claw.up ? -1 : 1) / 0.7; if (!claw.up && claw.k >= 1) { claw.up = true; const i = prizes.findIndex((p) => Math.abs(p.x - claw.x) < p.r + 4); if (i >= 0) { const p = prizes.splice(i, 1)[0]; score = Math.max(0, score + p.v); a.set(score); msg = p.bomb ? '💥 폭탄!' : `+${p.v}`; a.beep(p.bomb ? 120 : 800, 0.15); } else { msg = '허탕'; a.beep(200, 0.1); } } if (claw.up && claw.k <= 0) { claw = null; if (tries <= 0) a.end(); else if (prizes.length < 3) fill(); } } this.cx = cx; },
    draw() { const c = a.c; const cx = claw ? claw.x : this.cx; const k = claw ? Math.max(0, claw.k) : 0; c.fillStyle = '#667'; c.fillRect(20, 60, 320, 6); c.strokeStyle = '#aab'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx, 66); c.lineTo(cx, 66 + 320 * k); c.stroke(); c.fillStyle = '#ccd'; c.fillRect(cx - 12, 66 + 320 * k, 24, 10); prizes.forEach((p) => { circ(c, p.x, 440 - p.r, p.r, p.bomb ? '#222' : p.v >= 5 ? '#fc4' : '#4cf'); txt(c, p.bomb ? '💣' : String(p.v), p.x, 446 - p.r, p.bomb ? '#fff' : '#012', 12); }); txt(c, `남은 ${tries}번  ${msg}`, 180, 100, '#fff', 15); },
    down() { if (claw || tries <= 0) return; tries--; claw = { x: this.cx, k: 0, up: false }; a.beep(300, 0.05); } }; };

  /* 엘리베이터: 층을 눌러 올라 · 내려가며 손님을 목적지에 데려다 줘요 */
  const elevator = (a) => { const FL = 5; const fy = (f) => 410 - f * 76; let ey = fy(0); let tgt = 0; let cab = []; const wait = []; let lives = 3; let n = 0; let sp = 1.5; const COL = ['#e55', '#4c6', '#48f', '#fc4', '#c6f']; return {
    update(dt) { sp -= dt; if (sp <= 0 && wait.length < 6) { const f = Math.floor(Math.random() * FL); let d; do { d = Math.floor(Math.random() * FL); } while (d === f); wait.push({ f, d, t: 14 }); sp = Math.max(1.6, 3.4 - n * 0.05); } wait.forEach((w) => { w.t -= dt; }); const gone = wait.filter((w) => w.t <= 0); if (gone.length) { lives -= gone.length; a.beep(140, 0.15); gone.forEach((g) => wait.splice(wait.indexOf(g), 1)); if (lives <= 0) { a.end(); return; } } const ty = fy(tgt); const dy = ty - ey; ey += Math.sign(dy) * Math.min(Math.abs(dy), 150 * dt); if (Math.abs(ty - ey) < 1) { const f = tgt; const out = cab.filter((c) => c.d === f); if (out.length) { n += out.length; a.set(n); a.beep(800, 0.06); cab = cab.filter((c) => c.d !== f); } for (let i = wait.length - 1; i >= 0 && cab.length < 2; i--) if (wait[i].f === f) { cab.push(wait.splice(i, 1)[0]); } } },
    draw() { const c = a.c; for (let f = 0; f < FL; f++) { c.fillStyle = f === tgt ? '#345' : '#223'; c.fillRect(20, fy(f) - 34, 320, 70); txt(c, `${f + 1}층`, 38, fy(f) + 4, '#889', 12); } c.fillStyle = '#8a8'; c.fillRect(150, ey - 34, 60, 70); cab.forEach((p, i) => { circ(c, 168 + i * 24, ey, 9, COL[p.d]); txt(c, String(p.d + 1), 168 + i * 24, ey + 4, '#012', 11); }); wait.forEach((w, i) => { const x = 240 + (wait.filter((q, j) => j < i && q.f === w.f).length) * 26; circ(c, x, fy(w.f) + 2, 10, COL[w.d]); txt(c, String(w.d + 1), x, fy(w.f) + 6, '#012', 12); c.fillStyle = '#e55'; c.fillRect(x - 10, fy(w.f) + 14, 20 * Math.max(0, w.t / 14), 3); }); txt(c, '♥'.repeat(lives), 300, 70, '#e55', 16); },
    down(p) { for (let f = 0; f < FL; f++) if (Math.abs(p.y - fy(f)) < 38) { tgt = f; return; } } }; };

  /* 눈덩이 굴리기: 눈을 먹어 커지고, 나무는 부수고, 너무 큰 나무는 피해요 */
  const snowroll = (a) => { let x = 180; let r = 14; let dist = 0; let items = []; let sp = 0; const add = () => { const tree = Math.random() < 0.5; items.push({ x: rr(30, 330), y: -20, tree, s: tree ? rr(10, 10 + Math.min(28, dist / 120 + 8)) : 7 }); }; return {
    update(dt) { dist += (150 + dist / 40) * dt; a.set(dist / 20); sp -= dt; if (sp <= 0) { add(); sp = 0.45; } const v = 150 + dist / 40; items.forEach((it) => { it.y += v * dt; }); items = items.filter((it) => { if (it.y > H + 30) return false; if (it.y > 330 - r - it.s && it.y < 330 + r && Math.abs(it.x - x) < r + it.s * 0.6) { if (!it.tree) { r = Math.min(46, r + 2.2); a.beep(600, 0.03); return false; } if (r >= it.s * 1.15) { r = Math.max(10, r - 1.5); a.beep(250, 0.06); return false; } a.end(); } return true; }); },
    draw() { const c = a.c; items.forEach((it) => { if (it.tree) { c.fillStyle = '#285'; c.beginPath(); c.moveTo(it.x - it.s, it.y + it.s); c.lineTo(it.x, it.y - it.s * 1.4); c.lineTo(it.x + it.s, it.y + it.s); c.fill(); } else circ(c, it.x, it.y, 7, '#fff'); }); circ(c, x, 330, r, '#eef'); txt(c, `크기 ${Math.round(r)}`, 180, 80, '#fff', 14); },
    down(p) { x = cl(p.x, r, W - r); }, move(p) { x = cl(p.x, r, W - r); } }; };

  into('arc3', [
    ['mothlamp', '나방과 불빛', '손가락 불빛으로 나방을 꾀어 위쪽 번개판까지 데려가기. 45초', '불빛을 천천히 움직여요.', [6, 12, 20], moth, 'sense'],
    ['chutedrop', '낙하산 착지', '알맞은 때 낙하산을 펴서 움직이는 배 위에 사뿐히 내리기', '너무 일찍 펴면 배를 놓쳐요.', [3, 7, 12], chute, 'reflex'],
    ['cranegame', '크레인 뽑기', '오가는 집게를 눌러 내려 상품 집기. 폭탄은 점수가 깎여요. 8번', '큰 상품(5점)을 노려요.', [10, 20, 30], crane, 'sense'],
    ['elevator', '엘리베이터', '층을 눌러 승강기를 움직여 손님을 목적지 층에 내려 주기. 오래 기다리면 화나요', '가는 길에 태울 손님을 봐 두세요.', [6, 14, 25], elevator, 'brain'],
    ['snowroll', '눈덩이 굴리기', '끌어서 눈덩이를 움직여 눈을 먹고 커지기. 나무는 더 클 때만 부술 수 있어요', '큰 나무는 돌아가세요.', [25, 60, 110], snowroll, 'reflex'],
  ]);
})();
