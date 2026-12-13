/* GAME BOX BN 팩 (리듬팩, 상점에서 10코인): 손으로 만든 리듬 미니게임 2종.
 *  - 커피 붓기 챌린지: 게이지가 빨간 선에 닿을 때 눌러 커피를 넘치지 않게 꽉 채우는 원버튼 타이밍 게임
 *  - 방향키 콤보 러시: 화살표(← ↓ ↑ →)와 Q/E/S/Z/C 패턴을 제한 시간 안에 콤보로 쳐내기
 */
(() => {
  const A = window.PACK_API; if (!A) return;
  const { K, $, ri, frame, record, best } = A; const { shell, tone, click } = K;
  const PTS = (b) => `최고 ${b.score}점`; const PACK = 'bn'; const SERIES = 'BN';

  /* ---------- 커피 붓기 챌린지 ---------- */
  function coffee() {
    const id = 'coffeepour'; const ROUNDS = 5;
    const root = shell('커피 붓기 챌린지', frame(`
      <p class="mg-help">컵이 차오르다가 <b>빨간 선</b>에 딱 닿을 때 <b>누르세요</b> (화면 · 스페이스). 넘치면 0점이에요. ${ROUNDS}잔의 평균이 점수예요.</p>
      <div class="cf-wrap"><div class="cf-cup"><div class="cf-fill"></div><div class="cf-line"></div></div>
        <div class="cf-side"><div class="cf-round">0 / ${ROUNDS}</div><div class="cf-last muted small">&nbsp;</div></div></div>
      <div class="row mg-opts"><button class="btn primary cf-btn" data-mg="go">시작</button></div>`, id));
    const fill = $(root, '.cf-fill'); const line = $(root, '.cf-line'); const go = $(root, '[data-mg="go"]'); const out = $(root, '.mg-out'); const rd = $(root, '.cf-round'); const lastEl = $(root, '.cf-last');
    let st = 'idle'; let raf = 0; let n = 0; let scores = []; let lv = 0; let target = 0.6; let t0 = 0; let speed = 0.5; let tm = 0;
    const setLv = (v) => { fill.style.height = `${Math.min(100, v * 100)}%`; };
    function round() {
      target = 0.45 + Math.random() * 0.4; line.style.bottom = `${target * 100}%`; lv = 0; setLv(0); speed = 0.42 + n * 0.12; t0 = performance.now(); st = 'pour'; go.textContent = '지금!'; go.hidden = false; rd.textContent = `${n + 1} / ${ROUNDS}`;
      const ph = Math.random() * 6;
      const loop = (now) => { if (st !== 'pour') return; const e = (now - t0) / 1000; lv = e * speed * (1 + 0.35 * Math.sin(e * 2.2 + ph)); setLv(lv); if (lv >= 1) { settle(1, true); return; } raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    }
    function settle(v, over) {
      st = 'between'; cancelAnimationFrame(raf); const d = Math.abs(v - target); const pt = over ? 0 : Math.max(0, Math.round(100 - d * 400));
      scores.push(pt); n++; lastEl.textContent = over ? '넘쳤어요! 0점' : `${pt}점 (${d < 0.01 ? '딱!' : d < 0.04 ? '아주 가까워요' : v < target ? '조금 모자라요' : '조금 넘었어요'})`;
      if (over) tone(0, 180, 0.2); else tone(0, pt > 80 ? 880 : 520, 0.1);
      if (n >= ROUNDS) { const avg = Math.round(scores.reduce((a, b) => a + b, 0) / ROUNDS); out.innerHTML = `${scores.join(' · ')} → 평균 <b>${avg}점</b>${best(record(root, id, avg))}`; st = 'idle'; go.textContent = '다시 하기'; go.hidden = false; n = 0; scores = []; return; }
      go.hidden = true; tm = setTimeout(round, 800);
    }
    const press = () => { if (st === 'idle') { out.textContent = ''; scores = []; n = 0; round(); } else if (st === 'pour') settle(lv, false); };
    go.addEventListener('pointerdown', (ev) => { ev.preventDefault(); press(); });
    const kd = (ev) => { if (ev.key === ' ' && !ev.repeat) { ev.preventDefault(); press(); } };
    document.addEventListener('keydown', kd);
    $(root, '.cf-cup').addEventListener('pointerdown', (ev) => { ev.preventDefault(); if (st === 'pour') press(); });
    K.setCur({ root, stop() { st = 'idle'; cancelAnimationFrame(raf); clearTimeout(tm); document.removeEventListener('keydown', kd); }, pause() { if (st === 'pour') { st = 'idle'; cancelAnimationFrame(raf); out.textContent = '멈췄어요. 다시 시작하세요'; go.textContent = '다시 하기'; go.hidden = false; n = 0; scores = []; } } });
  }

  /* ---------- 방향키 콤보 러시 ---------- */
  function combo() {
    const id = 'arrowcombo'; const SEC = 30;
    const KEYS = [['ArrowLeft', '←'], ['ArrowDown', '↓'], ['ArrowUp', '↑'], ['ArrowRight', '→'], ['q', 'Q'], ['e', 'E'], ['s', 'S'], ['z', 'Z'], ['c', 'C']];
    const root = shell('방향키 콤보 러시', frame(`
      <p class="mg-help">뜨는 키를 <b>빠르게 쳐서 콤보</b>를 이어 가세요. 화살표(← ↓ ↑ →)와 Q · E · S · Z · C 키, 또는 아래 패드를 눌러요. 틀리면 콤보가 끊겨요. ${SEC}초</p>
      <div class="cb-hud"><span>점수 <b data-v="s">0</b></span><span>콤보 <b data-v="c">0</b></span><span>남은 <b data-v="t">${SEC}</b>초</span></div>
      <div class="cb-queue"></div>
      <div class="cb-pad">${KEYS.map(([k, l], i) => `<button type="button" data-i="${i}" class="cb-k">${l}</button>`).join('')}</div>
      <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button></div>`, id));
    const q = $(root, '.cb-queue'); const go = $(root, '[data-mg="go"]'); const out = $(root, '.mg-out'); const sv = $(root, '[data-v="s"]'); const cv = $(root, '[data-v="c"]'); const tv = $(root, '[data-v="t"]');
    let run = false; let t0 = 0; let tm = 0; let queue = []; let score = 0; let cmb = 0; let maxC = 0; let hits = 0;
    const rk = () => ri(KEYS.length);
    const paint = () => { q.innerHTML = queue.slice(0, 6).map((k, i) => `<span class="cb-n ${i === 0 ? 'now' : ''}">${KEYS[k][1]}</span>`).join(''); sv.textContent = score; cv.textContent = cmb; };
    function end() {
      run = false; clearInterval(tm); queue = []; paint(); out.innerHTML = `${hits}개 성공 · 최대 콤보 ${maxC} → <b>${score}점</b>${best(record(root, id, score))}`; go.textContent = '다시 하기'; go.hidden = false;
    }
    function hit(i) {
      if (!run) return; const want = queue[0];
      if (i === want) { cmb++; maxC = Math.max(maxC, cmb); hits++; score += 10 + Math.min(cmb, 20); queue.shift(); queue.push(rk()); tone(0, 440 + Math.min(cmb, 20) * 22, 0.05); }
      else { cmb = 0; tone(0, 160, 0.1); const el = q.firstChild; if (el) { el.classList.add('bad'); setTimeout(() => el.classList.remove('bad'), 150); } }
      paint();
    }
    const kd = (ev) => { if (!run) return; const k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key; const i = KEYS.findIndex(([x]) => x === k); if (i >= 0) { ev.preventDefault(); if (!ev.repeat) hit(i); } };
    document.addEventListener('keydown', kd);
    root.querySelectorAll('.cb-k').forEach((b) => b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); hit(Number(b.dataset.i)); }));
    go.addEventListener('click', () => {
      out.textContent = ''; go.hidden = true; score = 0; cmb = 0; maxC = 0; hits = 0; queue = Array.from({ length: 6 }, rk); paint(); run = true; t0 = performance.now();
      tm = setInterval(() => { const left = SEC - (performance.now() - t0) / 1000; tv.textContent = Math.max(0, Math.ceil(left)); if (left <= 0) end(); }, 100);
    });
    K.setCur({ root, stop() { run = false; clearInterval(tm); document.removeEventListener('keydown', kd); }, pause() { if (run) end(); } });
  }

  const defs = [
    ['coffeepour', '커피 붓기 챌린지', '게이지가 빨간 선에 딱 닿을 때 눌러 커피를 꽉 채우기. 5잔 평균', '속도가 일정하지 않아요. 선에 닿기 직전의 속도를 보고 조금 일찍 누르세요.', [50, 70, 85], coffee],
    ['arrowcombo', '방향키 콤보 러시', '← ↓ ↑ → 와 Q E S Z C 를 제한 시간 안에 콤보로. 30초', '다음 키를 미리 눈으로 읽어 두세요. 틀리면 콤보가 끊겨요.', [450, 750, 1050], combo],
  ];
  const GOALS = (window.PACK_GOALS = window.PACK_GOALS || {});
  defs.forEach(([id, name, desc, tip, ref, fn]) => {
    A.LIST.push({ id, cat: 'rhythm', name, desc, tip, o: true, pack: PACK, series: SERIES, m: true, pc: true, r: true });
    GOALS[id] = ref; MiniGames.register(id, fn, PTS);
  });
  window.SHOP_PACKS = (window.SHOP_PACKS || []).concat([{ id: PACK, name: SERIES, price: 10, desc: '리듬팩! 커피 붓기 챌린지(원버튼 타이밍)와 방향키 콤보 러시(← ↓ ↑ → · Q E S Z C) 2종. 가격은 딱 10코인이에요.', games: defs.map((d) => d[0]), store: true }]);
})();
