/* GAME BOX 오락실 1팩 (무료) — 1000개 계획의 1단계.
 * 규칙이 서로 다른 게임만 넣어요. 같은 게임을 난이도 · 속도만 바꿔 늘리지 않아요 (난이도는 게임 안에서 점점 올라가요).
 * 계획: 무료 5팩 + 유료(코인) 5팩 = 1000개, 그리고 별도로 사과팩(200개 · 2000코인). 이번에는 첫 무료팩의 첫 묶음이에요.
 */
(() => {
  const A = window.PACK_API; if (!A) return;
  const { K, $, ri, frame, record, best } = A; const { shell, tone } = K;
  const SERIES = '오락실 1팩'; const PACK = 'free1';
  const PTS = (b) => `최고 ${b.score}점`;
  const W = 360; const H = 480;

  /* 공통 틀: 캔버스 한 장 + 시작 버튼. mk(api) 가 {update(dt) draw() down(p) up(p) move(p) key(k,isDown)} 를 돌려줘요 */
  function arcade(id, title, help, mk, size = [W, H]) {
    const [cw, ch] = size;
    return function game() {
      const root = shell(title, frame(`
        <p class="mg-help">${help}</p>
        <div class="mg-tapstat"><span><b data-v="n">0</b>점</span></div>
        <canvas width="${cw}" height="${ch}" style="width:100%;max-width:${cw}px;touch-action:none;background:#0d1020;border-radius:12px;display:block;margin:0 auto"></canvas>
        <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button></div>`, id));
      const cv = $(root, 'canvas'); const c = cv.getContext('2d'); const go = $(root, '[data-mg="go"]'); const out = $(root, '.mg-out'); const nEl = $(root, '[data-v="n"]');
      let g = null; let raf = 0; let last = 0; let run = false;
      const pos = (ev) => { const r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) * cw / r.width, y: (ev.clientY - r.top) * ch / r.height, id: ev.pointerId }; };
      const api = {
        W: cw, H: ch, c, score: 0,
        set(s) { api.score = s; nEl.textContent = String(Math.round(s)); },
        end() { if (!run) return; run = false; cancelAnimationFrame(raf); const s = Math.round(api.score); out.innerHTML = `<b>${s}점</b>${best(record(root, id, s))}`; go.textContent = '다시 하기'; go.hidden = false; tone(0, 220, 0.25); },
        beep(f = 660, d = 0.06) { tone(0, f, d); },
      };
      function frameLoop(now) {
        if (!run) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; g.update(dt); c.clearRect(0, 0, cw, ch); g.draw(); if (run) raf = requestAnimationFrame(frameLoop);
      }
      cv.addEventListener('pointerdown', (ev) => { ev.preventDefault(); if (run && g.down) g.down(pos(ev)); });
      cv.addEventListener('pointermove', (ev) => { if (run && g.move) g.move(pos(ev)); });
      const upH = (ev) => { if (run && g.up) g.up(pos(ev)); };
      cv.addEventListener('pointerup', upH); cv.addEventListener('pointercancel', upH);
      const kd = (ev) => { if (!run || !g.key) return; if (ev.repeat) return; if (g.key(ev.key, true)) ev.preventDefault(); };
      const ku = (ev) => { if (run && g.key) g.key(ev.key, false); };
      document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
      go.addEventListener('click', () => { K.audio(); out.textContent = ''; go.hidden = true; api.score = 0; nEl.textContent = '0'; g = mk(api); run = true; last = performance.now(); raf = requestAnimationFrame(frameLoop); });
      c.fillStyle = '#9aa'; c.font = '16px sans-serif'; c.textAlign = 'center'; c.fillText('시작을 누르세요', cw / 2, ch / 2);
      K.setCur({ root, stop() { run = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); }, pause() { if (run) { run = false; cancelAnimationFrame(raf); out.textContent = '멈췄어요'; go.textContent = '처음부터'; go.hidden = false; } } });
    };
  }

  /* 1. 스택 쌓기: 움직이는 블록을 눌러 쌓기. 겹친 만큼만 남아요 */
  const stack = (a) => {
    const BH = 22; const layers = [{ x: 90, w: 180 }]; let cur = { x: 0, w: 180, dir: 1 }; let sp = 150; let cut = [];
    return {
      update(dt) { cur.x += cur.dir * sp * dt; if (cur.x < 0) { cur.x = 0; cur.dir = 1; } if (cur.x + cur.w > W) { cur.x = W - cur.w; cur.dir = -1; } cut.forEach((p) => { p.y += 300 * dt; }); cut = cut.filter((p) => p.y < H + 40); },
      draw() {
        const base = Math.max(0, layers.length - 14) * BH; const c = a.c;
        layers.forEach((l, i) => { c.fillStyle = `hsl(${(i * 24) % 360},70%,55%)`; c.fillRect(l.x, H - (i + 1) * BH + base, l.w, BH - 2); });
        c.fillStyle = `hsl(${(layers.length * 24) % 360},70%,65%)`; c.fillRect(cur.x, H - (layers.length + 1) * BH + base, cur.w, BH - 2);
        c.fillStyle = '#556'; cut.forEach((p) => c.fillRect(p.x, p.y, p.w, BH - 2));
      },
      down() {
        const top = layers[layers.length - 1]; let l = Math.max(cur.x, top.x); const r = Math.min(cur.x + cur.w, top.x + top.w); const w = r - l;
        if (w <= 2) { a.end(); return; }
        if (Math.abs(cur.x - top.x) < 6) { l = top.x; cur.w = top.w; } else if (cur.x < top.x) cut.push({ x: cur.x, w: top.x - cur.x, y: H - (layers.length + 1) * BH + Math.max(0, layers.length - 14) * BH }); else cut.push({ x: top.x + top.w, w: cur.x + cur.w - top.x - top.w, y: H - (layers.length + 1) * BH + Math.max(0, layers.length - 14) * BH });
        layers.push({ x: l, w: Math.max(4, Math.min(w, cur.w)) }); cur = { x: cur.dir > 0 ? 0 : W - layers[layers.length - 1].w, w: layers[layers.length - 1].w, dir: cur.dir }; sp = Math.min(380, 150 + layers.length * 7);
        a.set(layers.length - 1); a.beep(400 + layers.length * 25, 0.05);
      },
      key(k) { if (k === ' ') { this.down(); return true; } },
    };
  };

  /* 2. 날개짓: 누를 때마다 날아올라 기둥 사이 통과 */
  const flap = (a) => {
    let y = H / 2; let vy = 0; let t = 0; let pipes = []; let n = 0; let spawn = 0.6;
    const GAP = 140;
    return {
      update(dt) {
        t += dt; vy += 900 * dt; y += vy * dt; spawn -= dt;
        if (spawn <= 0) { pipes.push({ x: W + 20, gy: 90 + Math.random() * (H - 180 - GAP + 40), pass: false }); spawn = 1.5; }
        const sp = 140 + Math.min(80, n * 4); pipes.forEach((p) => { p.x -= sp * dt; if (!p.pass && p.x + 40 < 70) { p.pass = true; n++; a.set(n); a.beep(740, 0.04); } });
        pipes = pipes.filter((p) => p.x > -60);
        if (y < 10 || y > H - 10) a.end();
        for (const p of pipes) { if (70 + 12 > p.x && 70 - 12 < p.x + 40 && (y - 12 < p.gy || y + 12 > p.gy + GAP)) { a.end(); return; } }
      },
      draw() { const c = a.c; c.fillStyle = '#3c8'; pipes.forEach((p) => { c.fillRect(p.x, 0, 40, p.gy); c.fillRect(p.x, p.gy + GAP, 40, H); }); c.fillStyle = '#fd4'; c.beginPath(); c.arc(70, y, 12, 0, 7); c.fill(); },
      down() { vy = -300; },
      key(k) { if (k === ' ' || k === 'ArrowUp') { vy = -300; return true; } },
    };
  };

  /* 3. 점프 달리기: 장애물을 점프로 넘기 */
  const runner = (a) => {
    let y = 0; let vy = 0; let obs = []; let t = 0; let spawn = 1; let dist = 0; const GY = H - 80;
    const jump = () => { if (y === 0) { vy = 560; a.beep(520, 0.04); } };
    return {
      update(dt) {
        const sp = 220 + Math.min(260, dist / 6); dist += sp * dt; a.set(dist / 10); t += dt; spawn -= dt;
        vy -= 1500 * dt; y = Math.max(0, y + vy * dt); if (y === 0 && vy < 0) vy = 0;
        if (spawn <= 0) { const h = 28 + ri(3) * 14; obs.push({ x: W + 10, w: 22 + ri(2) * 14, h }); spawn = 0.7 + Math.random() * 0.9 + 120 / sp; }
        obs.forEach((o) => { o.x -= sp * dt; }); obs = obs.filter((o) => o.x > -50);
        for (const o of obs) { if (60 + 18 > o.x && 60 < o.x + o.w && y < o.h - 4) { a.end(); return; } }
      },
      draw() { const c = a.c; c.fillStyle = '#334'; c.fillRect(0, GY, W, 4); c.fillStyle = '#e66'; obs.forEach((o) => c.fillRect(o.x, GY - o.h, o.w, o.h)); c.fillStyle = '#4cf'; c.fillRect(60, GY - 30 - y, 18, 30); },
      down: jump, key(k) { if (k === ' ' || k === 'ArrowUp') { jump(); return true; } },
    };
  };

  /* 4. 벽돌깨기 */
  const breakout = (a) => {
    const COLS = 8; const bw = W / COLS; const bricks = []; for (let r = 0; r < 5; r++) for (let q = 0; q < COLS; q++) bricks.push({ x: q * bw, y: 50 + r * 20, on: true, hue: r * 50 });
    let px = W / 2; const PW = 70; let bx = W / 2; let by = H - 60; let vx = 130; let vy = -230; let n = 0; let keyDir = 0;
    return {
      update(dt) {
        px = Math.max(PW / 2, Math.min(W - PW / 2, px + keyDir * 330 * dt)); bx += vx * dt; by += vy * dt;
        if (bx < 6) { bx = 6; vx = Math.abs(vx); } if (bx > W - 6) { bx = W - 6; vx = -Math.abs(vx); } if (by < 6) { by = 6; vy = Math.abs(vy); }
        if (by > H - 40 && by < H - 26 && vy > 0 && bx > px - PW / 2 - 4 && bx < px + PW / 2 + 4) { vy = -Math.abs(vy); vx = ((bx - px) / (PW / 2)) * 240; a.beep(300, 0.03); }
        if (by > H + 10) { a.end(); return; }
        for (const b of bricks) { if (b.on && bx > b.x && bx < b.x + bw && by > b.y && by < b.y + 16) { b.on = false; vy = -vy; n++; a.set(n); a.beep(600 + n * 4, 0.03); const s = Math.min(1.5, 1 + n / 80); vx *= 1.01; vy = Math.sign(vy) * Math.min(420, Math.abs(vy) * 1.012) * 1; void s; break; } }
        if (n >= bricks.length) a.end();
      },
      draw() { const c = a.c; bricks.forEach((b) => { if (b.on) { c.fillStyle = `hsl(${b.hue},65%,55%)`; c.fillRect(b.x + 1, b.y, bw - 2, 16); } }); c.fillStyle = '#fff'; c.fillRect(px - PW / 2, H - 34, PW, 8); c.beginPath(); c.arc(bx, by, 6, 0, 7); c.fill(); },
      move(p) { px = Math.max(PW / 2, Math.min(W - PW / 2, p.x)); }, down(p) { px = Math.max(PW / 2, Math.min(W - PW / 2, p.x)); },
      key(k, d) { if (k === 'ArrowLeft') { keyDir = d ? -1 : (keyDir === -1 ? 0 : keyDir); return true; } if (k === 'ArrowRight') { keyDir = d ? 1 : (keyDir === 1 ? 0 : keyDir); return true; } },
    };
  };

  /* 5. 뱀 키우기 (방향키 · 화면을 쓸어 넘기기) */
  const snake = (a) => {
    const N = 16; const cs = W / N; let body = [[8, 8], [7, 8], [6, 8]]; let dir = [1, 0]; let nd = [1, 0]; let food = [12, 8]; let acc = 0; let step = 0.2; let sx = 0; let sy = 0; let down = false;
    const place = () => { do { food = [ri(N), ri(N)]; } while (body.some((b) => b[0] === food[0] && b[1] === food[1])); };
    const turn = (x, y) => { if (x !== -dir[0] || y !== -dir[1]) nd = [x, y]; };
    return {
      update(dt) {
        acc += dt; if (acc < step) return; acc = 0; dir = nd; const h = [body[0][0] + dir[0], body[0][1] + dir[1]];
        if (h[0] < 0 || h[1] < 0 || h[0] >= N || h[1] >= N || body.some((b) => b[0] === h[0] && b[1] === h[1])) { a.end(); return; }
        body.unshift(h); if (h[0] === food[0] && h[1] === food[1]) { place(); a.set(body.length - 3); step = Math.max(0.07, 0.2 - body.length * 0.003); a.beep(700, 0.04); } else body.pop();
      },
      draw() { const c = a.c; c.fillStyle = '#e55'; c.fillRect(food[0] * cs + 2, food[1] * cs + 2, cs - 4, cs - 4); body.forEach((b, i) => { c.fillStyle = i ? '#4d8' : '#9fb'; c.fillRect(b[0] * cs + 1, b[1] * cs + 1, cs - 2, cs - 2); }); },
      down(p) { down = true; sx = p.x; sy = p.y; }, up(p) { if (!down) return; down = false; const dx = p.x - sx; const dy = p.y - sy; if (Math.abs(dx) < 12 && Math.abs(dy) < 12) return; if (Math.abs(dx) > Math.abs(dy)) turn(dx > 0 ? 1 : -1, 0); else turn(0, dy > 0 ? 1 : -1); },
      move(p) { if (!down) return; const dx = p.x - sx; const dy = p.y - sy; if (Math.abs(dx) > 24 || Math.abs(dy) > 24) { if (Math.abs(dx) > Math.abs(dy)) turn(dx > 0 ? 1 : -1, 0); else turn(0, dy > 0 ? 1 : -1); sx = p.x; sy = p.y; } },
      key(k) { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] }[k]; if (m) { turn(m[0], m[1]); return true; } },
    };
  };

  /* 6. 줄다리기: 빠르게 연타해 밀어내기. 상대는 점점 세져요 */
  const tug = (a) => {
    let pos = 0.5; let wins = 0; let force = 0.16;
    const push = () => { pos += 0.035; a.beep(300 + pos * 400, 0.03); };
    return {
      update(dt) { pos -= force * dt; if (pos <= 0) { a.end(); return; } if (pos >= 1) { wins++; a.set(wins); force += 0.045; pos = 0.5; a.beep(880, 0.1); } },
      draw() { const c = a.c; c.fillStyle = '#223'; c.fillRect(20, 200, W - 40, 40); c.fillStyle = '#4cf'; c.fillRect(20, 200, (W - 40) * pos, 40); c.fillStyle = '#fff'; c.fillRect(20 + (W - 40) * pos - 3, 190, 6, 60); c.fillStyle = '#9aa'; c.font = '14px sans-serif'; c.textAlign = 'center'; c.fillText('연타해서 오른쪽 끝까지 밀어내요', W / 2, 160); c.fillText(`상대 힘 ${(force * 100).toFixed(0)}`, W / 2, 290); },
      down: push, key(k) { if (k === ' ' || k === 'Enter') { push(); return true; } },
    };
  };

  /* 7. 낚시: 누르고 있으면 낚싯줄이 올라가요. 물고기를 따라가며 게이지를 채우기 */
  const fish = (a) => {
    let bar = H - 120; let bv = 0; let fy = 200; let ft = 0; let fv = 0; let gauge = 0.35; let held = false; let caught = 0; const BHT = 90;
    return {
      update(dt) {
        bv += (held ? -900 : 700) * dt; bv = Math.max(-320, Math.min(320, bv)); bar += bv * dt; if (bar < 0) { bar = 0; bv = 0; } if (bar > H - BHT) { bar = H - BHT; bv = Math.abs(bv) * -0.3; }
        ft -= dt; if (ft <= 0) { fv = (Math.random() - 0.5) * 380 * (1 + caught * 0.12); ft = 0.4 + Math.random() * 0.6; } fy += fv * dt; if (fy < 15) { fy = 15; fv = Math.abs(fv); } if (fy > H - 15) { fy = H - 15; fv = -Math.abs(fv); }
        const inside = fy > bar && fy < bar + BHT; gauge += (inside ? 0.28 : -0.2) * dt;
        if (gauge >= 1) { caught++; a.set(caught); gauge = 0.35; a.beep(880, 0.1); } if (gauge <= 0) a.end();
      },
      draw() { const c = a.c; c.fillStyle = '#123'; c.fillRect(120, 0, 70, H); c.fillStyle = 'rgba(80,200,120,.6)'; c.fillRect(120, bar, 70, BHT); c.fillStyle = '#fc4'; c.beginPath(); c.arc(155, fy, 10, 0, 7); c.fill(); c.fillStyle = '#223'; c.fillRect(250, 40, 22, H - 80); c.fillStyle = '#4d8'; c.fillRect(250, 40 + (H - 80) * (1 - gauge), 22, (H - 80) * gauge); c.fillStyle = '#9aa'; c.font = '13px sans-serif'; c.textAlign = 'left'; c.fillText('꾹 누르면 올라가요', 8, 20); },
      down() { held = true; }, up() { held = false; },
      key(k, d) { if (k === ' ' || k === 'ArrowUp') { held = d; return true; } },
    };
  };

  /* 8. 미로 탈출: 60초 안에 최대한 많은 미로를 빠져나가기 */
  const maze = (a) => {
    const N = 9; let walls; let px; let py; let ex; let ey; let solved = 0; let tl = 60; let sx = 0; let sy = 0; let dn = false; let cs = 0;
    const gen = () => {
      walls = Array.from({ length: N }, () => Array.from({ length: N }, () => ({ r: true, d: true }))); const seen = Array.from({ length: N }, () => Array(N).fill(false)); const st = [[0, 0]]; seen[0][0] = true;
      while (st.length) { const [x, y] = st[st.length - 1]; const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x + dx, y + dy, dx, dy]).filter(([nx, ny]) => nx >= 0 && ny >= 0 && nx < N && ny < N && !seen[ny][nx]); if (!nb.length) { st.pop(); continue; } const [nx, ny, dx, dy] = nb[ri(nb.length)]; seen[ny][nx] = true; if (dx === 1) walls[y][x].r = false; if (dx === -1) walls[ny][nx].r = false; if (dy === 1) walls[y][x].d = false; if (dy === -1) walls[ny][nx].d = false; st.push([nx, ny]); }
      px = 0; py = 0; ex = N - 1; ey = N - 1; cs = (W - 20) / N;
    };
    const can = (dx, dy) => { const nx = px + dx; const ny = py + dy; if (nx < 0 || ny < 0 || nx >= N || ny >= N) return false; if (dx === 1) return !walls[py][px].r; if (dx === -1) return !walls[ny][nx].r; if (dy === 1) return !walls[py][px].d; return !walls[ny][nx].d; };
    const mv = (dx, dy) => { if (!can(dx, dy)) return; px += dx; py += dy; if (px === ex && py === ey) { solved++; a.set(solved); a.beep(880, 0.1); gen(); } };
    gen();
    return {
      update(dt) { tl -= dt; if (tl <= 0) a.end(); },
      draw() {
        const c = a.c; const o = 10; c.strokeStyle = '#9ab'; c.lineWidth = 2; c.strokeRect(o, o, N * cs, N * cs);
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { c.beginPath(); if (walls[y][x].r && x < N - 1) { c.moveTo(o + (x + 1) * cs, o + y * cs); c.lineTo(o + (x + 1) * cs, o + (y + 1) * cs); } if (walls[y][x].d && y < N - 1) { c.moveTo(o + x * cs, o + (y + 1) * cs); c.lineTo(o + (x + 1) * cs, o + (y + 1) * cs); } c.stroke(); }
        c.fillStyle = '#4d8'; c.fillRect(o + ex * cs + 5, o + ey * cs + 5, cs - 10, cs - 10); c.fillStyle = '#fc4'; c.beginPath(); c.arc(o + px * cs + cs / 2, o + py * cs + cs / 2, cs / 3, 0, 7); c.fill();
        c.fillStyle = '#fff'; c.font = '16px sans-serif'; c.textAlign = 'center'; c.fillText(`${Math.ceil(tl)}초`, W / 2, H - 50);
      },
      down(p) { dn = true; sx = p.x; sy = p.y; },
      move(p) { if (!dn) return; const dx = p.x - sx; const dy = p.y - sy; if (Math.abs(dx) > 22 || Math.abs(dy) > 22) { if (Math.abs(dx) > Math.abs(dy)) mv(dx > 0 ? 1 : -1, 0); else mv(0, dy > 0 ? 1 : -1); sx = p.x; sy = p.y; } },
      up() { dn = false; },
      key(k) { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] }[k]; if (m) { mv(m[0], m[1]); return true; } },
    };
  };

  const defs = [
    ['stackup', '스택 쌓기', '움직이는 블록을 눌러 쌓기. 어긋난 만큼 잘려 나가요 (화면 · 스페이스)', '블록이 가운데 근처일 때 누르세요. 딱 맞으면 폭이 안 줄어요.', [8, 15, 25], stack, 'reflex'],
    ['flapfly', '날개짓 비행', '누를 때마다 날아올라 기둥 사이를 통과하기 (화면 · 스페이스)', '한 번에 크게 올리기보다 가볍게 자주 누르세요.', [5, 12, 25], flap, 'reflex'],
    ['dashjump', '점프 달리기', '달리다가 장애물을 점프로 넘기. 갈수록 빨라져요 (화면 · 스페이스)', '장애물이 가까워질 때까지 기다렸다가 누르세요.', [30, 80, 160], runner, 'reflex'],
    ['brickout', '벽돌깨기', '패들을 움직여 공을 튕겨 벽돌을 모두 깨기 (마우스 · 손가락 · ← →)', '패들 끝에 맞히면 공이 비스듬히 날아가요.', [10, 22, 36], breakout, 'reflex'],
    ['snakegrow', '뱀 키우기', '먹이를 먹고 길어지는 뱀. 벽과 몸에 닿으면 끝 (방향키 · WASD · 쓸어 넘기기)', '벽을 따라 돌면 공간을 아낄 수 있어요.', [5, 12, 24], snake, 'reflex'],
    ['tugwar', '줄다리기', '연타로 오른쪽 끝까지 밀어내기. 상대가 점점 세져요 (화면 · 스페이스)', '한 손가락 연타보다 두 손가락으로 번갈아 두드리면 빨라요.', [2, 5, 9], tug, 'reflex'],
    ['fishreel', '낚시 릴', '꾹 눌러 올라가고 떼면 내려가요. 물고기를 놓치지 않기 (꾹 누르기 · 스페이스)', '물고기보다 한 박자 먼저 움직이지 말고 따라가세요.', [2, 4, 7], fish, 'sense'],
    ['mazerun', '미로 탈출', '60초 안에 최대한 많은 미로를 빠져나가기 (방향키 · 쓸어 넘기기)', '출구 쪽을 먼저 보고 막다른 길은 빨리 돌아 나오세요.', [2, 4, 7], maze, 'brain'],
  ];
  const GOALS = (window.PACK_GOALS = window.PACK_GOALS || {});
  const reg = (list, pack = PACK, series = SERIES) => list.forEach(([id, name, desc, tip, ref, mk, cat]) => {
    A.LIST.push({ id, cat, name, desc, tip, o: true, pack, series, m: true, pc: true, r: false });
    GOALS[id] = ref; MiniGames.register(id, arcade(id, name, desc, mk), PTS);
  });
  reg(defs);
  const ids = defs.map((d) => d[0]);
  window.STAGE = { reg(list) { reg(list); list.forEach((d) => ids.push(d[0])); }, W, H,
    /** 새 무료 팩 만들기. 돌려받은 함수로 게임을 넣어요. gift 는 처음 받을 때 한 번 주는 코인 */
    newPack(id, name, desc, gift, price = 0) { const my = []; (window.SHOP_PACKS = window.SHOP_PACKS || []).push({ id, name, price, free: price === 0, gift, desc, games: my, store: true }); return (list) => { reg(list, id, name); list.forEach((d) => my.push(d[0])); }; } };
  // 상점에 올려요: 무료 팩은 가격 0 · 자동으로 가진 상태 (free)
  window.SHOP_PACKS = (window.SHOP_PACKS || []).concat([{ id: PACK, name: SERIES, price: 0, free: true, desc: '무료 팩! 규칙이 모두 다른 오락실 게임 모음이에요. 같은 게임을 난이도만 바꿔 늘리지 않아요. 계속 늘어나요.', games: ids, store: true }]);
})();
