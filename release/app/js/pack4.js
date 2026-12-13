/* GAME BOX 게임 팩 4 (액션 · 기억 · 감각 · 시각 약 300종).
 * 같은 틀(엔진)에 모양 · 속도 · 규칙을 바꿔 끼운 변형 게임들이에요. 수학 · 상식 퀴즈는 넣지 않아요.
 *   과녁 누르기 140 · 떨어지는 것 피하기 40 · 순서 기억 40 · 반응 40 · 닮은꼴 찾기 30 · 방향 화살표 12 · 초 감각 45
 * 각 게임은 series(시리즈) 값을 가지고, 게임 고르기 화면에서 시리즈별로 묶여 보여요.
 */
(() => {
  const A = window.PACK_API; if (!A) return;
  const { K, $, ri, pick, shuffle, frame, record, best, add, ch, seconds } = A;
  const { shell, tone } = K;
  const L3 = (i) => String.fromCharCode(97 + Math.floor(i / 676) % 26, 97 + Math.floor(i / 26) % 26, 97 + i % 26);
  const PTS = (b) => `최고 ${b.score}점`;
  const both = { m: true, pc: true };

  /* =========================================================
   * 과녁 누르기 (140): 나타나는 것을 눌러 잡는다
   * ========================================================= */
  function targets(id, title, cfg) {
    return function game() {
      const SEC = 20; const S = 340;
      const root = shell(title, frame(`
        <p class="mg-help">${cfg.help} ${SEC}초 동안의 점수</p>
        <div class="mg-tapstat"><span><b data-v="n">0</b>점</span><span><b data-v="t">${SEC}</b>초</span></div>
        <div class="mg-arena" style="width:min(100%,${S}px);height:${S}px"></div>
        <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button></div>`, id));
      const arena = $(root, '.mg-arena'); const go = $(root, '[data-mg="go"]'); const out = $(root, '.mg-out'); const v = (k) => $(root, `[data-v="${k}"]`);
      let score = 0; let end = 0; let iv = 0; let tm = 0; let running = false; let els = [];
      const setScore = (d) => { score = Math.max(0, score + d); v('n').textContent = score; };
      const drop = (e) => { e.remove(); els = els.filter((x) => x !== e); };
      const clearAll = () => { clearTimeout(tm); els.forEach((e) => e.remove()); els = []; };
      function spawn(bad) {
        const w = arena.clientWidth || S; const R = cfg.r;
        const e = document.createElement('button'); e.className = 'mg-target'; e.setAttribute('aria-label', '목표'); e.type = 'button';
        e.style.width = e.style.height = `${R * 2}px`; e.style.left = `${ri(Math.max(1, w - R * 2))}px`; e.style.top = `${ri(S - R * 2)}px`;
        e.style.fontSize = `${Math.round(R * 1.15)}px`; e.style.lineHeight = '1'; e.style.padding = '0';
        e.textContent = bad ? '💣' : cfg.shape;
        if (bad) { e.style.borderColor = 'var(--ng)'; e.style.background = 'color-mix(in srgb, var(--ng) 30%, transparent)'; }
        e.addEventListener('pointerdown', (ev) => { ev.preventDefault(); ev.stopPropagation(); if (!running || !e.isConnected) return; setScore(bad ? -3 : 1); drop(e); if (cfg.mode === 'single' || cfg.mode === 'moving') next(); });
        arena.append(e); els.push(e);
        const life = cfg.life; setTimeout(() => { if (e.isConnected) { drop(e); if (running && (cfg.mode === 'single' || cfg.mode === 'moving') && !bad) next(); } }, life);
        if (cfg.mode === 'moving') { e.style.transition = `left ${cfg.hop}ms linear, top ${cfg.hop}ms linear`; const hop = () => { if (!running || !e.isConnected) return; e.style.left = `${ri(Math.max(1, (arena.clientWidth || S) - R * 2))}px`; e.style.top = `${ri(S - R * 2)}px`; setTimeout(hop, cfg.hop); }; setTimeout(hop, 40); }
        return e;
      }
      function next() { if (!running) return; clearAll(); spawn(false); }
      function tick() { if (!running) return; if (els.length < 6) spawn(cfg.mode === 'decoy' && Math.random() < 0.3); tm = setTimeout(tick, cfg.gap); }
      function finish() {
        running = false; clearInterval(iv); clearAll();
        out.innerHTML = `<b>${score}점</b>${best(record(root, id, score))}`; go.textContent = '다시 하기'; go.hidden = false;
      }
      go.addEventListener('click', () => {
        K.audio(); score = 0; v('n').textContent = 0; out.textContent = ''; go.hidden = true; running = true; end = performance.now() + SEC * 1000;
        if (cfg.mode === 'single' || cfg.mode === 'moving') next(); else tick();
        iv = setInterval(() => { const left = Math.max(0, Math.ceil((end - performance.now()) / 1000)); v('t').textContent = left; if (left <= 0) finish(); }, 100);
      });
      K.setCur({ root, stop() { running = false; clearInterval(iv); clearAll(); }, pause() { if (running) { running = false; clearInterval(iv); clearAll(); out.textContent = '멈췄어요'; go.textContent = '처음부터'; go.hidden = false; } } });
    };
  }
  const SHAPES = [['🔴', '빨간 구슬'], ['🟡', '노란 구슬'], ['🟢', '초록 구슬'], ['🔵', '파란 구슬'], ['⭐', '별'], ['🍎', '사과'], ['🐟', '물고기'], ['🎈', '풍선'], ['💎', '보석'], ['🦋', '나비']];
  const MODES = [
    ['single', '하나씩', '하나씩 나타나는 것을 눌러 잡으세요.', [10, 16, 22]],
    ['multi', '우르르', '여기저기 나타나는 것을 최대한 많이 눌러 잡으세요.', [14, 22, 30]],
    ['decoy', '폭탄 섞기', '나타나는 것을 누르되, 💣 폭탄은 누르지 마세요 (−3).', [10, 16, 22]],
    ['moving', '움직이는', '이리저리 뛰어다니는 것을 눌러 잡으세요.', [5, 9, 13]],
  ];
  const SIZES = [['작게', 15], ['크게', 28]]; const SPEEDS = [['보통', 1], ['빠르게', 0.65]];
  let ti = 0;
  outer: for (const [shape, sn] of SHAPES) for (const [mk, mn, help, ref] of MODES) for (const [zn, r] of SIZES) for (const [pn, f] of SPEEDS) {
    if (ti >= 140) break outer;
    const id = 'tg' + L3(ti++); const name = `${sn} ${mn} (${zn} · ${pn})`;
    const cfg = { shape, mode: mk, r, help, life: Math.round((mk === 'single' ? 1500 : mk === 'moving' ? 2200 : 1700) * f), gap: Math.round(620 * f), hop: Math.round(520 * f) };
    add(id, 'reflex', name, `${help.split('.')[0]}. 20초`, '손가락을 미리 화면 가운데에 두면 어디든 빨리 닿아요.', ref.map((x) => Math.round(x * (1 + (1 - f)) * (r < 20 ? 0.85 : 1))), targets(id, name, cfg), PTS, { ...both, series: '과녁 누르기' });
  }

  /* =========================================================
   * 떨어지는 것 피하기 (40): 좌우로 움직여 피한다. 오래 버틸수록 좋아요
   * ========================================================= */
  function dodgeGame(id, title, cfg) {
    return function game() {
      const W = 340; const H = 320; const MAXT = 45;
      const root = shell(title, frame(`
        <p class="mg-help">화면을 <b>좌우로 끌거나</b> ← → 키로 움직여 떨어지는 ${cfg.item}을(를) 피하세요. 최대 ${MAXT}초</p>
        <div class="mg-tapstat"><span><b data-v="t">0.0</b>초</span></div>
        <div class="dg-arena" style="width:min(100%,${W}px);height:${H}px"><span class="dg-me">🙂</span></div>
        <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button></div>`, id));
      const arena = $(root, '.dg-arena'); const me = $(root, '.dg-me'); const go = $(root, '[data-mg="go"]'); const out = $(root, '.mg-out'); const tv = $(root, '[data-v="t"]');
      let raf = 0; let running = false; let t0 = 0; let last = 0; let px = 0.5; let spawnAt = 0; let items = []; let keys = { l: false, r: false };
      const aw = () => arena.clientWidth || W;
      function place() { me.style.left = `${px * (aw() - 28)}px`; }
      function finish(dead) {
        running = false; cancelAnimationFrame(raf); items.forEach((it) => it.el.remove()); items = [];
        const sec = (performance.now() - t0) / 1000; const score = Math.round(Math.min(sec, MAXT) * 10);
        out.innerHTML = `${dead ? '부딪혔어요! ' : '끝까지 버텼어요! '}<b>${(score / 10).toFixed(1)}초</b>${best(record(root, id, score))}`; go.textContent = '다시 하기'; go.hidden = false;
      }
      function frameLoop(now) {
        if (!running) return; const dt = Math.min(0.05, (now - last) / 1000); last = now;
        if (keys.l) px = Math.max(0, px - dt * 1.1); if (keys.r) px = Math.min(1, px + dt * 1.1); place();
        const el = (now - t0) / 1000; tv.textContent = Math.min(el, MAXT).toFixed(1);
        if (now >= spawnAt) { const e = document.createElement('span'); e.className = 'dg-item'; e.textContent = cfg.item; const x = Math.random() * (aw() - 24); e.style.left = `${x}px`; arena.append(e); items.push({ el: e, x, y: -24, v: cfg.speed * (0.85 + Math.random() * 0.4) * (1 + el / 90) }); spawnAt = now + cfg.gap * (0.7 + Math.random() * 0.6) / (1 + el / 120); }
        const mx = px * (aw() - 28); const my = H - 34;
        for (const it of items) { it.y += it.v * dt; it.el.style.transform = `translateY(${it.y}px)`; if (it.y > my - 20 && it.y < my + 26 && it.x + 22 > mx && it.x < mx + 26) { finish(true); return; } }
        items = items.filter((it) => { if (it.y > H) { it.el.remove(); return false; } return true; });
        if (el >= MAXT) { finish(false); return; }
        raf = requestAnimationFrame(frameLoop);
      }
      const move = (ev) => { const r = arena.getBoundingClientRect(); px = Math.min(1, Math.max(0, (ev.clientX - r.left - 14) / (r.width - 28))); place(); };
      arena.addEventListener('pointermove', (ev) => { if (running) move(ev); }); arena.addEventListener('pointerdown', (ev) => { if (running) move(ev); });
      const kd = (ev) => { if (ev.key === 'ArrowLeft') { keys.l = true; ev.preventDefault(); } if (ev.key === 'ArrowRight') { keys.r = true; ev.preventDefault(); } };
      const ku = (ev) => { if (ev.key === 'ArrowLeft') keys.l = false; if (ev.key === 'ArrowRight') keys.r = false; };
      document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
      go.addEventListener('click', () => { items.forEach((it) => it.el.remove()); items = []; px = 0.5; place(); out.textContent = ''; go.hidden = true; running = true; t0 = performance.now(); last = t0; spawnAt = t0 + 600; raf = requestAnimationFrame(frameLoop); });
      place();
      K.setCur({ root, stop() { running = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); }, pause() { if (running) { running = false; cancelAnimationFrame(raf); out.textContent = '멈췄어요'; go.textContent = '처음부터'; go.hidden = false; } } });
    };
  }
  const ITEMS = [['☄️', '운석'], ['🪨', '돌멩이'], ['🎾', '테니스공'], ['🍂', '낙엽'], ['❄️', '눈송이']];
  const DSP = [['느리게', 150, 760], ['보통', 230, 520], ['빠르게', 330, 380]];
  const DRT = [['드문드문', 1.25], ['보통', 1], ['빽빽하게', 0.7]];
  let di = 0;
  dodgeOuter: for (const [item, nm] of ITEMS) for (const [sn, speed, gap] of DSP) for (const [rn, rf] of DRT) {
    if (di >= 40) break dodgeOuter;
    const id = 'dd' + L3(di++); const name = `${nm} 피하기 (${sn} · ${rn})`;
    add(id, 'reflex', name, `떨어지는 ${nm}을(를) 좌우로 피하기. 오래 버틸수록 좋아요`, '화면 한가운데에서 시작해 작게 움직이세요. 크게 움직이면 오히려 부딪혀요.', [150, 250, 380], dodgeGame(id, name, { item, speed, gap: gap * rf }), (b) => `최고 ${(b.score / 10).toFixed(1)}초`, { ...both, series: '떨어지는 것 피하기' });
  }

  /* =========================================================
   * 순서 기억 (40): 깜빡이는 순서를 그대로(또는 거꾸로) 누른다
   * ========================================================= */
  function seqGame(id, title, cfg) {
    return function game() {
      const cols = cfg.pads <= 4 ? 2 : cfg.pads <= 6 ? 3 : cfg.pads <= 9 ? 3 : 4;
      const root = shell(title, frame(`
        <p class="mg-help">깜빡이는 순서를 ${cfg.reverse ? '<b>거꾸로</b> ' : '그대로 '}눌러 보세요. 한 번 성공할 때마다 하나씩 길어져요. 틀리면 끝! 점수는 성공한 길이예요.</p>
        <div class="mg-tapstat"><span><b data-v="n">0</b>점</span><span>길이 <b data-v="l">1</b></span></div>
        <div class="sq-pads" style="grid-template-columns:repeat(${cols},1fr)">${Array.from({ length: cfg.pads }, (_, i) => `<button type="button" class="sq-pad c${i % 8}" data-i="${i}" disabled aria-label="${i + 1}번"></button>`).join('')}</div>
        <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button></div>`, id));
      const pads = [...root.querySelectorAll('.sq-pad')]; const go = $(root, '[data-mg="go"]'); const out = $(root, '.mg-out'); const v = (k) => $(root, `[data-v="${k}"]`);
      let seq = []; let pos = 0; let timers = []; let accepting = false; let score = 0;
      const clr = () => { timers.forEach(clearTimeout); timers = []; };
      const flash = (i, ms) => { pads[i].classList.add('lit'); tone(0, 330 + (i % 12) * 60, Math.min(0.3, ms / 1000)); timers.push(setTimeout(() => pads[i].classList.remove('lit'), ms * 0.75)); };
      function show() {
        accepting = false; pads.forEach((p) => { p.disabled = true; }); v('l').textContent = seq.length;
        seq.forEach((n, k) => timers.push(setTimeout(() => flash(n, cfg.ms), 500 + k * cfg.ms * 1.25)));
        timers.push(setTimeout(() => { accepting = true; pos = 0; pads.forEach((p) => { p.disabled = false; }); }, 500 + seq.length * cfg.ms * 1.25));
      }
      function add1() { let n; do { n = ri(cfg.pads); } while (cfg.pads > 1 && n === seq[seq.length - 1]); seq.push(n); show(); }
      function finish() { accepting = false; clr(); pads.forEach((p) => { p.disabled = true; }); out.innerHTML = `길이 <b>${score}</b>까지 성공${best(record(root, id, score))}`; go.textContent = '다시 하기'; go.hidden = false; }
      function press(i) {
        if (!accepting) return; flash(i, 160);
        const want = cfg.reverse ? seq[seq.length - 1 - pos] : seq[pos];
        if (i !== want) { pads[i].classList.add('bad'); setTimeout(() => pads[i].classList.remove('bad'), 300); finish(); return; }
        pos++;
        if (pos >= seq.length) { score = seq.length; v('n').textContent = score; accepting = false; timers.push(setTimeout(add1, 700)); }
      }
      pads.forEach((p) => p.addEventListener('pointerdown', (ev) => { ev.preventDefault(); press(Number(p.dataset.i)); }));
      go.addEventListener('click', () => { K.audio(); clr(); seq = []; score = 0; v('n').textContent = 0; out.textContent = ''; go.hidden = true; add1(); });
      K.setCur({ root, stop() { clr(); }, pause() { clr(); accepting = false; out.textContent = '멈췄어요'; go.textContent = '처음부터'; go.hidden = false; } });
    };
  }
  const PADS = [4, 6, 9, 12, 16]; const SQS = [['아주 느리게', 700], ['느리게', 500], ['보통', 350], ['빠르게', 220]]; const SQM = [['그대로', false], ['거꾸로', true]];
  let si = 0;
  sqOuter: for (const pads of PADS) for (const [sn, ms] of SQS) for (const [mn, reverse] of SQM) {
    if (si >= 40) break sqOuter;
    const id = 'sq' + L3(si++); const name = `${pads}칸 순서 기억 (${sn} · ${mn})`;
    add(id, 'memory', name, `깜빡이는 순서를 ${mn} 누르기. 틀리면 끝, 점수는 성공한 길이`, '소리의 높낮이도 순서의 단서예요. 눈과 귀를 같이 쓰세요.', reverse ? [3, 5, 8] : [4, 7, 11], seqGame(id, name, { pads, ms, reverse }), PTS, { ...both, series: '순서 기억' });
  }

  /* =========================================================
   * 반응 (40): 신호가 나타나는 순간 누른다. 점수 = 1000 − 평균 ms
   * ========================================================= */
  function reactGame(id, title, cfg) {
    return function game() {
      const R = cfg.rounds;
      const root = shell(title, frame(`
        <p class="mg-help">${cfg.help} ${R}번 평균을 점수(1000 − 평균 ms)로 해요.</p>
        <div class="mg-round small muted" data-v="round">-</div>
        <div class="rc-stage" data-s="idle">${cfg.mode === 'pos' ? '<div class="rc-boxes">' + [0, 1, 2].map((i) => `<button type="button" data-p="${i}" disabled></button>`).join('') + '</div>' : '<button type="button" class="rc-pad" disabled><b>시작을 누르세요</b></button>'}</div>
        <div class="mg-laps"></div>
        <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button></div>`, id));
      const stage = $(root, '.rc-stage'); const go = $(root, '[data-mg="go"]'); const out = $(root, '.mg-out'); const laps = $(root, '.mg-laps'); const rv = $(root, '[data-v="round"]');
      const pad = $(root, '.rc-pad'); const boxes = [...root.querySelectorAll('.rc-boxes button')];
      let round = 0; let times = []; let tm = 0; let t0 = 0; let st = 'idle'; let isGo = true; let want = 0; let penalty = 0; let running = false;
      const label = (a, b) => { if (pad) pad.innerHTML = `<b>${a}</b>${b ? `<span>${b}</span>` : ''}`; };
      const lapList = () => { laps.innerHTML = times.map((t, i) => `<span>${i + 1}회 <b>${t}ms</b></span>`).join(''); };
      function arm() {
        st = 'wait'; stage.dataset.s = 'wait'; boxes.forEach((b) => { b.textContent = ''; b.classList.remove('on'); b.disabled = false; });
        if (pad) { pad.disabled = false; label('기다리세요…', '신호가 나타나면 바로!'); }
        tm = setTimeout(fire, 1100 + Math.random() * 2600);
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
          out.innerHTML = `평균 <b>${avg}ms</b> → <b>${sc}점</b>${best(record(root, id, sc))}`; go.textContent = '다시 하기'; go.hidden = false; if (pad) pad.disabled = true; boxes.forEach((b) => { b.disabled = true; }); return;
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
      go.addEventListener('click', () => { K.audio(); times = []; lapList(); out.textContent = ''; go.hidden = true; running = true; penalty = 0; round = 0; rv.textContent = `${R}번`; arm(); });
      K.setCur({ root, stop() { clearTimeout(tm); running = false; document.removeEventListener('keydown', kd); }, pause() { if (running) { clearTimeout(tm); running = false; if (pad) { pad.disabled = true; label('멈췄어요', ''); } boxes.forEach((b) => { b.disabled = true; }); go.textContent = '처음부터'; go.hidden = false; } } });
    };
  }
  const SYMS = [['🟢', '🔴', '초록 신호'], ['⭐', '💣', '별'], ['⚡', '🌧️', '번개'], ['🔔', '🔕', '종'], ['💥', '🧊', '폭죽'], ['🎯', '❌', '과녁'], ['🔥', '💧', '불꽃'], ['🐸', '🐍', '개구리']];
  const RMODES = [['plain', '바로 누르기', (s) => `${s}이(가) 나타나면 바로 누르세요 (스페이스도 돼요).`], ['nogo', '가려 누르기', (s, d) => `${s}이(가) 나타나면 누르고, ${d}이(가) 나오면 누르지 마세요 (벌점 +0.3초).`], ['pos', '위치 찾기', (s) => `세 칸 중 ${s}이(가) 켜진 칸을 누르세요.`]];
  let ri2 = 0;
  rcOuter: for (const [sym, decoy, nm] of SYMS) for (const [mk, mn, hf] of RMODES) for (const rounds of [5, 8]) {
    if (ri2 >= 40) break rcOuter;
    const id = 'rc' + L3(ri2++); const name = `${nm} ${mn} (${rounds}번)`;
    add(id, 'reflex', name, `${hf(sym, decoy).split('.')[0]}. ${rounds}번 평균`, '화면을 보지 말고 신호가 뜨는 한 점에 시선을 두세요.', [550, 700, 800], reactGame(id, name, { sym, decoy, mode: mk, rounds, help: hf(sym, decoy) }), PTS, { ...both, series: '반응 속도' });
  }

  /* =========================================================
   * 닮은꼴 찾기 (30) · 방향 화살표 (12): 4지선다 엔진을 눈으로 푸는 문제로 쓴다
   * ========================================================= */
  const LOOK = [['🐶', '🐕'], ['😀', '😃'], ['🍎', '🍅'], ['🌕', '🌝'], ['🔴', '🟠'], ['🔵', '🟣'], ['🟢', '🟩'], ['⭐', '🌟'], ['❤️', '💗'], ['🐱', '🐈'], ['🐻', '🧸'], ['🌸', '🌺'], ['🍋', '🍌'], ['⚽', '🏀'], ['🕐', '🕑'], ['⬛', '◼️'], ['🔺', '🔻'], ['🐟', '🐠'], ['🍓', '🍒'], ['🌲', '🌳'], ['☀️', '🌞'], ['🚗', '🚙'], ['🎈', '🎃'], ['⬜', '◻️'], ['🥕', '🌶️'], ['🦆', '🐤'], ['🍇', '🫐'], ['🐰', '🐇'], ['🧀', '🌽'], ['🍪', '🍩']];
  LOOK.forEach(([a, b], i) => {
    const id = 'ls' + L3(i); const name = `${a}${b} 닮은꼴 찾기`;
    ch(id, 'sense', name, `${a}${b} 중 혼자 다른 하나의 위치 고르기. 30초`, '한 칸씩 훑지 말고 한눈에 모양 덩어리를 보세요.', '혼자 다른 것이 몇 번째인지 고르세요.',
      () => { const swap = Math.random() < 0.5; const [x, y] = swap ? [a, b] : [b, a]; const p = ri(4); const row = Array.from({ length: 4 }, (_, k) => (k === p ? y : x)); return { q: row.join(' '), a: String(p + 1), w: [0, 1, 2, 3].filter((k) => k !== p).map((k) => String(k + 1)) }; }, [8, 14, 20]);
    const last = LIST_LAST(); if (last) last.series = '닮은꼴 찾기';
  });
  function LIST_LAST() { return A.LIST[A.LIST.length - 1]; }
  const ARR = ['←', '→', '↑', '↓']; const OPP = { '←': '→', '→': '←', '↑': '↓', '↓': '↑' }; const TURN = { '←': '↑', '↑': '→', '→': '↓', '↓': '←' };
  const ARULES = [['그대로', (x) => x], ['반대로', (x) => OPP[x]], ['시계 방향으로 한 칸', (x) => TURN[x]]];
  const ASETS = [['네 방향', ARR], ['좌우만', ['←', '→']], ['위아래만', ['↑', '↓']], ['대각선', ['↖', '↗', '↘', '↙']]];
  const DIAG = { '↖': '↗', '↗': '↘', '↘': '↙', '↙': '↖' }; const DOPP = { '↖': '↘', '↘': '↖', '↗': '↙', '↙': '↗' };
  let ai = 0;
  for (const [sn, set] of ASETS) for (const [rn, fn] of ARULES) {
    const id = 'ar' + L3(ai++); const name = `화살표 ${rn} (${sn})`;
    const diag = set[0] === '↖';
    const rule = diag ? (rn === '그대로' ? (x) => x : rn === '반대로' ? (x) => DOPP[x] : (x) => DIAG[x]) : fn;
    const opts = diag ? ARR.concat(['↖', '↗', '↘', '↙']) : ARR;
    ch(id, 'reflex', name, `화살표를 보고 ${rn} 가리키는 방향 고르기. 30초`, '답을 머릿속으로 바꿔 두고 보기에서 찾으세요.', `나온 화살표를 ${rn} 바꾼 방향을 고르세요.`,
      () => { const x = pick(set); const a = rule(x); const pool = diag ? ['↖', '↗', '↘', '↙'] : (set.length < 4 ? ARR : ARR); return { q: x, a, w: shuffle(pool.filter((y) => y !== a)).slice(0, 3) }; }, [10, 16, 22]);
    A.LIST[A.LIST.length - 1].series = '방향 화살표';
  }

  /* =========================================================
   * 초 감각 더 (45): N초를 눈 감고 재기
   * ========================================================= */
  const SF = (b) => `최고 ${b.score}점 (평균 오차 ${b.avgErr == null ? '-' : b.avgErr}ms)`;
  const HAVE = new Set([1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20]);
  let k = 0;
  for (let n = 9; n <= 90 && k < 45; n++) {
    if (HAVE.has(n)) continue; k++;
    const f = Math.max(0.25, 1.1 - n * 0.025);
    add('sc' + L3(n), 'sense', `${n}초 감각`, `시계가 사라진 뒤 정확히 ${n}초에 멈추기. 3판`, `${n}초를 머릿속으로 일정하게 세 보세요.`, [700, 850, 950], seconds(`${n}초 감각`, n, f), SF, { series: '초 감각' });
  }
  window.PACK4 = { targets, dodgeGame, seqGame, reactGame, L3 };
})();
