/* MINI ARCADE 화면: 게임 목록(미니게임) · 업데이트 내역 · 설정(포인터 · 기록 백업 · 앱 다운로드 · 업데이트) */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  /* ---------- 미니게임 목록 ----------
   * r: 리듬게임 관련이면 R 표식 · m: 모바일(터치) 권장이면 M 표식 */
  const MG_CATS = [['rhythm', '<i class="mg-r">R</i> 리듬 전용'], ['reflex', '순발력'], ['sense', '감각'], ['heal', '힐링']];
  const mgIn = (g, k) => (k === 'rhythm' ? !!g.r : !g.r && g.cat === k);
  const MG_LIST = [
    { id: 'copy', cat: 'rhythm', r: true, name: '리듬 따라 치기', desc: '한 마디 리듬을 듣고 똑같이 치기. 5판, 갈수록 어려워져요 (소리 나요)' },
    { id: 'trill', m: true, cat: 'rhythm', r: true, name: '트릴 연타 (10초)', desc: '왼쪽 · 오른쪽 번갈아 치기. 같은 쪽 두 번이면 콤보 끊김 (F · J)' },
    { id: 'hold', cat: 'rhythm', r: true, name: '롱노트 떼기', desc: '누르고 있다가 롱노트 끝이 판정선에 닿는 순간 떼기. 5개' },
    { id: 'speed', cat: 'rhythm', r: true, name: '하이스피드 맞추기', desc: '노트마다 내려오는 속도가 달라요. 판정선에 닿는 순간 치기. 10개' },
    { id: 'react', cat: 'reflex', name: '반응 속도', desc: '판이 초록으로 바뀌는 순간 누르기. 5번 평균(ms)' },
    { id: 'tap', cat: 'reflex', name: '마우스 연타 (10초)', desc: '10초 동안 최대한 많이 누르기. 초당 횟수(CPS)도 나와요' },
    { id: 'stop', cat: 'reflex', name: '타이밍 멈추기', desc: '왔다 갔다 하는 막대를 칸 안에서 멈추기. 맞힐수록 칸이 좁아지고 빨라져요' },
    { id: 'color', cat: 'reflex', name: '글자 색 맞히기', desc: '글자 뜻 말고 칠해진 색 고르기. 20문제, 틀리면 +1초' },
    { id: 'circle', m: true, cat: 'sense', name: '원 그리기', desc: '한 붓에 최대한 동그란 원 그리기. 얼마나 동그란지 %로' },
    { id: 'knob', m: true, cat: 'sense', name: '막대 따라가기', desc: '좌우로 도망가는 목표에 15초 동안 막대 붙이기 (끌기 / ← →)' },
    { id: 'simon', m: true, cat: 'sense', name: '패턴 기억하기', desc: '소리와 함께 빛나는 4색 판 순서를 기억해서 그대로 누르기. 한 번 틀리면 끝, 갈수록 길어져요 (소리 나요)' },
    { id: 'pitch', cat: 'sense', name: '음높이 비교', desc: '두 소리 중 더 높은 쪽 고르기. 맞힐수록 차이가 작아져요 (소리 나요)' },
    { id: 'card', m: true, cat: 'heal', name: '카드 태그', desc: '리듬게임 엔트리처럼 리더기에 터치 → 접속 → 로그인. 리더기 · 방식은 할 때마다 랜덤 (점수 없음)' },
    { id: 'name', cat: 'heal', name: '닉네임 정하기', desc: '랭킹 등록 화면처럼 글자를 돌려 내 오락실 닉네임 정하기 (점수 없음)' },
  ];
  const mgCard = (g) => `<button class="mg-card" data-act="mg-open" data-game="${g.id}"><b>${g.r ? '<i class="mg-r" title="리듬게임 관련">R</i>' : ''}${g.m ? '<i class="mg-m" title="모바일 권장">M</i>' : ''}${esc(g.name)}</b><span>${esc(g.desc)}</span><small>${esc(MiniGames.best(g.id))}</small></button>`;

  const state = { view: 'games', cat: 'all', update: null, exeReady: null };
  const TABS = [['games', '게임'], ['changelog', '업데이트 내역'], ['settings', '설정']];

  /* ---------- 화면 ---------- */
  function viewGames() {
    const c = state.cat;
    const chips = [['all', '전체'], ...MG_CATS].map(([k, l]) => `<button class="${c === k ? 'on' : ''}" data-act="cat" data-cat="${k}">${l} <span>${k === 'all' ? MG_LIST.length : MG_LIST.filter((g) => mgIn(g, k)).length}</span></button>`).join('');
    const groups = MG_CATS.filter(([k]) => c === 'all' || c === k)
      .map(([k, l]) => `${c === 'all' ? `<h4 class="sub">${l}</h4>` : ''}<div class="mg-list">${MG_LIST.filter((g) => mgIn(g, k)).map(mgCard).join('')}</div>`).join('');
    return `<div class="view-head"><h1>미니게임</h1></div>
      <section class="panel"><div class="seg mg-cats" role="tablist">${chips}</div>${groups}
        <p class="muted small"><i class="mg-r">R</i> 리듬게임 관련 · <i class="mg-m">M</i> 모바일 권장 (손가락으로 하면 더 좋아요). 최고 기록은 이 기기에 저장돼요.</p>
      </section>`;
  }

  function viewChangelog() {
    const logs = CHANGELOG.map((c) => `<div class="log"><h3>${esc(versionLabel(c.build, c.version, c.beta))} <span class="muted small">${esc(c.date || '')} · 코드 ${c.code}</span></h3><ul>${c.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></div>`).join('');
    return `<div class="view-head"><h1>업데이트 내역</h1></div><section class="panel">${logs}</section>`;
  }

  function viewSettings() {
    const curNow = MiniGames.getCursor();
    const curChips = MiniGames.cursors().map((c) => `<button class="${curNow === c.id ? 'on' : ''}" data-act="cur" data-cur="${c.id}"${c.css ? ` style="cursor:${c.css.replace(/"/g, "'")}"` : ''}>${c.name}</button>`).join('');
    const where = Updater.isAndroidApp() ? 'Android 앱' : window.moumDesktop ? 'PC 앱' : '웹';
    const dl = Updater.isWeb() ? `
      <h4 class="sub">앱 받기</h4>
      <div class="row"><a class="btn" href="${Updater.apkUrl()}">Android 앱 (APK)</a><a class="btn" href="${Updater.exeUrl()}">Windows 앱 (exe, 설치 없이 실행)</a></div>
      <p class="muted small">iOS는 웹 전용이에요: Safari → 공유 → 홈 화면에 추가. 그 밖의 브라우저(Chrome · Edge)는 주소창의 설치 버튼으로 웹 앱을 설치할 수 있어요.</p>` : '';
    return `<div class="view-head"><h1>설정</h1></div>
      <section class="panel">
        <h4 class="sub">게임 안 마우스 포인터</h4>
        <div class="seg">${curChips}</div>
        <p class="muted small">미니게임을 하는 동안 마우스 포인터 모양이에요 (컴퓨터에서만 보여요).</p>
        <h4 class="sub">기록 백업</h4>
        <div class="row"><button class="btn" data-act="export">내려받기</button><button class="btn" data-act="import">가져오기</button><input type="file" id="importFile" accept="application/json,.json" hidden></div>
        <p class="muted small">가져올 때는 게임마다 더 좋은 기록이 남아요.</p>
        <h4 class="sub">버전</h4>
        <p>${esc(APP_VERSION_LABEL)} · ${where}</p>
        <div class="row"><button class="btn" data-act="check">업데이트 확인</button>
          ${Updater.isWeb() ? '' : `<label class="small"><input type="checkbox" id="autoUpd" ${Updater.auto ? 'checked' : ''}> 켤 때 새 버전을 바로 받기</label>`}</div>
        ${dl}
      </section>`;
  }

  const VIEWS = { games: viewGames, changelog: viewChangelog, settings: viewSettings };
  function render() {
    $('#tabs').innerHTML = TABS.map(([k, l]) => `<button class="${state.view === k ? 'on' : ''}" data-nav="${k}">${l}</button>`).join('');
    $('#versionChip').textContent = APP_VERSION_LABEL;
    let banner = '';
    if (state.exeReady) banner = '<div class="upd">PC 앱 새 버전을 받아 두었어요 <button class="btn sm primary" data-act="restart">지금 다시 시작</button></div>';
    else if (state.update) banner = `<div class="upd">새 버전 <b>${esc(state.update.label)}</b> <button class="btn sm primary" data-act="install">업데이트</button> <button class="btn sm ghost" data-act="later">나중에</button></div>`;
    $('#view').innerHTML = banner + VIEWS[state.view]();
  }
  const go = (v) => { state.view = v; render(); window.scrollTo(0, 0); };

  let toastT = 0;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200);
  }

  /* ---------- 업데이트 ---------- */
  const ui = {
    toast,
    prompt(info) { state.update = info; render(); },
  };
  async function install() {
    const info = state.update; if (!info) return;
    try { await Updater.install(info, (p) => toast(`업데이트 받는 중 ${p}%`)); toast('설치를 시작했어요'); } catch (e) { toast(`업데이트에 실패했습니다: ${e.message}`); }
  }

  /* ---------- 이벤트 ---------- */
  const ACTS = {
    cat: (el) => { state.cat = el.dataset.cat; render(); },
    cur: (el) => { MiniGames.setCursor(el.dataset.cur); render(); },
    'mg-open': (el) => MiniGames.open(el.dataset.game),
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
  };
  document.addEventListener('click', (ev) => {
    const nav = ev.target.closest('[data-nav]');
    if (nav) { go(nav.dataset.nav); return; }
    const el = ev.target.closest('[data-act]');
    if (el && ACTS[el.dataset.act]) ACTS[el.dataset.act](el);
  });
  document.addEventListener('change', (ev) => {
    if (ev.target.id === 'autoUpd') Updater.auto = ev.target.checked;
    if (ev.target.id === 'importFile' && ev.target.files[0]) {
      ev.target.files[0].text().then((t) => { Store.importJson(t); toast('기록을 가져왔어요'); render(); }).catch(() => toast('가져오지 못했어요: 올바른 백업 파일이 아니에요'));
    }
  });
  // 게임을 닫고 돌아오면 최고 기록을 새로 보여 준다
  new MutationObserver(() => { if (!document.body.classList.contains('mg-open') && state.view === 'games') render(); })
    .observe(document.body, { attributes: true, attributeFilter: ['class'] });

  render();
  if (window.moumDesktop && window.moumDesktop.onExeReady) window.moumDesktop.onExeReady((info) => { state.exeReady = info || {}; render(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) Updater.autoCheck(ui); });
  Updater.autoCheck(ui);
  if ('serviceWorker' in navigator && Updater.isWeb() && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
