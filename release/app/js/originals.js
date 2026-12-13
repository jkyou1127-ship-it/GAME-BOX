/* GAME BOX 오리지널 미니게임 9종 (BEATLOG 에는 없는, 이 앱에서 새로 만든 게임)
 *
 *   리듬: bpm(BPM 감 잡기) · flick(방향 플릭)
 *   순발력: aim(에임 연습) · dodge(떨어지는 블록 피하기) · keys(키 누르기)
 *   감각: schulte(숫자 순서 터치) · pmatch(음 맞추기) · ticks(5초 감각) · mathrush(암산 러시)
 *
 * js/minigames.js 의 MiniGames.register / MiniGames.kit 으로 등록한다. 기록 id 는 영문 소문자(2~12자).
 * 최고 기록은 다른 게임과 똑같이 저장 · 동기화된다 (schulte 만 낮을수록 좋다: js/store.js).
 */
(() => {
  const K = MiniGames.kit;
  const { shell, saveBest, bestText, tone, click, audio } = K;
  const $ = (r, s) => r.querySelector(s);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ri = (n) => Math.floor(Math.random() * n);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const frame = (body, id) => `<div class="mg-center">${body}<p class="mg-out"></p><p class="mg-best small muted">${bestText(id)}</p></div>`;
  const record = (root, id, score, extra = {}) => {
    const isBest = saveBest(id, { score, ...extra });
    $(root, '.mg-best').textContent = bestText(id);
    return isBest;
  };

  /* =========================================================
   * 2. BPM 감 잡기: 박자 8번을 듣고, 같은 속도로 8번 두드린다 (소리 없음). 3판 평균
   * ========================================================= */
  function bpm() {
    const ROUNDS = 3;
    const root = shell('BPM 감 잡기', frame(`
      <p class="mg-help">박자 소리 8번을 듣고, <b>같은 속도로 8번</b> 두드리세요. 두드릴 때는 소리가 안 나요. 3판 (소리 나요)<br>키보드 <b>스페이스</b></p>
      <div class="mg-tapstat"><span><b data-v="r">0</b> / ${ROUNDS}판</span><span data-v="state">시작을 누르세요</span></div>
      <button class="mg-react mg-bpm" data-state="idle"><b>두드리기</b><span data-v="cnt"></span></button>
      <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button></div>`, 'bpm'));
    const pad = $(root, '.mg-bpm'); const go = $(root, '[data-mg="go"]'); const out = $(root, '.mg-out');
    const v = (k) => $(root, `[data-v="${k}"]`);
    let round = 0; let target = 0; let mode = 'idle'; let taps = []; let scores = []; let timer = 0;
    const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
    function listen() {
      mode = 'listen'; taps = []; target = Math.round(rnd(75, 165)); v('r').textContent = String(round + 1);
      v('state').textContent = '잘 들으세요…'; pad.dataset.state = 'wait'; v('cnt').textContent = '';
      const beat = 60 / target; audio();
      for (let i = 0; i < 8; i++) click(0.5 + i * beat, i % 4 === 0 ? 'high' : 'mid');
      timer = setTimeout(() => { mode = 'tap'; pad.dataset.state = 'go'; v('state').textContent = '같은 속도로 8번!'; v('cnt').textContent = '0 / 8'; }, (0.5 + 8 * beat) * 1000);
    }
    function press() {
      if (mode !== 'tap') return;
      taps.push(performance.now()); v('cnt').textContent = `${taps.length} / 8`;
      if (taps.length < 8) return;
      const iv = []; for (let i = 1; i < taps.length; i++) iv.push(taps[i] - taps[i - 1]);
      const guess = 60000 / mean(iv); const err = Math.abs(guess - target) / target;
      const sc = Math.max(0, Math.round(100 - err * 400)); scores.push(sc); round++;
      mode = 'idle'; pad.dataset.state = 'idle';
      out.innerHTML += `${round}판: 정답 <b>${target}</b> BPM · 내 박자 <b>${guess.toFixed(0)}</b> BPM (${(err * 100).toFixed(1)}% 차이) → ${sc}점<br>`;
      if (round < ROUNDS) { v('state').textContent = '다음 판'; go.textContent = '다음 판'; go.hidden = false; return; }
      const avg = Math.round(mean(scores)); const isBest = record(root, 'bpm', avg);
      out.innerHTML += `<b>평균 ${avg}점</b>${isBest ? ' · <b>최고 기록!</b>' : ''}`; v('state').textContent = '끝'; go.textContent = '다시 하기'; go.hidden = false;
    }
    go.addEventListener('click', () => { if (round >= ROUNDS) { round = 0; scores = []; out.innerHTML = ''; } go.hidden = true; listen(); });
    pad.addEventListener('pointerdown', (ev) => { ev.preventDefault(); press(); });
    const kd = (ev) => { if (ev.code === 'Space' && !ev.repeat) { ev.preventDefault(); press(); } };
    document.addEventListener('keydown', kd);
    K.setCur({ root, stop() { clearTimeout(timer); document.removeEventListener('keydown', kd); },
      pause() { if (mode === 'listen' || mode === 'tap') { clearTimeout(timer); mode = 'idle'; pad.dataset.state = 'idle'; v('state').textContent = '멈췄어요'; round = Math.min(round, ROUNDS - 1); go.textContent = '이 판 다시'; go.hidden = false; } } });
  }

  /* =========================================================
   * 3. 방향 플릭: 나온 화살표 방향으로 밀어 넘긴다 (또는 방향키). 20초, 맞힌 수 - 틀린 수
   * ========================================================= */
  function flick() {
    const SEC = 20; const ARROWS = ['↑', '→', '↓', '←']; const KEYMAP = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 };
    const root = shell('방향 플릭', frame(`
      <p class="mg-help">화살표가 가리키는 쪽으로 판을 <b>밀어 넘기세요</b> (키보드는 방향키). ${SEC}초 동안 맞힌 수 − 틀린 수</p>
      <div class="mg-tapstat"><span><b data-v="n">0</b>점</span><span><b data-v="t">${SEC}</b>초</span></div>
      <div class="mg-pad mg-flick" data-v="pad">시작을 누르세요</div>
      <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button></div>`, 'flick'));
    const pad = $(root, '[data-v="pad"]'); const go = $(root, '[data-mg="go"]'); const out = $(root, '.mg-out');
    const v = (k) => $(root, `[data-v="${k}"]`);
    let want = 0; let ok = 0; let bad = 0; let end = 0; let iv = 0; let running = false; let sx = 0; let sy = 0;
    const next = () => { want = ri(4); pad.textContent = ARROWS[want]; };
    function answer(d) {
      if (!running) return;
      if (d === want) ok++; else { bad++; pad.classList.add('bad'); setTimeout(() => pad.classList.remove('bad'), 120); }
      v('n').textContent = String(Math.max(0, ok - bad)); next();
    }
    function stop(done) {
      running = false; clearInterval(iv); pad.textContent = done ? '끝!' : '멈췄어요';
      if (done) {
        const score = Math.max(0, ok - bad); const isBest = record(root, 'flick', score, { ok, bad });
        out.innerHTML = `맞힘 ${ok} · 틀림 ${bad} → <b>${score}점</b>${isBest ? ' · <b>최고 기록!</b>' : ''}`;
      }
      go.textContent = done ? '다시 하기' : '처음부터'; go.hidden = false;
    }
    go.addEventListener('click', () => {
      ok = 0; bad = 0; out.textContent = ''; v('n').textContent = '0'; go.hidden = true; running = true; end = performance.now() + SEC * 1000; next();
      iv = setInterval(() => { const left = Math.max(0, end - performance.now()); v('t').textContent = (left / 1000).toFixed(1); if (left <= 0) stop(true); }, 100);
    });
    pad.addEventListener('pointerdown', (ev) => { ev.preventDefault(); sx = ev.clientX; sy = ev.clientY; pad.setPointerCapture(ev.pointerId); });
    pad.addEventListener('pointerup', (ev) => {
      const dx = ev.clientX - sx; const dy = ev.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 28) return;
      answer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0));
    });
    const kd = (ev) => { if (ev.code in KEYMAP && !ev.repeat) { ev.preventDefault(); answer(KEYMAP[ev.code]); } };
    document.addEventListener('keydown', kd);
    K.setCur({ root, stop() { clearInterval(iv); document.removeEventListener('keydown', kd); }, pause() { if (running) stop(false); } });
  }

  /* =========================================================
   * 4. 에임 연습: 나타나는 동그라미를 눌러 없앤다. 20초, 맞힌 수. 놓치면 사라진다
   * ========================================================= */
  function aim() {
    const SEC = 20; const S = 340; const R = 28; const LIFE = 1100;
    const root = shell('에임 연습', frame(`
      <p class="mg-help">나타나는 <b>동그라미</b>를 눌러 없애세요. 1.1초 안에 못 누르면 사라져요. ${SEC}초 동안 맞힌 수</p>
      <div class="mg-tapstat"><span><b data-v="n">0</b>개</span><span>놓침 <b data-v="m">0</b></span><span><b data-v="t">${SEC}</b>초</span></div>
      <div class="mg-arena" style="width:min(100%,${S}px);height:${S}px"></div>
      <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button></div>`, 'aim'));
    const arena = $(root, '.mg-arena'); const go = $(root, '[data-mg="go"]'); const out = $(root, '.mg-out');
    const v = (k) => $(root, `[data-v="${k}"]`);
    let hits = 0; let miss = 0; let end = 0; let iv = 0; let tm = 0; let running = false; let el = null;
    function spawn() {
      if (!running) return;
      clearTimeout(tm); if (el) el.remove();
      const w = arena.clientWidth;
      el = document.createElement('button'); el.className = 'mg-target'; el.setAttribute('aria-label', '목표');
      el.style.left = `${rnd(0, w - R * 2)}px`; el.style.top = `${rnd(0, S - R * 2)}px`; el.style.width = el.style.height = `${R * 2}px`;
      el.addEventListener('pointerdown', (ev) => { ev.preventDefault(); ev.stopPropagation(); hits++; v('n').textContent = String(hits); spawn(); });
      arena.append(el);
      tm = setTimeout(() => { miss++; v('m').textContent = String(miss); spawn(); }, LIFE);
    }
    function stop(done) {
      running = false; clearInterval(iv); clearTimeout(tm); if (el) { el.remove(); el = null; }
      if (done) { const isBest = record(root, 'aim', hits, { miss }); out.innerHTML = `맞힘 <b>${hits}</b> · 놓침 ${miss}${isBest ? ' · <b>최고 기록!</b>' : ''}`; }
      go.textContent = done ? '다시 하기' : '처음부터'; go.hidden = false;
    }
    go.addEventListener('click', () => {
      hits = 0; miss = 0; v('n').textContent = '0'; v('m').textContent = '0'; out.textContent = ''; go.hidden = true; running = true; end = performance.now() + SEC * 1000; spawn();
      iv = setInterval(() => { const left = Math.max(0, end - performance.now()); v('t').textContent = (left / 1000).toFixed(1); if (left <= 0) stop(true); }, 100);
    });
    K.setCur({ root, stop() { clearInterval(iv); clearTimeout(tm); }, pause() { if (running) stop(false); } });
  }

  /* =========================================================
   * 5. 블록 피하기: 떨어지는 블록을 피해 오래 버틴다. 마우스/손가락을 좌우로 움직이거나 ← →. 점수 = 버틴 시간(0.1초 단위)
   * ========================================================= */
  function dodge() {
    const W = 300; const H = 420; const PW = 36; const PY = H - 34;
    const root = shell('블록 피하기', frame(`
      <p class="mg-help">떨어지는 <b>블록</b>을 피해 오래 버티세요. 판 위에서 마우스 · 손가락을 좌우로 움직이거나 <b>← →</b>. 갈수록 빨라져요</p>
      <div class="mg-tapstat"><span><b data-v="t">0.0</b>초</span></div>
      <canvas class="mg-cv" width="${W}" height="${H}" style="touch-action:none"></canvas>
      <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button></div>`, 'dodge'));
    const cv = $(root, 'canvas'); const g = cv.getContext('2d'); const go = $(root, '[data-mg="go"]'); const out = $(root, '.mg-out');
    const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    let px = W / 2; let blocks = []; let raf = 0; let last = 0; let t = 0; let spawn = 0; let running = false; const keys = { l: false, r: false };
    function draw() {
      g.fillStyle = css('--surface'); g.fillRect(0, 0, W, H);
      g.fillStyle = css('--ng'); for (const b of blocks) g.fillRect(b.x, b.y, b.w, b.h);
      g.fillStyle = css('--accent'); g.fillRect(px - PW / 2, PY, PW, 14);
    }
    function loop(ts) {
      const dt = Math.min(0.05, (ts - last) / 1000); last = ts; t += dt;
      if (keys.l) px -= 260 * dt; if (keys.r) px += 260 * dt; px = clamp(px, PW / 2, W - PW / 2);
      spawn -= dt;
      if (spawn <= 0) { const w = rnd(24, 60); blocks.push({ x: rnd(0, W - w), y: -20, w, h: rnd(16, 30), v: 150 + t * 9 + rnd(0, 60) }); spawn = Math.max(0.16, 0.55 - t * 0.012); }
      for (const b of blocks) b.y += b.v * dt;
      blocks = blocks.filter((b) => b.y < H + 10);
      $(root, '[data-v="t"]').textContent = t.toFixed(1);
      draw();
      if (blocks.some((b) => b.x < px + PW / 2 && b.x + b.w > px - PW / 2 && b.y < PY + 14 && b.y + b.h > PY)) { finish(); return; }
      raf = requestAnimationFrame(loop);
    }
    function finish() {
      running = false; const score = Math.floor(t * 10); const isBest = record(root, 'dodge', score);
      out.innerHTML = `<b>${(score / 10).toFixed(1)}초</b> 버텼어요${isBest ? ' · <b>최고 기록!</b>' : ''}`; go.textContent = '다시 하기'; go.hidden = false;
    }
    go.addEventListener('click', () => { px = W / 2; blocks = []; t = 0; spawn = 0.3; out.textContent = ''; go.hidden = true; running = true; last = performance.now(); raf = requestAnimationFrame(loop); });
    const move = (ev) => { const r = cv.getBoundingClientRect(); px = clamp((ev.clientX - r.left) / r.width * W, PW / 2, W - PW / 2); };
    cv.addEventListener('pointermove', move); cv.addEventListener('pointerdown', move);
    const kd = (ev) => { if (ev.code === 'ArrowLeft') { keys.l = true; ev.preventDefault(); } if (ev.code === 'ArrowRight') { keys.r = true; ev.preventDefault(); } };
    const ku = (ev) => { if (ev.code === 'ArrowLeft') keys.l = false; if (ev.code === 'ArrowRight') keys.r = false; };
    document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
    draw();
    K.setCur({ root, stop() { cancelAnimationFrame(raf); document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); },
      pause() { if (running) { running = false; cancelAnimationFrame(raf); out.textContent = '멈췄어요'; go.textContent = '처음부터'; go.hidden = false; } } });
  }

  /* =========================================================
   * 6. 키 누르기: 나온 글자 키를 누른다 (A S D F J K L). 20초, 맞힌 수. 틀리면 맞힌 수가 1개 줄고 콤보가 끊긴다
   * ========================================================= */
  function keys() {
    const SEC = 20; const L = ['A', 'S', 'D', 'F', 'J', 'K', 'L'];
    const root = shell('키 누르기', frame(`
      <p class="mg-help">나온 글자와 <b>같은 키</b>를 누르세요 (화면의 글자 버튼도 돼요). ${SEC}초 동안 맞힌 수. <b>틀리면 맞힌 수가 1개 줄고</b> 콤보가 끊겨요</p>
      <div class="mg-tapstat"><span><b data-v="n">0</b>개</span><span>콤보 <b data-v="c">0</b></span><span><b data-v="t">${SEC}</b>초</span></div>
      <div class="mg-letter" data-v="big">?</div>
      <div class="mg-opts4 mg-keys">${L.map((c) => `<button data-k="${c}">${c}</button>`).join('')}</div>
      <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button></div>`, 'keys'));
    const big = $(root, '[data-v="big"]'); const go = $(root, '[data-mg="go"]'); const out = $(root, '.mg-out');
    const v = (k) => $(root, `[data-v="${k}"]`);
    let want = ''; let ok = 0; let combo = 0; let maxC = 0; let end = 0; let iv = 0; let running = false;
    const next = () => { let c; do { c = L[ri(L.length)]; } while (c === want); want = c; big.textContent = c; };
    function press(c) {
      if (!running) return;
      if (c === want) { ok++; combo++; maxC = Math.max(maxC, combo); v('n').textContent = String(ok); v('c').textContent = String(combo); next(); }
      else { combo = 0; v('c').textContent = '0'; ok = Math.max(0, ok - 1); v('n').textContent = String(ok); big.classList.add('bad'); setTimeout(() => big.classList.remove('bad'), 120); }
    }
    function stop(done) {
      running = false; clearInterval(iv); big.textContent = done ? '끝!' : '멈췄어요';
      if (done) { const isBest = record(root, 'keys', ok, { maxCombo: maxC }); out.innerHTML = `맞힘 <b>${ok}</b> · 최대 ${maxC}콤보${isBest ? ' · <b>최고 기록!</b>' : ''}`; }
      go.textContent = done ? '다시 하기' : '처음부터'; go.hidden = false;
    }
    go.addEventListener('click', () => {
      ok = 0; combo = 0; maxC = 0; want = ''; ['n', 'c'].forEach((k) => { v(k).textContent = '0'; }); out.textContent = ''; go.hidden = true; running = true; end = performance.now() + SEC * 1000; next();
      iv = setInterval(() => { const left = Math.max(0, end - performance.now()); v('t').textContent = (left / 1000).toFixed(1); if (left <= 0) stop(true); }, 100);
    });
    root.querySelector('.mg-keys').addEventListener('pointerdown', (ev) => { const b = ev.target.closest('[data-k]'); if (b) { ev.preventDefault(); press(b.dataset.k); } });
    const kd = (ev) => { if (/^Key[A-Z]$/.test(ev.code) && !ev.repeat) { ev.preventDefault(); press(ev.code.slice(3)); } };
    document.addEventListener('keydown', kd);
    K.setCur({ root, stop() { clearInterval(iv); document.removeEventListener('keydown', kd); }, pause() { if (running) stop(false); } });
  }

  /* =========================================================
   * 7. 숫자 순서 터치: 섞인 1~25 를 순서대로 최대한 빨리 누른다 (낮을수록 좋음)
   * ========================================================= */
  function schulte() {
    const N = 25;
    const root = shell('숫자 순서 터치', frame(`
      <p class="mg-help">섞여 있는 <b>1부터 25까지</b> 순서대로 최대한 빨리 누르세요. 빠를수록 좋아요</p>
      <div class="mg-tapstat"><span>다음 <b data-v="n">1</b></span><span><b data-v="t">0.00</b>초</span></div>
      <div class="mg-grid5"></div>
      <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button></div>`, 'schulte'));
    const grid = $(root, '.mg-grid5'); const go = $(root, '[data-mg="go"]'); const out = $(root, '.mg-out');
    const v = (k) => $(root, `[data-v="${k}"]`);
    let next = 1; let t0 = 0; let iv = 0; let running = false;
    function deal() {
      const a = Array.from({ length: N }, (_, i) => i + 1);
      for (let i = N - 1; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
      grid.innerHTML = a.map((n) => `<button data-n="${n}">${n}</button>`).join('');
    }
    function stop(done) {
      running = false; clearInterval(iv);
      if (done) {
        const ms = Math.round(performance.now() - t0); const isBest = record(root, 'schulte', ms);
        v('t').textContent = (ms / 1000).toFixed(2); out.innerHTML = `<b>${(ms / 1000).toFixed(2)}초</b>${isBest ? ' · <b>최고 기록!</b>' : ''}`;
      }
      go.textContent = done ? '다시 하기' : '처음부터'; go.hidden = false;
    }
    go.addEventListener('click', () => { deal(); next = 1; v('n').textContent = '1'; out.textContent = ''; go.hidden = true; running = true; t0 = performance.now(); iv = setInterval(() => { v('t').textContent = ((performance.now() - t0) / 1000).toFixed(2); }, 50); });
    grid.addEventListener('pointerdown', (ev) => {
      const b = ev.target.closest('[data-n]'); if (!b || !running) return; ev.preventDefault();
      if (Number(b.dataset.n) !== next) { b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 150); return; }
      b.classList.add('ok'); next++; v('n').textContent = String(Math.min(next, N));
      if (next > N) stop(true);
    });
    deal(); grid.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    go.addEventListener('click', () => grid.querySelectorAll('button').forEach((b) => { b.disabled = false; }));
    K.setCur({ root, stop() { clearInterval(iv); }, pause() { if (running) stop(false); } });
  }

  /* =========================================================
   * 8. 음 맞추기: 들려준 음과 같아질 때까지 슬라이더로 음높이를 맞춘다. 5판 평균 (소리 나요)
   * ========================================================= */
  function pmatch() {
    const ROUNDS = 5; const LO = 220; const OCT = 2; // 220Hz ~ 880Hz (2옥타브)
    const root = shell('음 맞추기', frame(`
      <p class="mg-help">먼저 들려주는 음을 기억하고, <b>슬라이더</b>로 같은 높이를 찾으세요. "내 음 듣기"로 확인하고 제출해요. 5판 평균 (소리 나요)</p>
      <div class="mg-tapstat"><span><b data-v="r">0</b> / ${ROUNDS}판</span></div>
      <input type="range" class="mg-slider" min="0" max="1000" value="500" disabled aria-label="음높이">
      <div class="row mg-opts"><button class="btn" data-mg="again" disabled>목표 음 다시 듣기</button><button class="btn" data-mg="mine" disabled>내 음 듣기</button><button class="btn primary" data-mg="submit" disabled>제출</button></div>
      <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button></div>`, 'pmatch'));
    const sl = $(root, '.mg-slider'); const out = $(root, '.mg-out'); const go = $(root, '[data-mg="go"]');
    const b = (k) => $(root, `[data-mg="${k}"]`); const v = (k) => $(root, `[data-v="${k}"]`);
    let round = 0; let target = 0; let scores = [];
    const freq = (x) => LO * 2 ** (OCT * x / 1000);
    function newRound() {
      target = freq(rnd(100, 900)); sl.value = String(ri(1000)); v('r').textContent = String(round + 1);
      audio(); tone(0.05, target, 0.9);
    }
    const enable = (on) => { sl.disabled = !on; ['again', 'mine', 'submit'].forEach((k) => { b(k).disabled = !on; }); };
    go.addEventListener('click', () => { round = 0; scores = []; out.innerHTML = ''; go.hidden = true; enable(true); newRound(); });
    b('again').addEventListener('click', () => { audio(); tone(0, target, 0.9); });
    b('mine').addEventListener('click', () => { audio(); tone(0, freq(Number(sl.value)), 0.9); });
    b('submit').addEventListener('click', () => {
      const cents = Math.abs(1200 * Math.log2(freq(Number(sl.value)) / target));
      const sc = Math.max(0, Math.round(100 - cents / 3)); scores.push(sc); round++;
      out.innerHTML += `${round}판: 어긋남 <b>${cents.toFixed(0)}</b>센트 → ${sc}점<br>`;
      if (round < ROUNDS) { newRound(); return; }
      enable(false); const avg = Math.round(scores.reduce((x, y) => x + y, 0) / ROUNDS); const isBest = record(root, 'pmatch', avg);
      out.innerHTML += `<b>평균 ${avg}점</b>${isBest ? ' · <b>최고 기록!</b>' : ''}`; go.textContent = '다시 하기'; go.hidden = false;
    });
    K.setCur({ root, stop() {}, pause() {} });
  }

  /* =========================================================
   * 9. 5초 감각: 시계가 1.5초 뒤에 사라진다. 속으로 세다가 정확히 5.00초에 멈춘다. 3판. 점수 = 1000 − 평균 오차(ms)
   * ========================================================= */
  function ticks() {
    const ROUNDS = 3; const GOAL = 5;
    const root = shell('5초 감각', frame(`
      <p class="mg-help">누르면 시계가 돌다가 <b>1.5초 뒤에 사라져요</b>. 속으로 세다가 정확히 <b>${GOAL}.00초</b>가 되는 순간 다시 누르세요. ${ROUNDS}판<br>키보드 <b>스페이스</b></p>
      <div class="mg-tapstat"><span><b data-v="r">0</b> / ${ROUNDS}판</span></div>
      <button class="mg-react mg-ticks" data-state="idle"><b data-v="clock">눌러서 시작</b><span data-v="sub"></span></button>`, 'ticks'));
    const pad = $(root, '.mg-ticks'); const out = $(root, '.mg-out');
    const v = (k) => $(root, `[data-v="${k}"]`);
    let round = 0; let t0 = 0; let iv = 0; let mode = 'idle'; let errs = [];
    function press() {
      if (mode === 'idle') {
        if (round >= ROUNDS) { round = 0; errs = []; out.innerHTML = ''; }
        mode = 'run'; pad.dataset.state = 'wait'; v('r').textContent = String(round + 1); v('sub').textContent = '시계가 사라진 뒤에도 세세요'; t0 = performance.now();
        iv = setInterval(() => { const s = (performance.now() - t0) / 1000; v('clock').textContent = s < 1.5 ? s.toFixed(2) : '?'; }, 30);
        return;
      }
      const s = (performance.now() - t0) / 1000; clearInterval(iv); mode = 'idle'; pad.dataset.state = 'lap';
      const err = Math.round(Math.abs(s - GOAL) * 1000); errs.push(err); round++;
      v('clock').textContent = `${s.toFixed(2)}초`; v('sub').textContent = `${s > GOAL ? '+' : '-'}${err}ms`;
      out.innerHTML += `${round}판: <b>${s.toFixed(2)}초</b> (오차 ${err}ms)<br>`;
      if (round < ROUNDS) { v('sub').textContent += ' · 누르면 다음 판'; return; }
      const avg = Math.round(errs.reduce((x, y) => x + y, 0) / ROUNDS); const score = Math.max(1, 1000 - avg); const isBest = record(root, 'ticks', score, { avgErr: avg });
      out.innerHTML += `평균 오차 ${avg}ms → <b>${score}점</b>${isBest ? ' · <b>최고 기록!</b>' : ''}`; v('sub').textContent += ' · 누르면 다시';
    }
    pad.addEventListener('pointerdown', (ev) => { ev.preventDefault(); press(); });
    const kd = (ev) => { if (ev.code === 'Space' && !ev.repeat) { ev.preventDefault(); press(); } };
    document.addEventListener('keydown', kd);
    K.setCur({ root, stop() { clearInterval(iv); document.removeEventListener('keydown', kd); },
      pause() { if (mode === 'run') { clearInterval(iv); mode = 'idle'; pad.dataset.state = 'early'; v('clock').textContent = '멈췄어요'; v('sub').textContent = '누르면 이 판을 다시 해요'; } } });
  }

  /* =========================================================
   * 10. 암산 러시: 보기 4개 중 답을 고른다 (1~4 키도 돼요). 30초, 맞힌 수 − 틀린 수
   * ========================================================= */
  function mathrush() {
    const SEC = 30;
    const root = shell('암산 러시', frame(`
      <p class="mg-help">문제의 답을 보기에서 고르세요 (키보드 <b>1 2 3 4</b>). ${SEC}초 동안 맞힌 수 − 틀린 수</p>
      <div class="mg-tapstat"><span><b data-v="n">0</b>점</span><span><b data-v="t">${SEC}</b>초</span></div>
      <div class="mg-letter mg-q" data-v="q">?</div>
      <div class="mg-opts4 mg-ans">${[0, 1, 2, 3].map((i) => `<button data-i="${i}" disabled>${i + 1}</button>`).join('')}</div>
      <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button></div>`, 'mathrush'));
    const q = $(root, '[data-v="q"]'); const go = $(root, '[data-mg="go"]'); const out = $(root, '.mg-out'); const btns = [...root.querySelectorAll('.mg-ans button')];
    const v = (k) => $(root, `[data-v="${k}"]`);
    let ans = 0; let ok = 0; let bad = 0; let end = 0; let iv = 0; let running = false;
    function problem() {
      const op = ri(3); let a; let b; let r; let txt;
      if (op === 0) { a = 5 + ri(45); b = 5 + ri(45); r = a + b; txt = `${a} + ${b}`; }
      else if (op === 1) { a = 20 + ri(60); b = 3 + ri(a - 5); r = a - b; txt = `${a} − ${b}`; }
      else { a = 2 + ri(11); b = 2 + ri(11); r = a * b; txt = `${a} × ${b}`; }
      const set = new Set([r]); while (set.size < 4) { const d = (1 + ri(9)) * (Math.random() < 0.5 ? -1 : 1); if (r + d > 0) set.add(r + d); }
      const opts = [...set]; for (let i = 3; i > 0; i--) { const j = ri(i + 1); [opts[i], opts[j]] = [opts[j], opts[i]]; }
      ans = opts.indexOf(r); q.textContent = txt;
      btns.forEach((x, i) => { x.textContent = String(opts[i]); x.disabled = false; });
    }
    function pick(i) {
      if (!running) return;
      if (i === ans) ok++; else { bad++; q.classList.add('bad'); setTimeout(() => q.classList.remove('bad'), 120); }
      v('n').textContent = String(Math.max(0, ok - bad)); problem();
    }
    function stop(done) {
      running = false; clearInterval(iv); btns.forEach((x) => { x.disabled = true; }); q.textContent = done ? '끝!' : '멈췄어요';
      if (done) { const score = Math.max(0, ok - bad); const isBest = record(root, 'mathrush', score, { ok, bad }); out.innerHTML = `맞힘 ${ok} · 틀림 ${bad} → <b>${score}점</b>${isBest ? ' · <b>최고 기록!</b>' : ''}`; }
      go.textContent = done ? '다시 하기' : '처음부터'; go.hidden = false;
    }
    go.addEventListener('click', () => {
      ok = 0; bad = 0; v('n').textContent = '0'; out.textContent = ''; go.hidden = true; running = true; end = performance.now() + SEC * 1000; problem();
      iv = setInterval(() => { const left = Math.max(0, end - performance.now()); v('t').textContent = (left / 1000).toFixed(1); if (left <= 0) stop(true); }, 100);
    });
    root.querySelector('.mg-ans').addEventListener('pointerdown', (ev) => { const b = ev.target.closest('[data-i]'); if (b && !b.disabled) { ev.preventDefault(); pick(Number(b.dataset.i)); } });
    const kd = (ev) => { const i = ['1', '2', '3', '4'].indexOf(ev.key); if (i >= 0 && !ev.repeat) { ev.preventDefault(); pick(i); } };
    document.addEventListener('keydown', kd);
    K.setCur({ root, stop() { clearInterval(iv); document.removeEventListener('keydown', kd); }, pause() { if (running) stop(false); } });
  }

  /* ---------- 등록 ---------- */
  const reg = (id, fn, fmt) => MiniGames.register(id, fn, fmt);
  reg('bpm', bpm, (b) => `최고 평균 ${b.score}점`);
  reg('flick', flick, (b) => `최고 ${b.score}점`);
  reg('aim', aim, (b) => `최고 ${b.score}개`);
  reg('dodge', dodge, (b) => `최고 ${(b.score / 10).toFixed(1)}초`);
  reg('keys', keys, (b) => `최고 ${b.score}개 · ${b.maxCombo || 0}콤보`);
  reg('schulte', schulte, (b) => `최고 ${(b.score / 1000).toFixed(2)}초`);
  reg('pmatch', pmatch, (b) => `최고 평균 ${b.score}점`);
  reg('ticks', ticks, (b) => `최고 ${b.score}점 (평균 오차 ${b.avgErr == null ? '-' : b.avgErr}ms)`);
  reg('mathrush', mathrush, (b) => `최고 ${b.score}점`);
})();
