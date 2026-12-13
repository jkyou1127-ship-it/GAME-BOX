/* GAME BOX 리듬 팩 (리듬 게임 10종).
 * 레인 노트 7종(2·3·4·6키, 계단, 동시치기, 고속) + 박자 감각 3종(박자 유지 · 엇박 치기 · 템포 연타).
 * 점수는 모두 0~100점 (높을수록 좋음). 틀은 js/pack.js 의 PACK_API 를 쓴다.
 */
(() => {
  const A = window.PACK_API; if (!A) return;
  const { K, $, ri, shuffle, frame, record, best, add } = A;
  const { shell, tone } = K;
  const dev = { r: true, m: true, pc: true };
  const PTS = (b) => `최고 ${b.score}점`;
  const KEYSETS = { 2: ['f', 'j'], 3: ['d', 'f', 'j'], 4: ['d', 'f', 'j', 'k'], 5: ['s', 'd', 'f', 'j', 'k'], 6: ['s', 'd', 'f', 'j', 'k', 'l'], 8: ['a', 's', 'd', 'f', 'j', 'k', 'l', ';'] };
  const J = [['PERFECT', 45, 100, 'p'], ['GREAT', 90, 70, 'g'], ['GOOD', 140, 40, 'o']];

  /* ---------------- 레인 노트: 위에서 내려오는 노트를 판정선에서 친다 ---------------- */
  function lanes(id, title, n, make, fall, help) {
    return function game() {
      const keys = KEYSETS[n];
      const root = shell(title, frame(`
        <p class="mg-help">${help} 키보드 <b>${keys.map((k) => k.toUpperCase()).join(' ')}</b> 또는 아래 버튼을 눌러요. 판정선에 닿는 순간이 PERFECT.</p>
        <div class="rl-stage" style="--n:${n}">${keys.map((k, i) => `<div class="rl-lane" data-l="${i}"></div>`).join('')}<div class="rl-line"></div></div>
        <div class="rl-pads" style="--n:${n}">${keys.map((k, i) => `<button type="button" data-l="${i}">${k.toUpperCase()}</button>`).join('')}</div>
        <div class="mg-tapstat"><span><b data-v="j">-</b></span><span>콤보 <b data-v="c">0</b></span></div>
        <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button></div>`, id));
      const stage = $(root, '.rl-stage'); const go = $(root, '[data-mg="go"]'); const out = $(root, '.mg-out');
      const jv = $(root, '[data-v="j"]'); const cv = $(root, '[data-v="c"]');
      let notes = []; let t0 = 0; let raf = 0; let sum = 0; let combo = 0; let done = 0; let running = false;
      const stop = () => { running = false; cancelAnimationFrame(raf); };
      function judged(note, label, pts, cls) {
        note.done = true; note.el.remove(); sum += pts; done++;
        combo = pts > 0 ? combo + 1 : 0; cv.textContent = combo; jv.textContent = label; jv.className = `j-${cls}`;
        if (done >= notes.length) finish();
      }
      function finish() {
        stop(); const score = Math.round(sum / notes.length);
        out.innerHTML = `<b>${score}점</b>${best(record(root, id, score))}`; go.textContent = '다시 하기'; go.hidden = false;
      }
      function frameLoop() {
        const now = performance.now() - t0; const h = stage.clientHeight; const line = h - 6;
        for (const nt of notes) {
          if (nt.done) continue;
          const y = (now - (nt.t - fall)) / fall;
          nt.el.style.transform = `translateY(${Math.round(y * line - 14)}px)`;
          if (now - nt.t > 150) judged(nt, 'MISS', 0, 'm');
        }
        if (running) raf = requestAnimationFrame(frameLoop);
      }
      function press(l) {
        if (!running) return;
        const now = performance.now() - t0; let b = null; let bd = 1e9;
        for (const nt of notes) { if (nt.done || nt.l !== l) continue; const d = Math.abs(now - nt.t); if (d < bd) { bd = d; b = nt; } }
        const pad = root.querySelector(`.rl-pads [data-l="${l}"]`); if (pad) { pad.classList.add('hit'); setTimeout(() => pad.classList.remove('hit'), 70); }
        tone(0, 700, 0.05);
        if (!b || bd > 160) return;
        const hit = J.find((x) => bd <= x[1]);
        if (hit) judged(b, hit[0], hit[2], hit[3]); else judged(b, 'MISS', 0, 'm');
      }
      const kd = (ev) => { if (ev.repeat) return; const i = keys.indexOf(ev.key.toLowerCase()); if (i >= 0) { ev.preventDefault(); press(i); } };
      document.addEventListener('keydown', kd);
      root.querySelectorAll('.rl-pads button').forEach((b) => b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); press(Number(b.dataset.l)); }));
      go.addEventListener('click', () => {
        stop(); K.audio(); stage.querySelectorAll('.rl-note').forEach((e) => e.remove());
        notes = make().map((x) => { const el = document.createElement('i'); el.className = 'rl-note'; stage.children[x.l].appendChild(el); return { ...x, el, done: false }; });
        sum = 0; combo = 0; done = 0; cv.textContent = 0; jv.textContent = '-'; out.textContent = ''; go.hidden = true;
        t0 = performance.now() + 900; running = true; raf = requestAnimationFrame(frameLoop);
      });
      K.setCur({ root, stop() { stop(); document.removeEventListener('keydown', kd); }, pause() { if (running) { stop(); notes.forEach((x) => x.el.remove()); out.textContent = '멈췄어요'; go.textContent = '처음부터'; go.hidden = false; } } });
    };
  }
  const seq = (n, count, gap, f) => { const o = []; for (let i = 0; i < count; i++) { for (const l of f(i)) o.push({ t: 1000 + i * gap, l }); } return o; };
  const rnd = (n) => ri(n);
  const REFL = [55, 72, 86];
  add('rkeyfour', 'rhythm', '4키 노트', '4개 레인에서 내려오는 노트를 판정선에서 치기 (D F J K)', '손가락마다 레인 하나씩 맡으세요. 노트를 보기보다 판정선 근처를 보면 정확해요.', REFL,
    lanes('rkeyfour', '4키 노트', 4, () => seq(4, 28, 400, () => [rnd(4)]), 1100, '4개 레인 노트 28개.'), PTS, dev);
  add('rkeytwo', 'rhythm', '2키 노트', '2개 레인 노트 치기 (F J). 입문용', '검지 둘로 번갈아 치면 편해요.', [65, 80, 92],
    lanes('rkeytwo', '2키 노트', 2, () => seq(2, 24, 420, () => [rnd(2)]), 1100, '2개 레인 노트 24개.'), PTS, dev);
  add('rkeythree', 'rhythm', '3키 노트', '3개 레인 노트 치기 (D F J)', '가운데(F)를 기준으로 좌우를 외우세요.', REFL,
    lanes('rkeythree', '3키 노트', 3, () => seq(3, 26, 400, () => [rnd(3)]), 1100, '3개 레인 노트 26개.'), PTS, dev);
  add('rkeysix', 'rhythm', '6키 노트', '6개 레인 노트 치기 (S D F J K L). 양손을 다 써요', '왼손 SDF, 오른손 JKL로 나눠 맡으세요.', [45, 62, 78],
    lanes('rkeysix', '6키 노트', 6, () => seq(6, 30, 380, () => [rnd(6)]), 1100, '6개 레인 노트 30개.'), PTS, dev);
  add('rstair', 'rhythm', '계단 노트', '1-2-3-4-3-2-1 계단 패턴 따라 치기 (D F J K)', '손가락을 순서대로 굴리듯이 치면 돼요. 방향이 바뀌는 곳을 조심!', REFL,
    lanes('rstair', '계단 노트', 4, () => { const p = [0, 1, 2, 3, 2, 1]; const s = ri(6); return seq(4, 30, 340, (i) => [p[(i + s) % 6]]); }, 1000, '계단처럼 이어지는 노트 30개.'), PTS, dev);
  add('rchord', 'rhythm', '동시 노트', '두 레인이 동시에 내려오는 노트 치기 (D F J K)', '두 손가락을 동시에 내리세요. 하나씩 치면 둘째가 늦어요.', [50, 66, 80],
    lanes('rchord', '동시 노트', 4, () => seq(4, 18, 520, () => (Math.random() < 0.65 ? shuffle([0, 1, 2, 3]).slice(0, 2) : [rnd(4)])), 1150, '동시에 내려오는 노트도 있어요. 18묶음.'), PTS, dev);
  add('rfast', 'rhythm', '고속 노트', '아주 빠르게 쏟아지는 노트 치기 (D F J K)', '속도가 빨라서 눈이 아니라 리듬으로 쳐야 해요.', [45, 62, 78],
    lanes('rfast', '고속 노트', 4, () => seq(4, 40, 240, () => [rnd(4)]), 650, '빠르게 내려오는 노트 40개.'), PTS, dev);

  /* ---------------- 박자 감각 3종 ---------------- */
  /** 정해진 박에 치는 게임들의 설정: 소리 나는 박(beats)과 쳐야 할 때(expect) 를 ms 로 돌려준다 */
  const GEN = {
    every2: (iv) => ({ beats: Array.from({ length: 16 }, (_, k) => [k * iv, k % 4 === 0]), expect: [2, 4, 6, 8, 10, 12, 14].map((k) => k * iv) }),
    every3: (iv) => ({ beats: Array.from({ length: 16 }, (_, k) => [k * iv, k % 3 === 0]), expect: [3, 6, 9, 12].map((k) => k * iv) }),
    every4: (iv) => ({ beats: Array.from({ length: 17 }, (_, k) => [k * iv, k % 4 === 0]), expect: [4, 8, 12, 16].map((k) => k * iv) }),
    rest: (iv) => ({ beats: [0, 1, 2, 3, 5, 6, 8, 9, 11, 12].map((k) => [k * iv, k % 4 === 0]), expect: [4, 7, 10].map((k) => k * iv) }),
  };
  function timing(id, title, kind, help, rng) {
    return function game() {
      const R = 3;
      const root = shell(title, frame(`
        <p class="mg-help">${help} ${R}판 평균 점수예요. 화면을 누르거나 <b>스페이스</b>로 쳐요.</p>
        <div class="mg-round small muted" data-v="round">-</div>
        <div class="mg-lamp"></div>
        <button class="mg-tap" data-state="idle"><b>시작 (소리 나요)</b></button>
        <div class="mg-laps"></div>
        <div class="row mg-opts"><span></span></div>`, id));
      const btn = $(root, '.mg-tap'); const label = $(btn, 'b'); const lamp = $(root, '.mg-lamp'); const out = $(root, '.mg-out'); const laps = $(root, '.mg-laps');
      let expectList = []; let round = 0; let scores = []; let timers = []; let taps = []; let st = 'idle'; let s0 = 0; let iv = 500; let need = 0; let bpm = 100; let endT = 0;
      const later = (fn, ms) => timers.push(setTimeout(fn, ms));
      const clr = () => { timers.forEach(clearTimeout); timers = []; };
      const pulse = () => { lamp.classList.remove('on'); void lamp.offsetWidth; lamp.classList.add('on'); };
      const beep = (ms, hi) => { K.click(ms / 1000, hi ? 'high' : 'mid'); later(pulse, ms); };
      function start() {
        round++; $(root, '[data-v="round"]').textContent = `${round} / ${R}`; out.textContent = '';
        bpm = rng ? rng[0] + ri(rng[1] - rng[0] + 1) : kind === 'tempo' ? 70 + ri(81) : 80 + ri(51); iv = 60000 / bpm; taps = []; st = 'run';
        const lead = 600;
        if (kind === 'keep') { for (let k = 0; k < 4; k++) beep(lead + k * iv, k === 0); s0 = lead + 4 * iv; need = 8; label.textContent = `${bpm} BPM 듣는 중…`; later(() => { label.textContent = '이어서 치세요!'; }, s0 - iv / 2); }
        else if (GEN[kind]) { const c = GEN[kind](iv); c.beats.forEach(([ms, hi]) => beep(lead + ms, hi)); expectList = c.expect.map((x) => lead + x); need = expectList.length; s0 = 0; label.textContent = '박을 세며 맞는 박에 치세요'; }
        else if (kind === 'off') { for (let k = 0; k < 8; k++) beep(lead + k * iv, k % 4 === 0); s0 = lead + 1.5 * iv; need = 6; label.textContent = '박과 박 사이를 치세요'; }
        else { s0 = 0; need = 13; label.textContent = `${bpm} BPM으로 치세요`; }
        const base = performance.now(); const exp = kind === 'tempo' ? 20000 : GEN[kind] ? expectList[need - 1] + iv : s0 + (need + 1) * iv;
        endT = base; later(grade, exp + 400); K.setT && 0; st = 'run'; t0 = base;
      }
      let t0 = 0;
      function press() {
        if (st === 'idle' || st === 'done') { K.audio(); round = 0; scores = []; laps.innerHTML = ''; start(); return; }
        if (st === 'next') { clr(); start(); return; }
        if (st !== 'run') return;
        const now = performance.now(); if (kind === 'tempo' && !taps.length) label.textContent = '치는 중…';
        taps.push(now - t0); btn.classList.remove('hit'); void btn.offsetWidth; btn.classList.add('hit'); tone(0, 520, 0.04);
        if (taps.length >= need) { clr(); later(grade, 120); }
      }
      function grade() {
        if (st !== 'run') return; st = 'next'; clr();
        const cap = iv / 2; const errs = [];
        if (kind === 'keep') { for (let j = 0; j < need; j++) { const t = taps[j]; if (t == null) errs.push(cap); else errs.push(Math.min(cap, j === 0 ? Math.abs(t - s0) : Math.abs(t - taps[j - 1] - iv))); } }
        else if (kind === 'tempo') { for (let j = 1; j < need; j++) { const t = taps[j]; if (t == null) errs.push(cap); else errs.push(Math.min(cap, Math.abs(t - taps[j - 1] - iv))); } }
        else { const used = new Set(); for (let j = 0; j < need; j++) { const w = GEN[kind] ? expectList[j] : s0 + j * iv; let bi = -1; let bd = Infinity; taps.forEach((t, i) => { if (!used.has(i) && Math.abs(t - w) < bd) { bd = Math.abs(t - w); bi = i; } }); if (bi >= 0 && bd < cap) { used.add(bi); errs.push(bd); } else errs.push(cap); } }
        const avg = errs.reduce((a, b) => a + b, 0) / errs.length; const sc = Math.max(0, Math.round(100 * (1 - avg / cap)));
        scores.push(sc); laps.innerHTML = scores.map((x, k) => `<span>${k + 1}판 <b>${x}</b></span>`).join('');
        out.innerHTML = `${sc}점 · 평균 ${Math.round(avg)}ms 어긋남`;
        if (round < R) { label.textContent = '다음 판'; return; }
        const total = Math.round(scores.reduce((a, b) => a + b, 0) / R);
        out.innerHTML = `평균 <b>${total}점</b>${best(record(root, id, total))}`; st = 'done'; label.textContent = '다시 하기';
      }
      const kd = (ev) => { if (ev.key === ' ' && !ev.repeat) { ev.preventDefault(); press(); } };
      document.addEventListener('keydown', kd);
      btn.addEventListener('pointerdown', (ev) => { ev.preventDefault(); press(); });
      K.setCur({ root, stop() { clr(); document.removeEventListener('keydown', kd); }, pause() { if (st === 'run') { clr(); st = 'done'; round = 0; scores = []; label.textContent = '처음부터'; out.textContent = '멈췄어요'; } } });
    };
  }
  add('rkeep', 'rhythm', '박자 유지', '박자 4번을 듣고 소리 없이 같은 속도로 8번 이어 치기', '입으로 "하나 둘 셋 넷"을 세며 이어 가세요.', [50, 68, 82],
    timing('rkeep', '박자 유지', 'keep', '박자 4번을 듣고, 그다음부터는 소리 없이 같은 속도로 8번 이어 쳐요.'), PTS, dev);
  add('roff', 'rhythm', '엇박 치기', '소리와 소리 사이(엇박)를 정확히 치기', '소리가 날 때가 아니라 "그 사이"예요. 발로 박을 세면서 손은 반 박 뒤에!', [45, 62, 78],
    timing('roff', '엇박 치기', 'off', '박자 소리 사이사이, 정확히 한가운데를 쳐요. 소리와 같이 치면 안 돼요.'), PTS, { ...dev, pc: false, x: 'pc' });
  add('rtempo', 'rhythm', '템포 연타', '주어진 BPM 숫자대로 일정하게 13번 치기', 'BPM 60은 1초에 한 번, 120은 0.5초에 한 번이에요. 일정함이 점수예요.', [50, 68, 82],
    timing('rtempo', '템포 연타', 'tempo', '화면에 나온 BPM 속도로 일정하게 13번 쳐요. 시작 박자는 소리 없이 스스로 잡아요.'), PTS, dev);
  window.RHYTHM_API = { lanes, timing, seq, dev, PTS, REFL };
})();
