/* GAME BOX 화면: 게임 목록(미니게임) · 업데이트 내역 · 설정(포인터 · 기록 백업 · 앱 다운로드 · 업데이트) */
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
        <p>${esc(Account.email)} <span class="muted small">· ${esc(stText[Account.status] || '')}${when}</span></p>
        <div class="row"><button class="btn" data-act="sync">지금 동기화</button><button class="btn ghost" data-act="signout">로그아웃</button><button class="btn danger" data-act="delete">계정 삭제</button></div>
        <p class="acc-msg small muted" id="accMsg"></p>
        <p class="muted small">같은 계정으로 로그인한 웹 · PC 앱 · Android 앱이 같은 최고 기록을 써요. 기기마다 기록이 다르면 게임마다 더 좋은 기록이 남아요.</p>` : Account.user ? `
        <p>게스트 계정 <span class="muted small">· ${esc(stText[Account.status] || '')}${when}</span></p>
        <div class="row"><button class="btn" data-act="sync">지금 동기화</button><button class="btn ghost" data-act="signout">로그아웃</button><button class="btn danger" data-act="delete">계정 삭제</button></div>
        <p class="muted small">게스트 계정은 이 기기에서만 이어 쓸 수 있어요. 아래에서 이메일을 연결하면 기록 그대로 다른 기기에서도 로그인할 수 있어요.</p>${form(true)}` : `${form(false)}
        <p class="muted small">로그인하면 최고 기록이 계정에 저장돼서 다른 기기에서도 이어져요. 로그인하지 않아도 모든 게임을 할 수 있고, 기록은 이 기기에 저장돼요. 가입하면 <a href="#privacy" data-nav="privacy">개인정보 처리방침</a>에 동의한 것으로 봐요.</p>`;
    return `<div class="view-head"><h1>설정</h1></div>
      <section class="panel">
        <h4 class="sub">계정 · 기록 동기화</h4>${acc}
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

  /* ---------- 개인정보 처리방침 ---------- */
  function viewPrivacy() {
    const ISSUES = 'https://github.com/jkyou1127-ship-it/mini-game-moum/issues';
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
          <li>설정의 <b>기록 백업 → 내려받기</b>로 내 기록을 파일로 받을 수 있어요.</li>
          <li>그 밖의 열람 · 정정 · 삭제 요청은 아래 문의처로 알려 주세요.</li>
        </ul>

        <h3>6. 이 기기에 저장되는 것</h3>
        <p>기록 · 설정(localStorage), 로그인 유지(브라우저 저장소), 오프라인 실행을 위한 앱 파일(서비스 워커 캐시)이 이 기기에 저장돼요. 브라우저 설정에서 지우거나 앱을 삭제하면 사라져요.</p>

        <h3>7. 안전성 확보 조치</h3>
        <ul><li>모든 통신은 암호화(HTTPS)돼요.</li><li>서버 규칙으로 <b>본인만</b> 자기 기록을 읽고 쓸 수 있어요.</li></ul>

        <h3>8. 만 14세 미만</h3>
        <p>만 14세 미만 아동은 법정대리인의 동의 없이 가입(로그인)하지 말아 주세요. 로그인 없이도 모든 게임을 쓸 수 있어요.</p>

        <h3>9. 문의</h3>
        <p>운영자 cupompu · <a href="${ISSUES}" target="_blank" rel="noopener">GitHub 이슈</a>로 문의해 주세요.</p>

        <h3>10. 방침의 변경</h3>
        <p>이 방침이 바뀌면 이 페이지와 <a href="#changelog" data-nav="changelog">업데이트 내역</a>에 알려요.</p>
      </section>`;
  }

  const VIEWS = { games: viewGames, changelog: viewChangelog, settings: viewSettings, privacy: viewPrivacy };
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
  document.addEventListener('submit', (ev) => { if (ev.target.dataset.actForm === 'signin') { ev.preventDefault(); account('signIn'); } });
  document.addEventListener('click', (ev) => {
    const nav = ev.target.closest('[data-nav]');
    if (nav) { ev.preventDefault(); go(nav.dataset.nav); return; }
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

  // 계정 상태가 바뀌면 설정 화면을 다시 그린다 (입력 중이 아닐 때만). 서버에서 기록을 받았으면 게임 목록의 최고 기록도 새로 그린다
  Account.onChange(() => { const typing = document.activeElement && /INPUT/.test(document.activeElement.tagName); if (state.view === 'settings' && !typing) render(); });
  Account.onApplied = () => { if (state.view === 'games' && !document.body.classList.contains('mg-open')) render(); toast('다른 기기의 기록을 받았어요'); };
  Account.autoStart();
  if (Account.isLink(location.href)) { state.view = 'settings'; render(); completeLink(location.href, true); }
  render();
  if (window.moumDesktop && window.moumDesktop.onExeReady) window.moumDesktop.onExeReady((info) => { state.exeReady = info || {}; render(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) Updater.autoCheck(ui); });
  Updater.autoCheck(ui);
  if ('serviceWorker' in navigator && Updater.isWeb() && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
