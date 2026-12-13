/* GAME BOX 게임 팩 2 (오리지널 50종 더).
 * 4지선다 러시 33 · 순서 터치 5 · 기억(무엇이 없었을까) 4 · 타자 5 · 초 감각 3.
 * 틀(ch · typing · seconds)은 js/pack.js 가 window.PACK_API 로 내놓는다.
 */
(() => {
  const A = window.PACK_API; if (!A) return;
  const { K, $, ri, pick, shuffle, frame, record, best, near, add, ch, seconds, LIST } = A;
  const { shell } = K;
  const bt = (id) => K.bestText(id);
  const PTS = (b) => `최고 ${b.score}점`;
  const uniq = (a) => [...new Set(a)];
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const DAYS = ['월', '화', '수', '목', '금', '토', '일'];

  /* ---------------- 4지선다 러시 33 ---------------- */
  const HHMM = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  const FP = [[1, 2, 50], [1, 4, 25], [3, 4, 75], [1, 5, 20], [2, 5, 40], [3, 5, 60], [4, 5, 80], [1, 10, 10], [3, 10, 30], [7, 10, 70], [9, 10, 90], [1, 8, 12.5], [3, 8, 37.5], [5, 8, 62.5]];
  const POLY = [['삼각형', 3], ['사각형', 4], ['오각형', 5], ['육각형', 6], ['칠각형', 7], ['팔각형', 8], ['구각형', 9], ['십각형', 10]];
  const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const ANT = [['크다', '작다'], ['높다', '낮다'], ['길다', '짧다'], ['많다', '적다'], ['빠르다', '느리다'], ['무겁다', '가볍다'], ['뜨겁다', '차갑다'], ['밝다', '어둡다'], ['넓다', '좁다'], ['두껍다', '얇다'], ['깊다', '얕다'], ['이기다', '지다'], ['열다', '닫다'], ['오르다', '내리다'], ['웃다', '울다'], ['강하다', '약하다'], ['쉽다', '어렵다'], ['새롭다', '낡다']];
  ch('antonym', 'brain', '반대말 찾기', '낱말의 반대말 고르기. 30초', '쓰임이 반대인 짝을 떠올려 보세요.', '반대말을 고르세요.',
    () => { const [x, y] = pick(ANT); const flip = ri(2); const q = flip ? y : x; const a = flip ? x : y; const pool = ANT.flat().filter((t) => t !== q && t !== a); return { q: `"${q}"의 반대말`, a, w: shuffle(pool).slice(0, 3) }; }, [10, 18, 26]);
  const CAP = [['대한민국', '서울'], ['일본', '도쿄'], ['중국', '베이징'], ['프랑스', '파리'], ['영국', '런던'], ['독일', '베를린'], ['이탈리아', '로마'], ['스페인', '마드리드'], ['미국', '워싱턴 D.C.'], ['캐나다', '오타와'], ['호주', '캔버라'], ['이집트', '카이로'], ['러시아', '모스크바'], ['인도', '뉴델리'], ['태국', '방콕'], ['브라질', '브라질리아']];

  /* ---------------- 순서 터치 5: 정해진 순서대로 모두 누르기, 빠를수록 좋아요 ---------------- */
  function ordertap(title, seq, cols, help) {
    return function game() {
      const id = LIST.find((g) => g.name === title).id;
      const root = shell(title, frame(`
        <p class="mg-help">${help} 모두 누르는 데 걸린 시간 (빠를수록 좋아요)</p>
        <div class="mg-tapstat"><span>다음 <b data-v="n">${seq[0]}</b></span><span><b data-v="t">0.0</b>초</span></div>
        <div class="mg-grid5 mg-ot" style="grid-template-columns:repeat(${cols},1fr);width:min(100%,${cols * 62}px)"></div>
        <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button></div>`, id));
      const grid = $(root, '.mg-ot'); const go = $(root, '[data-mg="go"]'); const out = $(root, '.mg-out'); const v = (k) => $(root, `[data-v="${k}"]`);
      let next = 0; let t0 = 0; let iv = 0; let running = false;
      function stop(done) {
        running = false; clearInterval(iv); grid.querySelectorAll('button').forEach((b) => { b.disabled = true; });
        if (done) { const ms = Math.round(performance.now() - t0); out.innerHTML = `<b>${(ms / 1000).toFixed(2)}초</b>${best(record(root, id, ms))}`; }
        go.textContent = done ? '다시 하기' : '처음부터'; go.hidden = false;
      }
      grid.addEventListener('pointerdown', (ev) => {
        const b = ev.target.closest('[data-k]'); if (!b || !running || b.disabled) return; ev.preventDefault();
        if (b.dataset.k === String(seq[next])) { b.classList.add('ok'); b.disabled = true; next++; if (next >= seq.length) { stop(true); return; } v('n').textContent = String(seq[next]); }
        else { b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 250); }
      });
      go.addEventListener('click', () => {
        next = 0; v('n').textContent = String(seq[0]); out.textContent = ''; go.hidden = true; running = true;
        grid.innerHTML = shuffle(seq).map((s) => `<button data-k="${s}">${s}</button>`).join(''); t0 = performance.now();
        iv = setInterval(() => { v('t').textContent = ((performance.now() - t0) / 1000).toFixed(1); }, 100);
      });
      K.setCur({ root, stop() { clearInterval(iv); }, pause() { if (running) stop(false); } });
    };
  }
  const OT = (id, name, desc, tip, ref, seq, cols, help) => add(id, 'sense', name, desc, tip, ref, ordertap(name, seq, cols, help), (b) => `최고 ${(b.score / 1000).toFixed(2)}초`, { m: true, pc: true });
  const range = (a, b, step = 1) => { const o = []; for (let i = a; (step > 0 ? i <= b : i >= b); i += step) o.push(i); return o; };
  OT('revsch', '거꾸로 숫자 터치', '25부터 1까지 거꾸로 차례로 누르기. 빠를수록 좋아요', '25, 24, 23 … 다음 숫자를 미리 눈으로 찾아 두세요.', [90000, 60000, 40000], range(25, 1, -1), 5, '섞인 숫자를 <b>25 → 1</b> 순서로 누르세요.');
  OT('oddsch', '홀수만 터치', '1부터 49까지 홀수를 차례로 누르기. 빠를수록 좋아요', '홀수는 2씩 커져요. 다음 수를 계산해서 찾으세요.', [90000, 60000, 40000], range(1, 49, 2), 5, '섞인 홀수를 <b>1, 3, 5 … 49</b> 순서로 누르세요.');
  OT('alphsch', '알파벳 터치', 'A부터 Y까지 알파벳 순서로 누르기. 빠를수록 좋아요', '알파벳 순서를 머릿속에 펼쳐 두면 다음 글자를 바로 찾아요.', [90000, 60000, 40000], 'ABCDEFGHIJKLMNOPQRSTUVWXY'.split(''), 5, '섞인 알파벳을 <b>A → Y</b> 순서로 누르세요.');
  OT('minisch', '미니 숫자 터치', '1부터 9까지 3×3 판에서 차례로 누르기. 빠를수록 좋아요', '작은 판이라 한 번에 시선을 고정하고 하세요.', [20000, 12000, 8000], range(1, 9), 3, '섞인 숫자를 <b>1 → 9</b> 순서로 누르세요.');
  OT('hansch', '자음 순서 터치', 'ㄱ부터 ㅎ까지 자음 순서로 누르기. 빠를수록 좋아요', 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ — 노래처럼 외워 두세요.', [60000, 40000, 28000], 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'.split(''), 4, '섞인 자음을 <b>ㄱ → ㅎ</b> 순서로 누르세요.');

  /* ---------------- 기억 4: 보여 준 것 중 "나오지 않은 것" 찾기. 8판 ---------------- */
  function recall(title, make, help) {
    return function game() {
      const id = LIST.find((g) => g.name === title).id; const R = 8;
      const root = shell(title, frame(`
        <p class="mg-help">${help} ${R}판 중 맞힌 수. 한 번 보여 주고 사라져요.</p>
        <div class="mg-tapstat"><span><b data-v="r">0</b> / ${R}판</span><span>맞힘 <b data-v="n">0</b></span></div>
        <div class="mg-letter mg-qs" data-v="disp" style="font-size:1.7rem;line-height:1.5;min-height:3em">?</div>
        <div class="mg-opts4 mg-ans">${[0, 1, 2, 3].map((i) => `<button data-i="${i}" disabled>${i + 1}</button>`).join('')}</div>
        <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button></div>`, id));
      const disp = $(root, '[data-v="disp"]'); const go = $(root, '[data-mg="go"]'); const out = $(root, '.mg-out'); const btns = [...root.querySelectorAll('.mg-ans button')]; const v = (k) => $(root, `[data-v="${k}"]`);
      let round = 0; let ok = 0; let ans = ''; let opts = []; let tm = 0; let phase = 'idle';
      function next() {
        if (round >= R) { finish(); return; }
        const p = make(4 + Math.floor(round / 3)); ans = String(p.a); opts = shuffle(uniq([String(p.a), ...p.w.map(String)]).slice(0, 4));
        phase = 'show'; btns.forEach((b) => { b.disabled = true; b.textContent = '·'; }); disp.innerHTML = p.show; v('r').textContent = String(round + 1);
        tm = setTimeout(() => { phase = 'ask'; disp.textContent = p.q; btns.forEach((b, i) => { b.hidden = i >= opts.length; b.textContent = opts[i] === undefined ? '' : opts[i]; b.disabled = false; }); }, 1500 + p.n * 450);
      }
      function choose(i) {
        if (phase !== 'ask' || opts[i] === undefined) return; phase = 'wait';
        if (opts[i] === ans) { ok++; v('n').textContent = String(ok); disp.textContent = '⭕'; } else disp.textContent = `❌ 정답: ${ans}`;
        btns.forEach((b) => { b.disabled = true; }); round++; tm = setTimeout(next, 900);
      }
      function finish() { phase = 'idle'; disp.textContent = '끝!'; out.innerHTML = `<b>${ok} / ${R}</b>${best(record(root, id, ok))}`; go.textContent = '다시 하기'; go.hidden = false; }
      go.addEventListener('click', () => { round = 0; ok = 0; v('n').textContent = '0'; out.textContent = ''; go.hidden = true; next(); });
      $(root, '.mg-ans').addEventListener('pointerdown', (ev) => { const b = ev.target.closest('[data-i]'); if (b && !b.disabled) { ev.preventDefault(); choose(Number(b.dataset.i)); } });
      const kd = (ev) => { const i = ['1', '2', '3', '4'].indexOf(ev.key); if (i >= 0 && !ev.repeat) { ev.preventDefault(); choose(i); } };
      document.addEventListener('keydown', kd);
      K.setCur({ root, stop() { clearTimeout(tm); document.removeEventListener('keydown', kd); }, pause() { if (phase !== 'idle') { clearTimeout(tm); phase = 'idle'; btns.forEach((b) => { b.disabled = true; }); disp.textContent = '멈췄어요'; go.textContent = '처음부터'; go.hidden = false; } } });
    };
  }
  /** pool 에서 n 개를 보여 주고, "나오지 않은 것" 하나 + 보여 준 것 3개를 보기로 */
  const missing = (pool, n, fmt = (x) => x) => { const s = shuffle(pool); const shown = s.slice(0, n); const not = s[n]; return { show: shown.map(fmt).join('  '), q: '나오지 않은 것은?', a: not, w: shuffle(shown).slice(0, 3), n }; };
  const RC = (id, name, desc, tip, mk, help) => add(id, 'memory', name, desc, tip, [3, 5, 7], recall(name, mk, help), (b) => `최고 ${b.score} / 8`, { m: true, pc: true });
  const NOUNS = ['사과', '기차', '가방', '구름', '피아노', '고래', '우산', '시계', '나무', '지도', '거울', '풍선', '연필', '컵', '의자', '열쇠', '모자', '별', '다리', '꽃'];
  RC('wordmem', '낱말 기억', '보여 준 낱말 중 나오지 않은 것 고르기. 8판', '낱말로 이야기를 만들어 외우세요 ("사과를 들고 기차를 탔다").', (n) => missing(NOUNS, n), '잠깐 보여 주는 낱말을 외운 뒤, <b>나오지 않은 낱말</b>을 고르세요.');
  RC('emojimem', '그림 기억', '보여 준 그림 중 나오지 않은 것 고르기. 8판', '그림을 위치 순서대로 훑어 외우세요.', (n) => missing(A.EM.concat(['🍉', '🚗', '🎈', '🌸', '🐟', '🎵']), n), '잠깐 보여 주는 그림을 외운 뒤, <b>나오지 않은 그림</b>을 고르세요.');
  RC('nummem', '숫자 기억 (없던 수)', '보여 준 수 중 나오지 않은 수 고르기. 8판', '두 자리 수를 짝지어 외우거나 합을 만들어 보세요.', (n) => { const p = Array.from({ length: 30 }, (_, i) => 10 + i * 3); return missing(p, n); }, '잠깐 보여 주는 숫자를 외운 뒤, <b>나오지 않은 숫자</b>를 고르세요.');
  const CL = [['빨강', '#e53935'], ['파랑', '#1e88e5'], ['노랑', '#f9a825'], ['초록', '#43a047'], ['보라', '#8e24aa'], ['주황', '#fb8c00'], ['분홍', '#ec407a'], ['하늘', '#29b6f6']];
  RC('colmem', '색 기억', '보여 준 색 중 나오지 않은 색 고르기. 8판', '색 이름을 순서대로 속으로 읽으세요.', (n) => { const s = shuffle(CL); const shown = s.slice(0, n); return { show: shown.map((c) => `<span style="color:${c[1]};font-size:2rem">■</span>`).join(' '), q: '나오지 않은 색은?', a: s[n][0], w: shuffle(shown).slice(0, 3).map((c) => c[0]), n }; }, '잠깐 보여 주는 색을 외운 뒤, <b>나오지 않은 색</b>의 이름을 고르세요.');

  /* ---------------- 타자 5 ---------------- */

  /* ---------------- 초 감각 3 ---------------- */
  const SF = (b) => `최고 ${b.score}점 (평균 오차 ${b.avgErr == null ? '-' : b.avgErr}ms)`;
  add('sectwo', 'sense', '2초 감각', '시계가 사라진 뒤 정확히 2초에 멈추기. 3판', '"하나, 둘"을 같은 간격으로 세세요.', [700, 850, 950], seconds('2초 감각', 2, 1.2), SF);
  add('secseven', 'sense', '7초 감각', '시계가 사라진 뒤 정확히 7초에 멈추기. 3판', '3초 + 4초로 나눠서 느껴 보세요.', [700, 850, 950], seconds('7초 감각', 7, 0.8), SF);
  add('secfifteen', 'sense', '15초 감각', '시계가 사라진 뒤 정확히 15초에 멈추기. 3판', '5초씩 세 덩어리로 나눠 세세요.', [700, 850, 950], seconds('15초 감각', 15, 0.5), SF);

  ['revsch', 'oddsch', 'alphsch', 'minisch', 'hansch'].forEach((id) => window.PACK_LOW.push(id));
})();
