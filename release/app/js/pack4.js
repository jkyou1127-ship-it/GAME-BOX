/* GAME BOX 게임 팩 4: 새 규칙의 게임만 (비슷한 게임을 난이도만 바꿔 여러 개로 늘리지 않아요).
 *   거꾸로 패턴 기억(난이도: 칸 수 · 속도), 위치 반응(난이도: 판 수 · 신호 간격)
 * 수학 · 상식 게임은 넣지 않아요.
 */
(() => {
  const A = window.PACK_API; if (!A) return;
  const { K, $, ri, frame, record, best, add, diffUI } = A;
  const { shell, tone } = K;
  const L3 = (i) => String.fromCharCode(97 + Math.floor(i / 676) % 26, 97 + Math.floor(i / 26) % 26, 97 + i % 26);
  const PTS = (b) => `최고 ${b.score}점`;
  const both = { m: true, pc: true };

  function seqGame(id, title, cfgIn) {
    const CF = cfgIn;
    return function game() {
      let cfg = CF[1];
      const colsOf = (n) => (n <= 4 ? 2 : n <= 9 ? 3 : 4);
      const root = shell(title, frame(`
        <p class="mg-help">깜빡이는 순서를 ${cfg.reverse ? '<b>거꾸로</b> ' : '그대로 '}눌러 보세요. 난이도에 따라 칸 수(${CF.map((c) => c.pads).join(' · ')})와 속도가 달라져요. 한 번 성공할 때마다 하나씩 길어져요. 틀리면 끝! 점수는 성공한 길이예요.</p>
        <div class="mg-tapstat"><span><b data-v="n">0</b>점</span><span>길이 <b data-v="l">1</b></span></div>
        <div class="sq-pads"></div>
        <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button></div>`, id));
      const padBox = $(root, '.sq-pads'); let pads = [];
      const build = () => { padBox.style.gridTemplateColumns = `repeat(${colsOf(cfg.pads)},1fr)`; padBox.innerHTML = Array.from({ length: cfg.pads }, (_, i) => `<button type="button" class="sq-pad c${i % 8}" data-i="${i}" disabled aria-label="${i + 1}번"></button>`).join(''); pads = [...padBox.querySelectorAll('.sq-pad')]; pads.forEach((p) => p.addEventListener('pointerdown', (ev) => { ev.preventDefault(); press(Number(p.dataset.i)); })); };
      const df = diffUI(root, id); const go = $(root, '[data-mg="go"]'); const out = $(root, '.mg-out'); const v = (k) => $(root, `[data-v="${k}"]`);
      let seq = []; let pos = 0; let timers = []; let accepting = false; let score = 0;
      const clr = () => { timers.forEach(clearTimeout); timers = []; };
      const flash = (i, ms) => { pads[i].classList.add('lit'); tone(0, 330 + (i % 12) * 60, Math.min(0.3, ms / 1000)); timers.push(setTimeout(() => pads[i].classList.remove('lit'), ms * 0.75)); };
      function show() {
        accepting = false; pads.forEach((p) => { p.disabled = true; }); v('l').textContent = seq.length;
        seq.forEach((n, k) => timers.push(setTimeout(() => flash(n, cfg.ms), 500 + k * cfg.ms * 1.25)));
        timers.push(setTimeout(() => { accepting = true; pos = 0; pads.forEach((p) => { p.disabled = false; }); }, 500 + seq.length * cfg.ms * 1.25));
      }
      function add1() { let n; do { n = ri(cfg.pads); } while (cfg.pads > 1 && n === seq[seq.length - 1]); seq.push(n); show(); }
      function finish() { accepting = false; clr(); pads.forEach((p) => { p.disabled = true; }); out.innerHTML = `길이 <b>${score}</b>까지 성공${best(record(root, df.rid, score))}`; df.lock(false); go.textContent = '다시 하기'; go.hidden = false; }
      function press(i) {
        if (!accepting) return; flash(i, 160);
        const want = cfg.reverse ? seq[seq.length - 1 - pos] : seq[pos];
        if (i !== want) { pads[i].classList.add('bad'); setTimeout(() => pads[i].classList.remove('bad'), 300); finish(); return; }
        pos++;
        if (pos >= seq.length) { score = seq.length; v('n').textContent = score; accepting = false; timers.push(setTimeout(add1, 700)); }
      }
      build();
      df.onLevel = () => { cfg = CF[df.lv]; build(); };
      go.addEventListener('click', () => { K.audio(); cfg = CF[df.lv]; build(); df.lock(true); clr(); seq = []; score = 0; v('n').textContent = 0; out.textContent = ''; go.hidden = true; add1(); });
      K.setCur({ root, stop() { clr(); }, pause() { clr(); accepting = false; df.lock(false); out.textContent = '멈췄어요'; go.textContent = '처음부터'; go.hidden = false; } });
    };
  }
  function reactGame(id, title, cfgIn) {
    const CF = cfgIn;
    return function game() {
      let cfg = CF[1]; let R = cfg.rounds;
      const root = shell(title, frame(`
        <p class="mg-help">${cfg.help} 난이도가 오르면 판 수가 늘고 신호 간격이 짧아져요. 평균을 점수(1000 − 평균 ms)로 해요.</p>
        <div class="mg-round small muted" data-v="round">-</div>
        <div class="rc-stage" data-s="idle">${cfg.mode === 'pos' ? '<div class="rc-boxes">' + [0, 1, 2].map((i) => `<button type="button" data-p="${i}" disabled></button>`).join('') + '</div>' : '<button type="button" class="rc-pad" disabled><b>시작을 누르세요</b></button>'}</div>
        <div class="mg-laps"></div>
        <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button></div>`, id));
      const df = diffUI(root, id); const stage = $(root, '.rc-stage'); const go = $(root, '[data-mg="go"]'); const out = $(root, '.mg-out'); const laps = $(root, '.mg-laps'); const rv = $(root, '[data-v="round"]');
      const pad = $(root, '.rc-pad'); const boxes = [...root.querySelectorAll('.rc-boxes button')];
      let round = 0; let times = []; let tm = 0; let t0 = 0; let st = 'idle'; let isGo = true; let want = 0; let penalty = 0; let running = false;
      const label = (a, b) => { if (pad) pad.innerHTML = `<b>${a}</b>${b ? `<span>${b}</span>` : ''}`; };
      const lapList = () => { laps.innerHTML = times.map((t, i) => `<span>${i + 1}회 <b>${t}ms</b></span>`).join(''); };
      function arm() {
        st = 'wait'; stage.dataset.s = 'wait'; boxes.forEach((b) => { b.textContent = ''; b.classList.remove('on'); b.disabled = false; });
        if (pad) { pad.disabled = false; label('기다리세요…', '신호가 나타나면 바로!'); }
        tm = setTimeout(fire, (cfg.wait || 1100) + Math.random() * (cfg.span || 2600));
      }
      function fire() {
        if (cfg.mode === 'pos') { want = ri(3); boxes[want].classList.add('on'); boxes[want].textContent = cfg.sym; st = 'go'; stage.dataset.s = 'go'; t0 = performance.now(); return; }
        isGo = cfg.mode !== 'nogo' || Math.random() < 0.7;
        label(isGo ? cfg.sym : cfg.decoy, isGo ? '지금!' : '누르지 마세요');
        stage.dataset.s = isGo ? 'go' : 'stop';
        if (isGo) { st = 'go'; t0 = performance.now(); } else { st = 'nogo'; tm = setTimeout(() => { if (st === 'nogo') arm(); }, 1100); }
      }
      function score(ms) {
        times.push(ms); lapList(); st = 'between'; stage.dataset.s = 'done'; label(`${ms}ms`, `${times.length} / ${R}`);
        if (times.length >= R) {
          const avg = Math.round(times.reduce((a, b) => a + b, 0) / R); const sc = Math.max(0, 1000 - avg); running = false;
          out.innerHTML = `평균 <b>${avg}ms</b> → <b>${sc}점</b>${best(record(root, df.rid, sc))}`; df.lock(false); go.textContent = '다시 하기'; go.hidden = false; if (pad) pad.disabled = true; boxes.forEach((b) => { b.disabled = true; }); return;
        }
        tm = setTimeout(arm, 800);
      }
      function press(p) {
        if (!running) return;
        if (st === 'wait') { clearTimeout(tm); st = 'between'; label('너무 빨라요!', '다시 기다려요'); boxes.forEach((b) => b.classList.remove('on')); tm = setTimeout(arm, 900); return; }
        if (st === 'nogo') { clearTimeout(tm); penalty += 300; st = 'between'; label('누르지 말라고 했어요', '+0.3초'); tm = setTimeout(arm, 900); return; }
        if (st !== 'go') return;
        if (cfg.mode === 'pos' && p !== want) { penalty += 300; boxes.forEach((b) => b.classList.remove('on')); st = 'between'; tm = setTimeout(arm, 700); return; }
        const ms = Math.round(performance.now() - t0) + penalty; penalty = 0; boxes.forEach((b) => b.classList.remove('on')); score(ms);
      }
      if (pad) pad.addEventListener('pointerdown', (ev) => { ev.preventDefault(); press(); });
      boxes.forEach((b) => b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); press(Number(b.dataset.p)); }));
      const kd = (ev) => { if (ev.key === ' ' && !ev.repeat && cfg.mode !== 'pos') { ev.preventDefault(); press(); } };
      document.addEventListener('keydown', kd);
      go.addEventListener('click', () => { K.audio(); cfg = CF[df.lv]; R = cfg.rounds; df.lock(true); times = []; lapList(); out.textContent = ''; go.hidden = true; running = true; penalty = 0; round = 0; rv.textContent = `${R}번`; arm(); });
      K.setCur({ root, stop() { clearTimeout(tm); running = false; document.removeEventListener('keydown', kd); }, pause() { if (running) { clearTimeout(tm); running = false; if (pad) { pad.disabled = true; label('멈췄어요', ''); } boxes.forEach((b) => { b.disabled = true; }); go.textContent = '처음부터'; go.hidden = false; df.lock(false); } } });
    };
  }

  add('revsimon', 'memory', '거꾸로 패턴 기억', '빛난 순서를 거꾸로 눌러요. 틀리면 끝, 점수는 성공한 길이. 난이도: 칸 수 4 · 6 · 9', '마지막에 빛난 칸부터 거꾸로 떠올리세요. 소리의 높낮이도 단서예요.', [3, 5, 8],
    seqGame('revsimon', '거꾸로 패턴 기억', [{ pads: 4, ms: 450, reverse: true }, { pads: 6, ms: 350, reverse: true }, { pads: 9, ms: 280, reverse: true }]), PTS, { ...both, series: '기억', diff: true });
  add('posreact', 'reflex', '위치 반응', '세 칸 중 켜진 칸을 가장 빨리 누르기. 평균 ms로 점수', '세 칸을 한눈에 보세요. 하나씩 훑으면 늦어요.', [550, 700, 800],
    reactGame('posreact', '위치 반응', [{ sym: '🎯', decoy: '', mode: 'pos', rounds: 5, wait: 1300, span: 2800, help: '세 칸 중 🎯 이 켜진 칸을 누르세요.' }, { sym: '🎯', decoy: '', mode: 'pos', rounds: 6, wait: 1100, span: 2400, help: '세 칸 중 🎯 이 켜진 칸을 누르세요.' }, { sym: '🎯', decoy: '', mode: 'pos', rounds: 8, wait: 800, span: 1800, help: '세 칸 중 🎯 이 켜진 칸을 누르세요.' }]), PTS, { ...both, series: '반응', diff: true });
  window.PACK4 = { L3 };
})();
