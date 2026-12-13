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
  const clean = (g) => {
    if (!g || typeof g !== 'object') return null;
    const bpm = Math.round(Number(g.bpm)); const steps = Math.round(Number(g.steps));
    if (!(bpm >= 60 && bpm <= 220) || ![32, 64, 96, 128].includes(steps)) return null;
    const seen = new Set(); const notes = [];
    (Array.isArray(g.notes) ? g.notes : []).forEach((n) => { const s = Math.round(Number(n && n[0])); const l = Math.round(Number(n && n[1])); if (s >= 0 && s < steps && l >= 0 && l < 4 && !seen.has(`${s},${l}`)) { seen.add(`${s},${l}`); notes.push([s, l]); } });
    notes.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    return { id: g.id, name: String(g.name || '내 리듬 게임').slice(0, 20), bpm, steps, notes };
  };
  const cfgOf = (g) => { const unit = 60 / g.bpm / 2; return { bpm: g.bpm, n: g.notes.length, lead: 1.3, sched: () => g.notes.map(([s, l]) => ({ t: 1.2 + s * unit, lane: l, f: [392, 466, 523, 659][l] })), help: 'D F J K 또는 레인을 눌러요', key: (k) => { const l = 'dfjk'.indexOf(String(k).toLowerCase()); return l >= 0 ? { x: LANEX(l) + 40, y: 400 } : null; }, bg: (c) => { for (let l = 0; l < 4; l++) { c.fillStyle = l % 2 ? '#1d2230' : '#232a3a'; c.fillRect(LANEX(l), 90, 78, 330); } c.strokeStyle = '#fc4'; c.lineWidth = 3; c.beginPath(); c.moveTo(20, 400); c.lineTo(340, 400); c.stroke(); }, draw: (c, n, k) => { const y = 400 - 310 * Math.max(-0.1, k); c.fillStyle = ['#e55', '#4c6', '#48f', '#fc4'][n.lane]; c.fillRect(LANEX(n.lane) + 6, y - 9, 66, 18); }, hit: (p, n) => Math.floor((p.x - 20) / 80) === n.lane }; };
  const goalsOf = (g) => { const m = g.notes.length * 3; return [Math.max(3, Math.round(m * 0.35)), Math.max(5, Math.round(m * 0.65)), Math.max(7, Math.round(m * 0.9))]; };
  const reg = (g) => {
    const i = A.LIST.findIndex((x) => x.id === g.id); if (i >= 0) A.LIST.splice(i, 1);
    if (pack) pack.games = pack.games.filter((x) => x !== g.id);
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
    el.innerHTML = `<div class="md-head"><b>리듬 게임 만들기</b><button class="btn sm ghost" data-ed="close">✕ 닫기</button></div>
      <div class="md-body"><div class="ed-bar"><label>이름 <input id="edName" maxlength="20" value="${esc(g.name)}"></label><label>BPM <input id="edBpm" type="number" min="60" max="220" value="${g.bpm}"></label><label>길이 <select id="edSteps">${[32, 64, 96, 128].map((n) => `<option value="${n}" ${n === g.steps ? 'selected' : ''}>${n}칸</option>`).join('')}</select></label></div>
      <p class="muted small">칸을 눌러 노트를 찍어요 (아래가 곡의 시작, 위로 갈수록 뒤예요). 두 칸이 한 박이에요. 지금 노트 <b id="edCount">${g.notes.length}</b>개</p>
      <div class="ed-actions"><button class="btn" data-ed="test">시험 플레이</button><button class="btn" data-ed="clear">모두 지우기</button><button class="btn primary" data-ed="save">저장</button></div>
      <div class="ed-grid" id="edGrid">${Array.from({ length: g.steps }, (_, i) => rowHtml(g, g.steps - 1 - i)).join('')}</div></div>`;
    const grid = document.getElementById('edGrid'); if (grid) grid.scrollTop = grid.scrollHeight;
  }
  function readMeta() { if (!cur) return; const n = document.getElementById('edName'); const b = document.getElementById('edBpm'); const s = document.getElementById('edSteps'); if (n) cur.g.name = n.value.trim() || '내 리듬 게임'; if (b) cur.g.bpm = Math.max(60, Math.min(220, Math.round(Number(b.value)) || 100)); if (s) { const v = Number(s.value); if (v !== cur.g.steps) { cur.g.steps = v; cur.g.notes = cur.g.notes.filter((x) => x[0] < v); screen(); } } }
  function onInput() { readMeta(); }
  function onClick(ev) {
    const b = ev.target.closest('[data-ed]'); if (!b || !cur) return; const a = b.dataset.ed; readMeta();
    if (a === 'cell') { const s = Number(b.dataset.s); const l = Number(b.dataset.l); const i = cur.g.notes.findIndex((n) => n[0] === s && n[1] === l); if (i >= 0) cur.g.notes.splice(i, 1); else cur.g.notes.push([s, l]); b.classList.toggle('on'); const c = document.getElementById('edCount'); if (c) c.textContent = cur.g.notes.length; return; }
    if (a === 'close') { cur = null; screen(); return; }
    if (a === 'clear') { cur.g.notes = []; screen(); return; }
    if (a === 'test') { const g = clean({ ...cur.g, id: 'mytest' }); if (!g || g.notes.length < 4) { toast('노트를 4개 이상 찍어 주세요'); return; } reg(g); const ti = A.LIST.findIndex((x) => x.id === 'mytest'); if (ti >= 0) A.LIST.splice(ti, 1); if (pack) pack.games = pack.games.filter((x) => x !== 'mytest'); MiniGames.open('mytest'); return; }
    if (a === 'save') { const g = clean(cur.g); if (!g || g.notes.length < 4) { toast('노트를 4개 이상 찍어 주세요'); return; } if (cur.isNew) { if (st.list.length >= MAXG) { toast(`최대 ${MAXG}개까지 만들 수 있어요`); return; } g.id = idOf(st.next++); st.list.push(g); } else { g.id = cur.g.id; st.list = st.list.map((x) => (x.id === g.id ? g : x)); } reg(g); cur = null; screen(); changed(); toast('저장했어요! 게임 목록의 "내가 만든 게임"에서 해 볼 수 있어요'); }
  }
  const toast = (m) => { if (window.__toast) window.__toast(m); else { const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.append(t); setTimeout(() => t.remove(), 2600); } };
  // 시험 플레이용 임시 게임이 목록에 남지 않게 정리해요
  window.addEventListener('editor-change', () => { const i = A.LIST.findIndex((x) => x.id === 'mytest'); if (i >= 0) A.LIST.splice(i, 1); });
  const encode = (g) => `GBX1:${btoa(unescape(encodeURIComponent(JSON.stringify({ name: g.name, bpm: g.bpm, steps: g.steps, notes: g.notes }))))}`;
  const decode = (txt) => { try { const t = String(txt).trim(); if (!t.startsWith('GBX1:')) return null; return clean(JSON.parse(decodeURIComponent(escape(atob(t.slice(5)))))); } catch (e) { return null; } };

  window.EDITOR = {
    html() {
      const rows = st.list.map((g) => `<div class="ed-item"><div><b>${esc(g.name)}</b><span class="muted small"> · BPM ${g.bpm} · 노트 ${g.notes.length}개</span></div><div class="ed-btns"><button class="btn sm" data-act="ed-play" data-id="${g.id}">플레이</button><button class="btn sm ghost" data-act="ed-edit" data-id="${g.id}">고치기</button><button class="btn sm ghost" data-act="ed-code" data-id="${g.id}">코드 복사</button><button class="btn sm ghost" data-act="ed-del" data-id="${g.id}">삭제</button></div></div>`).join('');
      return `<div class="view-head"><h1>에디터</h1></div><section class="panel"><p class="muted small">직접 리듬 게임을 만들어요. 4개 레인에 노트를 찍으면 바로 플레이할 수 있고, 만든 게임은 게임 목록의 "내가 만든 게임"에 들어가요. 코드로 친구와 주고받을 수 있어요 (이 기기에만 저장돼요).</p><button class="btn primary" data-act="ed-new">새 리듬 게임 만들기</button>
        <h4 class="sub">내가 만든 게임 <span class="muted small">${st.list.length} / ${MAXG}</span></h4>${rows || '<p class="muted small">아직 없어요. 위 버튼으로 만들어 보세요.</p>'}
        <h4 class="sub">코드로 가져오기</h4><textarea id="edCode" rows="3" placeholder="GBX1:..." style="width:100%"></textarea><button class="btn" data-act="ed-import">가져오기</button></section>`;
    },
    act(name, d) {
      if (name === 'ed-new') { cur = { g: { name: '내 리듬 게임', bpm: 100, steps: 64, notes: [] }, isNew: true }; screen(); return; }
      const g = st.list.find((x) => x.id === d.id);
      if (name === 'ed-play' && g) { MiniGames.open(g.id); return; }
      if (name === 'ed-edit' && g) { cur = { g: JSON.parse(JSON.stringify(g)), isNew: false }; screen(); return; }
      if (name === 'ed-del' && g) { if (!confirm(`"${g.name}" 을(를) 삭제할까요?`)) return; st.list = st.list.filter((x) => x.id !== g.id); const i = A.LIST.findIndex((x) => x.id === g.id); if (i >= 0) A.LIST.splice(i, 1); if (pack) pack.games = pack.games.filter((x) => x !== g.id); changed(); return; }
      if (name === 'ed-code' && g) { const code = encode(g); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(() => toast('코드를 복사했어요'), () => window.prompt('코드를 복사하세요', code)); else window.prompt('코드를 복사하세요', code); return; }
      if (name === 'ed-import') { const el = document.getElementById('edCode'); const g2 = decode(el ? el.value : ''); if (!g2 || g2.notes.length < 4) { toast('코드가 올바르지 않아요'); return; } if (st.list.length >= MAXG) { toast(`최대 ${MAXG}개까지 만들 수 있어요`); return; } g2.id = idOf(st.next++); st.list.push(g2); reg(g2); changed(); toast('가져왔어요'); }
    },
  };
})();
