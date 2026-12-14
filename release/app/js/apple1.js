/* 사과팩 (무료 · 받으면 2000코인 선물) 1묶음: 규칙이 서로 다른 게임. 오락실 1팩과도 겹치지 않아요 */
(() => {
  const S = window.STAGE; const A = window.PACK_API; if (!S || !A) return;
  const { ri } = A; const { W, H } = S; const K = A.K;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const d2 = (ax, ay, bx, by) => (ax - bx) ** 2 + (ay - by) ** 2;
  const circ = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const txt = (c, s, x, y, col = '#9aa', size = 14) => { c.fillStyle = col; c.font = `${size}px sans-serif`; c.textAlign = 'center'; c.fillText(s, x, y); c.textAlign = 'left'; };
  const apple = (c, x, y, r, col = '#e33') => { circ(c, x, y, r, col); c.fillStyle = '#4a3'; c.fillRect(x - 1, y - r - 5, 3, 8); circ(c, x + r * 0.35, y - r - 3, r * 0.22, '#4a3'); };
  const tone = (f, d = 0.15, delay = 0) => { try { K.tone(delay, f, d); } catch (e) { /* 무시 */ } };
  const REG = S.newPack('apple', '사과팩', '사과팩! 사면 2000코인이 바로 들어와요. 껍질 깎기 · 반으로 자르기 · 익은 사과 따기 처럼 사과로 즐기는, 규칙이 모두 다른 게임이에요. 계속 늘어나요.', 2000, 500);

  window.APPLE = { REG, apple, txt, circ, cl, d2, tone };

  const peel = (a) => { const pts = []; for (let i = 0; i < 160; i++) { const t = i / 160; const r = 110 - t * 90; pts.push({ x: W / 2 + Math.cos(t * 16) * r, y: 240 + Math.sin(t * 16) * r }); } let k = 0; let dn = false; let tl = 25; let off = 0; return {
    update(dt) { tl -= dt; if (tl <= 0) a.end(); },
    draw() { const c = a.c; apple(c, W / 2, 240, 118, '#c33'); c.strokeStyle = '#efc'; c.lineWidth = 8; c.beginPath(); pts.forEach((p, i) => { if (i) c.lineTo(p.x, p.y); else c.moveTo(p.x, p.y); }); c.stroke(); c.strokeStyle = '#4d8'; c.lineWidth = 8; c.beginPath(); pts.slice(0, k).forEach((p, i) => { if (i) c.lineTo(p.x, p.y); else c.moveTo(p.x, p.y); }); c.stroke(); txt(c, `껍질을 바깥에서 안쪽으로 끊기지 않게 따라가요 · ${Math.ceil(tl)}초`, W / 2, 24, '#9aa', 12); void off; },
    hit(p) { if (k < pts.length && d2(p.x, p.y, pts[k].x, pts[k].y) < 22 * 22) { while (k < pts.length - 1 && d2(p.x, p.y, pts[k + 1].x, pts[k + 1].y) < 22 * 22) k++; k++; a.set(k / 1.6); } else if (dn && k > 0 && d2(p.x, p.y, pts[k - 1].x, pts[k - 1].y) > 40 * 40) { a.end(); } if (k >= pts.length) { a.set(100 + Math.round(tl * 4)); a.end(); } }, down(p) { dn = true; this.hit(p); }, move(p) { if (dn) this.hit(p); }, up() { dn = false; } }; };

  const halve = (a) => { let rd = 0; let tot = 0; let drag = null; let ap = null; let msg = ''; const nw = () => { ap = { x: 130 + Math.random() * 100, y: 200 + Math.random() * 80, r: 70 + Math.random() * 25 }; }; nw(); return {
    update() {}, draw() { const c = a.c; apple(c, ap.x, ap.y, ap.r, '#d33'); if (drag) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(drag.x0, drag.y0); c.lineTo(drag.x, drag.y); c.stroke(); } txt(c, `사과를 정확히 반으로 가르는 선을 그어요 (가운데를 지나게) · ${rd + 1}/5 ${msg}`, W / 2, 24, '#9aa', 12); },
    down(p) { drag = { x0: p.x, y0: p.y, x: p.x, y: p.y }; }, move(p) { if (drag) { drag.x = p.x; drag.y = p.y; } }, up() { if (!drag) return; const { x0, y0, x, y } = drag; drag = null; const len = Math.hypot(x - x0, y - y0); if (len < ap.r * 1.4) { msg = '선을 더 길게!'; return; } const dist = Math.abs((y - y0) * (ap.x - x0) - (x - x0) * (ap.y - y0)) / len; const pts = dist < 4 ? 10 : dist < 10 ? 7 : dist < 20 ? 4 : dist < ap.r ? 1 : 0; tot += pts; a.set(tot); msg = `${pts}점`; rd++; if (rd >= 5) a.end(); else nw(); } }; };

  const pickripe = (a) => { let ap = []; let n = 0; let miss = 0; let sp = 0; const KIND = [['#d22', 'ripe'], ['#6b3', 'green'], ['#643', 'rot']]; return {
    update(dt) { sp -= dt; if (sp <= 0) { ap.push({ x: 30 + Math.random() * (W - 60), y: -20, k: Math.random() < 0.5 ? 0 : 1 + ri(2), v: 90 + n * 2 }); sp = Math.max(0.3, 0.7 - n * 0.01); } ap.forEach((p) => { p.y += p.v * dt; }); const gone = ap.filter((p) => p.y > H + 20 && p.k === 0); miss += gone.length; ap = ap.filter((p) => p.y <= H + 20); if (miss >= 3) a.end(); },
    draw() { ap.forEach((p) => apple(a.c, p.x, p.y, 18, KIND[p.k][0])); txt(a.c, `빨간 익은 사과만 눌러요 (초록 · 갈색은 누르면 끝) · 놓친 것 ${miss}/3`, W / 2, 24, '#9aa', 12); },
    down(p) { for (let i = ap.length - 1; i >= 0; i--) if (d2(p.x, p.y, ap[i].x, ap[i].y) < 28 * 28) { if (ap[i].k === 0) { ap.splice(i, 1); n++; a.set(n); a.beep(700, 0.03); } else { a.end(); } return; } } }; };

  const sizeorder = (a) => { let ap = []; let k = 0; let n = 0; let tl = 12; const gen = () => { const cnt = Math.min(7, 4 + Math.floor(n / 2)); const rs = new Set(); while (rs.size < cnt) rs.add(14 + ri(30)); ap = [...rs].map((r) => ({ r, x: 40 + Math.random() * (W - 80), y: 60 + Math.random() * (H - 140), on: true })); ap.forEach((p, i) => { for (let j = 0; j < i; j++) if (d2(p.x, p.y, ap[j].x, ap[j].y) < (p.r + ap[j].r + 6) ** 2) { p.x = 40 + Math.random() * (W - 80); p.y = 60 + Math.random() * (H - 140); j = -1; } }); k = 0; tl = 7 + cnt; }; gen(); return {
    update(dt) { tl -= dt; if (tl <= 0) a.end(); },
    draw() { ap.forEach((p) => { if (p.on) apple(a.c, p.x, p.y, p.r, '#d33'); }); txt(a.c, `작은 사과부터 큰 사과 순서로 눌러요 · ${Math.ceil(tl)}초 · ${n}판`, W / 2, 24, '#9aa', 12); },
    down(p) { const sorted = [...ap].sort((x, y) => x.r - y.r); const want = sorted[k]; for (const q of ap) if (q.on && d2(p.x, p.y, q.x, q.y) < (q.r + 4) ** 2) { if (q === want) { q.on = false; k++; a.beep(400 + k * 60, 0.03); if (k >= ap.length) { n++; a.set(n); gen(); } } else tl -= 2; return; } } }; };

  const huematch = (a) => { let target = 0; let guess = 180; let rd = 0; let tot = 0; let dn = false; const nw = () => { target = Math.random() * 360; guess = Math.random() * 360; }; nw(); return {
    update() {}, draw() { const c = a.c; circ(c, 90, 150, 60, `hsl(${target},75%,50%)`); circ(c, 270, 150, 60, `hsl(${guess},75%,50%)`); txt(c, '목표', 90, 240, '#fff'); txt(c, '내 색', 270, 240, '#fff'); const g = c.createLinearGradient(30, 0, 330, 0); for (let i = 0; i <= 12; i++) g.addColorStop(i / 12, `hsl(${i * 30},75%,50%)`); c.fillStyle = g; c.fillRect(30, 320, 300, 30); c.fillStyle = '#fff'; c.fillRect(30 + (guess / 360) * 300 - 2, 312, 4, 46); c.fillStyle = '#4d8'; c.fillRect(110, 400, 140, 40); txt(c, '확인', 180, 427, '#000', 18); txt(c, `슬라이더를 움직여 목표와 같은 색으로 맞춰요 · ${rd + 1}/5 · 합계 ${tot}`, W / 2, 24, '#9aa', 12); },
    down(p) { if (p.y > 395) { const d = Math.min(Math.abs(guess - target), 360 - Math.abs(guess - target)); const pts = d < 4 ? 10 : d < 10 ? 7 : d < 20 ? 4 : d < 40 ? 2 : 0; tot += pts; a.set(tot); rd++; if (rd >= 5) a.end(); else nw(); return; } dn = true; guess = cl((p.x - 30) / 300, 0, 1) * 360; }, move(p) { if (dn) guess = cl((p.x - 30) / 300, 0, 1) * 360; }, up() { dn = false; } }; };

  const lenguess = (a) => { let ph = 'show'; let t = 0; let L = 100; let rd = 0; let tot = 0; let drag = null; let msg = ''; const nw = () => { L = 80 + Math.random() * 200; ph = 'show'; t = 0; }; nw(); return {
    update(dt) { t += dt; if (ph === 'show' && t > 1.4) ph = 'draw'; },
    draw() { const c = a.c; if (ph === 'show') { c.strokeStyle = '#4d8'; c.lineWidth = 8; c.beginPath(); c.moveTo((W - L) / 2, 220); c.lineTo((W + L) / 2, 220); c.stroke(); } if (drag) { c.strokeStyle = '#fc4'; c.lineWidth = 8; c.beginPath(); c.moveTo(drag.x0, 360); c.lineTo(drag.x, 360); c.stroke(); } txt(c, ph === 'show' ? '이 줄기의 길이를 기억하세요' : '같은 길이로 가로로 끌어 그려요', W / 2, 40, '#fc4', 16); txt(c, `${rd + 1}/5 · 합계 ${tot} ${msg}`, W / 2, 460); },
    down(p) { if (ph === 'draw') drag = { x0: p.x, x: p.x }; }, move(p) { if (drag) drag.x = p.x; }, up() { if (!drag) return; const d = Math.abs(Math.abs(drag.x - drag.x0) - L); drag = null; const pts = d < 6 ? 10 : d < 14 ? 7 : d < 28 ? 4 : d < 50 ? 1 : 0; tot += pts; a.set(tot); msg = `${pts}점`; rd++; if (rd >= 5) a.end(); else nw(); } }; };

  const hidden = (a) => { let t = 0; let x = 0; let v = 180; let rd = 0; let tot = 0; let st = 'run'; let msg = ''; let tapT = 0; const nw = () => { x = 20; v = 150 + Math.random() * 150; t = 0; st = 'run'; }; nw(); const WL = [150, 230]; const GX = 300; return {
    update(dt) { t += dt; if (st === 'run') { x += v * dt; if (x > GX + 60) { st = 'miss'; tot += 0; msg = '놓쳤어요'; rd++; tapT = 0.8; } } if ((st === 'done' || st === 'miss') && (tapT -= dt) <= 0) { if (rd >= 5) a.end(); else nw(); } },
    draw() { const c = a.c; c.fillStyle = '#556'; c.fillRect(WL[0], 180, WL[1] - WL[0], 80); c.fillStyle = '#4d8'; c.fillRect(GX, 170, 4, 100); if (st === 'run') { if (x < WL[0] - 10 || x > WL[1] + 10) apple(c, x, 220, 14); } else apple(c, x, 220, 14); txt(c, `사과가 벽 뒤로 사라져요. 초록 선에 닿는 순간 눌러요 · ${rd}/5 · 합계 ${tot} ${msg}`, W / 2, 24, '#9aa', 12); },
    down() { if (st !== 'run') return; const d = Math.abs(x - GX); const pts = d < 8 ? 10 : d < 20 ? 7 : d < 40 ? 4 : d < 70 ? 1 : 0; tot += pts; a.set(tot); msg = `${pts}점`; st = 'done'; rd++; tapT = 0.8; }, key(k) { if (k === ' ') { this.down(); return true; } } }; };

  const anti = (a) => { let side = 0; let tl = 0; let n = 0; let gap = 0.6; let on = false; let life = 3; return {
    update(dt) { if (!on) { gap -= dt; if (gap <= 0) { on = true; side = ri(2); tl = Math.max(0.5, 1.2 - n * 0.02); } } else { tl -= dt; if (tl <= 0) { life--; on = false; gap = 0.4; if (life <= 0) a.end(); } } },
    draw() { const c = a.c; if (on) apple(c, side ? 280 : 80, 220, 28); c.fillStyle = '#223'; c.fillRect(10, 320, 165, 100); c.fillRect(185, 320, 165, 100); txt(c, '사과가 나타난 쪽의 반대편 칸을 눌러요 · ' + '❤'.repeat(life), W / 2, 24); },
    down(p) { if (!on) return; const s = p.x < W / 2 ? 0 : 1; if (s !== side) { n++; a.set(n); on = false; gap = 0.3 + Math.random() * 0.5; a.beep(600, 0.03); } else { life--; on = false; gap = 0.4; if (life <= 0) a.end(); } }, key(k) { if (k === 'ArrowLeft') { this.down({ x: 10 }); return true; } if (k === 'ArrowRight') { this.down({ x: 300 }); return true; } } }; };

  const nback = (a) => { const SY = ['🍎', '🍏', '🍐', '🍊', '🍋']; let seq = [ri(5), ri(5)]; let t = 0; let n = 0; let life = 3; let answered = false; return {
    update(dt) { t += dt; if (t > Math.max(1, 2.2 - n * 0.05)) { if (!answered && seq.length > 2 && seq[seq.length - 1] === seq[seq.length - 3]) { life--; if (life <= 0) { a.end(); return; } } t = 0; answered = false; seq.push(Math.random() < 0.35 && seq.length >= 2 ? seq[seq.length - 2] : ri(5)); } },
    draw() { const c = a.c; c.font = '110px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(SY[seq[seq.length - 1]], W / 2, 250); c.font = '30px sans-serif'; seq.slice(-3, -1).forEach((v, i) => c.fillText(SY[v], 130 + i * 100, 360)); c.textAlign = 'left'; txt(c, `지금 과일이 두 번 전과 같으면 누르세요 · ${'❤'.repeat(life)}`, W / 2, 24); },
    down() { if (answered || seq.length < 3) return; answered = true; if (seq[seq.length - 1] === seq[seq.length - 3]) { n++; a.set(n); a.beep(700, 0.04); } else { life--; if (life <= 0) a.end(); } }, key(k) { if (k === ' ') { this.down(); return true; } } }; };

  const pipetrack = (a) => { let paths = []; let ph = 'show'; let t = 0; let n = 0; let ball = 0; let sw = []; const X = [70, 180, 290]; const nw = () => { ph = 'show'; t = 0; ball = ri(3); sw = []; for (let i = 0; i < 3 + Math.min(4, n); i++) sw.push(ri(2)); paths = [0, 1, 2]; }; nw(); const cur = () => { let p = ball; sw.forEach((s) => { const a2 = s; if (p === a2) p = a2 + 1; else if (p === a2 + 1) p = a2; }); return p; }; return {
    update(dt) { t += dt; if (ph === 'show' && t > 1.2) { ph = 'run'; t = 0; } else if (ph === 'run' && t > sw.length * 0.8 + 0.4) ph = 'pick'; },
    draw() { const c = a.c; c.strokeStyle = '#668'; c.lineWidth = 6; X.forEach((x) => { c.beginPath(); c.moveTo(x, 70); c.lineTo(x, 340); c.stroke(); }); sw.forEach((s, i) => { c.strokeStyle = '#a86'; c.beginPath(); c.moveTo(X[s], 100 + i * 30); c.lineTo(X[s + 1], 100 + i * 30); c.stroke(); }); if (ph === 'show') apple(c, X[ball], 60, 14); if (ph === 'run') { let p = ball; const step = Math.min(sw.length, Math.floor(t / 0.8)); for (let i = 0; i < step; i++) { if (p === sw[i]) p = sw[i] + 1; else if (p === sw[i] + 1) p = sw[i]; } void p; txt(c, '사과가 내려가는 중…', W / 2, 400, '#fc4', 16); } if (ph === 'pick') { X.forEach((x) => { c.fillStyle = '#223'; c.fillRect(x - 40, 360, 80, 50); }); txt(c, '사과가 나온 관을 눌러요', W / 2, 440, '#fc4', 16); } txt(c, '사과를 넣은 관이 가로 연결을 따라 바뀌어요 · ' + n, W / 2, 24, '#9aa', 12); },
    down(p) { if (ph !== 'pick' || p.y < 355) return; const i = X.findIndex((x) => Math.abs(p.x - x) < 45); if (i < 0) return; if (i === cur()) { n++; a.set(n); nw(); a.beep(700, 0.04); } else a.end(); } }; };

  const swipemem = (a) => { const AR = [[1, 0, '→'], [-1, 0, '←'], [0, 1, '↓'], [0, -1, '↑']]; let seq = []; let ph = 'show'; let t = 0; let k = 0; let n = 0; let sx = 0; let sy = 0; let dn = false; const nw = () => { seq = Array.from({ length: 3 + n }, () => ri(4)); ph = 'show'; t = 0; k = 0; }; nw(); const ans = (i) => { if (seq[k] === i) { k++; a.beep(400 + i * 80, 0.03); if (k >= seq.length) { n++; a.set(n); nw(); } } else a.end(); }; return {
    update(dt) { t += dt; if (ph === 'show' && t > 0.7 * (seq.length + 1)) ph = 'rep'; },
    draw() { const c = a.c; c.font = '120px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fc4'; if (ph === 'show') c.fillText(AR[seq[Math.min(seq.length - 1, Math.floor(t / 0.7))]][2], W / 2, 260); else { c.font = '24px sans-serif'; c.fillStyle = '#9aa'; c.fillText(`${k}/${seq.length}`, W / 2, 260); } c.textAlign = 'left'; txt(c, ph === 'show' ? '화살표 순서를 기억하세요' : '같은 순서로 화면을 쓸어 넘겨요 (방향키도 돼요)', W / 2, 40, '#fc4', 16); },
    down(p) { dn = true; sx = p.x; sy = p.y; }, up(p) { if (!dn || ph !== 'rep') { dn = false; return; } dn = false; const dx = p.x - sx; const dy = p.y - sy; if (Math.abs(dx) < 16 && Math.abs(dy) < 16) return; ans(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 1) : (dy > 0 ? 2 : 3)); }, key(k2) { if (ph !== 'rep') return; const i = { ArrowRight: 0, ArrowLeft: 1, ArrowDown: 2, ArrowUp: 3 }[k2]; if (i !== undefined) { ans(i); return true; } } }; };

  const paint = (a) => { const N = 12; let g = Array(N * N).fill(false); let tl = 20; let dn = false; let n = 0; const s = 28; const mark = (p) => { const x = Math.floor((p.x - 12) / s); const y = Math.floor((p.y - 70) / s); if (x >= 0 && y >= 0 && x < N && y < N) { for (let dy = -1; dy <= 0; dy++) for (let dx = -1; dx <= 0; dx++) { const X = x + dx; const Y = y + dy; if (X >= 0 && Y >= 0 && X < N && Y < N) g[Y * N + X] = true; } } }; const cnt = () => g.filter(Boolean).length; return {
    update(dt) { tl -= dt; a.set(cnt() - 0); if (cnt() >= N * N) { n++; a.set(N * N + tl * 5); a.end(); } if (tl <= 0) a.end(); },
    draw() { const c = a.c; g.forEach((v, i) => { c.fillStyle = v ? '#d33' : '#223'; c.fillRect(12 + (i % N) * s, 70 + Math.floor(i / N) * s, s - 1, s - 1); }); txt(c, `손가락으로 사과 판을 빈틈없이 칠해요 · ${Math.ceil(tl)}초 · ${cnt()}/${N * N}`, W / 2, 40, '#9aa', 12); void n; },
    down(p) { dn = true; mark(p); }, move(p) { if (dn) mark(p); }, up() { dn = false; } }; };

  const shadow = (a) => { let sh; let px = 60; let py = 400; let dn = false; let rd = 0; let tot = 0; const nw = () => { sh = { x: 70 + Math.random() * 220, y: 120 + Math.random() * 120, r: 22 + Math.random() * 18 }; px = 60 + Math.random() * 240; py = 400; }; nw(); return {
    update() {}, draw() { const c = a.c; circ(c, sh.x, sh.y, sh.r, '#000'); c.fillStyle = '#4a3'; c.fillRect(sh.x - 2, sh.y - sh.r - 8, 5, 10); apple(c, px, py, sh.r); txt(c, `사과를 끌어 검은 그림자에 정확히 맞춰요 · ${rd + 1}/6 · 합계 ${tot}`, W / 2, 24, '#9aa', 12); c.fillStyle = '#4d8'; c.fillRect(130, 450, 100, 24); txt(c, '확인', 180, 468, '#000', 14); },
    down(p) { if (p.y > 445) { const d = Math.hypot(px - sh.x, py - sh.y); const pts = d < 4 ? 10 : d < 10 ? 7 : d < 20 ? 4 : d < 40 ? 1 : 0; tot += pts; a.set(tot); rd++; if (rd >= 6) a.end(); else nw(); return; } dn = true; px = p.x; py = p.y; }, move(p) { if (dn) { px = p.x; py = p.y; } }, up() { dn = false; } }; };

  const pipelink = (a) => { const N = 4; let t = []; let path = []; let n = 0; let tl = 60; const s = 70; const nw = () => { path = []; let x = 0; let y = ri(N); path.push([x, y]); while (x < N - 1) { if (Math.random() < 0.5 && y > 0 && !path.some((q) => q[0] === x && q[1] === y - 1)) { y--; } else if (Math.random() < 0.5 && y < N - 1 && !path.some((q) => q[0] === x && q[1] === y + 1)) { y++; } else x++; path.push([x, y]); } t = Array.from({ length: N * N }, () => ({ o: ri(4), kind: 0 })); path.forEach(([px, py], i) => { const prev = path[i - 1]; const next = path[i + 1]; const need = new Set(); if (prev) need.add([prev[0] - px, prev[1] - py].join()); else need.add('-1,0'); if (next) need.add([next[0] - px, next[1] - py].join()); else need.add('1,0'); t[py * N + px] = { need: [...need], o: ri(4), on: true }; }); }; const conns = (cell, o) => { if (!cell.on) return []; return cell.need.map((s2) => { let [dx, dy] = s2.split(',').map(Number); for (let i = 0; i < o; i++) { const t2 = dx; dx = -dy; dy = t2; } return `${dx},${dy}`; }); }; const solved = () => { for (const [x, y] of path) { const cell = t[y * N + x]; const need = cell.need.map((s2) => s2); const have = conns(cell, cell.o).sort().join(); void need; const want = cell.need.slice().sort().join(); if (have !== want) return false; } return true; }; nw(); return {
    update(dt) { tl -= dt; if (tl <= 0) a.end(); },
    draw() { const c = a.c; c.fillStyle = '#4a3'; c.fillRect(0, 70 + 0, 8, N * s); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const cell = t[y * N + x]; c.fillStyle = '#223'; c.fillRect(40 + x * s, 70 + y * s, s - 3, s - 3); if (cell.on) { c.strokeStyle = '#fc4'; c.lineWidth = 8; conns(cell, cell.o).forEach((q) => { const [dx, dy] = q.split(',').map(Number); c.beginPath(); c.moveTo(40 + x * s + s / 2, 70 + y * s + s / 2); c.lineTo(40 + x * s + s / 2 + dx * s / 2, 70 + y * s + s / 2 + dy * s / 2); c.stroke(); }); } } txt(c, `칸을 눌러 돌려 왼쪽에서 오른쪽까지 길을 이어요 · ${Math.ceil(tl)}초 · ${n}판`, W / 2, 40, '#9aa', 12); },
    down(p) { const x = Math.floor((p.x - 40) / s); const y = Math.floor((p.y - 70) / s); if (x < 0 || y < 0 || x >= N || y >= N) return; const cell = t[y * N + x]; if (!cell.on) return; cell.o = (cell.o + 1) % 4; a.beep(300, 0.02); if (solved()) { n++; a.set(n); tl += 15; nw(); a.beep(900, 0.1); } } }; };

  const pitch = (a) => { let last = 440; let cur = 440; let ph = 'play'; let n = 0; let life = 3; let t = 0; const nx = () => { last = cur; do { cur = 300 + ri(10) * 60; } while (cur === last); tone(last, 0.4); tone(cur, 0.4, 0.5); ph = 'wait'; t = 0; }; return {
    update(dt) { t += dt; if (ph === 'play') { nx(); } },
    draw() { const c = a.c; txt(c, '🎵', W / 2, 200, '#fff', 80); c.fillStyle = '#223'; c.fillRect(30, 320, 140, 80); c.fillRect(190, 320, 140, 80); txt(c, '⬆ 높아졌어요', 100, 368, '#fff', 16); txt(c, '⬇ 낮아졌어요', 260, 368, '#fff', 16); txt(c, `두 소리를 듣고 두 번째가 더 높은지 낮은지 맞혀요 (소리를 켜세요) · ${'❤'.repeat(life)}`, W / 2, 24, '#9aa', 11); txt(c, '다시 듣기: 가운데를 누르세요', W / 2, 440, '#9aa', 12); },
    down(p) { if (p.y < 300) { tone(last, 0.4); tone(cur, 0.4, 0.5); return; } if (ph !== 'wait') return; const up = p.x > W / 2 ? false : true; if (up === cur > last) { n++; a.set(n); ph = 'play'; } else { life--; if (life <= 0) a.end(); else ph = 'play'; } } }; };

  const longer = (a) => { let d1 = 0.4; let d2v = 0.7; let ph = 'play'; let n = 0; let life = 3; const nx = () => { d1 = 0.3 + Math.random() * 0.6; d2v = d1 + (Math.random() < 0.5 ? -1 : 1) * Math.max(0.08, 0.35 - n * 0.015); d2v = Math.max(0.15, d2v); tone(440, d1); tone(554, d2v, d1 + 0.35); ph = 'wait'; }; return {
    update() { if (ph === 'play') nx(); },
    draw() { const c = a.c; txt(c, '🔔', W / 2, 200, '#fff', 80); c.fillStyle = '#223'; c.fillRect(30, 320, 140, 80); c.fillRect(190, 320, 140, 80); txt(c, '첫 소리가 길어요', 100, 368, '#fff', 15); txt(c, '둘째 소리가 길어요', 260, 368, '#fff', 15); txt(c, `두 소리 중 더 길게 울린 쪽을 맞혀요 (소리를 켜세요) · ${'❤'.repeat(life)}`, W / 2, 24, '#9aa', 11); },
    down(p) { if (ph !== 'wait' || p.y < 310) return; const first = p.x < W / 2; if (first === d1 > d2v) { n++; a.set(n); ph = 'play'; } else { life--; if (life <= 0) a.end(); else ph = 'play'; } } }; };

  const spin4 = (a) => { const N = 4; let ang; let n = 0; let tl = 60; const s = 76; const nw = () => { ang = Array.from({ length: N * N }, () => ri(4)); if (ang.every((v) => v === 0)) ang[0] = 1; }; nw(); return {
    update(dt) { tl -= dt; if (tl <= 0) a.end(); },
    draw() { const c = a.c; ang.forEach((v, i) => { const x = 28 + (i % N) * s + s / 2; const y = 80 + Math.floor(i / N) * s + s / 2; c.fillStyle = '#223'; c.fillRect(x - s / 2 + 2, y - s / 2 + 2, s - 4, s - 4); c.save(); c.translate(x, y); c.rotate(v * Math.PI / 2); apple(c, 0, 4, 18, '#d33'); c.fillStyle = '#fc4'; c.fillRect(-3, -30, 6, 14); c.restore(); }); txt(c, `칸을 누르면 그 칸과 오른쪽 칸이 함께 돌아요. 노란 줄기가 모두 위로 · ${Math.ceil(tl)}초 · ${n}판`, W / 2, 40, '#9aa', 11); },
    down(p) { const x = Math.floor((p.x - 28) / s); const y = Math.floor((p.y - 80) / s); if (x < 0 || y < 0 || x >= N || y >= N) return; const i = y * N + x; ang[i] = (ang[i] + 1) % 4; if (x < N - 1) ang[i + 1] = (ang[i + 1] + 1) % 4; a.beep(300, 0.02); if (ang.every((v) => v === 0)) { n++; a.set(n); tl += 20; nw(); a.beep(900, 0.1); } } }; };

  REG([
    ['applepeel', '사과 껍질 깎기', '사과 껍질 소용돌이를 바깥에서 안쪽으로 끊기지 않게 손가락으로 따라가기. 완주하면 남은 시간 1초당 4점이 더해져요', '빨리 끝낼수록 남은 시간만큼 점수가 더해져요. 그래도 선에서 벗어나지 않는 게 중요해요.', [40, 80, 120], peel, 'sense'],
    ['applehalf', '사과 반으로', '사과를 정확히 반으로 가르는 선을 긋기. 5개', '사과의 가운데를 지나는 선을 길게 그으세요.', [20, 35, 45], halve, 'sense'],
    ['appleripe', '익은 사과 따기', '떨어지는 사과 중 빨간 익은 사과만 누르기. 초록 · 갈색은 누르면 끝', '색을 읽기보다 빨간색만 보세요.', [10, 25, 50], pickripe, 'reflex'],
    ['applesize', '사과 크기 순서', '작은 사과부터 큰 사과 순서로 누르기. 갈수록 많아져요', '가장 작은 것부터 눈으로 먼저 훑으세요.', [2, 5, 9], sizeorder, 'sense'],
    ['applehue', '사과 색 맞추기', '목표 색과 같아지도록 슬라이더 맞추기. 5번', '색이 서로 닿는 곳을 보고 맞추세요.', [20, 35, 45], huematch, 'sense'],
    ['applestem', '줄기 길이 재기', '잠깐 보인 줄기 길이를 기억해 같은 길이로 그리기. 5번', '길이를 손가락 폭으로 어림해 보세요.', [20, 35, 45], lenguess, 'memory'],
    ['applehide', '가려진 사과', '벽 뒤로 사라진 사과가 초록 선에 닿는 순간 누르기. 5번', '속도를 보고 도착 시간을 속으로 세세요.', [20, 35, 45], hidden, 'sense'],
    ['appleanti', '반대편 사과', '사과가 나타난 쪽의 반대편 칸 누르기', '사과가 보이면 곧바로 반대쪽만 생각하세요.', [10, 25, 45], anti, 'reflex'],
    ['appleback', '두 번 전 과일', '지금 과일이 두 번 전과 같으면 누르기', '두 개 전 과일 이름을 입속으로 외우세요.', [8, 20, 35], nback, 'memory'],
    ['applepipe', '사과 관 따라가기', '사과를 넣은 관이 가로 연결 때문에 바뀌어요. 나온 관 고르기', '사과가 있는 줄 하나만 눈으로 따라가세요.', [3, 6, 10], pipetrack, 'memory'],
    ['appleswipe', '사과 화살표 기억', '보여 준 화살표 순서를 같은 방향으로 쓸어 넘겨 따라 하기', '화살표를 손가락으로 허공에 그려 보세요.', [3, 6, 10], swipemem, 'memory'],
    ['applepaint', '사과 칠하기', '손가락으로 사과 판 전체를 빈틈없이 칠하기. 20초', '지그재그로 천천히 훑으면 빠뜨리지 않아요.', [90, 120, 150], paint, 'sense'],
    ['appleshadow', '사과 그림자', '사과를 끌어 그림자에 정확히 맞추기. 6번', '그림자 한가운데에 사과 가운데를 맞추세요.', [30, 45, 55], shadow, 'sense'],
    ['applewater', '사과 물길', '칸을 돌려 왼쪽부터 오른쪽 끝까지 길 잇기', '길이 나뉘는 곳은 하나뿐이에요. 한 칸씩 이어 가세요.', [1, 3, 5], pipelink, 'brain'],
    ['applepitch', '사과 음 높낮이', '두 소리를 듣고 두 번째가 더 높은지 낮은지 맞히기 (소리 필요)', '첫 소리를 머릿속에서 계속 흥얼거리세요.', [5, 12, 25], pitch, 'sense'],
    ['applelong', '긴 소리 찾기', '두 소리 중 더 길게 울린 쪽 맞히기 (소리 필요)', '손가락으로 박자를 세며 들어 보세요.', [5, 12, 25], longer, 'sense'],
    ['appletwirl', '사과 돌리기', '칸을 누르면 그 칸과 오른쪽 칸이 같이 돌아요. 줄기를 모두 위로', '맨 오른쪽 열은 혼자만 돌릴 수 없으니 순서를 계획하세요.', [1, 3, 5], spin4, 'brain'],
  ]);
})();
