/* GAME BOX 게임 팩 (오리지널 50종).
 * 같은 틀로 만든 게임들이에요: 4지선다 러시(32) · 과녁 누르기(5) · 기억(4) · 타자(3) · 초 감각(3) · 반응(3).
 * 점수는 다른 게임과 똑같이 저장 · 동기화돼요 (낮을수록 좋은 것은 js/store.js 에 적어 둠).
 * window.PACK_LIST = 게임 목록(app.js), window.PACK_REF = 모드 목표 점수(modes.js).
 */
(() => {
  const K = MiniGames.kit;
  const { shell, saveBest, bestText, tone, audio } = K;
  const $ = (r, s) => r.querySelector(s);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ri = (n) => Math.floor(Math.random() * n);
  const pick = (a) => a[ri(a.length)];
  const shuffle = (a) => { const o = a.slice(); for (let i = o.length - 1; i > 0; i--) { const j = ri(i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  const frame = (body, id) => `<div class="mg-center">${body}<p class="mg-out"></p><p class="mg-best small muted">${bestText(id)}</p></div>`;
  const record = (root, id, score, extra = {}) => { const b = saveBest(id, { score, ...extra }); $(root, '.mg-best').textContent = bestText(id); return b; };
  const best = (isBest) => (isBest ? ' · <b>최고 기록!</b>' : '');

  /* 난이도: 일부 게임만. 쉬움 · 보통 · 어려움을 따로 기록해요 (보통 = 원래 id, 쉬움 = id+'ez', 어려움 = id+'hd'). 모드 목표는 보통 · 어려움만 인정 */
  const DIFFS = ['쉬움', '보통', '어려움']; const SUF = ['ez', '', 'hd'];
  const diffUI = (root, id) => {
    let lv = 1; try { lv = Math.min(2, Math.max(0, Number(localStorage.getItem(`moum.diff.${id}`) ?? 1))); } catch (e) { /* 무시 */ }
    const bar = document.createElement('div'); bar.className = 'seg diff'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', '난이도');
    const paint = () => { bar.innerHTML = DIFFS.map((d, i) => `<button type="button" data-lv="${i}" class="${i === lv ? 'on' : ''}">${d}</button>`).join(''); };
    paint();
    bar.addEventListener('click', (ev) => { const b = ev.target.closest('[data-lv]'); if (!b || bar.dataset.lock) return; lv = Number(b.dataset.lv); try { localStorage.setItem(`moum.diff.${id}`, String(lv)); } catch (e) { /* 무시 */ } paint(); const bs = root.querySelector('.mg-best'); if (bs) bs.textContent = bestText(id + SUF[lv]); if (api.onLevel) api.onLevel(); });
    const anchor = root.querySelector('[data-mg="go"]'); const row = anchor ? anchor.closest('.row') : root.querySelector('.mg-opts'); row.parentNode.insertBefore(bar, row);
    const bs = root.querySelector('.mg-best'); if (bs) bs.textContent = bestText(id + SUF[lv]);
    const api = { get lv() { return lv; }, get rid() { return id + SUF[lv]; }, lock(on) { if (on) bar.dataset.lock = '1'; else delete bar.dataset.lock; bar.classList.toggle('locked', !!on); } };
    return api;
  };
  const LIST = []; const REF = {};
  /** cat: brain 두뇌 · memory 기억 · type 타자 · reflex 순발력 · sense 감각. ref = 모드 목표 [쉬움, 보통, 어려움] */
  const add = (id, cat, name, desc, tip, ref, fn, fmt, extra = {}) => {
    LIST.push({ id, cat, name, desc, tip, o: true, ...extra });
    REF[id] = ref; MiniGames.register(id, fn, fmt);
    if (extra.diff) { MiniGames.register(id + 'ez', fn, fmt); MiniGames.register(id + 'hd', fn, fmt); }
  };
  const pts = (b) => `최고 ${b.score}점`;

  /* =========================================================
   * 4지선다 러시: 문제를 보고 보기에서 답을 고른다 (키보드 1~4). 30초, 맞힌 수 − 틀린 수
   * ========================================================= */
  const near = (r, n = 3, spread = 9) => { const s = new Set(); let g = 0; while (s.size < n && g++ < 200) { const d = 1 + ri(spread); const v = r + (Math.random() < 0.5 ? -d : d); if (v !== r && v >= 0) s.add(v); } return [...s]; };
  function choice(title, help, gen, sec = 30, hasDiff = false) {
    return function game() {
      const id = LIST.find((g) => g.name === title).id;
      const root = shell(title, frame(`
        <p class="mg-help">${help} <b>1 2 3 4</b> 키도 돼요. ${sec}초 동안 맞힌 수 − 틀린 수</p>
        <div class="mg-tapstat"><span><b data-v="n">0</b>점</span><span><b data-v="t">${sec}</b>초</span></div>
        <div class="mg-letter mg-q mg-qs" data-v="q">?</div>
        <div class="mg-opts4 mg-ans">${[0, 1, 2, 3].map((i) => `<button data-i="${i}" disabled>${i + 1}</button>`).join('')}</div>
        <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button></div>`, id));
      const q = $(root, '[data-v="q"]'); const go = $(root, '[data-mg="go"]'); const out = $(root, '.mg-out'); const btns = [...root.querySelectorAll('.mg-ans button')];
      const v = (k) => $(root, `[data-v="${k}"]`);
      const df = hasDiff ? diffUI(root, id) : null;
      let ans = ''; let ok = 0; let bad = 0; let end = 0; let iv = 0; let running = false; let cur = [];
      function problem() {
        const p = gen(df ? df.lv : 1); ans = String(p.a);
        const set = [...new Set([String(p.a), ...p.w.map(String)])].slice(0, 4);
        if (!set.includes(ans)) set[0] = ans;
        cur = shuffle(set);
        if (p.h) q.innerHTML = p.h; else q.textContent = p.q;
        btns.forEach((b, i) => { b.hidden = i >= cur.length; b.textContent = cur[i] === undefined ? '' : cur[i]; b.disabled = false; });
      }
      function choose(i) {
        if (!running || cur[i] === undefined) return;
        if (cur[i] === ans) ok++; else { bad++; q.classList.add('bad'); setTimeout(() => q.classList.remove('bad'), 120); }
        v('n').textContent = String(Math.max(0, ok - bad)); problem();
      }
      function stop(done) {
        running = false; clearInterval(iv); btns.forEach((b) => { b.disabled = true; }); q.textContent = done ? '끝!' : '멈췄어요';
        if (done) { const score = Math.max(0, ok - bad); out.innerHTML = `맞힘 ${ok} · 틀림 ${bad} → <b>${score}점</b>${best(record(root, df ? df.rid : id, score, { ok, bad }))}`; }
        if (df) df.lock(false);
        go.textContent = done ? '다시 하기' : '처음부터'; go.hidden = false;
      }
      go.addEventListener('click', () => {
        if (df) df.lock(true);
        ok = 0; bad = 0; v('n').textContent = '0'; out.textContent = ''; go.hidden = true; running = true; end = performance.now() + sec * 1000; problem();
        iv = setInterval(() => { const left = Math.max(0, end - performance.now()); v('t').textContent = (left / 1000).toFixed(1); if (left <= 0) stop(true); }, 100);
      });
      $(root, '.mg-ans').addEventListener('pointerdown', (ev) => { const b = ev.target.closest('[data-i]'); if (b && !b.disabled) { ev.preventDefault(); choose(Number(b.dataset.i)); } });
      const kd = (ev) => { const i = ['1', '2', '3', '4'].indexOf(ev.key); if (i >= 0 && !ev.repeat) { ev.preventDefault(); choose(i); } };
      document.addEventListener('keydown', kd);
      K.setCur({ root, stop() { clearInterval(iv); document.removeEventListener('keydown', kd); }, pause() { if (running) stop(false); } });
    };
  }
  const ch = (id, cat, name, desc, tip, help, gen, ref = [8, 14, 20], fmt = pts, diff = false) => add(id, cat, name, desc, tip, ref, choice(name, help, gen, 30, diff), fmt, { m: true, pc: true, diff });

  // 계산
  const ROMAN = (n) => { const m = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let s = ''; let x = n; for (let t = 0; t < 3 && x >= 40; t++) { s += 'XL'; x -= 40; } for (const [v, r] of m) while (x >= v) { s += r; x -= v; } return s; };
  const PRIMES = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59];
  const EM = ['🍎', '🍌', '🍇', '🍓', '🍊', '🐶', '🐱', '🐸', '⭐', '🌙', '⚽', '🎲'];
  ch('oddone', 'brain', '다른 그림 찾기', '네 그림 중 혼자 다른 것의 위치 고르기. 30초', '두 개만 비교해 보면 혼자 다른 것을 금방 알 수 있어요.', '다른 하나가 몇 번째인지 고르세요.',
    () => { const [a, b] = shuffle(EM).slice(0, 2); const pos = ri(4); const row = [0, 1, 2, 3].map((i) => (i === pos ? b : a)); return { q: row.join(' '), a: `${pos + 1}번째`, w: [1, 2, 3, 4].filter((x) => x !== pos + 1).map((x) => `${x}번째`) }; }, [10, 18, 26]);
  ch('emojic', 'brain', '개수 세기', '이모지가 몇 개인지 세어 고르기 (3~12). 30초', '손가락으로 짚지 말고 3개씩 묶어서 세세요.', '그림의 개수를 고르세요.',
    () => { const n = 3 + ri(10); const e = pick(EM); return { h: `<span style="font-size:1.6rem;letter-spacing:.1em;line-height:1.5">${e.repeat(n)}</span>`, a: n, w: near(n, 3, 3) }; }, [8, 14, 20]);
  const WORDS = ['사과', '바나나', '고양이', '강아지', '학교', '컴퓨터', '자동차', '비행기', '도서관', '운동장', '아이스크림', '무지개', '냉장고', '텔레비전', '초콜릿', '피아노', '스마트폰', '축구공', '우체국', '놀이터', '햄버거', '선풍기', '달팽이', '코끼리', '해바라기', '자전거', '미끄럼틀', '크리스마스', '도서관', '박물관'];
  const INI = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const ini = (w) => [...w].map((c) => INI[Math.floor((c.charCodeAt(0) - 0xac00) / 588)] || c).join('');
  ch('choseong', 'brain', '초성 퀴즈', '초성을 보고 알맞은 낱말 고르기. 30초', '초성이 같은 낱말은 없으니, 글자 수를 먼저 맞춰 보세요.', '초성에 맞는 낱말을 고르세요.',
    () => { const a = pick(WORDS); const w = shuffle(WORDS.filter((x) => ini(x) !== ini(a))).slice(0, 3); return { q: ini(a), a, w }; }, [6, 11, 16]);
  const COLS = [['빨강', '#e53935'], ['파랑', '#1e88e5'], ['노랑', '#f9a825'], ['초록', '#43a047']];
  ch('colorname', 'brain', '글자 색 이름', '글자의 뜻이 아니라 칠해진 색의 이름 고르기. 30초', '글자를 읽지 말고 색 덩어리로만 보세요.', '글자의 색을 고르세요.',
    () => { const [t] = pick(COLS); const c = pick(COLS.filter((x) => x[0] !== t)); return { h: `<span style="color:${c[1]};font-weight:900">${t}</span>`, a: c[0], w: COLS.map((x) => x[0]).filter((x) => x !== c[0]) }; }, [8, 14, 20]);
  const KD = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
  const KOR = (n) => (n < 10 ? KD[n] : `${n >= 20 ? KD[Math.floor(n / 10)] : ''}십${KD[n % 10]}`);
  const DAYS = ['월', '화', '수', '목', '금', '토', '일'];
  const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  ch('alphabet', 'brain', '알파벳 건너뛰기', '알파벳에서 몇 칸 뒤 글자 고르기. 30초', 'A=1, B=2 … 숫자로 바꿔 더한 뒤 다시 글자로 바꾸세요.', '글자를 고르세요.',
    () => { const i = ri(20); const k = 2 + ri(5); const r = AZ[i + k]; return { q: `${AZ[i]} 에서 ${k}칸 뒤`, a: r, w: near(i + k, 3, 3).filter((x) => x < 26).map((x) => AZ[x]) }; }, [6, 11, 16]);
  const HM = (m) => `${Math.floor(m / 60)}시간 ${m % 60}분`;

  /* =========================================================
   * 과녁 누르기: 두더지 · 폭탄 · 좁쌀 · 움직이는 과녁 · 짝수만
   * ========================================================= */
  function arena(title, kind) {
    return function game() {
      const FAC = [1.4, 1, 0.72];
      const id = LIST.find((g) => g.name === title).id; const SEC = 20; const S = 340;
      const helps = {
        mole: '불이 켜진 칸의 원을 눌러 잡으세요. 갈수록 빨라져요.',
        bomb: '<b>초록 동그라미</b>는 +1, <b>빨간 ✕</b>는 폭탄이에요 (−3). 폭탄은 누르지 마세요.',
        tiny: '아주 작은 동그라미를 눌러 없애세요. 1.4초 안에 못 누르면 사라져요.',
        mover: '계속 움직이는 동그라미를 눌러 잡으세요.',
        evenhit: '<b>짝수</b>가 적힌 동그라미만 누르세요. 홀수를 누르면 −1.',
      };
      const root = shell(title, frame(`
        <p class="mg-help">${helps[kind]} ${SEC}초 동안의 점수</p>
        <div class="mg-tapstat"><span><b data-v="n">0</b>점</span><span><b data-v="t">${SEC}</b>초</span></div>
        <div class="mg-arena" style="width:min(100%,${S}px);height:${S}px">${kind === 'mole' ? '<div class="mg-grid5 mg-holes" style="grid-template-columns:repeat(3,1fr);width:100%;height:100%;padding:8px;gap:8px">' + [...Array(9)].map((_, i) => `<button data-h="${i}"></button>`).join('') + '</div>' : ''}</div>
        <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button></div>`, id));
      const df = diffUI(root, id); const f = () => FAC[df.lv];
      const arenaEl = $(root, '.mg-arena'); const go = $(root, '[data-mg="go"]'); const out = $(root, '.mg-out'); const v = (k) => $(root, `[data-v="${k}"]`);
      let score = 0; let end = 0; let iv = 0; let tm = 0; let running = false; let els = [];
      const setScore = (d) => { score += d; v('n').textContent = String(Math.max(0, score)); };
      const clear = () => { clearTimeout(tm); els.forEach((e) => e.remove()); els = []; };
      function target(cfg) {
        const w = arenaEl.clientWidth; const R = cfg.r;
        const e = document.createElement('button'); e.className = 'mg-target'; e.setAttribute('aria-label', '목표');
        e.style.width = e.style.height = `${R * 2}px`; e.style.left = `${rnd(0, w - R * 2)}px`; e.style.top = `${rnd(0, S - R * 2)}px`;
        if (cfg.label !== undefined) { e.textContent = cfg.label; e.style.font = '800 1rem var(--mono)'; e.style.color = 'var(--text)'; }
        if (cfg.bad) { e.style.borderColor = 'var(--ng)'; e.style.background = 'color-mix(in srgb, var(--ng) 35%, transparent)'; e.textContent = '✕'; e.style.color = 'var(--text)'; }
        else if (cfg.good) { e.style.borderColor = 'var(--ok)'; e.style.background = 'color-mix(in srgb, var(--ok) 35%, transparent)'; }
        e.addEventListener('pointerdown', (ev) => { ev.preventDefault(); ev.stopPropagation(); if (!running) return; cfg.hit(e); });
        arenaEl.append(e); els.push(e); return e;
      }
      const drop = (e) => { e.remove(); els = els.filter((x) => x !== e); };
      let molePrev = -1;
      const loop = {
        mole() {
          if (!running) return;
          const holes = [...root.querySelectorAll('.mg-holes button')]; holes.forEach((h) => { h.classList.remove('ok'); });
          let i; do { i = ri(9); } while (i === molePrev); molePrev = i; holes[i].classList.add('ok');
          const el = Math.max(0, SEC * 1000 - (end - performance.now())); const life = Math.max(420 * f(), (850 - el / 40) * f());
          tm = setTimeout(loop.mole, life);
        },
        tiny() { if (!running) return; clear(); target({ r: Math.round(11 / (f() === 1 ? 1 : f() > 1 ? 0.75 : 1.25)), hit: () => { setScore(1); loop.tiny(); } }); tm = setTimeout(loop.tiny, 1400 * f()); },
        mover() {
          if (!running) return; clear();
          const e = target({ r: Math.round(24 * (f() > 1 ? 1.3 : f() < 1 ? 0.8 : 1)), hit: () => { setScore(1); loop.mover(); } }); e.style.transition = 'left .5s linear, top .5s linear';
          const hop = () => { if (!running || !e.isConnected) return; e.style.left = `${rnd(0, arenaEl.clientWidth - 48)}px`; e.style.top = `${rnd(0, S - 48)}px`; tm = setTimeout(hop, 520 * Math.min(1.4, f())); };
          tm = setTimeout(hop, 60);
        },
        bomb() {
          if (!running) return; const bad = Math.random() < 0.3;
          const e = target({ r: 26, bad, good: !bad, hit: (el) => { setScore(bad ? -3 : 1); drop(el); } });
          setTimeout(() => { if (e.isConnected) drop(e); }, 1000 * f()); tm = setTimeout(loop.bomb, 620 * Math.min(1.2, f()));
        },
        evenhit() {
          if (!running) return; const n = 1 + ri(40); const even = n % 2 === 0;
          const e = target({ r: 26, label: n, hit: (el) => { setScore(even ? 1 : -1); drop(el); } });
          setTimeout(() => { if (e.isConnected) drop(e); }, 1300 * f()); tm = setTimeout(loop.evenhit, 650 * Math.min(1.2, f()));
        },
      };
      if (kind === 'mole') root.querySelector('.mg-holes').addEventListener('pointerdown', (ev) => { const b = ev.target.closest('[data-h]'); if (b && running && b.classList.contains('ok')) { ev.preventDefault(); b.classList.remove('ok'); setScore(1); clearTimeout(tm); loop.mole(); } });
      function stop(done) {
        running = false; clearInterval(iv); clear(); root.querySelectorAll('.mg-holes button').forEach((h) => h.classList.remove('ok'));
        if (done) { const s = Math.max(0, score); out.innerHTML = `<b>${s}점</b>${best(record(root, df.rid, s))}`; }
        df.lock(false); go.textContent = done ? '다시 하기' : '처음부터'; go.hidden = false;
      }
      go.addEventListener('click', () => {
        df.lock(true); score = 0; v('n').textContent = '0'; out.textContent = ''; go.hidden = true; running = true; end = performance.now() + SEC * 1000; molePrev = -1; loop[kind]();
        iv = setInterval(() => { const left = Math.max(0, end - performance.now()); v('t').textContent = (left / 1000).toFixed(1); if (left <= 0) stop(true); }, 100);
      });
      K.setCur({ root, stop() { clearInterval(iv); clear(); }, pause() { if (running) stop(false); } });
    };
  }
  const ar = (id, name, desc, tip, ref, kind, extra) => add(id, 'reflex', name, desc, tip, ref, arena(name, kind), pts, { pc: true, diff: true, ...extra });
  ar('mole', '원잡기', '불이 켜진 칸의 원을 눌러 잡기. 갈수록 빨라져요. 20초', '눈은 판 가운데에 두고, 켜지는 칸을 주변시로 보세요.', [10, 16, 22], 'mole', { m: true });
  ar('bomb', '폭탄 피하기', '초록은 누르고 빨간 폭탄은 피하기. 폭탄은 −3. 20초', '빨강이 보이면 손가락을 멈추는 습관을 들이세요.', [8, 14, 20], 'bomb', { m: true });
  ar('tiny', '좁쌀 에임', '아주 작은 동그라미를 눌러 없애기. 20초', '마우스는 손목이 아니라 팔 전체로 움직이면 정확해요.', [6, 10, 14], 'tiny', { m: true });
  ar('mover', '움직이는 과녁', '계속 옮겨 다니는 동그라미 잡기. 20초', '움직임을 따라가지 말고 도착할 곳을 미리 보세요.', [6, 10, 14], 'mover', { m: true });
  ar('evenhit', '짝수만 누르기', '짝수 동그라미만 누르기, 홀수는 −1. 20초', '숫자를 읽지 말고 끝자리만 보세요.', [8, 14, 20], 'evenhit', { m: true });

  /* =========================================================
   * 기억: 숫자 · 거꾸로 숫자 · 위치 · 짝 맞추기
   * ========================================================= */
  function digitsGame(title, rev, jaum) {
    const SET = jaum ? 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ' : '0123456789';
    return function game() {
      const id = LIST.find((g) => g.name === title).id;
      const root = shell(title, frame(`
        <p class="mg-help">${rev ? '나온 숫자를 <b>거꾸로</b>' : jaum ? '나온 자음을 <b>그대로</b>' : '나온 숫자를 <b>그대로</b>'} 입력하세요. 맞힐 때마다 한 자리씩 길어지고, 틀리면 끝이에요.</p>
        <div class="mg-tapstat"><span>길이 <b data-v="n">3</b></span></div>
        <div class="mg-letter" data-v="big" style="letter-spacing:.15em">?</div>
        <form class="row mg-opts" data-v="form"><input type="text" inputmode="${jaum ? 'text' : 'numeric'}" autocomplete="off" data-v="in" placeholder="여기에 입력" disabled style="max-width:220px;font-size:1.4rem;text-align:center"><button class="btn primary" type="submit" disabled data-v="ok">확인</button></form>
        <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button></div>`, id));
      const big = $(root, '[data-v="big"]'); const go = $(root, '[data-mg="go"]'); const out = $(root, '.mg-out'); const inp = $(root, '[data-v="in"]'); const okb = $(root, '[data-v="ok"]'); const v = (k) => $(root, `[data-v="${k}"]`);
      let L = 3; let seq = ''; let running = false; let tm = 0;
      function show() {
        v('n').textContent = String(L); seq = Array.from({ length: L }, () => SET[ri(SET.length)]).join(''); inp.value = ''; inp.disabled = true; okb.disabled = true; big.textContent = seq;
        tm = setTimeout(() => { big.textContent = '？'; inp.disabled = false; okb.disabled = false; inp.focus(); }, 600 + L * 450);
      }
      function stop(done) {
        running = false; clearTimeout(tm); inp.disabled = true; okb.disabled = true; big.textContent = done ? seq : '멈췄어요';
        if (done) { const s = L - 1; out.innerHTML = s > 0 ? `<b>${s}자리</b>까지 기억했어요 (정답 ${seq})${best(record(root, id, s))}` : `틀렸어요 (정답 ${seq})`; }
        go.textContent = '다시 하기'; go.hidden = false;
      }
      $(root, '[data-v="form"]').addEventListener('submit', (ev) => {
        ev.preventDefault(); if (!running || inp.disabled) return;
        const want = rev ? [...seq].reverse().join('') : seq;
        if (inp.value.trim() === want) { L++; big.textContent = '✓'; setTimeout(() => running && show(), 450); } else stop(true);
      });
      go.addEventListener('click', () => { L = 3; out.textContent = ''; go.hidden = true; running = true; show(); });
      K.setCur({ root, stop() { clearTimeout(tm); }, pause() { if (running) stop(false); } });
    };
  }
  add('digits', 'memory', '숫자 기억', '잠깐 보여 주는 숫자를 외워 그대로 입력하기. 갈수록 길어져요', '3~4개씩 끊어서 전화번호처럼 외우세요.', [5, 7, 9], digitsGame('숫자 기억', false), (b) => `최고 ${b.score}자리`);
  add('revdigits', 'memory', '거꾸로 숫자 기억', '보여 준 숫자를 거꾸로 입력하기. 갈수록 길어져요', '외운 뒤 마지막 숫자부터 머릿속으로 되감아 보세요.', [4, 6, 8], digitsGame('거꾸로 숫자 기억', true), (b) => `최고 ${b.score}자리`);
  add('jaumem', 'memory', '자음 기억', '잠깐 보여 주는 자음(ㄱㄴㄷ…)을 외워 그대로 입력하기. 갈수록 길어져요', '소리 내어 "기역 니은 디귿"처럼 읽으며 외우세요.', [4, 6, 8], digitsGame('자음 기억', false, true), (b) => `최고 ${b.score}자리`);

  function gridmem() {
    const title = '위치 기억'; const id = 'gridmem'; const N = 4;
    const root = shell(title, frame(`
      <p class="mg-help">잠깐 켜지는 칸의 <b>위치</b>를 외워서 같은 칸을 누르세요. 맞힐 때마다 칸이 하나씩 늘고, 틀리면 끝이에요.</p>
      <div class="mg-tapstat"><span>칸 수 <b data-v="n">3</b></span></div>
      <div class="mg-grid5" style="grid-template-columns:repeat(${N},1fr);width:min(100%,300px)">${[...Array(N * N)].map((_, i) => `<button data-c="${i}" disabled></button>`).join('')}</div>
      <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button></div>`, id));
    const cells = [...root.querySelectorAll('[data-c]')]; const go = $(root, '[data-mg="go"]'); const out = $(root, '.mg-out');
    let L = 3; let want = new Set(); let got = new Set(); let running = false; let tm = 0; let inputOn = false;
    const paint = (set, cls) => cells.forEach((c, i) => { c.classList.toggle(cls, set.has(i)); });
    function round() {
      $(root, '[data-v="n"]').textContent = String(L); inputOn = false; got = new Set(); cells.forEach((c) => { c.classList.remove('ok', 'bad'); c.disabled = true; });
      want = new Set(shuffle([...Array(N * N).keys()]).slice(0, L)); paint(want, 'ok');
      tm = setTimeout(() => { paint(new Set(), 'ok'); cells.forEach((c) => { c.disabled = false; }); inputOn = true; }, 900 + L * 250);
    }
    function stop(done) {
      running = false; clearTimeout(tm); cells.forEach((c) => { c.disabled = true; });
      if (done) { paint(want, 'ok'); const s = L - 1; out.innerHTML = s >= 3 ? `<b>${s}칸</b>까지 기억했어요${best(record(root, id, s))}` : '틀렸어요'; }
      go.textContent = '다시 하기'; go.hidden = false;
    }
    root.addEventListener('pointerdown', (ev) => {
      const b = ev.target.closest('[data-c]'); if (!b || !running || !inputOn || b.disabled) return; ev.preventDefault();
      const i = Number(b.dataset.c);
      if (!want.has(i)) { b.classList.add('bad'); stop(true); return; }
      got.add(i); b.classList.add('ok'); b.disabled = true;
      if (got.size === want.size) { inputOn = false; L++; setTimeout(() => running && round(), 500); }
    });
    go.addEventListener('click', () => { L = 3; out.textContent = ''; go.hidden = true; running = true; round(); });
    K.setCur({ root, stop() { clearTimeout(tm); }, pause() { if (running) stop(false); } });
  }
  add('gridmem', 'memory', '위치 기억', '잠깐 켜지는 칸의 위치를 외워 누르기. 갈수록 칸이 늘어요', '모양(ㄱ자, 일자 등)으로 묶어 외우세요.', [4, 6, 8], gridmem, (b) => `최고 ${b.score}칸`, { m: true, pc: true });

  function pairs() {
    const title = '짝 맞추기'; const id = 'pairs';
    const root = shell(title, frame(`
      <p class="mg-help">카드를 두 장씩 뒤집어 같은 그림 <b>8쌍</b>을 모두 맞추세요. 빠를수록 좋아요 (뒤집은 횟수는 기록에 같이 남아요)</p>
      <div class="mg-tapstat"><span>뒤집기 <b data-v="n">0</b></span><span><b data-v="t">0.0</b>초</span></div>
      <div class="mg-grid5 mg-pairs" style="grid-template-columns:repeat(4,1fr);width:min(100%,320px)"></div>
      <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button></div>`, id));
    const board = $(root, '.mg-pairs'); const go = $(root, '[data-mg="go"]'); const out = $(root, '.mg-out'); const v = (k) => $(root, `[data-v="${k}"]`);
    let first = null; let lock = false; let moves = 0; let found = 0; let t0 = 0; let iv = 0; let running = false;
    function deal() {
      const sym = shuffle([...EM]).slice(0, 8); const deck = shuffle([...sym, ...sym]); board.innerHTML = deck.map((s, i) => `<button data-s="${s}" data-i="${i}" style="font-size:1.5rem">?</button>`).join('');
    }
    function stop(done) {
      running = false; clearInterval(iv);
      if (done) { const ms = Math.round(performance.now() - t0); out.innerHTML = `<b>${(ms / 1000).toFixed(2)}초</b> · 뒤집기 ${moves}번${best(record(root, id, ms, { moves }))}`; }
      go.textContent = done ? '다시 하기' : '처음부터'; go.hidden = false;
    }
    board.addEventListener('pointerdown', (ev) => {
      const b = ev.target.closest('[data-s]'); if (!b || !running || lock || b.classList.contains('ok') || b === first) return; ev.preventDefault();
      b.textContent = b.dataset.s; b.classList.add('ok');
      if (!first) { first = b; return; }
      moves++; v('n').textContent = String(moves);
      if (first.dataset.s === b.dataset.s) { found++; first.disabled = b.disabled = true; first = null; if (found === 8) stop(true); }
      else { lock = true; const a = first; first = null; setTimeout(() => { a.textContent = '?'; b.textContent = '?'; a.classList.remove('ok'); b.classList.remove('ok'); lock = false; }, 650); }
    });
    go.addEventListener('click', () => {
      deal(); first = null; lock = false; moves = 0; found = 0; v('n').textContent = '0'; out.textContent = ''; go.hidden = true; running = true; t0 = performance.now();
      iv = setInterval(() => { v('t').textContent = ((performance.now() - t0) / 1000).toFixed(1); }, 100);
    });
    K.setCur({ root, stop() { clearInterval(iv); }, pause() { if (running) stop(false); } });
  }
  add('pairs', 'memory', '짝 맞추기', '카드 16장에서 같은 그림 8쌍을 모두 맞추기. 빠를수록 좋아요', '처음엔 끝에서부터 열어 위치를 최대한 많이 외우세요.', [90000, 60000, 40000], pairs, (b) => `최고 ${(b.score / 1000).toFixed(1)}초 (${b.moves || '-'}번)`, { m: true, pc: true });

  /* =========================================================
   * 타자: 영단어 · 낱말 · 숫자
   * ========================================================= */
  const EN = ['apple', 'music', 'light', 'river', 'green', 'stone', 'cloud', 'dream', 'ocean', 'story', 'happy', 'sound', 'water', 'rhythm', 'planet', 'garden', 'bridge', 'silver', 'window', 'winter', 'forest', 'pocket', 'rocket', 'castle', 'yellow', 'orange', 'button', 'travel', 'memory', 'future'];
  const KO = ['하늘', '바다', '나무', '구름', '달빛', '노래', '친구', '여행', '그림', '바람', '아침', '저녁', '마음', '사랑', '웃음', '시간', '기억', '오늘', '내일', '약속', '무지개', '도시락', '소나기', '운동화', '별자리', '도서관', '라디오', '일기장', '손가락', '봄바람'];
  function typing(title, kind, src) {
    return function game() {
      const id = LIST.find((g) => g.name === title).id; const SEC = 30;
      const root = shell(title, frame(`
        <p class="mg-help">나온 ${kind === 'num' ? '숫자' : kind === 'x' ? '글자' : '낱말'}을 <b>똑같이 입력</b>하세요. 맞게 입력하면 바로 다음 문제가 나와요. ${SEC}초 동안 맞힌 개수</p>
        <div class="mg-tapstat"><span><b data-v="n">0</b>개</span><span><b data-v="t">${SEC}</b>초</span></div>
        <div class="mg-letter mg-qs" data-v="w" style="font-size:2.4rem">?</div>
        <input type="text" data-v="in" autocomplete="off" autocapitalize="off" spellcheck="false" ${kind === 'num' ? 'inputmode="numeric"' : ''} disabled placeholder="여기에 입력" style="max-width:260px;font-size:1.3rem;text-align:center">
        <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button></div>`, id));
      const w = $(root, '[data-v="w"]'); const inp = $(root, '[data-v="in"]'); const go = $(root, '[data-mg="go"]'); const out = $(root, '.mg-out'); const v = (k) => $(root, `[data-v="${k}"]`);
      let want = ''; let ok = 0; let end = 0; let iv = 0; let running = false;
      const next = () => { let n; do { n = src ? src() : kind === 'num' ? String(10000 + ri(90000)) : pick(kind === 'en' ? EN : KO); } while (n === want); want = n; w.textContent = n; inp.value = ''; };
      function stop(done) {
        running = false; clearInterval(iv); inp.disabled = true; w.textContent = done ? '끝!' : '멈췄어요';
        if (done) out.innerHTML = `<b>${ok}개</b>${best(record(root, id, ok))}`;
        go.textContent = done ? '다시 하기' : '처음부터'; go.hidden = false;
      }
      inp.addEventListener('input', () => { if (running && inp.value.trim() === want) { ok++; v('n').textContent = String(ok); next(); } });
      go.addEventListener('click', () => {
        ok = 0; v('n').textContent = '0'; out.textContent = ''; go.hidden = true; running = true; inp.disabled = false; inp.focus(); end = performance.now() + SEC * 1000; next();
        iv = setInterval(() => { const left = Math.max(0, end - performance.now()); v('t').textContent = (left / 1000).toFixed(1); if (left <= 0) stop(true); }, 100);
      });
      K.setCur({ root, stop() { clearInterval(iv); }, pause() { if (running) stop(false); } });
    };
  }

  /* =========================================================
   * 초 감각: 1초 · 3초 · 10초 — 시계가 사라진 뒤 정확한 시각에 멈추기. 3판
   * ========================================================= */
  function seconds(title, Ts, factors) {
    return function game() {
      const id = LIST.find((g) => g.name === title).id; const R = 3; let T = Ts[1]; let factor = factors[1];
      const root = shell(title, frame(`
        <p class="mg-help">시작하면 숫자가 잠깐 올라가다 사라져요. 속으로 세다가 정확히 <b data-v="tt">${T}</b>초가 되는 순간 <b>멈추기</b>(스페이스)를 누르세요. 난이도: 쉬움 ${Ts[0]}초 · 보통 ${Ts[1]}초 · 어려움 ${Ts[2]}초. ${R}판</p>
        <div class="mg-letter" data-v="clock">0.00</div>
        <div class="mg-laps" data-v="laps"></div>
        <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button><button class="btn" data-mg="stop" disabled>멈추기</button></div>`, id));
      const clock = $(root, '[data-v="clock"]'); const go = $(root, '[data-mg="go"]'); const stopb = $(root, '[data-mg="stop"]'); const out = $(root, '.mg-out'); const laps = $(root, '[data-v="laps"]');
      const df = diffUI(root, id); const tt = $(root, '[data-v="tt"]');
      let errs = []; let t0 = 0; let raf = 0; let mode = 'idle';
      const tickShow = () => { if (mode !== 'run') return; const t = (performance.now() - t0) / 1000; clock.textContent = t < Math.min(1, T / 3) ? t.toFixed(2) : '？'; raf = requestAnimationFrame(tickShow); };
      function begin() { if (errs.length === 0) { T = Ts[df.lv]; factor = factors[df.lv]; tt.textContent = T; df.lock(true); } mode = 'run'; go.hidden = true; stopb.disabled = false; clock.textContent = '0.00'; t0 = performance.now(); tickShow(); }
      function hit() {
        if (mode !== 'run') return; const t = (performance.now() - t0) / 1000; mode = 'idle'; cancelAnimationFrame(raf); stopb.disabled = true;
        const e = Math.round(Math.abs(t - T) * 1000); errs.push(e); clock.textContent = `${t.toFixed(2)}초`;
        laps.innerHTML = errs.map((x, i) => `<span>${i + 1}판 오차 <b>${x}ms</b></span>`).join('');
        if (errs.length >= R) {
          const avg = Math.round(errs.reduce((a, b) => a + b, 0) / R); const score = Math.max(1, Math.round(1000 - avg * factor));
          out.innerHTML = `평균 오차 ${avg}ms → <b>${score}점</b>${best(record(root, df.rid, score, { avgErr: avg }))}`; df.lock(false); go.textContent = '다시 하기'; errs = []; go.hidden = false;
        } else { go.textContent = '다음 판'; go.hidden = false; }
      }
      go.addEventListener('click', () => { if (errs.length === 0) { out.textContent = ''; laps.textContent = ''; } begin(); });
      stopb.addEventListener('pointerdown', (ev) => { ev.preventDefault(); hit(); });
      const kd = (ev) => { if (ev.code === 'Space' && !ev.repeat) { ev.preventDefault(); if (mode === 'run') hit(); } };
      document.addEventListener('keydown', kd);
      K.setCur({ root, stop() { cancelAnimationFrame(raf); document.removeEventListener('keydown', kd); }, pause() { if (mode === 'run') { cancelAnimationFrame(raf); mode = 'idle'; clock.textContent = '멈췄어요'; errs = []; go.textContent = '처음부터'; go.hidden = false; stopb.disabled = true; df.lock(false); } } });
    };
  }
  add('seconds', 'sense', '초 감각', '시계가 사라진 뒤 정확한 시각에 멈추기. 난이도: 쉬움 3초 · 보통 10초 · 어려움 30초. 3판', '짧은 시간은 "하나, 둘, 셋"을 일정하게, 긴 시간은 5초씩 덩어리로 나눠 세세요.', [700, 850, 950], seconds('초 감각', [3, 10, 30], [1.2, 0.7, 0.35]), (b) => `최고 ${b.score}점 (평균 오차 ${b.avgErr == null ? '-' : b.avgErr}ms)`, { diff: true });

  /* =========================================================
   * 반응: 소리 · 초록만 · 화살표 — 5번 평균(ms), 낮을수록 좋아요
   * ========================================================= */
  function reaction(title, kind) {
    return function game() {
      const id = LIST.find((g) => g.name === title).id; const R = 5;
      const helps = {
        snd: '삑 소리가 나는 순간 <b>스페이스</b>(또는 아래 버튼)를 누르세요. 화면은 보지 않아도 돼요 (소리 나요)',
        gono: '판이 <b>초록</b>이 되면 누르세요. <b>빨강</b>이면 누르지 마세요 (눌렀다면 +0.3초 벌점)',
        arrow: '나온 <b>화살표 방향</b>의 키(← ↑ ↓ →)나 버튼을 누르세요. 틀리면 +0.3초 벌점',
      };
      const root = shell(title, frame(`
        <p class="mg-help">${helps[kind]}. ${R}번 평균 (ms)</p>
        <div class="mg-pad" data-v="pad" style="font-size:3rem">${kind === 'snd' ? '🔊' : '…'}</div>
        <div class="mg-laps" data-v="laps"></div>
        ${kind === 'arrow' ? '<div class="mg-opts4" data-v="dirs">' + ['←', '↑', '↓', '→'].map((a, i) => `<button data-d="${i}" disabled>${a}</button>`).join('') + '</div>' : '<div class="row mg-opts"><button class="btn" data-mg="hit" disabled>누르기</button></div>'}
        <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button></div>`, id));
      const pad = $(root, '[data-v="pad"]'); const go = $(root, '[data-mg="go"]'); const out = $(root, '.mg-out'); const laps = $(root, '[data-v="laps"]'); const hitb = $(root, '[data-mg="hit"]'); const dirs = root.querySelectorAll('[data-d]');
      let times = []; let state = 'idle'; let t0 = 0; let tm = 0; let want = 0; let penalty = 0; let isGo = true;
      const ARROWS = ['←', '↑', '↓', '→']; const KEYS = ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'];
      const enable = (on) => { if (hitb) hitb.disabled = !on; dirs.forEach((d) => { d.disabled = !on; }); };
      function round() {
        state = 'wait'; penalty = 0; enable(true); pad.style.background = ''; pad.textContent = kind === 'snd' ? '🔊' : '…'; pad.dataset.state = '';
        tm = setTimeout(fire, 1400 + Math.random() * 2600);
      }
      function fire() {
        if (kind === 'snd') { const a = audio(); if (a) { tone(0, 880, 0.25); } state = 'go'; t0 = performance.now(); return; }
        if (kind === 'gono') {
          isGo = Math.random() < 0.7; pad.style.background = isGo ? 'var(--ok)' : 'var(--ng)'; pad.textContent = isGo ? '지금!' : '멈춰';
          if (isGo) { state = 'go'; t0 = performance.now(); } else { state = 'nogo'; tm = setTimeout(() => { if (state === 'nogo') round(); }, 1200); }
          return;
        }
        want = ri(4); pad.textContent = ARROWS[want]; state = 'go'; t0 = performance.now();
      }
      function done(ms) {
        state = 'idle'; times.push(ms); enable(false);
        pad.textContent = `${ms}ms`; laps.innerHTML = times.map((x, i) => `<span>${i + 1}번 <b>${x}ms</b></span>`).join('');
        if (times.length >= R) {
          const avg = Math.round(times.reduce((a, b) => a + b, 0) / R); out.innerHTML = `평균 <b>${avg}ms</b>${best(record(root, id, avg))}`; times = []; go.textContent = '다시 하기'; go.hidden = false;
        } else tm = setTimeout(round, 900);
      }
      function press(d) {
        if (state === 'wait') { clearTimeout(tm); pad.textContent = '너무 빨라요!'; tm = setTimeout(round, 900); state = 'idle'; return; }
        if (state === 'nogo') { clearTimeout(tm); penalty += 300; pad.textContent = '누르지 말라고 했어요 +0.3초'; tm = setTimeout(round, 900); state = 'idle'; return; }
        if (state !== 'go') return;
        if (kind === 'arrow' && d !== want) { penalty += 300; pad.textContent = '틀렸어요 +0.3초'; return; }
        done(Math.round(performance.now() - t0) + penalty);
      }
      pad.addEventListener('pointerdown', (ev) => { if (kind !== 'arrow') { ev.preventDefault(); press(); } });
      go.addEventListener('click', () => { times = []; out.textContent = ''; laps.textContent = ''; go.hidden = true; round(); });
      if (hitb) hitb.addEventListener('pointerdown', (ev) => { ev.preventDefault(); press(); });
      dirs.forEach((b) => b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); press(Number(b.dataset.d)); }));
      const kd = (ev) => {
        if (ev.repeat) return;
        if (kind === 'arrow') { const i = KEYS.indexOf(ev.code); if (i >= 0) { ev.preventDefault(); press(i); } } else if (ev.code === 'Space') { ev.preventDefault(); press(); }
      };
      document.addEventListener('keydown', kd);
      K.setCur({ root, stop() { clearTimeout(tm); document.removeEventListener('keydown', kd); }, pause() { if (state !== 'idle' || times.length) { clearTimeout(tm); state = 'idle'; times = []; enable(false); pad.textContent = '멈췄어요'; go.textContent = '처음부터'; go.hidden = false; } } });
    };
  }
  const lowFmt = (b) => `최고 평균 ${b.score}ms`;
  add('sndrt', 'reflex', '소리 반응', '삑 소리가 나는 순간 누르기. 5번 평균(ms)', '눈을 감고 소리에만 집중하면 더 빨라요. 이어폰을 쓰세요.', [450, 350, 280], reaction('소리 반응', 'snd'), lowFmt);
  add('gonogo', 'reflex', '초록에만 반응', '초록이면 누르고 빨강이면 참기. 5번 평균(ms)', '빨강일 땐 손가락을 아예 떼고 있다가 초록에서 누르세요.', [550, 450, 360], reaction('초록에만 반응', 'gono'), lowFmt);
  add('arrowrt', 'reflex', '화살표 반응', '나온 화살표 방향을 바로 누르기. 5번 평균(ms)', '네 손가락을 ← ↑ ↓ → 위에 올려 두면 이동 시간이 줄어요.', [650, 520, 420], reaction('화살표 반응', 'arrow'), lowFmt);

  window.PACK_LIST = LIST; window.PACK_REF = REF; window.PACK_LOW = ['pairs', 'sndrt', 'gonogo', 'arrowrt'];
  window.PACK_API = { K, $, rnd, ri, pick, shuffle, frame, record, best, near, EM, pts, add, ch, seconds, typing, diffUI, LIST, REF };
})();
