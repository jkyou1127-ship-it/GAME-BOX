/* 미니게임 에디터: 리듬 채보를 직접 찍어 나만의 리듬 게임을 만들어요.
 * 만든 게임은 이 기기에 저장되고, 게임 목록의 "내가 만든 게임" 팩에 들어가요. 코드로 주고받을 수 있어요. */
(() => {
  const S = window.STAGE; const A = window.PACK_API; const RH = window.RHY; if (!S || !A || !RH) return;
  const KEY = 'moum.editor';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let st = { list: [], next: 0 };
  try { st = Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* 기본값 */ }
  if (!Array.isArray(st.list)) st.list = [];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* 무시 */ } };
  const idOf = (n) => `my${String.fromCharCode(97 + (Math.floor(n / 26) % 26))}${String.fromCharCode(97 + (n % 26))}`;
  const MAXG = 24;
  const REG = S.newPack('mine', '내가 만든 게임', '에디터 탭에서 직접 만든 리듬 게임이 모여요.', 0);
  const pack = (window.SHOP_PACKS || []).find((p) => p.id === 'mine');
  const LANEX = (l) => 20 + l * 80;
  /* 규칙 틀(템플릿): 리듬 말고도 과녁 · 피하기 · 순서 기억 · 반응 · 초 감각 게임을 숫자 몇 개로 만들어요 */
  const rnd = (a, b) => a + Math.random() * (b - a);
  const TPL = {
    target: { name: '과녁 누르기', icon: '🎯', desc: '나타나는 과녁을 눌러요. 놓치면 목숨이 줄어요.', p: [['크기', 1, 5, 3], ['사라지는 속도', 1, 5, 3], ['동시에 뜨는 수', 1, 3, 1], ['목숨', 1, 5, 3]], goals: (p) => [8 + p[2] * 2, 16 + p[2] * 4, 26 + p[2] * 6],
      mk: (p) => (a) => { const W = a.W; const H = a.H; let list = []; let sp = 0.6; let lives = p[3] || 3; let n = 0; const R = 44 - p[0] * 6; const life = 2.6 - p[1] * 0.38;
        const add = () => { list.push({ x: rnd(R + 10, W - R - 10), y: rnd(110, H - R - 10), t: 0 }); };
        return { update(dt) { sp -= dt; if (sp <= 0 && list.length < p[2]) { add(); sp = Math.max(0.25, 0.9 - n * 0.015); } list.forEach((o) => { o.t += dt; }); const miss = list.filter((o) => o.t > life); if (miss.length) { lives -= miss.length; a.beep(160, 0.15); list = list.filter((o) => o.t <= life); if (lives <= 0) a.end(); } },
          draw() { const c = a.c; c.fillStyle = '#fff'; c.font = '16px sans-serif'; c.fillText('♥'.repeat(Math.max(0, lives)), 14, 90); list.forEach((o) => { const k = 1 - o.t / life; c.fillStyle = '#e55'; c.beginPath(); c.arc(o.x, o.y, R, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(o.x, o.y, R * 0.66, 0, 7); c.fill(); c.fillStyle = '#e55'; c.beginPath(); c.arc(o.x, o.y, R * 0.33, 0, 7); c.fill(); c.strokeStyle = '#fc4'; c.lineWidth = 4; c.beginPath(); c.arc(o.x, o.y, R + 6, -1.57, -1.57 + 6.28 * k); c.stroke(); }); },
          down(pt) { const i = list.findIndex((o) => (o.x - pt.x) ** 2 + (o.y - pt.y) ** 2 < (R + 6) ** 2); if (i >= 0) { list.splice(i, 1); n++; a.set(n); a.beep(600 + n * 6, 0.04); } } }; } },
    dodge: { name: '피하기', icon: '☄️', desc: '손가락을 좌우로 끌어 떨어지는 블록을 피해요. 오래 살아남을수록 점수가 올라요.', p: [['떨어지는 속도', 1, 5, 3], ['블록 수', 1, 5, 3], ['내 크기', 1, 5, 3], ['목숨', 1, 5, 1]], goals: (p) => [10 + p[0], 20 + p[0] * 2, 35 + p[0] * 3],
      mk: (p) => (a) => { const W = a.W; const H = a.H; let x = W / 2; let t = 0; let sp = 0; let obs = []; let lives = p[3] || 1; let inv = 0; const half = 8 + p[2] * 3;
        return { update(dt) { t += dt; a.set(t); sp -= dt; if (sp <= 0) { const w = rnd(26, 60); obs.push({ x: rnd(0, W - w), y: -20, w, h: rnd(18, 34) }); sp = Math.max(0.15, (0.95 - p[1] * 0.12) - t * 0.006); } const v = 120 + p[0] * 55 + t * 3; obs.forEach((o) => { o.y += v * dt; }); obs = obs.filter((o) => o.y < H + 40); inv -= dt; for (const o of obs) { if (inv <= 0 && o.x < x + half && o.x + o.w > x - half && o.y + o.h > H - 60 - half && o.y < H - 60 + half) { lives--; inv = 1; a.beep(140, 0.12); if (lives <= 0) { a.end(); return; } } } },
          draw() { const c = a.c; c.fillStyle = '#c75'; obs.forEach((o) => c.fillRect(o.x, o.y, o.w, o.h)); c.fillStyle = '#fff'; c.font = '16px sans-serif'; c.fillText('♥'.repeat(Math.max(0, lives)), 14, 90); c.fillStyle = inv > 0 && Math.floor(inv * 10) % 2 ? '#fff' : '#4cf'; c.beginPath(); c.arc(x, H - 60, half, 0, 7); c.fill(); },
          down(pt) { x = Math.max(half, Math.min(W - half, pt.x)); }, move(pt) { x = Math.max(half, Math.min(W - half, pt.x)); } }; } },
    memory: { name: '순서 기억', icon: '🧠', desc: '4가지 색이 켜지는 순서를 기억해서 따라 눌러요. 한 판씩 길어져요.', p: [['보여 주는 속도', 1, 5, 3], ['한 번에 늘어나는 수', 1, 3, 1], ['목숨', 1, 5, 1]], goals: (p) => [4, 7, 10],
      mk: (p) => (a) => { const W = a.W; const COLS = ['#e55', '#4c6', '#48f', '#fc4']; const pad = (i) => ({ x: 30 + (i % 2) * 150, y: 150 + Math.floor(i / 2) * 150, w: 140, h: 140 }); let seq = []; let phase = 'show'; let idx = 0; let t = 0.8; let lit = -1; let inp = 0; let round = 0; let lives = p[2] || 1; const gap = 0.9 - p[0] * 0.13;
        const grow = () => { for (let k = 0; k < p[1]; k++) seq.push(Math.floor(Math.random() * 4)); idx = 0; phase = 'show'; t = 0.8; lit = -1; };
        grow();
        return { update(dt) { if (phase === 'show') { t -= dt; if (t <= 0) { if (lit >= 0) { lit = -1; t = gap * 0.35; idx++; if (idx >= seq.length) { phase = 'in'; inp = 0; } } else { lit = seq[idx]; a.beep(300 + lit * 120, 0.2); t = gap; } } } else if (lit >= 0) { t -= dt; if (t <= 0) lit = -1; } },
          draw() { const c = a.c; for (let i = 0; i < 4; i++) { const r = pad(i); c.globalAlpha = lit === i ? 1 : 0.35; c.fillStyle = COLS[i]; c.fillRect(r.x, r.y, r.w, r.h); } c.globalAlpha = 1; c.fillStyle = '#fff'; c.font = '16px sans-serif'; c.textAlign = 'center'; c.fillText((phase === 'show' ? '잘 보세요  ' : '따라 눌러요  ') + '♥'.repeat(lives), W / 2, 110); c.textAlign = 'left'; void W; },
          down(pt) { if (phase !== 'in') return; for (let i = 0; i < 4; i++) { const r = pad(i); if (pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h) { lit = i; t = 0.15; a.beep(300 + i * 120, 0.12); if (seq[inp] !== i) { lives--; a.beep(140, 0.15); if (lives <= 0) { a.end(); return; } inp = 0; phase = 'show'; idx = 0; t = 0.8; lit = -1; return; } inp++; if (inp >= seq.length) { round++; a.set(round); grow(); } return; } } } }; } },
    react: { name: '반응 속도', icon: '⚡', desc: '화면이 초록으로 바뀌는 순간 눌러요. 빠를수록 점수가 높고, 너무 일찍 누르면 0점이에요.', p: [['기다리는 최대 시간(초)', 1, 6, 3], ['판 수', 3, 8, 5]], goals: (p) => [p[1] * 40, p[1] * 65, p[1] * 85],
      mk: (p) => (a) => { const W = a.W; const H = a.H; let state = 'wait'; let t = rnd(1, 1 + p[0]); let n = 0; let total = 0; let ms = 0; let info = '초록이 되면 눌러요';
        return { update(dt) { if (state === 'wait') { t -= dt; if (t <= 0) { state = 'go'; ms = 0; } } else if (state === 'go') ms += dt * 1000; else if (state === 'res') { t -= dt; if (t <= 0) { if (n >= p[1]) { a.end(); return; } state = 'wait'; t = rnd(1, 1 + p[0]); info = '초록이 되면 눌러요'; } } },
          draw() { const c = a.c; c.fillStyle = state === 'go' ? '#2a8f4a' : state === 'res' ? '#334' : '#7a2a2a'; c.fillRect(20, 120, W - 40, H - 200); c.fillStyle = '#fff'; c.font = '20px sans-serif'; c.textAlign = 'center'; c.fillText(state === 'go' ? '지금!' : info, W / 2, H / 2 + 20); c.fillText(`${n}/${p[1]}`, W / 2, 110); c.textAlign = 'left'; },
          down() { if (state === 'wait') { n++; info = '너무 일찍! 0점'; state = 'res'; t = 1; a.beep(150, 0.2); } else if (state === 'go') { n++; const pts = Math.max(0, Math.round(100 - ms / 8)); total += pts; a.set(total); info = `${Math.round(ms)}ms → ${pts}점`; state = 'res'; t = 1; a.beep(700, 0.06); } } }; } },
    timing: { name: '초 감각', icon: '⏱️', desc: '숫자가 사라진 뒤에도 속으로 세어 목표 시간에 맞춰 눌러요. 3번 시도해요.', p: [['목표 시간(초)', 2, 10, 5], ['숫자가 보이는 시간(초)', 0, 3, 1]], goals: (p) => [90, 170, 250],
      mk: (p) => (a) => { const W = a.W; let ph = 'ready'; let t = 0; let n = 0; let total = 0; let info = '눌러서 시작해요'; const tg = p[0];
        return { update(dt) { if (ph === 'run') t += dt; },
          draw() { const c = a.c; c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '22px sans-serif'; c.fillText(`목표 ${tg}초`, W / 2, 150); c.font = '48px sans-serif'; c.fillText(ph === 'run' ? (t < p[1] ? t.toFixed(1) : '?') : '-.-', W / 2, 260); c.font = '16px sans-serif'; c.fillText(info, W / 2, 330); c.fillText(`${n}/3`, W / 2, 110); c.textAlign = 'left'; },
          down() { if (ph === 'ready') { ph = 'run'; t = 0; info = '목표 시간에 다시 눌러요'; a.beep(500, 0.05); } else { const e = Math.abs(t - tg); const pts = Math.max(0, Math.round(100 - e * 60)); total += pts; n++; a.set(total); info = `${t.toFixed(2)}초 · 오차 ${e.toFixed(2)}초 → ${pts}점`; ph = 'ready'; a.beep(800, 0.08); if (n >= 3) setTimeout(() => a.end(), 900); } } }; } },
  };
  const TKINDS = Object.keys(TPL);
  const defP = (k) => TPL[k].p.map((x) => x[3]);

  const clean = (g) => {
    if (!g || typeof g !== 'object') return null;
    if (TPL[g.kind]) { const p = TPL[g.kind].p.map((d, i) => { const v = Math.round(Number(g.p && g.p[i])); return v >= d[1] && v <= d[2] ? v : d[3]; }); return { id: g.id, kind: g.kind, name: String(g.name || TPL[g.kind].name).slice(0, 20), p }; }
    const bpm = Math.round(Number(g.bpm)); const steps = Math.round(Number(g.steps));
    if (!(bpm >= 60 && bpm <= 220) || ![32, 64, 96, 128].includes(steps)) return null;
    const seen = new Set(); const notes = [];
    (Array.isArray(g.notes) ? g.notes : []).forEach((n) => { const s = Math.round(Number(n && n[0])); const l = Math.round(Number(n && n[1])); if (s >= 0 && s < steps && l >= 0 && l < 4 && !seen.has(`${s},${l}`)) { seen.add(`${s},${l}`); notes.push([s, l]); } });
    notes.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const lv = Math.round(Number(g.lives)); return { id: g.id, name: String(g.name || '내 리듬 게임').slice(0, 20), bpm, steps, notes, lives: lv >= 1 && lv <= 9 ? lv : 5 };
  };
  const cfgOf = (g) => { const unit = 60 / g.bpm / 2; return { lives: g.lives || 5, bpm: g.bpm, n: g.notes.length, lead: 1.3, sched: () => g.notes.map(([s, l]) => ({ t: 1.2 + s * unit, lane: l, f: [392, 466, 523, 659][l] })), help: 'D F J K 또는 레인을 눌러요', key: (k) => { const l = 'dfjk'.indexOf(String(k).toLowerCase()); return l >= 0 ? { x: LANEX(l) + 40, y: 400 } : null; }, bg: (c) => { for (let l = 0; l < 4; l++) { c.fillStyle = l % 2 ? '#1d2230' : '#232a3a'; c.fillRect(LANEX(l), 90, 78, 330); } c.strokeStyle = '#fc4'; c.lineWidth = 3; c.beginPath(); c.moveTo(20, 400); c.lineTo(340, 400); c.stroke(); }, draw: (c, n, k) => { const y = 400 - 310 * Math.max(-0.1, k); c.fillStyle = ['#e55', '#4c6', '#48f', '#fc4'][n.lane]; c.fillRect(LANEX(n.lane) + 6, y - 9, 66, 18); }, hit: (p, n) => Math.floor((p.x - 20) / 80) === n.lane }; };
  const goalsOf = (g) => { const m = g.notes.length * 3; return [Math.max(3, Math.round(m * 0.35)), Math.max(5, Math.round(m * 0.65)), Math.max(7, Math.round(m * 0.9))]; };
  const reg = (g) => {
    const i = A.LIST.findIndex((x) => x.id === g.id); if (i >= 0) A.LIST.splice(i, 1);
    if (pack) pack.games = pack.games.filter((x) => x !== g.id);
    if (g.kind) { REG([[g.id, g.name, `내가 만든 ${TPL[g.kind].name} 게임`, TPL[g.kind].desc, TPL[g.kind].goals(g.p), TPL[g.kind].mk(g.p), g.kind === 'dodge' ? 'reflex' : g.kind === 'memory' ? 'memory' : g.kind === 'timing' ? 'sense' : 'reflex']]); return; }
    REG([[g.id, g.name, `내가 만든 리듬 게임 (BPM ${g.bpm} · 노트 ${g.notes.length}개)`, '직접 찍은 채보예요. 에디터 탭에서 고칠 수 있어요.', goalsOf(g), RH.gen(cfgOf(g)), 'rhythm']]);
  };
  st.list = st.list.map(clean).filter(Boolean).slice(0, MAXG).map((g, i) => (g.id ? g : { ...g, id: idOf(st.next + i) }));
  st.list.forEach(reg);
  const changed = () => { save(); window.dispatchEvent(new Event('editor-change')); };

  /* 에디터 화면 */
  let cur = null; // { g, isNew }
  const rowHtml = (g, s) => { const beat = s % 2 === 0; const bar = s % 8 === 0; return `<div class="ed-row ${bar ? 'bar' : beat ? 'beat' : ''}"><span class="ed-n">${s + 1}</span>${[0, 1, 2, 3].map((l) => `<button type="button" class="ed-cell l${l} ${g.notes.some((n) => n[0] === s && n[1] === l) ? 'on' : ''}" data-ed="cell" data-s="${s}" data-l="${l}" aria-label="${s + 1}번째 ${l + 1}레인"></button>`).join('')}</div>`; };
  function screen() {
    let el = document.getElementById('edScreen');
    if (!cur) { if (el) el.remove(); document.body.classList.remove('md-open'); return; }
    if (!el) { el = document.createElement('div'); el.id = 'edScreen'; el.className = 'mdscreen ed'; el.setAttribute('role', 'dialog'); document.body.append(el); document.body.classList.add('md-open'); el.addEventListener('click', onClick); el.addEventListener('input', onInput); }
    const g = cur.g;
    if (g.kind) { const T = TPL[g.kind]; el.innerHTML = `<div class="md-head"><b>${T.icon} ${T.name} 만들기</b><button class="btn sm ghost" data-ed="close">✕ 닫기</button></div><div class="md-body"><div class="ed-bar"><label>이름 <input id="edName" maxlength="20" value="${esc(g.name)}"></label></div><p class="muted small">${T.desc}</p>${T.p.map((d, i) => `<label class="ed-sl">${d[0]} <b id="edPv${i}">${g.p[i]}</b><input type="range" class="edP" data-i="${i}" min="${d[1]}" max="${d[2]}" value="${g.p[i]}"></label>`).join('')}<div class="ed-actions"><button class="btn" data-ed="test">시험 플레이</button><button class="btn primary" data-ed="save">저장</button></div></div>`; return; }
    el.innerHTML = `<div class="md-head"><b>리듬 게임 만들기</b><button class="btn sm ghost" data-ed="close">✕ 닫기</button></div>
      <div class="md-body"><div class="ed-bar"><label>이름 <input id="edName" maxlength="20" value="${esc(g.name)}"></label><label>BPM <input id="edBpm" type="number" min="60" max="220" value="${g.bpm}"></label><label>목숨 <input id="edLives" type="number" min="1" max="9" value="${g.lives || 5}" style="width:52px"></label><label>길이 <select id="edSteps">${[32, 64, 96, 128].map((n) => `<option value="${n}" ${n === g.steps ? 'selected' : ''}>${n}칸</option>`).join('')}</select></label></div>
      <p class="muted small">칸을 눌러 노트를 찍어요 (아래가 곡의 시작, 위로 갈수록 뒤예요). 두 칸이 한 박이에요. 지금 노트 <b id="edCount">${g.notes.length}</b>개</p>
      <div class="ed-actions"><button class="btn" data-ed="test">시험 플레이</button><button class="btn" data-ed="clear">모두 지우기</button><button class="btn primary" data-ed="save">저장</button></div>
      <div class="ed-grid" id="edGrid">${Array.from({ length: g.steps }, (_, i) => rowHtml(g, g.steps - 1 - i)).join('')}</div></div>`;
    const grid = document.getElementById('edGrid'); if (grid) grid.scrollTop = grid.scrollHeight;
  }
  function readMeta() { if (!cur) return; if (cur.g.kind) { const n = document.getElementById('edName'); if (n) cur.g.name = n.value.trim() || TPL[cur.g.kind].name; document.querySelectorAll('.edP').forEach((r) => { const i = Number(r.dataset.i); cur.g.p[i] = Number(r.value); const v = document.getElementById('edPv' + i); if (v) v.textContent = r.value; }); return; } const n = document.getElementById('edName'); const b = document.getElementById('edBpm'); const s = document.getElementById('edSteps'); if (n) cur.g.name = n.value.trim() || '내 리듬 게임'; const lv = document.getElementById('edLives'); if (lv) cur.g.lives = Math.max(1, Math.min(9, Math.round(Number(lv.value)) || 5)); if (b) cur.g.bpm = Math.max(60, Math.min(220, Math.round(Number(b.value)) || 100)); if (s) { const v = Number(s.value); if (v !== cur.g.steps) { cur.g.steps = v; cur.g.notes = cur.g.notes.filter((x) => x[0] < v); screen(); } } }
  function onInput() { readMeta(); }
  function onClick(ev) {
    const b = ev.target.closest('[data-ed]'); if (!b || !cur) return; const a = b.dataset.ed; readMeta();
    if (a === 'cell') { const s = Number(b.dataset.s); const l = Number(b.dataset.l); const i = cur.g.notes.findIndex((n) => n[0] === s && n[1] === l); if (i >= 0) cur.g.notes.splice(i, 1); else cur.g.notes.push([s, l]); b.classList.toggle('on'); const c = document.getElementById('edCount'); if (c) c.textContent = cur.g.notes.length; return; }
    if (a === 'close') { cur = null; screen(); return; }
    if (a === 'clear') { cur.g.notes = []; screen(); return; }
    if (a === 'test') { const g = clean({ ...cur.g, id: 'mytest' }); if (!g || (!g.kind && g.notes.length < 4)) { toast('노트를 4개 이상 찍어 주세요'); return; } reg(g); const ti = A.LIST.findIndex((x) => x.id === 'mytest'); if (ti >= 0) A.LIST.splice(ti, 1); if (pack) pack.games = pack.games.filter((x) => x !== 'mytest'); MiniGames.open('mytest'); return; }
    if (a === 'save') { const g = clean(cur.g); if (!g || (!g.kind && g.notes.length < 4)) { toast('노트를 4개 이상 찍어 주세요'); return; } if (cur.isNew) { if (st.list.length >= MAXG) { toast(`최대 ${MAXG}개까지 만들 수 있어요`); return; } g.id = idOf(st.next++); st.list.push(g); } else { g.id = cur.g.id; st.list = st.list.map((x) => (x.id === g.id ? g : x)); } reg(g); cur = null; screen(); changed(); toast('저장했어요! 게임 목록의 "내가 만든 게임"에서 해 볼 수 있어요'); }
  }
  const toast = (m) => { if (window.__toast) window.__toast(m); else { const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.append(t); setTimeout(() => t.remove(), 2600); } };
  // 시험 플레이용 임시 게임이 목록에 남지 않게 정리해요
  window.addEventListener('editor-change', () => { const i = A.LIST.findIndex((x) => x.id === 'mytest'); if (i >= 0) A.LIST.splice(i, 1); });
  const encode = (g) => `GBX1:${btoa(unescape(encodeURIComponent(JSON.stringify(g.kind ? { kind: g.kind, name: g.name, p: g.p } : { name: g.name, bpm: g.bpm, steps: g.steps, notes: g.notes, lives: g.lives }))))}`;
  const decode = (txt) => { try { const t = String(txt).trim(); if (!t.startsWith('GBX1:')) return null; return clean(JSON.parse(decodeURIComponent(escape(atob(t.slice(5)))))); } catch (e) { return null; } };

  window.EDITOR = {
    list: () => st.list,
    html() {
      if (!(window.Shop && window.Shop.owned('editor'))) return `<div class="view-head"><h1>에디터</h1></div><section class="panel"><p>미니게임 에디터는 <b>미니게임 에디터</b>(🪙 10)를 사면 열려요. 리듬 채보와 과녁 · 피하기 · 순서 기억 · 반응 · 초 감각 틀로 나만의 게임을 만들고 목숨도 정할 수 있어요.</p>${st.list.length ? `<p class="muted small">이미 만든 게임 ${st.list.length}개는 게임 목록의 "내가 만든 게임"에서 그대로 할 수 있어요.</p>` : ''}<button class="btn primary" data-act="go-shop">상점으로 가기</button></section>`;
      const rows = st.list.map((g) => `<div class="ed-item"><div><b>${esc(g.name)}</b><span class="muted small"> · ${g.kind ? TPL[g.kind].icon + ' ' + TPL[g.kind].name : `BPM ${g.bpm} · 노트 ${g.notes.length}개`}</span></div><div class="ed-btns"><button class="btn sm" data-act="ed-play" data-id="${g.id}">플레이</button><button class="btn sm ghost" data-act="ed-edit" data-id="${g.id}">고치기</button><button class="btn sm ghost" data-act="ed-code" data-id="${g.id}">코드 복사</button><button class="btn sm ghost" data-act="ed-del" data-id="${g.id}">삭제</button></div></div>`).join('');
      return `<div class="view-head"><h1>에디터</h1></div><section class="panel"><p class="muted small">직접 게임을 만들어요. 리듬 채보 외에 과녁 · 피하기 · 순서 기억 · 반응 · 초 감각 틀도 있어요 (숫자만 고르면 돼요). 리듬은 4개 레인에 노트를 찍으면 바로 플레이할 수 있고, 만든 게임은 게임 목록의 "내가 만든 게임"에 들어가요. 코드로 친구와 주고받을 수 있어요 (이 기기에만 저장돼요).</p><button class="btn primary" data-act="ed-new">🎵 새 리듬 게임 만들기</button> ${TKINDS.map((k) => `<button class="btn" data-act="ed-new" data-kind="${k}">${TPL[k].icon} ${TPL[k].name}</button>`).join(' ')}
        <h4 class="sub">내가 만든 게임 <span class="muted small">${st.list.length} / ${MAXG}</span></h4>${rows || '<p class="muted small">아직 없어요. 위 버튼으로 만들어 보세요.</p>'}
        <h4 class="sub">코드로 가져오기</h4><textarea id="edCode" rows="3" placeholder="GBX1:..." style="width:100%"></textarea><button class="btn" data-act="ed-import">가져오기</button></section>`;
    },
    act(name, d) {
      if ((name === 'ed-new' || name === 'ed-import' || name === 'ed-edit') && !(window.Shop && window.Shop.owned('editor'))) { toast('에디터(10코인)를 사면 에디터를 쓸 수 있어요'); return; }
      if (name === 'ed-new') { if (d.kind && TPL[d.kind]) { cur = { g: { kind: d.kind, name: TPL[d.kind].name, p: defP(d.kind) }, isNew: true }; screen(); return; } cur = { g: { name: '내 리듬 게임', bpm: 100, steps: 64, notes: [] }, isNew: true }; screen(); return; }
      const g = st.list.find((x) => x.id === d.id);
      if (name === 'ed-play' && g) { MiniGames.open(g.id); return; }
      if (name === 'ed-edit' && g) { cur = { g: JSON.parse(JSON.stringify(g)), isNew: false }; screen(); return; }
      if (name === 'ed-del' && g) { if (!confirm(`"${g.name}" 을(를) 삭제할까요?`)) return; st.list = st.list.filter((x) => x.id !== g.id); const i = A.LIST.findIndex((x) => x.id === g.id); if (i >= 0) A.LIST.splice(i, 1); if (pack) pack.games = pack.games.filter((x) => x !== g.id); changed(); return; }
      if (name === 'ed-code' && g) { const code = encode(g); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(() => toast('코드를 복사했어요'), () => window.prompt('코드를 복사하세요', code)); else window.prompt('코드를 복사하세요', code); return; }
      if (name === 'ed-import') { const el = document.getElementById('edCode'); const g2 = decode(el ? el.value : ''); if (!g2 || (!g2.kind && g2.notes.length < 4)) { toast('코드가 올바르지 않아요'); return; } if (st.list.length >= MAXG) { toast(`최대 ${MAXG}개까지 만들 수 있어요`); return; } g2.id = idOf(st.next++); st.list.push(g2); reg(g2); changed(); toast('가져왔어요'); }
    },
  };
})();
