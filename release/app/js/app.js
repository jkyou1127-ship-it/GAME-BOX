/* GAME BOX 화면: 게임 목록(미니게임) · 업데이트 로그 · 설정(포인터 · 앱 다운로드 · 업데이트) */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  /* ---------- 미니게임 목록 ----------
   * r: 리듬게임 관련이면 R 표식 · m: 모바일(터치) 권장이면 M 표식 */
  const MG_CATS = [['rhythm', '<i class="mg-r">R</i> 리듬 전용'], ['reflex', '<i class="mg-tag t-reflex">순발</i> 순발력'], ['sense', '<i class="mg-tag t-sense">감각</i> 감각'], ['brain', '<i class="mg-tag t-brain">두뇌</i> 두뇌'], ['memory', '<i class="mg-tag t-memory">기억</i> 기억']];
  const TAGS = { rhythm: ['리듬', ''], reflex: ['순발', 't-reflex'], sense: ['감각', 't-sense'], brain: ['두뇌', 't-brain'], memory: ['기억', 't-memory'] };
  const mgIn = (g, k) => (k === 'rhythm' ? !!g.r : !g.r && g.cat === k);
  const MG_LIST = [
    { id: 'copy', m: true, x: 'pc', cat: 'rhythm', r: true, name: '리듬 따라 치기', desc: '한 마디 리듬을 듣고 똑같이 치기. 5판, 갈수록 어려워져요 (소리 나요)' },
    { id: 'trill', pc: true, m: true, cat: 'rhythm', r: true, name: '트릴 연타 (10초)', desc: '왼쪽 · 오른쪽 번갈아 치기. 같은 쪽 두 번이면 콤보 끊김 (F · J)' },
    { id: 'hold', cat: 'rhythm', r: true, name: '롱노트 떼기', desc: '누르고 있다가 롱노트 끝이 판정선에 닿는 순간 떼기. 5개' },
    { id: 'speed', cat: 'rhythm', r: true, name: '하이스피드 맞추기', desc: '노트마다 내려오는 속도가 달라요. 판정선에 닿는 순간 치기. 10개' },
    { id: 'react', cat: 'reflex', name: '반응 속도', desc: '판이 초록으로 바뀌는 순간 누르기. 5번 평균(ms)' },
    { id: 'tap', cat: 'reflex', name: '마우스 연타 (10초)', desc: '10초 동안 최대한 많이 누르기. 초당 횟수(CPS)도 나와요' },
    { id: 'stop', cat: 'reflex', name: '타이밍 멈추기', desc: '왔다 갔다 하는 막대를 칸 안에서 멈추기. 맞힐수록 칸이 좁아지고 빨라져요' },
    { id: 'color', cat: 'reflex', name: '글자 색 맞히기', desc: '글자 뜻 말고 칠해진 색 고르기. 20문제, 틀리면 +1초' },
    { id: 'circle', m: true, cat: 'sense', name: '원 그리기', desc: '한 붓에 최대한 동그란 원 그리기. 얼마나 동그란지 %로' },
    { id: 'knob', pc: true, m: true, cat: 'sense', name: '막대 따라가기', desc: '좌우로 도망가는 목표에 15초 동안 막대 붙이기 (끌기 / ← →)' },
    { id: 'simon', m: true, cat: 'sense', name: '패턴 기억하기', desc: '소리와 함께 빛나는 4색 판 순서를 기억해서 그대로 누르기. 한 번 틀리면 끝, 갈수록 길어져요 (소리 나요)' },
    { id: 'pitch', cat: 'sense', name: '음높이 비교', desc: '두 소리 중 더 높은 쪽 고르기. 맞힐수록 차이가 작아져요 (소리 나요)' },
    /* 오리지널 (js/originals.js) */
    { id: 'bpm', m: true, x: 'pc', o: true, cat: 'rhythm', r: true, name: 'BPM 감 잡기', desc: '박자 8번을 듣고 같은 속도로 8번 두드리기. 3판 평균 (소리 나요)' },
    { id: 'flick', pc: true, o: true, m: true, cat: 'rhythm', r: true, name: '방향 플릭', desc: '화살표 방향으로 밀어 넘기기 (방향키). 20초, 맞힌 수 − 틀린 수' },
    { id: 'aim', o: true, m: true, cat: 'reflex', name: '에임 연습', desc: '나타나는 동그라미를 눌러 없애기. 1.1초 안에 못 누르면 사라져요. 20초' },
    { id: 'dodge', pc: true, o: true, m: true, cat: 'reflex', name: '블록 피하기', desc: '떨어지는 블록을 피해 오래 버티기. 갈수록 빨라져요 (← → · 끌기)' },
    { id: 'keys', o: true, cat: 'reflex', name: '키 누르기', desc: '나온 글자 키 누르기 (A S D F J K L). 20초, 틀리면 맞힌 수가 1개 줄어요' },
    { id: 'schulte', o: true, m: true, cat: 'sense', name: '숫자 순서 터치', desc: '섞인 1~25 를 순서대로 최대한 빨리 누르기 (빠를수록 좋아요)' },
    { id: 'pmatch', o: true, cat: 'sense', name: '음 맞추기', desc: '들려준 음과 같은 높이를 슬라이더로 찾기. 5판 평균 (소리 나요)' },
    { id: 'ticks', o: true, cat: 'sense', name: '5초 감각', desc: '시계가 사라진 뒤에도 속으로 세다가 정확히 5.00초에 멈추기. 3판' },
    ...(window.PACK_LIST || []), // 게임 팩 50종 (js/pack.js)
  ];
  /* 기기 태그: 모바일 권장 M · PC 권장 PC · 둘 다 원활하면 CROSS */
  const devOf = (g) => ({ m: !!g.m, pc: g.pc !== undefined ? !!g.pc : !g.m });
  /* x: 'm' 이면 모바일에서 안 되는 게임(M 을 빨강으로), 'pc' 면 PC 에서 안 되는 게임(PC 를 빨강으로) */
  const devTag = (g) => {
    const d = devOf(g);
    if (g.x === 'm') return '<i class="mg-pc" title="PC 전용 (모바일에서는 안 돼요)">PC</i><i class="mg-m no" title="모바일에서는 안 돼요">M</i>';
    if (g.x === 'pc') return '<i class="mg-m" title="모바일 전용 (PC에서는 안 돼요)">M</i><i class="mg-pc no" title="PC에서는 안 돼요">PC</i>';
    return d.m && d.pc ? '<i class="mg-m" title="모바일 · PC 모두 원활">M</i>' : d.m ? '<i class="mg-m" title="모바일(터치) 권장">M</i>' : '<i class="mg-pc" title="PC(키보드 · 마우스) 권장">PC</i>';
  };
  /* 분류 표시: 리듬은 R 마크, 나머지는 글자 태그 */
  const catTag = (g) => { const t = TAGS[g.r ? 'rhythm' : g.cat]; return g.r ? '<i class="mg-r" title="리듬게임">R</i>' : `<i class="mg-tag ${t[1]}">${t[0]}</i>`; };
  const mgCard = (g) => `<button class="mg-card" data-act="mg-open" data-game="${g.id}"><b>${catTag(g)}${devTag(g)}${esc(g.name)}</b><span>${esc(g.desc)}</span><small>${esc(MiniGames.best(g.id))}</small></button>`;

  /* 웹앱 설치 (Chrome · Edge): 브라우저가 설치할 수 있다고 알려 주면 버튼을 보여 준다 */
  let installEvt = null;
  window.addEventListener('beforeinstallprompt', (ev) => { ev.preventDefault(); installEvt = ev; if (state.view === 'settings') render(); });
  window.addEventListener('appinstalled', () => { installEvt = null; toast('웹앱을 설치했어요'); render(); });
  const state = { view: 'games', cat: 'all', update: null, exeReady: null };
  const TABS = [['games', '게임'], ['modes', '모드'], ['editor', '에디터'], ['shop', '상점'], ['market', '장터'], ['wiki', '위키'], ['changelog', '업데이트 로그'], ['settings', '설정']];

  /* ---------- 화면 ---------- */
  /* 게임 고르기: 검색 · 분류/기기 필터 · 즐겨찾기(★) · 정렬. 칸을 눌러 시작, 별을 눌러 즐겨찾기 */
  const FAV_KEY = 'moum.favs';
  const favs = () => { try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); } catch (e) { return []; } };
  const setFav = (id) => { const f = favs(); const i = f.indexOf(id); if (i >= 0) f.splice(i, 1); else f.push(id); try { localStorage.setItem(FAV_KEY, JSON.stringify(f)); } catch (e) { /* 무시 */ } };
  const hasRec = (g) => !!(Store.data.minigames || {})[g.id];
  const LAYS = [['grid', '격자'], ['list', '목록'], ['card', '설명']];
  const layout = () => { try { return localStorage.getItem('moum.layout') || 'grid'; } catch (e) { return 'grid'; } };
  function mgItem(g, fav) {
    const h = mgItem0(g, fav); if (!isLocked(g)) return h;
    return h.replace(/class="(tile|rowi)/, 'class="$1 locked').replace('<b>', '<b>🔒 ');
  }
  function mgItem0(g, fav) {
    const lay = layout(); if (lay === 'grid') return mgTile(g, fav);
    const star = `<button class="tile-fav ${fav ? 'on' : ''}" data-act="fav" data-game="${g.id}" aria-label="즐겨찾기" aria-pressed="${fav}">${fav ? '★' : '☆'}</button>`;
    if (lay === 'list') return `<div class="rowi ${hasRec(g) ? 'played' : ''}"><button class="rowi-main" data-act="mg-open" data-game="${g.id}"><span class="rowi-tags">${catTag(g)}${devTag(g)}</span><b>${esc(g.name)}</b><small>${esc(MiniGames.best(g.id))}</small></button>${star}</div>`;
    return `<div class="tile big ${hasRec(g) ? 'played' : ''}"><button class="tile-main" data-act="mg-open" data-game="${g.id}"><span class="tile-top">${catTag(g)}${devTag(g)}</span><b>${esc(g.name)}</b><span class="tile-desc">${esc(g.desc)}</span><small>${esc(MiniGames.best(g.id))}</small></button>${star}</div>`;
  }
  const wrapCls = () => ({ grid: 'tiles', list: 'rows', card: 'tiles bigs' }[layout()]);
  function mgTile(g, fav) {
    return `<div class="tile ${hasRec(g) ? 'played' : ''}"><button class="tile-main" data-act="mg-open" data-game="${g.id}" title="${esc(g.desc)}">
        <span class="tile-top">${catTag(g)}${devTag(g)}</span>
        <b>${esc(g.name)}</b><small>${esc(MiniGames.best(g.id))}</small></button>
      <button class="tile-fav ${fav ? 'on' : ''}" data-act="fav" data-game="${g.id}" aria-label="즐겨찾기" aria-pressed="${fav}">${fav ? '★' : '☆'}</button></div>`;
  }
  /* 시리즈: 비슷한 게임을 묶어 보여 준다. 시리즈 값이 없는 옛 게임은 분류별 기본 시리즈 */
  const SER_DEF = { rhythm: '리듬 기본', reflex: '순발 기본', sense: '감각 기본', brain: '두뇌 · 말', memory: '기억 기본' };
  const serOf = (g) => g.series || SER_DEF[g.r ? 'rhythm' : g.cat] || '기타';
  const SHOW = 120;
  function seriesHome(ML) {
    const m = new Map();
    ML.forEach((g) => { const k = serOf(g); if (!m.has(k)) m.set(k, []); m.get(k).push(g); });
    const order = [...m.entries()].sort((a, b) => (a[1].length > 60) - (b[1].length > 60) || a[1].length - b[1].length);
    return `<div class="sers">${order.map(([k, ls]) => `<button class="ser-card" data-act="ser" data-ser="${esc(k)}"><b>${esc(k)}</b><span>${ls.length}종</span><small>${ls.filter(hasRec).length} / ${ls.length} 도전</small><em>${ls.slice(0, 3).map((g) => esc(g.name)).join(' · ')}</em></button>`).join('')}</div>`;
  }
  function viewGames() {
    const c = state.cat, q = (state.gq || '').trim().toLowerCase(), dev = state.dev || 'all', f = favs();
    const ML = state.packOnly ? MG_LIST.filter((g) => g.pack && window.Shop && Shop.owned(g.pack)) : MG_LIST;
    const cats = [['all', '전체'], ['fav', '★ 즐겨찾기'], ...MG_CATS];
    const inCat = (g, k) => (k === 'all' ? true : k === 'fav' ? f.includes(g.id) : mgIn(g, k));
    const chips = cats.map(([k, l]) => `<button class="${c === k ? 'on' : ''}" data-act="cat" data-cat="${k}">${l} <span>${ML.filter((g) => inCat(g, k)).length}</span></button>`).join('');
    const devs = [['all', '기기 전체'], ['m', 'M 모바일'], ['pc', 'PC']].map(([k, l]) => `<button class="${dev === k ? 'on' : ''}" data-act="dev" data-dev="${k}">${l}</button>`).join('');
    const okDev = (g) => { const d = devOf(g); return dev === 'all' || (dev === 'cross' ? d.m && d.pc : dev === 'm' ? d.m : d.pc); };
    const list = ML.filter((g) => (!state.ser || serOf(g) === state.ser) && inCat(g, c) && okDev(g) && (!q || (g.name + ' ' + g.desc + ' ' + TAGS[g.r ? 'rhythm' : g.cat][0]).toLowerCase().includes(q)));
    const sorted = state.sort === 'played' ? list.slice().sort((a, b) => hasRec(b) - hasRec(a)) : state.sort === 'new' ? list.slice().reverse() : list;
    const home = state.vm !== 'all' && !state.ser && c === 'all' && !q && dev === 'all' && !state.sort;
    const lim = state.lim || SHOW; const shown = sorted.slice(0, lim);
    const more = sorted.length > lim ? `<div class="row" style="justify-content:center"><button class="btn" data-act="more">더 보기 (${sorted.length - lim}종 남음)</button></div>` : '';
    const body = state.packOnly && !ML.length ? '<p class="muted">아직 산 추가팩이 없어요. 상점에서 팩을 사면 여기에 모여요.</p>' : home ? seriesHome(ML) : `<div class="${wrapCls()}">${shown.map((g) => mgItem(g, f.includes(g.id))).join('')}</div>${more}`;
    const played = MG_LIST.filter(hasRec).length;
    return `<div class="view-head"><h1>미니게임</h1><span class="muted small">${played} / ${MG_LIST.length} 도전함</span></div>
      <section class="panel">
        <div class="gbar"><input type="search" id="gameQ" placeholder="게임 검색 (이름 · 설명 · 분류)" value="${esc(state.gq || '')}">
          <div class="seg lay" role="group" aria-label="보기">${LAYS.map(([k, l]) => `<button class="${layout() === k ? 'on' : ''}" data-act="layout" data-lay="${k}">${l}</button>`).join('')}</div>
          <select id="gameSort" aria-label="정렬"><option value="" ${!state.sort ? 'selected' : ''}>분류별</option><option value="played" ${state.sort === 'played' ? 'selected' : ''}>해 본 것 먼저</option><option value="new" ${state.sort === 'new' ? 'selected' : ''}>최신 게임 먼저</option></select></div>
        <div class="row ser-bar">${state.ser ? `<button class="btn sm" data-act="ser-back">← 시리즈 목록</button><b>${esc(state.ser)}</b><span class="muted small">${sorted.length}종</span>` : ''}<div class="seg" role="group" aria-label="묶음"><button class="${state.vm !== 'all' ? 'on' : ''}" data-act="vm" data-vm="ser">시리즈로 보기</button><button class="${state.vm === 'all' ? 'on' : ''}" data-act="vm" data-vm="all">전체 보기</button></div><button class="btn sm ${state.packOnly ? 'primary' : ''}" data-act="pack-only" aria-pressed="${!!state.packOnly}">${state.packOnly ? '✓ 구매한 팩만 보는 중' : '구매한 팩만 보기'}</button></div>
        <div class="seg mg-cats chiprow" role="tablist">${chips}</div>
        <div class="seg chiprow">${devs}</div>
        ${sorted.length || home ? body : '<p class="muted">조건에 맞는 게임이 없어요</p>'}
        <p class="muted small">칸을 누르면 시작하고, ☆ 를 누르면 즐겨찾기에 담아요. 앞의 태그는 분류예요 · <i class="mg-m">M</i> 모바일(터치) 권장 · <i class="mg-pc">PC</i> PC(키보드 · 마우스) 권장 · <i class="mg-m no">M</i> 빨간 글씨는 그 기기에서 안 되는 게임이에요. 설명은 칸에 마우스를 올리거나 위키에서 볼 수 있어요. 최고 기록은 이 기기에 저장돼요.</p>
      </section>`;
  }

  /* ---------- 모드: 스테이지 · 미션 · 아케이드 ---------- */
  const gname = (id) => (MG_LIST.find((g) => g.id === id) || { name: id }).name;
  /* ---------- 모드 런처: 모드 목록만 보여 주고, 실제 진행은 따로 열리는 화면에서 해요 (미니게임과 같은 방식) ---------- */
  const MODE_BASE = [
    ['stage', '스테이지', '12단계를 차례로 깨요', () => `${Modes.st.stage} / ${Modes.STAGES.length} 클리어`],
    ['mission', '오늘의 미션', '매일 바뀌는 3가지 과제', () => `${Modes.st.missions.filter((x) => x.done).length} / 3 완료${Modes.st.streak ? ` · ${Modes.st.streak}일 연속` : ''}`],
    ['special', '특수 미션', '기믹이 있는 도전 3개', () => `${Modes.st.special.filter((x) => x.done).length} / 3 완료`],
    ['arcade', '아케이드', '랜덤 5판, 목숨 3개', () => `최고 ${Modes.st.arcadeBest}점`],
    ['survival', '서바이벌', '목숨 1개, 점점 어려워져요', () => `최고 ${Modes.st.survBest}판 연속`],
    ['boss', '보스전', '오늘의 보스 3판 (어려움)', () => `${Modes.st.bossWins}번 격파`],
    ['course', '리듬 코스', '리듬 5판 연속', () => `최고 ${Modes.st.courseBest}점`],
    ['timeattack', '타임 어택', '5분 안에 최대한 많이', () => `최고 ${Modes.st.taBest}개`],
  ];
  const modeList = () => MODE_BASE.map(([k, n, d, st]) => ({ k, n, d, st: st(), lock: false, run: false })).concat(Object.entries(Modes.RUNS).map(([k, c]) => ({ k, n: c.name, d: c.desc.split(/[.!] /)[0].replace(/[.!]$/, ''), st: `최고 ${(Modes.st.runBest || {})[k] || 0}점`, lock: !Modes.runOk(k), run: true, price: ((window.SHOP_PACKS || []).find((p) => p.id === c.req) || {}).price }))).concat((window.PACK_MODES || []).map((m) => ({ k: m.k, n: m.n, d: m.d, st: m.st(), lock: false, run: false, pm: true })));
  function viewModeHome() {
    Modes.ensureDay();
    const ls = modeList();
    const card = (x) => `<button class="mode-card ${x.lock ? 'locked' : ''}" data-act="mode-open" data-m="${x.k}"><b>${x.lock ? '🔒 ' : ''}${esc(x.n)}</b><span>${esc(x.d)}</span><small>${x.lock ? `상점 · 🪙 ${x.price || ''}` : esc(x.st)}</small></button>`;
    return `<div class="view-head"><h1>모드</h1><span class="muted small">${ls.length}개 · 누르면 따로 열려요</span></div>
      <section class="panel"><h4 class="sub">기본 모드</h4><div class="mode-grid">${ls.filter((x) => !x.run).map(card).join('')}</div>
      <h4 class="sub">도전 모드 <span class="muted small">🔒는 상점에서 코인으로 열어요</span></h4><div class="mode-grid">${ls.filter((x) => x.run).map(card).join('')}</div></section>`;
  }
  function renderModeScreen() {
    let el = document.getElementById('modeScreen');
    if (!state.mode) { if (el) el.remove(); if (document.body.classList.contains('md-open')) document.body.classList.remove('md-open'); return; }
    if (!el) { el = document.createElement('div'); el.id = 'modeScreen'; el.className = 'mdscreen'; el.setAttribute('role', 'dialog'); document.body.append(el); }
    const x = modeList().find((m) => m.k === state.mode); if (!x) { state.mode = null; return renderModeScreen(); }
    const html = viewModes(state.mode).replace(/<div class="view-head">.*?<\/div>/, '');
    el.dataset.mode = window.ModeHUD ? window.ModeHUD.key(state.mode) : state.mode; el.style.setProperty('--mc', window.ModeHUD ? window.ModeHUD.look(state.mode).c : '#888');
    el.innerHTML = `<div class="md-head"><b>${window.ModeHUD ? window.ModeHUD.look(state.mode).e + ' ' : ''}${esc(x.n)}</b><button class="btn sm ghost" data-act="mode-close">✕ 닫기</button></div><div class="md-body">${html}</div>`;
    if (!document.body.classList.contains('md-open')) document.body.classList.add('md-open');
  }
  function viewModes(mt) {
    Modes.ensureDay();
    const m = Modes.st, arc = Modes.arc;
    const stages = Modes.STAGES.map((x, i) => `<button class="stage ${i < m.stage ? 'clear' : i > m.stage ? 'lock' : ''}" data-act="stage" data-i="${i}"${i > m.stage ? ' disabled' : ''}><b>스테이지 ${i + 1}</b><span>${esc(gname(x.g))}</span><span>${Modes.TIER[x.tier]} · ${Modes.goalText(x.g, x.tier)}</span></button>`).join('');
    const ms = m.missions.map((x, i) => `<div class="mission ${x.done ? 'done' : ''}"><div><b>${esc(gname(x.g))}</b><br><span class="muted small">${Modes.TIER[x.tier]} · 목표 ${Modes.goalText(x.g, x.tier)}</span></div>${x.done ? '<span>완료 ✓</span>' : `<button class="btn sm primary" data-act="mission" data-i="${i}">도전</button>`}</div>`).join('');
    const sp = m.special.map((x) => { const gm = Modes.GIMMICKS[x.k];
      const prog = x.k === 'all3' ? `${x.seen.length}/3` : gm.need ? `${x.n || 0}/${gm.need}` : '';
      return `<div class="mission ${x.done ? 'done' : ''}"><div><b>${esc(gm.name)}</b> <span class="muted small">${prog}</span><br><span class="muted small">${esc(gm.text(x))}</span></div>${x.done ? '<span>완료 ✓</span>' : x.failed ? '<span class="muted small">내일 다시</span>' : x.g && x.k !== 'all3' && x.k !== 'two' ? `<button class="btn sm" data-act="mg-open" data-game="${x.g}">도전</button>` : ''}</div>`; }).join('');
    let arcade;
    if (!arc) arcade = `<p class="muted small">랜덤 게임 5판. 판마다 목표를 넘기면 점수(쉬움 100 · 보통 200 · 어려움 300), 못 넘기면 목숨이 하나 줄어요. 목숨은 3개예요.</p><button class="btn primary" data-act="arcade">시작</button>`;
    else if (arc.over) arcade = `<div class="arc-box"><b>끝! ${arc.points}점${arc.newBest ? ' · 최고 기록!' : ''}</b><span class="muted small">${arc.log.map((x) => `${esc(gname(x.g))} ${x.lvl < 0 ? '✗' : '✓'}`).join(' · ')}</span><button class="btn primary" data-act="arcade">다시 하기</button></div>`;
    else arcade = `<div class="arc-box"><span class="arc-lives">${'♥'.repeat(arc.lives)}${'♡'.repeat(3 - arc.lives)}</span><b>${arc.n + 1} / ${arc.games.length} 판 · ${arc.points}점</b><span class="muted small">다음: ${esc(gname(arc.games[arc.n]))} (쉬움 목표 ${Modes.goalText(arc.games[arc.n], 0)})</span><button class="btn primary" data-act="arcade-next">다음 게임</button></div>`;
    const sv = Modes.surv; let survHtml;
    if (!sv) survHtml = `<p class="muted small">목숨은 1개예요. 랜덤 게임의 목표를 계속 넘기세요. 3판 깰 때마다 목표가 쉬움 → 보통 → 어려움으로 올라가요. 한 번이라도 못 넘기면 끝이에요.</p><button class="btn primary" data-act="surv">시작</button>`;
    else if (sv.over) survHtml = `<div class="arc-box"><b>끝! ${sv.n}판 연속 클리어${sv.n && sv.n >= Modes.st.survBest ? ' · 최고 기록!' : ''}</b><span class="muted small">${sv.log.map((x) => esc(gname(x.g))).join(' → ') || '첫 판에서 끝났어요'}</span><button class="btn primary" data-act="surv">다시 하기</button></div>`;
    else survHtml = `<div class="arc-box"><span class="arc-lives">♥</span><b>${sv.n}판 연속 · 목표 ${Modes.TIER[sv.tier]}</b><span class="muted small">다음: ${esc(gname(sv.cur))} (${Modes.goalText(sv.cur, sv.tier)})</span><button class="btn primary" data-act="surv-next">다음 게임</button></div>`;
    const only = (k, html) => (mt === k ? html : '');
    const bs = Modes.boss, cs = Modes.course, ta = Modes.ta;
    const bossHtml = !bs
      ? `<p class="muted small">오늘의 보스 3판을 <b>어려움 목표</b>로 연속 클리어하면 이겨요. 목숨은 1개예요. 이기면 하루에 한 번 코인 500개를 받아요.</p><button class="btn primary" data-act="boss">도전</button>`
      : bs.over ? `<div class="arc-box"><b>${bs.won ? `보스 격파! ${bs.reward ? '· 코인 +500 🪙' : '(오늘 보상은 이미 받았어요)'}` : `쓰러졌어요 · ${bs.n} / ${bs.games.length}`}</b><span class="muted small">${bs.games.map((g, i) => `${i < bs.n ? '✓' : '✗'} ${esc(gname(g))}`).join(' · ')}</span><button class="btn primary" data-act="boss">다시 도전</button></div>`
      : `<div class="arc-box"><b>보스 ${bs.n + 1} / ${bs.games.length}</b><span class="muted small">다음: ${esc(gname(bs.games[bs.n]))} (어려움 목표 ${Modes.goalText(bs.games[bs.n], 2)})</span><button class="btn primary" data-act="boss-next">다음 보스</button></div>`;
    const courseHtml = !cs
      ? `<p class="muted small">리듬 게임 5판을 <b>보통 목표</b>로 이어서 도전해요. 판마다 100점, 못 넘기면 목숨이 하나 줄어요 (목숨 2개).</p><button class="btn primary" data-act="course">시작</button>`
      : cs.over ? `<div class="arc-box"><b>코스 끝! ${cs.points}점${cs.newBest ? ' · 최고 기록!' : ''}</b><span class="muted small">${cs.log.map((x) => `${esc(gname(x.g))} ${x.ok ? '✓' : '✗'}`).join(' · ')}</span><button class="btn primary" data-act="course">다시 하기</button></div>`
      : `<div class="arc-box"><span class="arc-lives">${'♥'.repeat(cs.lives)}${'♡'.repeat(2 - cs.lives)}</span><b>${cs.n + 1} / ${cs.games.length} 판 · ${cs.points}점</b><span class="muted small">다음: ${esc(gname(cs.games[cs.n]))} (목표 ${Modes.goalText(cs.games[cs.n], 1)})</span><button class="btn primary" data-act="course-next">다음 게임</button></div>`;
    const left = ta && !ta.over ? Math.max(0, Math.ceil((ta.end - Date.now()) / 1000)) : 0;
    const taHtml = !ta
      ? `<p class="muted small"><b>${Modes.TA_SEC / 60}분</b> 안에 랜덤 게임을 <b>쉬움 목표</b>로 최대한 많이 클리어해요. 실패해도 다음 게임으로 넘어가요. 시간은 게임을 하는 동안에도 흘러요.</p><button class="btn primary" data-act="ta">시작</button>`
      : ta.over ? `<div class="arc-box"><b>시간 끝! ${ta.n}개 클리어 (${ta.tries}판)${ta.newBest ? ' · 최고 기록!' : ''}</b><button class="btn primary" data-act="ta">다시 하기</button></div>`
      : `<div class="arc-box"><b>${ta.n}개 클리어 · 남은 시간 ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}</b><span class="muted small">다음 게임을 눌러 이어 가요</span><button class="btn primary" data-act="ta-next">다음 게임</button></div>`;
    const runHtml = (k) => {
      const c = Modes.RUNS[k], r = Modes.runs[k];
      if (!Modes.runOk(k)) return `<div class="arc-box"><b>🔒 ${c.name}</b><span class="muted small">상점에서 코인으로 모드를 사면 열려요 (🪙 ${((window.SHOP_PACKS || []).find((p) => p.id === 'm_' + k) || {}).price || ''})</span><button class="btn primary" data-act="go-shop">상점으로</button></div>`;
      const rule = c.desc;
      if (k === 'packrun' && !Modes.packGames().length) return `<p class="muted small">${rule}</p><div class="arc-box"><b>산 추가팩이 없어요</b><button class="btn primary" data-act="go-shop">상점에서 팩 사기</button></div>`;
      if (c.min && c.pool().length < c.min) return `<p class="muted small">${rule}</p><div class="arc-box"><b>즐겨찾기(★)한 게임이 ${c.min}개 이상 필요해요 (지금 ${c.pool().length}개)</b></div>`;
      if (!r) return `<p class="muted small">${rule}</p><button class="btn primary" data-act="run" data-k="${k}">시작</button>`;
      if (r.over) return `<div class="arc-box"><b>끝! ${r.points}점 (${r.n}판)${r.newBest ? ' · 최고 기록!' : ''}</b><span class="muted small">${r.log.map((x) => `${esc(gname(x.g))} ${x.ok ? '✓' : '✗'}`).join(' · ')}</span><button class="btn primary" data-act="run" data-k="${k}">다시 하기</button></div>`;
      return `<div class="arc-box"><span class="arc-lives">${'♥'.repeat(r.lives)}${'♡'.repeat(Math.max(0, c.lives - r.lives))}</span><b>${r.n + 1}${r.total ? ` / ${r.total}` : ''}판 · ${r.points}점</b><button class="btn primary" data-act="run-next" data-k="${k}">다음 게임</button></div>`;
    };
    const TT = { stage: '스테이지', mission: '오늘의 미션', special: '특수 미션', arcade: '아케이드', survival: '서바이벌', boss: '보스전', course: '리듬 코스', timeattack: '타임 어택', marathon: '마라톤', rrush: '리듬 러시', packrun: '팩 챌린지' };
    return `<div class="view-head"><h1>${TT[mt] || (Modes.RUNS[mt] || {}).name}</h1></div>
      <section class="panel modes">
        <div ${mt === 'stage' ? '' : 'hidden'}><h4 class="sub">스테이지 <span class="muted small">${m.stage} / ${Modes.STAGES.length} 클리어</span></h4><div class="stages">${stages}</div>
          <p class="muted small">앞 스테이지를 깨면 다음 스테이지가 열려요. 목표 점수를 넘기면 클리어예요.</p></div>
        <div ${mt === 'mission' ? '' : 'hidden'}><h4 class="sub">오늘의 미션 <span class="muted small">${m.streak ? `${m.streak}일 연속` : ''}</span></h4>${ms}
          <p class="muted small">미션은 매일 바뀌어요. 셋 다 하면 연속 일수가 올라가요.</p></div>
        <div ${mt === 'special' ? '' : 'hidden'}><h4 class="sub">특수 미션 <span class="muted small">기믹이 있는 도전</span></h4>${sp}
          <p class="muted small">게임 탭에서 그냥 해도 진행돼요. 매일 바뀌어요.</p></div>
        <div ${mt === 'survival' ? '' : 'hidden'}><h4 class="sub">서바이벌 <span class="muted small">최고 ${m.survBest}판 연속</span></h4>${survHtml}</div>
        <div ${mt === 'arcade' ? '' : 'hidden'}><h4 class="sub">아케이드 <span class="muted small">최고 ${m.arcadeBest}점</span></h4>${arcade}</div>
        ${Modes.RUNS[mt] ? `<div><h4 class="sub">${Modes.RUNS[mt].name} <span class="muted small">최고 ${(m.runBest || {})[mt] || 0}점</span></h4>${runHtml(mt)}</div>` : ''}
        <div ${mt === 'boss' ? '' : 'hidden'}><h4 class="sub">보스전 <span class="muted small">${m.bossWins}번 격파</span></h4>${bossHtml}</div>
        <div ${mt === 'course' ? '' : 'hidden'}><h4 class="sub">리듬 코스 <span class="muted small">최고 ${m.courseBest}점</span></h4>${courseHtml}</div>
        <div ${mt === 'timeattack' ? '' : 'hidden'}><h4 class="sub">타임 어택 <span class="muted small">최고 ${m.taBest}개</span></h4>${taHtml}</div>
      </section>`;
  }

  /* ---------- 상점: 코인으로 추가팩 사기 ---------- */
  const isLocked = (g) => !!(g.pack && window.Shop && !Shop.owned(g.pack));
  function viewShop() {
    const packs = Shop.packs();
    const cards = packs.map((p) => { const own = Shop.owned(p.id); const can = Shop.coins >= p.price;
      return `<div class="pack ${own ? 'own' : ''}"><div class="pack-head"><b>${esc(p.name)}${p.store ? ' <i class="lg-tag big">NEW</i>' : ''}</b><span class="pack-price">${own ? '보유 중' : `🪙 ${p.price}`}</span></div>
        <p class="muted small">${esc(p.desc)}</p>
        <div class="pack-games" ${p.games.length ? '' : 'hidden'}>${p.games.map((id) => `<span>${esc(gname(id))}</span>`).join('')}</div>
        ${own ? (p.kind === 'mode' ? '<p class="small">위쪽 탭에서 플레이해요.</p>' : p.kind === 'cursor' ? '<p class="small">설정 > 게임 포인터에서 골라요.</p>' : p.games.length ? `<p class="small">게임 탭의 <b>${esc(p.name)}</b> 시리즈에서 플레이해요.</p><button class="btn" data-act="pack-go" data-ser="${esc(p.name)}">게임 보러 가기</button>` : '<p class="small">어떤 게임을 열어도 위쪽 🎵 로 끄고 켜고, 🔀 로 곡을 바꿀 수 있어요.</p>') : `<button class="btn primary" data-act="buy" data-pack="${p.id}"${can ? '' : ' disabled'}>${can ? '구매하기' : `코인이 ${p.price - Shop.coins}개 모자라요`}</button>`}</div>`; }).join('');
    const log = Shop.log.slice(0, 8).map((x) => `<li><span>${x.n > 0 ? '+' : ''}${x.n} 🪙</span> <span class="muted small">${esc(x.why)}</span></li>`).join('');
    return `<div class="view-head"><h1>상점</h1><span class="coin">🪙 ${Shop.coins}</span></div>
      <section class="panel"><p class="muted small">게임을 하고 모드를 깨면 코인이 쌓여요. 새 최고 기록 +50 · 보통 플레이 +15 · 스테이지 +100 · 미션 +150 · 보스전 +500 (처음 1000코인은 선물!). 코인과 구매 내역은 로그인하면 계정과 동기화돼요.</p>
        <div class="packs">${cards || '<p class="muted">준비 중이에요</p>'}</div>
        <h4 class="sub">최근 코인</h4>${log ? `<ul class="coinlog">${log}</ul>` : '<p class="muted small">아직 없어요. 게임을 해 보세요!</p>'}</section>`;
  }

  /* ---------- 위키 ---------- */
  const TIPS = {
    react: '화면이 바뀌기 전에 누르면 실격이에요. 눈은 화면 한가운데에 두고 손가락은 미리 올려 두세요.',
    tap: '손가락을 번갈아 쓰면(검지 · 중지) 더 빨라요. 마우스는 손목을 흔들듯 눌러 보세요.',
    copy: '들은 리듬을 속으로 먼저 따라 해 보고 치세요. 박이 조금 빨라도 늦어도 점수가 깎여요.',
    trill: '왼쪽 · 오른쪽을 꼭 번갈아 쳐야 콤보가 이어져요. 서두르면 같은 쪽을 두 번 치기 쉬워요.',
    hold: '노트의 끝(맨 위)이 판정선에 닿는 순간 떼세요. 누르는 타이밍이 아니라 떼는 타이밍이에요.',
    speed: '노트마다 속도가 달라요. 모양이 아니라 판정선에 닿는 순간만 보세요.',
    circle: '시작과 끝이 만나야 하고, 한 번에 이어서 그려야 해요. 천천히 그리면 더 동그래져요.',
    knob: '목표만 보지 말고 막대와 목표의 거리를 보세요. 키보드 ← →도 돼요.',
    stop: '맞힐수록 칸이 좁아지고 빨라져요. 막대의 방향 바뀜을 보고 미리 눌러요.',
    color: '글자의 뜻은 무시하고 색만 보세요. 틀리면 1초가 더해져요.',
    simon: '소리와 색을 같이 외우면 쉬워요. 길어지면 묶어서 외우세요.',
    pitch: '헤드폰이나 이어폰이면 더 잘 들려요. 차이가 작아질수록 집중해서 들으세요.',
    bpm: '박자를 들을 때 발로 같이 박자를 탄다고 생각하세요. 8번째 소리 후 바로 시작해요.',
    flick: '화살표를 보고 바로 같은 방향으로 밀거나 방향키를 눌러요. 틀리면 점수가 깎여요.',
    aim: '동그라미를 보기 전에 화면 중앙에 시선을 두세요. 1.1초 안에 눌러야 해요.',
    dodge: '가운데에서 시작해 한쪽 끝에 붙지 마세요. 틈이 보이는 쪽으로만 살짝 움직여요.',
    keys: '틀리면 맞힌 수가 1개 줄어요. 빠르게 치다 틀리는 것보다 정확하게 치는 게 좋아요. 글자를 읽고 키를 찾는 동안 손이 홈 포지션(ASDF JKL)에 있으면 빨라요.',
    schulte: '시선은 표 가운데에 두고 주변시로 다음 숫자를 찾으세요. 낮을수록 좋은 기록이에요.',
    pmatch: '들은 음을 속으로 따라 부르며 슬라이더를 움직이세요.',
    ticks: '숫자를 세지 말고 호흡의 리듬으로 5초를 느껴 보세요.',
  };
  const WIKI = [
    { t: '시작하기', k: '시작 기본 사용법 기록', b: `<p><b>GAME BOX</b>는 리듬 · 순발력 · 감각 미니게임 모음이에요. 게임 탭에서 카드를 누르면 바로 시작해요.</p>
      <ul><li>카드 앞 태그 = 분류 (리듬 · 순발 · 감각), <b>M</b> = 모바일(터치) 권장</li><li>최고 기록은 이 기기에 저장돼요. 로그인하면 계정으로 동기화돼요.</li><li>게임 안에서 <b>Esc</b> 또는 닫기 버튼으로 나갈 수 있어요.</li></ul>` },
    { t: '모드', k: '스테이지 미션 아케이드 모드', b: `<ul><li><b>스테이지</b>: 12단계. 목표 점수를 넘기면 클리어되고 다음 단계가 열려요.</li>
      <li><b>오늘의 미션</b>: 날짜마다 3개(쉬움 · 보통 · 어려움). 셋 다 깨면 연속 일수가 올라가요.</li>
      <li><b>아케이드</b>: 랜덤 5판. 쉬움 목표를 못 넘기면 목숨이 줄어요(3개). 점수는 쉬움 100 · 보통 200 · 어려움 300.</li></ul><p class="muted small">모드 진행은 이 기기에 저장돼요.</p>` },
    { t: '테마 · 에디터', k: '테마 색 에디터 다크 라이트', b: `<p>설정 → 테마에서 20종 중 고르거나 강조색을 바꿔요. <b>새 테마 만들기</b>는 색만, <b>S-에디터</b>는 모서리 · 그림자 · 글꼴 · 무늬까지, <b>ML-에디터</b>는 내용 폭 · 간격 · 글자 크기까지 바꿔요. 만든 테마는 이 기기에 저장돼요.</p>` },
    { t: '계정 · 동기화', k: '로그인 계정 동기화 게스트 이메일', b: `<ul><li>이메일 + 비밀번호, 이메일 링크, 게스트(익명) 로그인을 쓸 수 있어요.</li><li>같은 계정이면 웹 · PC · Android의 최고 기록이 같아져요. 기기마다 다르면 게임마다 더 좋은 기록이 남아요.</li>
      <li>게스트는 로그아웃하면 다시 들어올 수 없어요. 이메일을 연결해 두세요.</li><li>계정을 삭제하면 서버 기록과 계정이 지워져요 (이 기기 기록은 남아요).</li></ul>` },
    { t: '업데이트 · 설치', k: '업데이트 apk exe 웹앱 설치 ios', b: `<ul><li>웹: 열 때마다 최신 버전을 써요. 새 버전이 있으면 안내 문구가 떠요.</li><li>Android(APK) · PC(exe): 설정의 <b>켤 때 새 버전을 바로 받기</b>가 켜져 있으면 자동으로 업데이트해요.</li><li>iOS: Safari → 공유 → 홈 화면에 추가.</li><li>로고 아래 배지 = 사용 중인 플랫폼(android · pc · ios · wedapp)과 버전 코드명이에요.</li></ul>` },
  ];
  const gameWiki = () => MG_LIST.map((g) => { const [tag, cls] = TAGS[g.r ? 'rhythm' : g.cat];
    return { t: g.name, k: `${g.name} ${tag} ${g.desc}`, g, b: `<p>${esc(g.desc)}</p><p class="small">💡 ${esc(g.tip || TIPS[g.id] || '')}</p><p class="muted small">${(() => { const d = devOf(g); return g.x === 'm' ? 'PC 전용 (모바일에서는 안 돼요)' : g.x === 'pc' ? '모바일 전용 (PC에서는 안 돼요)' : d.m && d.pc ? 'M: 모바일 권장 (PC에서도 돼요)' : d.m ? '모바일(터치) 권장' : 'PC(키보드 · 마우스) 권장'; })()}</p><p class="small muted">모드 목표: ${Modes.TIER.map((t, i) => `${t} ${Modes.goalText(g.id, i)}`).join(' · ')}</p><button class="btn sm" data-act="mg-open" data-game="${g.id}">이 게임 하기</button>`, pre: catTag(g) }; });
  const FAQ = [
    { t: '기록은 어디에 저장돼요?', k: '기록 저장 로그인 동기화', b: '기본은 이 기기에 저장돼요. 설정에서 이메일로 로그인하면 계정에 올라가서 다른 기기에서도 이어져요. 백업 파일은 없고 계정끼리만 옮겨요.' },
    { t: '로그인 없이도 할 수 있나요?', k: '로그인 게스트', b: '네, 모든 게임을 로그인 없이 할 수 있어요.' },
    { t: '기록이 사라졌어요', k: '기록 삭제 초기화', b: '브라우저 데이터를 지우면 이 기기 기록도 지워져요. 로그인해 두면 복구돼요. 키 누르기는 규칙이 바뀌어 베타 중 한 번 초기화했어요.' },
    { t: '업데이트는 어떻게 하나요?', k: '업데이트 새 버전', b: '웹은 새 버전이 나오면 알림 띠가 떠요. 누르면 새로고침돼요. 앱(APK)과 PC(EXE)는 설정에서 업데이트를 확인해요.' },
    { t: 'M · PC 표시는 뭐예요?', k: '모바일 pc 기기', b: 'M은 모바일(터치) 권장이고 PC에서도 되는 게임이에요. PC는 PC 전용 느낌의 게임이에요. 빨간 취소선 글자는 그 기기에서 하기 어렵다는 뜻이에요.' },
    { t: '코인은 어떻게 모아요?', k: '코인 상점 추가팩 구매', b: '게임을 끝낼 때마다 15개(새 최고 기록이면 50개), 스테이지 100 · 미션 150 · 보스전 500 같은 보상을 받아요. 처음에 1000코인을 선물로 줘요. 상점 탭에서 추가팩을 살 수 있어요. 코인과 구매 내역은 로그인하면 계정과 동기화돼요.' },
    { t: '시리즈로 보기가 뭐예요?', k: '시리즈 묶음 전체 보기', b: '비슷한 게임을 묶어 보여 줘요. 시리즈를 눌러 안으로 들어가고, 위쪽 "전체 보기"를 누르면 모든 게임을 한 번에 봐요. 검색이나 필터를 쓰면 자동으로 전체 목록이 나와요.' },
    { t: 'R 마크는요?', k: '리듬 R', b: '리듬 게임이에요. 나머지는 순발 · 감각 · 두뇌 · 기억 태그가 앞에 붙어요.' },
    { t: '난이도는 어디서 바꿔요?', k: '난이도 쉬움 어려움', b: '일부 게임은 시작 화면 위에 쉬움 · 보통 · 어려움 버튼이 있어요. 난이도마다 기록이 따로 저장돼요.' },
    { t: 'BIG mini game UP!은 뭐예요?', k: 'big 업데이트 로그', b: '미니게임이 30종 이상 한꺼번에 추가된 업데이트에 붙는 표시예요.' },
    { t: '게임 보기 방식을 바꾸고 싶어요', k: '격자 목록 설명 보기', b: '게임 탭 위쪽의 격자 · 목록 · 설명 버튼으로 바꿔요. 선택은 기억돼요.' },
    { t: '테마를 공유하고 싶어요', k: '테마 코드 비트로그', b: '설정의 테마 에디터에서 코드를 복사하거나 붙여 넣을 수 있어요. BEATLOG 테마 코드도 가져와요.' },
  ];
  function viewWiki() {
    const q = (state.wq || '').trim().toLowerCase();
    const wt = state.wikiTab || 'guide';
    const hit = (e) => !q || (e.t + ' ' + e.k).toLowerCase().includes(q);
    const sec = (e) => `<details class="wiki" ${q ? 'open' : ''}><summary>${e.pre || ''}${esc(e.t)}</summary><div>${e.b}</div></details>`;
    const tabs = [['guide', '앱 사용법'], ['games', '게임 공략'], ['faq', '자주 묻는 질문']].map(([k, l]) => `<button class="${wt === k ? 'on' : ''}" data-act="wiki-tab" data-t="${k}">${l}</button>`).join('');
    const list = (wt === 'faq' ? FAQ : wt === 'games' ? gameWiki() : WIKI).filter(hit);
    return `<div class="view-head"><h1>위키</h1></div><section class="panel">
      <div class="seg chiprow" style="margin-bottom:10px">${tabs}</div>
      <input type="search" id="wikiQ" placeholder="검색 (예: 연타, 테마, 로그인)" value="${esc(state.wq || '')}" style="width:100%;margin-bottom:12px">
      ${list.map(sec).join('') || '<p class="muted">검색 결과가 없어요</p>'}</section>`;
  }

  /* ---------- 업데이트 로그: 타임라인. 최신 5개는 펼쳐 두고 나머지는 접어 둔다 ---------- */

  function viewChangelog() {
    const plats = Updater.PLATFORM.NAMES;
    const item = (c, i) => {
      const only = Array.isArray(c.only) && c.only.length ? c.only.map((t) => plats[t] || t).join(' · ') + ' 전용' : '';
      const mine = Updater.PLATFORM.matches(c.only);
      const hot = (i === 0 ? '<i class="lg-tag new">NEW</i>' : '') + (c.games >= 30 ? '<i class="lg-tag big">BIG mini game UP!</i>' : '') + (c.store ? '<i class="lg-tag big">STORE UP!</i>' : '') + (c.mini ? '<i class="lg-tag big">MINI UP!</i>' : '');
      const body = `<ul>${c.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>`;
      return `<article class="lg ${i === 0 ? 'latest' : ''} ${mine ? '' : 'other'}"><span class="lg-dot"></span>
        <header><b class="lg-ver">${esc(c.version)}</b>${hot}${c.version === CODENAME ? '<i class="lg-tag now">지금 버전</i>' : ''}${only ? `<i class="lg-tag only">${esc(only)}</i>` : ''}
          <span class="lg-meta">${esc(versionLabel(c.build, c.version, c.beta))}${c.date ? ` · ${esc(c.date)}` : ''}</span></header>${body}</article>`;
    };
    // 정식 버전은 그대로, 베타 기간 기록은 접었다 폈다 할 수 있다 (정식이 나오면 기본으로 접혀요)
    const idx = new Map(CHANGELOG.map((c, i) => [c, i]));
    const HALF = typeof ERA_HALF_FROM === 'number' ? ERA_HALF_FROM : 1e9;
    const official = CHANGELOG.filter((c) => !c.beta && c.code >= HALF), era1 = CHANGELOG.filter((c) => !c.beta && c.code < HALF), betas = CHANGELOG.filter((c) => c.beta);
    const offHtml = official.length ? `<div class="lg-list">${official.map((c) => item(c, idx.get(c))).join('')}</div>` : '';
    const betaHtml = betas.length ? `<details class="lg-beta" ${(state.betaOpen === undefined ? BETA : state.betaOpen) ? 'open' : ''}><summary>베타 기간 기록 <span class="muted small">${betas.length}개 · 눌러서 접고 펴기</span></summary><div class="lg-list">${betas.map((c) => item(c, idx.get(c))).join('')}</div></details>` : '';
    const era1Html = era1.length ? `<details class="lg-beta"><summary>1기 기록 <span class="muted small">${era1.length}개 · 눌러서 접고 펴기</span></summary><div class="lg-list">${era1.map((c) => item(c, idx.get(c))).join('')}</div></details>` : '';
    const more = '';
    const open = offHtml + era1Html;
    return `<div class="view-head"><h1>업데이트 로그</h1></div>
      <section class="panel"><p class="muted small">지금 버전 <b>${esc(APP_VERSION_LABEL)}</b> · 최신 버전이 맨 위에 있어요</p>${open}${betaHtml}</section>`;
  }

  /* ---------- 테마 ---------- */
  function themeUi() {
    const cur = Theme.current, skins = Theme.all();
    const skinBtn = (sk) => `<button class="skin ${cur.skin === (sk ? sk.id : '') ? 'on' : ''}" data-act="theme-skin" data-skin="${sk ? sk.id : ''}"${sk ? ` style="--sb:${sk.bg};--ss:${sk.surface2};--sa:${sk.accent};--st:${sk.text}"` : ' style="--sb:#0f0f0e;--ss:#1b1b19;--sa:#f2c200;--st:#eee"'}><i></i>${sk ? esc(sk.name) : '기본'}</button>`;
    const acc = cur.skin ? cur.skinAccent : cur.accent;
    const swatches = Theme.ACCENTS.map((a) => `<button class="swatch ${acc === a.id ? 'on' : ''}" data-act="theme-accent" data-accent="${a.id}" style="--c:${a.color}"><span></span>${a.name}</button>`).join('')
      + `<label class="swatch ${acc === 'custom' ? 'on' : ''}">직접 <input type="color" id="themeCustom" value="${cur.custom}"></label>`
      + (cur.skin ? `<button class="swatch ${!acc ? 'on' : ''}" data-act="theme-accent" data-accent="">테마 색</button>` : '');
    const mine = (cur.mine || []).find((m) => m.id === cur.skin);
    return `<div class="skins">${skinBtn(null)}${skins.map(skinBtn).join('')}</div>
      ${cur.skin ? '' : `<div class="seg">${Theme.MODES.map(([k, l]) => `<button class="${cur.mode === k ? 'on' : ''}" data-act="theme-mode" data-mode="${k}">${l}</button>`).join('')}</div>`}
      <div class="swatches">${swatches}</div>
      <div class="row" style="margin-top:12px"><button class="btn" data-act="theme-make" data-lv="0">새 테마 만들기</button><button class="btn" data-act="theme-make" data-lv="1">S-에디터</button><button class="btn" data-act="theme-make" data-lv="2">ML-에디터</button>
        ${mine ? `<button class="btn" data-act="theme-edit">지금 테마 고치기</button><button class="btn danger" data-act="theme-del">지우기</button>` : ''}</div>
      <div class="row"><button class="btn" data-act="theme-copy" data-fmt="gamebox">테마 코드 복사</button><button class="btn" data-act="theme-copy" data-fmt="beatlog">BEATLOG용 코드 복사</button><button class="btn" data-act="theme-save">.tfrg 파일로 저장</button><button class="btn" data-act="theme-file">.tfrg 파일 가져오기</button><input type="file" id="themeFile" accept=".tfrg,.json,.txt" hidden></div>
      <div class="row"><input type="text" id="themeCode" placeholder="GAMEBOX-THEME: 또는 BEATLOG-THEME: 코드를 붙여넣기" style="flex:1;min-width:200px"><button class="btn" data-act="theme-import">가져오기</button></div>
      <p class="muted small">BEATLOG의 테마 코드를 붙여넣으면 그대로 가져와요 (BEATLOG 전용 항목은 빼고). 반대로 BEATLOG용 코드를 복사해 BEATLOG에 붙여넣을 수도 있어요.</p>
      <p class="muted small">S-에디터는 모서리 · 그림자 · 글꼴 · 무늬 같은 세부, ML-에디터는 내용 폭 · 간격 · 글자 크기까지 바꿔요. 이 기기에만 저장돼요.</p>`;
  }
  /* 입력 창 만들기 (BEATLOG 와 같은 방식). fields: {k,label,type,...}. onInput 은 값이 바뀔 때마다(미리 보기용) */
  function openForm(title, fields, init, onSave, onInput) {
    const dlg = $('#modal'), body = $('#modalBody'), form = $('#modalForm');
    $('#modalTitle').textContent = title;
    body.innerHTML = '<div class="fields">' + fields.map((f) => {
      if (f.type === 'section') return `<div class="field-section">${esc(f.label)}</div>`;
      const v = init[f.k];
      let inp;
      if (f.type === 'select') inp = `<select name="${f.k}">${f.opts.map(([o, l]) => `<option value="${o}"${o === v ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
      else if (f.type === 'range') inp = `<input type="range" name="${f.k}" min="${f.min}" max="${f.max}" step="1" value="${v}">`;
      else inp = `<input type="${f.type}" name="${f.k}" value="${esc(v)}"${f.type === 'text' ? ' maxlength="20"' : ''}>`;
      return `<div class="field ${f.half ? 'half' : ''}"><label>${esc(f.label)}</label>${inp}</div>`;
    }).join('') + '</div>';
    const read = () => { const o = {}; fields.forEach((f) => { if (f.type === 'section') return; const e = form.elements[f.k]; o[f.k] = f.type === 'range' ? Number(e.value) : e.value; }); return o; };
    form.oninput = () => onInput && onInput(read());
    form.onsubmit = null;
    dlg.onclose = () => { dlg.onclose = null; if (dlg.returnValue === 'ok') { try { onSave(read()); } catch (e) { toast(e.message); } } Theme.apply(); render(); };
    dlg.returnValue = ''; dlg.showModal();
  }
  const LV = [['normal', '보통'], ['narrow', '좁게'], ['wide', '넓게'], ['full', '꽉 차게']];
  function themeForm(editId, lv) {
    const base = editId ? (Theme.all().find((m) => m.id === editId) || Theme.snapshot()) : Theme.snapshot();
    const a = base.adv || {};
    const init = { ...base, ok: a.ok || '#008a17', ng: a.ng || '#d63a3b', radius: a.radius == null ? 4 : a.radius, rule: a.rule || 'dashed', shadow: a.shadow || 'none', pattern: a.pattern || 'none', font: a.font || 'default', mark: a.mark || 'thin', markAlpha: a.markAlpha == null ? 40 : a.markAlpha, width: a.width || 'normal', density: a.density || 'normal', topbar: a.topbar || 'sticky', fontScale: a.fontScale || 100 };
    const col = (k, label) => ({ k, label, type: 'color', half: true });
    const sel = (k, label, opts) => ({ k, label, type: 'select', opts, half: true });
    const fields = [{ k: 'name', label: '이름', type: 'text' }, sel('base', '밝기', [['dark', '어두움'], ['light', '밝음']]),
      col('accent', '강조색'), col('bg', '배경'), col('surface', '카드'), col('surface2', '카드(진하게)'), col('line', '선'), col('text', '글자'), col('text2', '연한 글자')];
    if (lv >= 1) fields.push({ type: 'section', label: 'S-에디터 · 세부' }, col('ok', '맞음 색'), col('ng', '틀림 색'),
      { k: 'radius', label: '모서리 둥글기', type: 'range', min: 0, max: 20 },
      sel('rule', '구분선', [['dashed', '점선'], ['solid', '실선'], ['none', '없음']]), sel('shadow', '그림자', [['none', '없음'], ['soft', '부드럽게'], ['strong', '진하게']]),
      sel('pattern', '배경 무늬', [['none', '없음'], ['dots', '점'], ['grid', '격자'], ['lines', '줄']]), sel('font', '글꼴', [['default', '기본'], ['mono', '고정폭'], ['serif', '명조']]),
      sel('mark', '형광펜', [['thin', '얇게'], ['thick', '굵게']]), { k: 'markAlpha', label: '형광펜 진하기', type: 'range', min: 10, max: 100 });
    if (lv >= 2) fields.push({ type: 'section', label: 'ML-에디터 · 레이아웃' }, sel('width', '내용 폭', LV), sel('density', '간격', [['normal', '보통'], ['compact', '촘촘히'], ['roomy', '넉넉히']]),
      sel('topbar', '위쪽 바', [['sticky', '따라다니게'], ['static', '고정 안 함']]), { k: 'fontScale', label: '글자 크기 %', type: 'range', min: 80, max: 130 });
    const build = (v) => ({ name: v.name, base: v.base, accent: v.accent, bg: v.bg, surface: v.surface, surface2: v.surface2, line: v.line, text: v.text, text2: v.text2,
      adv: { ok: v.ok, ng: v.ng, radius: v.radius, rule: v.rule, shadow: v.shadow, pattern: v.pattern, font: v.font, mark: v.mark, markAlpha: v.markAlpha, width: v.width, density: v.density, topbar: v.topbar, fontScale: v.fontScale } });
    openForm(editId ? '테마 고치기' : lv ? (lv === 2 ? 'ML-에디터' : 'S-에디터') : '새 테마', fields, init, (v) => { Theme.saveMine(build(v), editId); toast('테마를 저장했어요'); }, (v) => Theme.preview(build(v)));
    Theme.preview(build(init));
  }

  function viewSettings() {
    const curNow = MiniGames.getCursor();
    const curChips = MiniGames.cursors().map((c) => { const lock = c.req && !(window.Shop && Shop.owned(c.req)); return `<button class="${curNow === c.id ? 'on' : ''}${lock ? ' locked' : ''}" data-act="cur" data-cur="${c.id}"${c.css ? ` style="cursor:${c.css.replace(/"/g, "'")}"` : ''}>${lock ? '🔒 ' : ''}${c.name}</button>`; }).join('');
    const where = Updater.isAndroidApp() ? 'Android 앱' : window.moumDesktop ? 'PC 앱' : '웹';
    const dl = Updater.isWeb() ? `
      <h4 class="sub">앱 받기</h4>
      <div class="row">${installEvt ? '<button class="btn primary" data-act="pwa">웹앱 설치 (Chrome · Edge)</button>' : ''}<a class="btn" href="${Updater.apkUrl()}">Android 앱 (APK)</a><a class="btn" href="${Updater.exeUrl()}">Windows 앱 (exe, 설치 없이 실행)</a></div>
      <p class="muted small">${installEvt ? '' : '웹앱 설치: Chrome · Edge 주소창 오른쪽의 설치(⊕) 버튼, 또는 메뉴(⋮) → \'앱 설치\' / \'GAME BOX 설치\'. 이미 설치했다면 이 버튼은 보이지 않아요. '}iOS는 웹 전용이에요: Safari → 공유 → 홈 화면에 추가. 그 밖의 브라우저(Chrome · Edge)는 주소창의 설치 버튼으로 웹 앱을 설치할 수 있어요.</p>` : '';
    const stText = { off: '로그아웃 상태', connecting: '연결하는 중…', idle: '동기화됨', syncing: '동기화하는 중…', offline: Account.error || '오프라인', error: Account.error || '오류' };
    const when = Account.lastAt && Account.status === 'idle' ? ` (${new Date(Account.lastAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })})` : '';
    const form = (guest) => `
        <form class="acc" data-act-form="signin" autocomplete="on">
          <div class="row"><input type="email" id="accEmail" placeholder="이메일" autocomplete="username" required><input type="password" id="accPw" placeholder="비밀번호 (6자 이상)" autocomplete="current-password"></div>
          <div class="row"><button class="btn primary" type="submit">로그인</button><button class="btn" type="button" data-act="signup">${guest ? '이 게스트 계정에 이메일 연결' : '가입'}</button></div>
          <div class="row"><button class="btn" type="button" data-act="link">이메일 링크로 로그인</button><button class="btn ghost" type="button" data-act="reset">비밀번호 재설정</button>${guest ? '' : '<button class="btn ghost" type="button" data-act="guest">게스트로 시작</button>'}</div>
        </form>
        <details class="acc-paste"><summary class="small muted">앱(Android · PC)에서 메일의 로그인 링크로 로그인하려면</summary>
          <div class="row"><input type="text" id="accLink" placeholder="메일의 로그인 링크를 붙여넣기"><button class="btn" data-act="paste">링크로 로그인</button></div>
          <p class="muted small">메일의 링크는 브라우저에서 열려 웹에 로그인돼요. 앱에서는 그 링크를 복사해서 여기에 붙여넣으면 돼요.</p></details>
        <p class="acc-msg small ${Account.status === 'error' ? '' : 'muted'}" id="accMsg">${esc(Account.error || '')}</p>`;
    const acc = Account.user && !Account.anon ? `
        <p>${esc(Account.email)} <span class="muted small" id="accStat">· ${esc(stText[Account.status] || '')}${when}</span></p>
        ${Account.shopDenied ? '<p class="small" style="color:#e55">⚠ 코인 · 구매 내역이 서버에 저장되지 않아요. Firebase 콘솔 → Firestore → 규칙에 최신 firestore.rules(shop 항목 포함)를 붙여 넣고 게시해 주세요. 기록만 동기화되고 있어요.</p>' : ''}
        <div class="row"><button class="btn" data-act="sync">지금 동기화</button><button class="btn ghost" data-act="signout">로그아웃</button><button class="btn danger" data-act="delete">계정 삭제</button></div>
        <p class="acc-msg small muted" id="accMsg"></p>
        <p class="muted small">같은 계정으로 로그인한 웹 · PC 앱 · Android 앱이 같은 최고 기록을 써요. 기기마다 기록이 다르면 게임마다 더 좋은 기록이 남아요.</p>` : Account.user ? `
        <p>게스트 계정 <span class="muted small" id="accStat">· ${esc(stText[Account.status] || '')}${when}</span></p>
        <div class="row"><button class="btn" data-act="sync">지금 동기화</button><button class="btn ghost" data-act="signout">로그아웃</button><button class="btn danger" data-act="delete">계정 삭제</button></div>
        <p class="muted small">게스트 계정은 이 기기에서만 이어 쓸 수 있어요. 아래에서 이메일을 연결하면 기록 그대로 다른 기기에서도 로그인할 수 있어요.</p>${form(true)}` : `${form(false)}
        <p class="muted small">로그인하면 최고 기록이 계정에 저장돼서 다른 기기에서도 이어져요. 로그인하지 않아도 모든 게임을 할 수 있고, 기록은 이 기기에 저장돼요. 가입하면 <a href="#privacy" data-nav="privacy">개인정보 처리방침</a>에 동의한 것으로 봐요.</p>`;
    return `<div class="view-head"><h1>설정</h1></div>
      <section class="panel">
        <h4 class="sub">계정 · 기록 동기화</h4>${acc}
        <h4 class="sub">테마</h4>${themeUi()}
        <h4 class="sub">글꼴</h4>
        <div class="seg">${Theme.FONTS.map(([k, l]) => `<button class="${Theme.getFont() === k ? 'on' : ''}" data-act="font" data-font="${k}">${l}</button>`).join('')}</div>
        <h4 class="sub">언어 / Language</h4>
        <div class="seg"><button class="${!window.I18N || I18N.get() === 'ko' ? 'on' : ''}" data-act="lang" data-l="ko">한국어</button><button class="${window.I18N && I18N.get() === 'en' ? 'on' : ''}" data-act="lang" data-l="en">English</button></div>
        <p class="muted small">English: menus, settings, shop and buttons are translated. Game names and descriptions are still in Korean for now.</p>
        <h4 class="sub">배경음악</h4>
        <div class="seg"><button class="${window.Bgm && Bgm.on ? 'on' : ''}" data-act="bgm-on">게임 BGM 켬</button><button class="${window.Bgm && !Bgm.on ? 'on' : ''}" data-act="bgm-off">끔</button></div>
        <div class="seg"><button class="${window.Bgm && Bgm.menuOn ? 'on' : ''}" data-act="menubgm" data-v="1">메뉴 음악 켬</button><button class="${window.Bgm && !Bgm.menuOn ? 'on' : ''}" data-act="menubgm" data-v="0">끔</button></div>
        <div class="seg">${window.Bgm ? `<button class="${Bgm.track < 0 ? 'on' : ''}" data-act="bgm-track" data-i="-1">자동</button>` + [4, 0, 1, 2, 3].map((i) => { const need = Bgm.lockOf(i); const lock = need && !(window.Shop && Shop.owned(need)); return `<button class="${Bgm.track === i ? 'on' : ''}${lock ? ' locked' : ''}" data-act="bgm-track" data-i="${i}">${lock ? '🔒 ' : ''}${esc(Bgm.TRACKS[i].name)}</button>`; }).join('') : ''}</div>
        <p class="muted small">곡을 누르면 7초 미리 듣기가 나와요. 🔒는 상점에서 사면 고를 수 있어요. 고른 곡은 다음에 여는 게임부터 나와요.</p>
        <h4 class="sub">게임 안 마우스 포인터</h4>
        <div class="seg">${curChips}</div>
        <p class="muted small">미니게임을 하는 동안 마우스 포인터 모양이에요 (컴퓨터에서만 보여요).</p>
        <h4 class="sub">기록 옮기기</h4>
        <p class="muted small">기록 백업은 계정으로만 해요. 같은 계정으로 로그인하면 웹 · PC · Android 사이에서 최고 기록이 자동으로 이어져요. (위의 '계정 · 기록 동기화'에서 로그인하세요)</p>
        <h4 class="sub">튜토리얼</h4>
        <div class="row"><button class="btn" data-act="tour">튜토리얼 다시 보기</button></div>
        <h4 class="sub">버전</h4>
        <p>${esc(APP_VERSION_LABEL)} · ${where}</p>
        <div class="row"><button class="btn" data-act="check">업데이트 확인</button>
          ${Updater.isWeb() ? '' : `<label class="small"><input type="checkbox" id="autoUpd" ${Updater.auto ? 'checked' : ''}> 켤 때 새 버전을 바로 받기</label>`}</div>
        ${dl}
      </section>`;
  }

  /* ---------- 개인정보 처리방침 ---------- */
  function viewPrivacy() {
    return `<div class="view-head"><h1>개인정보 처리방침</h1><button class="btn sm ghost" data-nav="settings">← 설정</button></div>
      <section class="panel policy">
        <p class="muted small">시행일 2026-12-13 · 운영자 cupompu</p>
        <p>GAME BOX(이하 "앱")는 이용자의 개인정보를 소중히 다루며, 로그인하지 않아도 모든 게임을 쓸 수 있도록 만들었어요. 이 방침은 앱이 어떤 정보를 어디에 쓰는지 알려 드려요.</p>

        <h3>1. 수집하는 정보</h3>
        <ul>
          <li><b>로그인하지 않을 때</b>: 서버로 보내는 정보가 없어요. 게임 최고 기록은 이 기기 안(localStorage)에만 저장돼요.</li>
          <li><b>이메일 · 이메일 링크 로그인</b>: 이메일 주소, 계정 식별자(UID). 비밀번호는 Google Firebase Authentication이 암호화해서 관리하며 운영자는 볼 수 없어요.</li>
          <li><b>게스트(익명) 로그인</b>: 이메일 없이 임의로 만들어지는 계정 식별자(UID)만 사용해요.</li>
          <li><b>기록 동기화</b>(로그인한 경우): 게임별 최고 기록(점수 등), 기록을 올린 기기 종류(웹 · Android 앱 · PC 앱), 마지막 저장 시각.</li>
          <li><b>자동으로 처리되는 정보</b>: 로그인 · 서버 이용 중 Google Firebase가 서비스 제공을 위해 접속 기록(IP 주소 등)을 처리할 수 있어요.</li>
        </ul>

        <h3>2. 이용 목적</h3>
        <ul><li>로그인 · 본인 확인</li><li>같은 계정으로 로그인한 여러 기기에서 최고 기록 동기화</li><li>비밀번호 재설정 · 로그인 링크 메일 발송</li></ul>
        <p>광고 · 분석(통계) 도구는 쓰지 않으며, 정보를 마케팅에 이용하지 않아요.</p>

        <h3>3. 보유 · 이용 기간</h3>
        <ul>
          <li>계정을 삭제할 때까지 보관해요. <b>설정 → 계정 삭제</b>를 누르면 서버의 기록과 계정이 바로 삭제돼요.</li>
          <li>이메일 링크 로그인을 위해 이 기기에 임시로 저장하는 이메일은 로그인이 끝나면 지워져요.</li>
          <li>게스트 계정은 삭제하거나 이메일로 연결하기 전까지 유지돼요.</li>
        </ul>

        <h3>4. 제3자 제공 및 처리 위탁</h3>
        <p>이용자의 정보를 제3자에게 제공하지 않아요. 다만 로그인과 기록 저장을 위해 아래 업체의 서비스를 써요.</p>
        <div class="table-wrap"><table><thead><tr><th>수탁자</th><th>위탁 업무</th><th>처리 위치</th></tr></thead><tbody>
          <tr><td>Google LLC (Firebase)</td><td>로그인 인증(Authentication) · 기록 저장(Cloud Firestore)</td><td>Google 데이터센터 (국외일 수 있어요)</td></tr>
        </tbody></table></div>

        <h3>5. 이용자의 권리</h3>
        <ul>
          <li>언제든 로그아웃하거나 <b>계정 삭제</b>로 서버의 정보를 지울 수 있어요.</li>
          <li>기록은 계정으로 옮겨요. 로그인하면 최고 기록이 자동으로 서버에 저장돼요.</li>
        </ul>

        <h3>6. 이 기기에 저장되는 것</h3>
        <p>기록 · 설정(localStorage), 로그인 유지(브라우저 저장소), 오프라인 실행을 위한 앱 파일(서비스 워커 캐시)이 이 기기에 저장돼요. 브라우저 설정에서 지우거나 앱을 삭제하면 사라져요.</p>

        <h3>7. 안전성 확보 조치</h3>
        <ul><li>모든 통신은 암호화(HTTPS)돼요.</li><li>서버 규칙으로 <b>본인만</b> 자기 기록을 읽고 쓸 수 있어요.</li></ul>

        <h3>8. 만 14세 미만</h3>
        <p>만 14세 미만 아동은 법정대리인의 동의 없이 가입(로그인)하지 말아 주세요. 로그인 없이도 모든 게임을 쓸 수 있어요.</p>

        <h3>9. 방침의 변경</h3>
        <p>이 방침이 바뀌면 이 페이지와 <a href="#changelog" data-nav="changelog">업데이트 로그</a>에 알려요.</p>
      </section>`;
  }

  const VIEWS = { games: viewGames, modes: viewModeHome, editor: () => (window.EDITOR ? window.EDITOR.html() : '<p>에디터를 불러오지 못했어요</p>'), shop: viewShop, market: () => (window.MARKET ? window.MARKET.html() : '<p>장터를 불러오지 못했어요</p>'), wiki: viewWiki, changelog: viewChangelog, settings: viewSettings, privacy: viewPrivacy };
  function render() {
    $('#tabs').innerHTML = TABS.map(([k, l]) => `<button class="${state.view === k ? 'on' : ''}" data-nav="${k}">${l}${k === 'shop' && window.Shop ? ` <span class="coin-chip">🪙${Shop.coins}</span>` : ''}</button>`).join('');
    { const on = $('#tabs .on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' }); }
    $('#versionChip').textContent = APP_VERSION_LABEL;
    // 로고 아래 배지: 어디서 쓰는 앱인지 (홈 화면 아이콘 배지와 같은 글자)
    // APK = android, exe = pc, 사파리에서 설치한 웹앱(아이폰 · 맥) = ios, 크롬 · 엣지에서 설치한 웹앱 = wedapp. 그냥 브라우저 탭에선 안 보인다.
    const ua = navigator.userAgent;
    const installed = window.matchMedia('(display-mode: standalone)').matches || window.matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
    const safari = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
      || (/Safari/.test(ua) && !/Chrome|Chromium|CriOS|Edg|OPR|Firefox|Android/.test(ua));
    const plat = window.moumAndroid ? 'android' : window.moumDesktop ? 'pc' : !installed ? '' : safari ? 'ios' : 'wedapp';
    Object.assign($('#platBadge'), { textContent: plat, hidden: !plat });
    // 플랫폼 배지 아래: 버전 배지 (코드명). 예: ios 아래에 mg09
    Object.assign($('#verBadge'), { textContent: CODENAME, hidden: !plat });
    let banner = state.notice ? `<div class="upd notice">${esc(state.notice)}</div>` : '';
    if (state.exeReady) banner = '<div class="upd">PC 앱 새 버전을 받아 두었어요 <button class="btn sm primary" data-act="restart">지금 다시 시작</button></div>';
    else if (state.update) banner = `<div class="upd">새 버전 <b>${esc(state.update.label)}</b> <button class="btn sm primary" data-act="install">업데이트</button> <button class="btn sm ghost" data-act="later">나중에</button></div>`;
    // 입력 중에 화면이 다시 그려져도 쓰던 글자와 커서는 그대로 둔다
    const keep = ['nickIn', 'themeCode'].map((id) => { const e = document.getElementById(id); return e ? { id, v: e.value, f: document.activeElement === e, p: e.selectionStart } : null; }).filter(Boolean);
    $('#view').innerHTML = banner + VIEWS[state.view]();
    if (state.mode) renderModeScreen();
    keep.forEach((k) => { const e = document.getElementById(k.id); if (!e) return; e.value = k.v; if (k.f) { e.focus(); try { e.setSelectionRange(k.p, k.p); } catch (x) { /* 무시 */ } } });
  }

  const go = (v) => { state.view = v; render(); window.scrollTo(0, 0); };

  let toastT = 0;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200);
  }

  /* ---------- 업데이트 ---------- */
  let noticeT = 0;
  function notice(msg, ms = 3000) { state.notice = msg; render(); clearTimeout(noticeT); noticeT = setTimeout(() => { state.notice = ''; render(); }, ms); }
  const ui = {
    toast, notice,
    prompt(info) { state.update = info; render(); },
  };
  async function install() {
    const info = state.update; if (!info) return;
    try { await Updater.install(info, (p) => toast(`업데이트 받는 중 ${p}%`)); toast('설치를 시작했어요'); } catch (e) { toast(`업데이트에 실패했습니다: ${e.message}`); }
  }

  /* ---------- 이벤트 ---------- */
  const ACTS = {
    pwa: async () => { if (!installEvt) return; installEvt.prompt(); try { await installEvt.userChoice; } catch (e) { /* 무시 */ } installEvt = null; render(); },
    'theme-skin': (el) => { Theme.set({ skin: el.dataset.skin }); render(); },
    lang: (el) => { if (window.I18N) I18N.set(el.dataset.l); },
    menubgm: (el) => { Bgm.setMenuOn(el.dataset.v === '1'); render(); },
    'bgm-on': () => { Bgm.setOn(true); render(); }, 'bgm-off': () => { Bgm.setOn(false); if (window.Bgm) Bgm.stop(); render(); }, 'bgm-track': (el) => { const i = Number(el.dataset.i); const need = i >= 0 ? Bgm.lockOf(i) : null; if (i >= 0) Bgm.preview(i); if (need && !(window.Shop && Shop.owned(need))) { toast('미리 듣기예요. 상점에서 사면 이 곡을 고를 수 있어요'); return; } Bgm.setTrack(i); render(); },
    'theme-mode': (el) => { Theme.set({ mode: el.dataset.mode }); render(); },
    'theme-accent': (el) => { Theme.set(Theme.current.skin ? { skinAccent: el.dataset.accent } : { accent: el.dataset.accent }); render(); },
    'theme-copy': async (el) => {
      const sk = Theme.all().find((m) => m.id === Theme.current.skin) || Theme.snapshot();
      const text = Theme.encode(sk, el.dataset.fmt === 'beatlog' ? Theme.BEATLOG_MARK : Theme.MARK);
      try { await navigator.clipboard.writeText(text); toast('테마 코드를 복사했어요'); } catch (e) { const i = $('#themeCode'); if (i) { i.value = text; i.select(); } toast('아래 칸의 코드를 직접 복사해 주세요'); }
    },
    'theme-save': () => {
      const sk = Theme.all().find((m) => m.id === Theme.current.skin) || Theme.snapshot();
      const text = Theme.encode(sk, Theme.BEATLOG_MARK); if (!text) { toast('저장할 테마가 없어요'); return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
      a.download = `${(sk.name || 'theme').replace(/[\\/:*?"<>|]/g, '_')}.tfrg`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    },
    'theme-file': () => $('#themeFile').click(),
    'theme-import': () => {
      const t = Theme.decode((($('#themeCode') || {}).value || '').trim());
      if (!t) { toast('올바른 테마 코드가 아니에요'); return; }
      Theme.saveMine(t); toast(`'${t.name}' 테마를 가져왔어요`); render();
    },
    'theme-make': (el) => themeForm('', Number(el.dataset.lv)),
    'theme-edit': () => themeForm(Theme.current.skin, 2),
    'theme-del': () => { if (confirm('이 테마를 지울까요?')) { Theme.removeMine(Theme.current.skin); render(); } },
    stage: (el) => Modes.startStage(Number(el.dataset.i)),
    mission: (el) => Modes.startMission(Number(el.dataset.i)),
    arcade: () => Modes.startArcade(),
    surv: () => Modes.startSurvival(),
    'surv-next': () => Modes.nextSurvival(),
    'arcade-next': () => Modes.nextArcade(),
    font: (el) => { Theme.setFont(el.dataset.font); render(); },
    'wiki-tab': (el) => { state.wikiTab = el.dataset.t; render(); },
    ser: (el) => { state.ser = el.dataset.ser; state.lim = 0; render(); window.scrollTo(0, 0); },
    'ser-back': () => { state.ser = null; state.lim = 0; render(); },
    'pack-only': () => { state.packOnly = !state.packOnly; state.ser = null; state.lim = 0; render(); },
    vm: (el) => { state.vm = el.dataset.vm; state.ser = null; state.lim = 0; render(); },
    more: () => { state.lim = (state.lim || SHOW) + SHOW; render(); },
    layout: (el) => { try { localStorage.setItem('moum.layout', el.dataset.lay); } catch (e) { /* 무시 */ } render(); },
    fav: (el) => { setFav(el.dataset.game); render(); },
    dev: (el) => { state.dev = el.dataset.dev; render(); },
    cat: (el) => { state.cat = el.dataset.cat; render(); },
    cur: (el) => { const c = MiniGames.cursors().find((x) => x.id === el.dataset.cur); if (c && c.req && !(window.Shop && Shop.owned(c.req))) { toast('상점에서 코인으로 사면 쓸 수 있어요 🔒'); go('shop'); return; } MiniGames.setCursor(el.dataset.cur); render(); },
    'mg-open': (el) => { const g = MG_LIST.find((x) => x.id === el.dataset.game); if (g && isLocked(g)) { toast('상점에서 추가팩을 사면 열려요 🔒'); go('shop'); return; } Modes.cancel(); MiniGames.open(el.dataset.game); },
    buy: (el) => { const ok = Shop.buy(el.dataset.pack); toast(ok ? '구매했어요! 게임 탭에서 플레이해 보세요 🎉' : '코인이 모자라요'); render(); },
    'pack-go': (el) => { state.ser = el.dataset.ser; state.lim = 0; state.vm = 'ser'; go('games'); },
    'mk-refresh': (el) => window.MARKET.act('mk-refresh', el.dataset), 'mk-sell': (el) => window.MARKET.act('mk-sell', el.dataset), 'mk-buy': (el) => window.MARKET.act('mk-buy', el.dataset), 'mk-del': (el) => window.MARKET.act('mk-del', el.dataset), 'mk-offer': (el) => window.MARKET.act('mk-offer', el.dataset), 'mk-yes': (el) => window.MARKET.act('mk-yes', el.dataset), 'mk-no': (el) => window.MARKET.act('mk-no', el.dataset),
    'ed-new': (el) => window.EDITOR.act('ed-new', el.dataset), 'ed-play': (el) => window.EDITOR.act('ed-play', el.dataset), 'ed-edit': (el) => window.EDITOR.act('ed-edit', el.dataset), 'ed-code': (el) => window.EDITOR.act('ed-code', el.dataset), 'ed-del': (el) => window.EDITOR.act('ed-del', el.dataset), 'ed-import': (el) => window.EDITOR.act('ed-import', el.dataset), 'ed-packcode': (el) => window.EDITOR.act('ed-packcode', el.dataset), 'ed-packlink': (el) => window.EDITOR.act('ed-packlink', el.dataset),
    'mode-open': (el) => { const pm = (window.PACK_MODES || []).find((m) => m.k === el.dataset.m); if (pm) { pm.open(); return; } state.mode = el.dataset.m; renderModeScreen(); },
    'mode-close': () => { Modes.cancel(); state.mode = null; renderModeScreen(); },
    run: (el) => { if (!Modes.startRun(el.dataset.k)) toast('열 수 없어요. 상점에서 모드를 샀는지 확인해 주세요'); },
    'run-next': (el) => Modes.nextRun(el.dataset.k),
    'go-shop': () => go('shop'),
    boss: () => Modes.startBoss(),
    'boss-next': () => Modes.nextBoss(),
    course: () => Modes.startCourse(),
    'course-next': () => Modes.nextCourse(),
    ta: () => Modes.startTA(),
    'ta-next': () => Modes.nextTA(),
    export: () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([Store.exportJson()], { type: 'application/json' }));
      const name = `minigame-moum-${new Date().toISOString().slice(0, 10)}.json`;
      if (window.moumAndroid && window.moumAndroid.saveText) { window.moumAndroid.saveText(name, Store.exportJson()); return; }
      a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    },
    import: () => $('#importFile').click(),
    check: () => Updater.check(ui, false),
    install, later: () => { state.update = null; render(); },
    restart: () => window.moumDesktop && window.moumDesktop.restartExe(),
    signup: () => account('signUp'),
    guest: () => Account.signInGuest().then(() => toast('게스트로 시작했어요')).catch((e) => accMsg(e.message)),
    link: async () => {
      const email = ($('#accEmail') || {}).value || '';
      if (!email.trim()) { accMsg('로그인 링크를 받을 이메일을 입력해 주세요'); return; }
      accMsg('보내는 중…', true);
      try { await Account.sendLink(email); accMsg('로그인 링크를 보냈어요. 메일함의 링크를 눌러 주세요 (스팸함도 확인해 주세요)', true); } catch (e) { accMsg(e.message); }
    },
    paste: () => completeLink(($('#accLink') || {}).value || ''),
    delete: async () => {
      if (!confirm('계정을 삭제할까요?\n서버에 저장된 기록과 계정이 지워지고 되돌릴 수 없어요. 이 기기의 기록은 남아요.')) return;
      try { await Account.deleteAccount(); toast('계정을 삭제했어요'); } catch (e) { accMsg(e.message); toast(e.message); }
    },
    reset: async () => {
      const email = ($('#accEmail') || {}).value || '';
      if (!email.trim()) { accMsg('비밀번호를 재설정할 이메일을 입력해 주세요'); return; }
      try { await Account.resetPassword(email); accMsg('재설정 메일을 보냈어요. 메일함을 확인해 주세요', true); } catch (e) { accMsg(e.message); }
    },
    sync: () => Account.syncNow().then(() => toast('동기화했어요')).catch(() => toast('동기화하지 못했어요')),
    signout: () => {
      if (Account.anon && !confirm('게스트 계정은 로그아웃하면 다시 들어올 수 없어요. 서버의 기록은 이 계정에 남고, 이 기기의 기록은 그대로예요. 로그아웃할까요?')) return;
      Account.signOut().then(() => toast('로그아웃했어요. 기록은 이 기기에 남아 있어요'));
    },
  };
  const accMsg = (t, ok) => { const el = $('#accMsg'); if (el) { el.textContent = t; el.classList.toggle('muted', !!ok); } };
  async function account(kind) {
    const email = ($('#accEmail') || {}).value || ''; const pw = ($('#accPw') || {}).value || '';
    if (!email.trim() || !pw) { accMsg('이메일과 비밀번호를 입력해 주세요'); return; }
    accMsg('처리하는 중…', true);
    try { await Account[kind](email, pw); toast(kind === 'signUp' ? '가입했어요. 기록을 동기화해요' : '로그인했어요'); } catch (e) { accMsg(e.message); }
  }
  /** 이메일 로그인 링크 완료 (웹: 주소의 링크 · 앱: 붙여넣은 링크) */
  async function completeLink(url, fromPage) {
    url = url.trim();
    if (!Account.isLink(url)) { accMsg('올바른 로그인 링크가 아니에요'); return false; }
    let email = Account.linkEmail;
    if (!email) { email = (prompt('로그인 링크를 요청할 때 쓴 이메일을 입력해 주세요') || '').trim(); if (!email) return false; }
    try { await Account.completeLink(url, email); toast('로그인했어요'); if (fromPage) history.replaceState(null, '', location.pathname); return true; } catch (e) { accMsg(e.message); toast(e.message); return false; }
  }
  document.addEventListener('toggle', (ev) => { if (ev.target.classList && ev.target.classList.contains('lg-beta')) state.betaOpen = ev.target.open; }, true);

  /* ---------- 결과 창: 미니게임이 끝날 때마다 뜬다 ---------- */
  let resT = 0;
  MiniGames.onResult((rid, score, rec, prev) => {
    const base = rid.replace(/(ez|hd)$/, (m) => (MG_LIST.some((g) => g.id === rid.slice(0, -2)) ? '' : m)); const g = MG_LIST.find((x) => x.id === base); if (!g) return;
    const dl = /ez$/.test(rid) && base !== rid ? ' (쉬움)' : /hd$/.test(rid) && base !== rid ? ' (어려움)' : '';
    clearTimeout(resT); document.body.classList.add('res-hide');
    resT = setTimeout(() => {
      if (!document.body.classList.contains('mg-open')) return;
      const isNew = !prev || (MG_LOWER_IS_BETTER[rid] ? score < prev.score : score > prev.score);
      const last = Modes.last, arc = Modes.arc, sv = Modes.surv;
      $('#resT').textContent = g.name + dl;
      $('#resScore').textContent = MiniGames.fmt(rid, rec);
      $('#resBadge').hidden = !(isNew && score > 0 || (MG_LOWER_IS_BETTER[rid] && isNew));
      const gain = window.Shop ? Shop.add(isNew ? 10 : 3, isNew ? '새 최고 기록' : '플레이') : 0;
      $('#resBest').textContent = (prev ? `이전 최고: ${MiniGames.fmt(rid, prev)}` : '첫 기록이에요!') + (gain ? ` · +${gain} 🪙` : '');
      const mm = $('#resMsg'); mm.hidden = !last; mm.textContent = last ? last.msg : ''; mm.classList.toggle('ok', !!(last && last.ok));
      // 모드 중이면 "다시 하기" 대신 모드 흐름을 이어 간다
      const again = $('#resAgain'); again.dataset.go = 'again'; again.textContent = '다시 하기';
      const bs = Modes.boss, cs = Modes.course, tm = Modes.ta;
      if (last && last.mode === 'boss') { if (bs && !bs.over) { again.dataset.go = 'boss'; again.textContent = '다음 보스'; } else { again.dataset.go = 'close'; again.textContent = '결과 보기'; } }
      else if (last && last.mode === 'course') { if (cs && !cs.over && cs.n < cs.games.length && cs.lives > 0) { again.dataset.go = 'course'; again.textContent = '다음 게임'; } else { again.dataset.go = 'course'; again.textContent = '결과 보기'; } }
      else if (last && last.mode === 'timeattack') { if (tm && !tm.over) { again.dataset.go = 'ta'; again.textContent = '다음 게임'; } else { again.dataset.go = 'close'; again.textContent = '결과 보기'; } }
      else if (last && last.mode === 'run') { const rr = Modes.runs[last.k]; again.dataset.go = 'run'; again.textContent = rr && !rr.over && rr.lives > 0 && (!rr.total || rr.n < rr.total) ? '다음 게임' : '결과 보기'; }
      else if (last && last.mode === 'arcade' && arc && !arc.over) { again.dataset.go = 'arc'; again.textContent = '다음 게임'; }
      else if (last && last.mode === 'arcade') { again.dataset.go = 'close'; again.textContent = '결과 보기'; }
      else if (last && last.mode === 'survival' && sv && !sv.over) { again.dataset.go = 'surv'; again.textContent = '다음 게임'; }
      else if (last && last.mode === 'survival') { again.dataset.go = 'close'; again.textContent = '결과 보기'; }
      else if (last && last.mode === 'stage' && last.ok) { again.dataset.go = 'close'; again.textContent = '스테이지로'; }
      again.dataset.id = base;
      const dlg = $('#result'); if (!dlg.open) dlg.showModal();
    }, 700);
  });
  $('#resClose').addEventListener('click', () => { document.body.classList.remove('res-hide'); $('#result').close(); MiniGames.close(); });
  $('#resAgain').addEventListener('click', (ev) => {
    const go2 = ev.currentTarget.dataset.go, id = ev.currentTarget.dataset.id; document.body.classList.remove('res-hide'); $('#result').close();
    if (go2 === 'run') { MiniGames.close(); Modes.nextRun(); } else if (go2 === 'boss') { MiniGames.close(); Modes.nextBoss(); } else if (go2 === 'course') { MiniGames.close(); Modes.nextCourse(); } else if (go2 === 'ta') { MiniGames.close(); Modes.nextTA(); }
    else if (go2 === 'arc') { MiniGames.close(); Modes.nextArcade(); } else if (go2 === 'surv') { MiniGames.close(); Modes.nextSurvival(); }
    else if (go2 === 'close') { MiniGames.close(); } else { const cur = id; MiniGames.close(); setTimeout(() => MiniGames.open(cur), 0); }
  });
  $('#result').addEventListener('cancel', () => { document.body.classList.remove('res-hide'); MiniGames.close(); });

  /* ---------- 튜토리얼 ---------- */
  const TOUR = [
    { t: 'GAME BOX 에 오신 걸 환영해요 🎮', b: '리듬 · 순발 · 감각 · 두뇌 · 기억까지, 짧게 즐기는 미니게임 모음이에요. 1분이면 둘러볼 수 있어요.' },
    { t: '게임', nav: 'games', b: '카드를 누르면 바로 시작해요. 카드 앞의 태그는 분류고, 위쪽 버튼으로 분류별로 걸러 볼 수 있어요. 최고 기록은 카드 아래에 남아요.' },
    { t: '모드', nav: 'modes', b: '모드 탭에는 모드 목록만 있어요. 모드를 누르면 따로 화면이 열려서 거기서 진행해요 (미니게임과 같은 방식). 스테이지 · 미션 · 아케이드 · 서바이벌 · 보스전 · 타임 어택과 도전 모드가 있고, 🔒는 상점에서 코인으로 열어요.' },
    { t: '상점', nav: 'shop', b: '게임을 하면 코인이 쌓여요. 코인으로 추가팩을 사면 새 게임 10종이 열려요. 코인과 구매 내역은 로그인하면 계정과 동기화돼요.' },
    { t: '위키', nav: 'wiki', b: '게임마다 하는 법과 공략, 모드 목표 점수가 정리돼 있어요. 검색도 돼요.' },
    { t: '설정', nav: 'settings', b: '테마 20종과 테마 에디터, 로그인 · 기록 동기화, 업데이트 확인이 여기 있어요. 로그인하면 다른 기기에서도 기록이 이어져요.' },
    { t: '업데이트 로그', nav: 'changelog', b: '새 버전에서 바뀐 점이 쌓여요. 베타 기간 기록은 접었다 펼 수 있어요. 이제 게임을 즐겨 보세요!' },
  ];
  let tourI = -1;
  function tourShow(i) {
    tourI = i; const st = TOUR[i];
    document.querySelectorAll('.tour-hl').forEach((e) => e.classList.remove('tour-hl'));
    if (st.nav) { go(st.nav); const t = document.querySelector(`#tabs [data-nav="${st.nav}"]`); if (t) t.classList.add('tour-hl'); }
    $('#tourT').textContent = st.t; $('#tourB').textContent = st.b;
    $('#tourDots').innerHTML = TOUR.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('');
    $('#tourPrev').hidden = i === 0; $('#tourNext').textContent = i === TOUR.length - 1 ? '시작하기' : '다음';
    $('#tour').classList.add('on');
  }
  function tourEnd() {
    tourI = -1; $('#tour').classList.remove('on'); document.querySelectorAll('.tour-hl').forEach((e) => e.classList.remove('tour-hl'));
    try { localStorage.setItem('moum.tour', '1'); } catch (e) { /* 무시 */ }
    go('games');
  }
  ACTS.tour = () => tourShow(0);
  $('#tourNext').addEventListener('click', () => (tourI >= TOUR.length - 1 ? tourEnd() : tourShow(tourI + 1)));
  $('#tourPrev').addEventListener('click', () => tourI > 0 && tourShow(tourI - 1));
  $('#tourSkip').addEventListener('click', tourEnd);
  document.addEventListener('keydown', (ev) => { if (tourI >= 0 && ev.key === 'Escape') tourEnd(); });
  // 처음 켰을 때만 자동으로 보여 준다 (이메일 로그인 링크로 들어온 경우는 건너뜀)
  try { if (localStorage.getItem('moum.tour') !== '1' && !Account.isLink(location.href)) setTimeout(() => tourShow(0), 700); } catch (e) { /* 무시 */ }
  document.addEventListener('submit', (ev) => {
    if (ev.target.dataset.actForm === 'signin') { ev.preventDefault(); account('signIn'); } });
  document.addEventListener('click', (ev) => {
    const nav = ev.target.closest('[data-nav]');
    if (nav) { ev.preventDefault(); go(nav.dataset.nav); return; }
    const el = ev.target.closest('[data-act]');
    if (el && ACTS[el.dataset.act]) ACTS[el.dataset.act](el);
  });
  /* 한글 입력 중(조합 중)에는 화면을 다시 그리지 않아요. 다시 그리면 글자가 ㅎ ㅏ ㄴ 처럼 풀어져 써져요 */
  const searchRender = (t) => {
    const g = t.id === 'gameQ';
    if (g) state.gq = t.value; else state.wq = t.value;
    const pos = t.selectionStart; render();
    const n = $(g ? '#gameQ' : '#wikiQ'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) { /* 무시 */ } }
  };
  document.addEventListener('compositionend', (ev) => { if (ev.target.id === 'gameQ' || ev.target.id === 'wikiQ') searchRender(ev.target); });
  document.addEventListener('input', (ev) => {
    if ((ev.target.id === 'gameQ' || ev.target.id === 'wikiQ') && ev.isComposing) { if (ev.target.id === 'gameQ') state.gq = ev.target.value; else state.wq = ev.target.value; return; }
    if (ev.target.id === 'gameQ') { state.gq = ev.target.value; const pos = ev.target.selectionStart; render(); const n = $('#gameQ'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } return; }
    if (ev.target.id !== 'wikiQ') return;
    state.wq = ev.target.value; const pos = ev.target.selectionStart; render();
    const n = $('#wikiQ'); if (n) { n.focus(); n.setSelectionRange(pos, pos); }
  });
  document.addEventListener('change', (ev) => {
    if (ev.target.id === 'gameSort') { state.sort = ev.target.value; render(); }
    if (ev.target.id === 'themeCustom') { const cur = Theme.current; Theme.set(cur.skin ? { skinAccent: 'custom', custom: ev.target.value } : { accent: 'custom', custom: ev.target.value }); render(); }
    if (ev.target.id === 'autoUpd') Updater.auto = ev.target.checked;
    if (ev.target.id === 'themeFile' && ev.target.files[0]) {
      const f = ev.target.files[0]; ev.target.value = '';
      f.text().then((txt) => { const t = Theme.decode(txt); if (!t) { toast('.tfrg 파일을 읽지 못했어요'); return; } Theme.saveMine(t); toast(`'${t.name}' 테마를 가져왔어요`); render(); }).catch(() => toast('.tfrg 파일을 읽지 못했어요'));
    }
    if (ev.target.id === 'importFile' && ev.target.files[0]) {
      ev.target.files[0].text().then((t) => { Store.importJson(t); toast('기록을 가져왔어요'); render(); }).catch(() => toast('가져오지 못했어요: 올바른 백업 파일이 아니에요'));
    }
  });
  // 게임을 닫고 돌아오면 최고 기록을 새로 보여 준다
  let wasGame = false;
  new MutationObserver(() => { if (!document.body.classList.contains('mg-open')) { if (document.body.classList.contains('res-hide')) document.body.classList.remove('res-hide'); if (state.view === 'games') render(); if (state.mode && wasGame) renderModeScreen(); } wasGame = document.body.classList.contains('mg-open'); })
    .observe(document.body, { attributes: true, attributeFilter: ['class'] });

  // 계정 상태가 바뀌면 설정 화면을 다시 그린다 (입력 중이 아닐 때만). 서버에서 기록을 받았으면 게임 목록의 최고 기록도 새로 그린다
  // 계정 상태가 바뀔 때: 로그인 여부가 바뀌었을 때만 화면을 다시 그리고, 상태 글자는 그 자리에서만 바꾼다 (다시 그리면 글자가 깜박여요)
  let accKey = '';
  const accStatText = () => { const t = { off: '로그아웃 상태', connecting: '연결하는 중…', idle: '동기화됨', syncing: '동기화됨', offline: Account.error || '오프라인', error: Account.error || '오류' }[Account.status] || ''; const w = Account.lastAt && Account.status !== 'offline' && Account.status !== 'error' ? ` (${new Date(Account.lastAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })})` : ''; return `· ${t}${w}`; };
  Account.onChange(() => {
    const key = `${!!Account.user}|${Account.anon}|${Account.email}`;
    if (key !== accKey) { accKey = key; const typing = document.activeElement && /INPUT/.test(document.activeElement.tagName); if (state.view === 'settings' && !typing) render(); return; }
    const el = $('#accStat'); if (el) { const t = accStatText(); if (el.textContent !== t) el.textContent = t; }
  });
  Account.onApplied = () => { if (state.view === 'games' && !document.body.classList.contains('mg-open')) render(); toast('다른 기기의 기록을 받았어요'); };
  MG_LIST.forEach((g) => { Modes.NAME[g.id] = g.name; });
  Modes.cat = (id) => { const g = MG_LIST.find((x) => x.id === id); return g ? (g.r ? 'rhythm' : g.cat) : ''; };
  if (window.Shop) Shop.onChange(() => { if (!document.body.classList.contains('mg-open') && (state.view === 'shop' || state.view === 'games')) render(); });
  window.addEventListener('market-change', () => { if (state.view === 'market' && !document.body.classList.contains('mg-open')) { const t = document.activeElement; if (t && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return; render(); } });
  window.addEventListener('editor-change', () => { if (!document.body.classList.contains('mg-open')) render(); });
  window.__toast = toast;
  window.addEventListener('pm-close', () => { if (state.view === 'modes') render(); });
  Modes.onChange((msg) => { if (msg) toast(msg); if (state.mode && !document.body.classList.contains('mg-open')) renderModeScreen(); });
  Modes.favGames = () => favs();

  /* ---------- 이스터 에그 ---------- */
  // 1) 로고 아이콘을 7번 빠르게 누르면 빙글 돈다  2) ↑↑↓↓←→←→ B A 를 누르면 무지개
  let eggN = 0, eggT = 0;
  document.addEventListener('click', (ev) => {
    const img = ev.target.closest('.brand-icon img'); if (!img) return;
    clearTimeout(eggT); eggT = setTimeout(() => { eggN = 0; }, 900);
    if (++eggN >= 7) { eggN = 0; img.classList.add('egg-spin'); setTimeout(() => img.classList.remove('egg-spin'), 900); toast('🎮 GAME BOX 를 찾아 주셔서 고마워요! — cupompu'); }
  });
  const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']; let kq = [];
  document.addEventListener('keydown', (ev) => {
    kq.push(ev.key.length === 1 ? ev.key.toLowerCase() : ev.key); kq = kq.slice(-KONAMI.length);
    if (kq.join() === KONAMI.join()) { kq = []; document.documentElement.classList.add('egg-rainbow'); setTimeout(() => document.documentElement.classList.remove('egg-rainbow'), 10500); toast('🌈 코나미 코드! 무지개를 드릴게요'); }
  });
  // 새로고침으로 새 버전이 열렸으면 알린다 (웹은 열 때마다 최신 파일을 받아서 업데이트가 조용히 끝나기 때문)
  try {
    const seen = Number(localStorage.getItem('moum.seenCode') || 0);
    if (seen && seen < VERSION_CODE) setTimeout(() => notice(`${APP_VERSION_LABEL}(으)로 업데이트했어요`, 4000), 600);
    localStorage.setItem('moum.seenCode', String(VERSION_CODE));
  } catch (e) { /* 무시 */ }
  Account.autoStart();
  if (Account.isLink(location.href)) { state.view = 'settings'; render(); completeLink(location.href, true); }
  render();
  if (window.moumDesktop && window.moumDesktop.onExeReady) window.moumDesktop.onExeReady((info) => {
    // 자동 업데이트가 켜져 있으면 받자마자 알아서 다시 시작한다 (잠깐 알리고 3초 뒤). 꺼져 있으면 버튼으로 묻는다
    if (Updater.auto) { toast('PC 앱 새 버전을 받았어요. 3초 뒤 자동으로 다시 시작해요'); setTimeout(() => window.moumDesktop.restartExe(), 3000); return; }
    state.exeReady = info || {}; render();
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { Updater.autoCheck(ui); Updater.webWatch(ui); } });
  Updater.autoCheck(ui); Updater.webWatch(ui);
  setInterval(() => Updater.webWatch(ui), 2 * 60 * 1000);
  if ('serviceWorker' in navigator && Updater.isWeb() && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
