/* GAME BOX 화면: 게임 목록(미니게임) · 업데이트 내역 · 설정(포인터 · 기록 백업 · 앱 다운로드 · 업데이트) */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  /* ---------- 미니게임 목록 ----------
   * r: 리듬게임 관련이면 R 표식 · m: 모바일(터치) 권장이면 M 표식 */
  const MG_CATS = [['rhythm', '<i class="mg-tag">리듬</i> 리듬 전용'], ['reflex', '<i class="mg-tag t-reflex">순발</i> 순발력'], ['sense', '<i class="mg-tag t-sense">감각</i> 감각']];
  const TAGS = { rhythm: ['리듬', ''], reflex: ['순발', 't-reflex'], sense: ['감각', 't-sense'] };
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
    /* 오리지널 (js/originals.js) */
    { id: 'bpm', o: true, cat: 'rhythm', r: true, name: 'BPM 감 잡기', desc: '박자 8번을 듣고 같은 속도로 8번 두드리기. 3판 평균 (소리 나요)' },
    { id: 'flick', o: true, m: true, cat: 'rhythm', r: true, name: '방향 플릭', desc: '화살표 방향으로 밀어 넘기기 (방향키). 20초, 맞힌 수 − 틀린 수' },
    { id: 'aim', o: true, m: true, cat: 'reflex', name: '에임 연습', desc: '나타나는 동그라미를 눌러 없애기. 1.1초 안에 못 누르면 사라져요. 20초' },
    { id: 'dodge', o: true, m: true, cat: 'reflex', name: '블록 피하기', desc: '떨어지는 블록을 피해 오래 버티기. 갈수록 빨라져요 (← → · 끌기)' },
    { id: 'keys', o: true, cat: 'reflex', name: '키 누르기', desc: '나온 글자 키 누르기 (A S D F J K L). 20초, 틀리면 콤보 끊김' },
    { id: 'schulte', o: true, m: true, cat: 'sense', name: '숫자 순서 터치', desc: '섞인 1~25 를 순서대로 최대한 빨리 누르기 (빠를수록 좋아요)' },
    { id: 'pmatch', o: true, cat: 'sense', name: '음 맞추기', desc: '들려준 음과 같은 높이를 슬라이더로 찾기. 5판 평균 (소리 나요)' },
    { id: 'ticks', o: true, cat: 'sense', name: '5초 감각', desc: '시계가 사라진 뒤에도 속으로 세다가 정확히 5.00초에 멈추기. 3판' },
    { id: 'mathrush', o: true, cat: 'sense', name: '암산 러시', desc: '보기 4개 중 답 고르기 (1~4 키). 30초, 맞힌 수 − 틀린 수' },
  ];
  const mgCard = (g) => `<button class="mg-card" data-act="mg-open" data-game="${g.id}"><b><i class="mg-tag ${TAGS[g.r ? 'rhythm' : g.cat][1]}">${TAGS[g.r ? 'rhythm' : g.cat][0]}</i>${g.m ? '<i class="mg-m" title="모바일 권장">M</i>' : ''}${esc(g.name)}</b><span>${esc(g.desc)}</span><small>${esc(MiniGames.best(g.id))}</small></button>`;

  const state = { view: 'games', cat: 'all', update: null, exeReady: null };
  const TABS = [['games', '게임'], ['modes', '모드'], ['wiki', '위키'], ['changelog', '업데이트 내역'], ['settings', '설정']];

  /* ---------- 화면 ---------- */
  function viewGames() {
    const c = state.cat;
    const chips = [['all', '전체'], ...MG_CATS].map(([k, l]) => `<button class="${c === k ? 'on' : ''}" data-act="cat" data-cat="${k}">${l} <span>${k === 'all' ? MG_LIST.length : MG_LIST.filter((g) => mgIn(g, k)).length}</span></button>`).join('');
    const groups = MG_CATS.filter(([k]) => c === 'all' || c === k)
      .map(([k, l]) => `${c === 'all' ? `<h4 class="sub">${l}</h4>` : ''}<div class="mg-list">${MG_LIST.filter((g) => mgIn(g, k)).map(mgCard).join('')}</div>`).join('');
    return `<div class="view-head"><h1>미니게임</h1></div>
      <section class="panel"><div class="seg mg-cats" role="tablist">${chips}</div>${groups}
        <p class="muted small">앞의 태그는 분류예요 · <i class="mg-m">M</i> 모바일 권장 (손가락으로 하면 더 좋아요). 최고 기록은 이 기기에 저장돼요.</p>
      </section>`;
  }

  /* ---------- 모드: 스테이지 · 미션 · 아케이드 ---------- */
  const gname = (id) => (MG_LIST.find((g) => g.id === id) || { name: id }).name;
  function viewModes() {
    Modes.ensureDay();
    const m = Modes.st, arc = Modes.arc;
    const stages = Modes.STAGES.map((x, i) => `<button class="stage ${i < m.stage ? 'clear' : i > m.stage ? 'lock' : ''}" data-act="stage" data-i="${i}"${i > m.stage ? ' disabled' : ''}><b>스테이지 ${i + 1}</b><span>${esc(gname(x.g))}</span><span>${Modes.TIER[x.tier]} · ${Modes.goalText(x.g, x.tier)}</span></button>`).join('');
    const ms = m.missions.map((x, i) => `<div class="mission ${x.done ? 'done' : ''}"><div><b>${esc(gname(x.g))}</b><br><span class="muted small">${Modes.TIER[x.tier]} · 목표 ${Modes.goalText(x.g, x.tier)}</span></div>${x.done ? '<span>완료 ✓</span>' : `<button class="btn sm primary" data-act="mission" data-i="${i}">도전</button>`}</div>`).join('');
    let arcade;
    if (!arc) arcade = `<p class="muted small">랜덤 게임 5판. 판마다 목표를 넘기면 점수(쉬움 100 · 보통 200 · 어려움 300), 못 넘기면 목숨이 하나 줄어요. 목숨은 3개예요.</p><button class="btn primary" data-act="arcade">시작</button>`;
    else if (arc.over) arcade = `<div class="arc-box"><b>끝! ${arc.points}점${arc.newBest ? ' · 최고 기록!' : ''}</b><span class="muted small">${arc.log.map((x) => `${esc(gname(x.g))} ${x.lvl < 0 ? '✗' : '✓'}`).join(' · ')}</span><button class="btn primary" data-act="arcade">다시 하기</button></div>`;
    else arcade = `<div class="arc-box"><span class="arc-lives">${'♥'.repeat(arc.lives)}${'♡'.repeat(3 - arc.lives)}</span><b>${arc.n + 1} / ${arc.games.length} 판 · ${arc.points}점</b><span class="muted small">다음: ${esc(gname(arc.games[arc.n]))} (쉬움 목표 ${Modes.goalText(arc.games[arc.n], 0)})</span><button class="btn primary" data-act="arcade-next">다음 게임</button></div>`;
    return `<div class="view-head"><h1>모드</h1></div>
      <section class="panel modes">
        <div><h4 class="sub">스테이지 <span class="muted small">${m.stage} / ${Modes.STAGES.length} 클리어</span></h4><div class="stages">${stages}</div>
          <p class="muted small">앞 스테이지를 깨면 다음 스테이지가 열려요. 목표 점수를 넘기면 클리어예요.</p></div>
        <div><h4 class="sub">오늘의 미션 <span class="muted small">${m.streak ? `${m.streak}일 연속` : ''}</span></h4>${ms}
          <p class="muted small">미션은 매일 바뀌어요. 셋 다 하면 연속 일수가 올라가요.</p></div>
        <div><h4 class="sub">아케이드 <span class="muted small">최고 ${m.arcadeBest}점</span></h4>${arcade}</div>
      </section>`;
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
    keys: '글자를 읽고 키를 찾는 동안 손이 홈 포지션(ASDF JKL)에 있으면 빨라요.',
    schulte: '시선은 표 가운데에 두고 주변시로 다음 숫자를 찾으세요. 낮을수록 좋은 기록이에요.',
    pmatch: '들은 음을 속으로 따라 부르며 슬라이더를 움직이세요.',
    ticks: '숫자를 세지 말고 호흡의 리듬으로 5초를 느껴 보세요.',
    mathrush: '답이 아닌 보기를 빨리 지워 나가세요. 1~4 키로 답해요.',
  };
  const WIKI = [
    { t: '시작하기', k: '시작 기본 사용법 기록', b: `<p><b>GAME BOX</b>는 리듬 · 순발력 · 감각 미니게임 모음이에요. 게임 탭에서 카드를 누르면 바로 시작해요.</p>
      <ul><li>카드 앞 태그 = 분류 (리듬 · 순발 · 감각), <b>M</b> = 모바일(터치) 권장</li><li>최고 기록은 이 기기에 저장돼요. 로그인하면 계정으로 동기화돼요.</li><li>게임 안에서 <b>Esc</b> 또는 닫기 버튼으로 나갈 수 있어요.</li></ul>` },
    { t: '모드', k: '스테이지 미션 아케이드 모드', b: `<ul><li><b>스테이지</b>: 12단계. 목표 점수를 넘기면 클리어되고 다음 단계가 열려요.</li>
      <li><b>오늘의 미션</b>: 날짜마다 3개(쉬움 · 보통 · 어려움). 셋 다 깨면 연속 일수가 올라가요.</li>
      <li><b>아케이드</b>: 랜덤 5판. 쉬움 목표를 못 넘기면 목숨이 줄어요(3개). 점수는 쉬움 100 · 보통 200 · 어려움 300.</li></ul><p class="muted small">모드 진행은 이 기기에 저장돼요.</p>` },
    { t: '테마 · 에디터', k: '테마 색 에디터 다크 라이트', b: `<p>설정 → 테마에서 10종 중 고르거나 강조색을 바꿔요. <b>새 테마 만들기</b>는 색만, <b>S-에디터</b>는 모서리 · 그림자 · 글꼴 · 무늬까지, <b>ML-에디터</b>는 내용 폭 · 간격 · 글자 크기까지 바꿔요. 만든 테마는 이 기기에 저장돼요.</p>` },
    { t: '계정 · 동기화', k: '로그인 계정 동기화 게스트 이메일', b: `<ul><li>이메일 + 비밀번호, 이메일 링크, 게스트(익명) 로그인을 쓸 수 있어요.</li><li>같은 계정이면 웹 · PC · Android의 최고 기록이 같아져요. 기기마다 다르면 게임마다 더 좋은 기록이 남아요.</li>
      <li>게스트는 로그아웃하면 다시 들어올 수 없어요. 이메일을 연결해 두세요.</li><li>계정을 삭제하면 서버 기록과 계정이 지워져요 (이 기기 기록은 남아요).</li></ul>` },
    { t: '업데이트 · 설치', k: '업데이트 apk exe 웹앱 설치 ios', b: `<ul><li>웹: 열 때마다 최신 버전을 써요. 새 버전이 있으면 안내 문구가 떠요.</li><li>Android(APK) · PC(exe): 설정의 <b>켤 때 새 버전을 바로 받기</b>가 켜져 있으면 자동으로 업데이트해요.</li><li>iOS: Safari → 공유 → 홈 화면에 추가.</li><li>로고 아래 배지 = 사용 중인 플랫폼(android · pc · ios · wedapp)과 버전 코드명이에요.</li></ul>` },
  ];
  const gameWiki = () => MG_LIST.map((g) => { const [tag, cls] = TAGS[g.r ? 'rhythm' : g.cat];
    return { t: g.name, k: `${g.name} ${tag} ${g.desc}`, g, b: `<p>${esc(g.desc)}</p><p class="small">💡 ${esc(TIPS[g.id] || '')}</p>${g.m ? '<p class="muted small">모바일(터치) 권장</p>' : ''}<p class="small muted">모드 목표: ${Modes.TIER.map((t, i) => `${t} ${Modes.goalText(g.id, i)}`).join(' · ')}</p><button class="btn sm" data-act="mg-open" data-game="${g.id}">이 게임 하기</button>`, pre: `<i class="mg-tag ${cls}">${tag}</i>` }; });
  function viewWiki() {
    const q = (state.wq || '').trim().toLowerCase();
    const games = gameWiki();
    const hit = (e) => !q || (e.t + ' ' + e.k).toLowerCase().includes(q);
    const a = WIKI.filter(hit), b = games.filter(hit);
    const sec = (e) => `<details class="wiki" ${q ? 'open' : ''}><summary>${e.pre || ''}${esc(e.t)}</summary><div>${e.b}</div></details>`;
    return `<div class="view-head"><h1>위키</h1></div><section class="panel">
      <input type="search" id="wikiQ" placeholder="검색 (예: 연타, 테마, 로그인)" value="${esc(state.wq || '')}" style="width:100%;margin-bottom:12px">
      ${a.length ? `<h4 class="sub">앱 사용법</h4>${a.map(sec).join('')}` : ''}${b.length ? `<h4 class="sub">게임 공략 (${b.length})</h4>${b.map(sec).join('')}` : ''}
      ${a.length + b.length ? '' : '<p class="muted">검색 결과가 없어요</p>'}</section>`;
  }

  function viewChangelog() {
    const logs = CHANGELOG.map((c) => `<div class="log"><h3>${esc(versionLabel(c.build, c.version, c.beta))} <span class="muted small">${esc(c.date || '')} · 코드 ${c.code}</span></h3><ul>${c.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></div>`).join('');
    return `<div class="view-head"><h1>업데이트 내역</h1></div><section class="panel">${logs}</section>`;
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
        <h4 class="sub">테마</h4>${themeUi()}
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
        </ul>

        <h3>6. 이 기기에 저장되는 것</h3>
        <p>기록 · 설정(localStorage), 로그인 유지(브라우저 저장소), 오프라인 실행을 위한 앱 파일(서비스 워커 캐시)이 이 기기에 저장돼요. 브라우저 설정에서 지우거나 앱을 삭제하면 사라져요.</p>

        <h3>7. 안전성 확보 조치</h3>
        <ul><li>모든 통신은 암호화(HTTPS)돼요.</li><li>서버 규칙으로 <b>본인만</b> 자기 기록을 읽고 쓸 수 있어요.</li></ul>

        <h3>8. 만 14세 미만</h3>
        <p>만 14세 미만 아동은 법정대리인의 동의 없이 가입(로그인)하지 말아 주세요. 로그인 없이도 모든 게임을 쓸 수 있어요.</p>

        <h3>9. 방침의 변경</h3>
        <p>이 방침이 바뀌면 이 페이지와 <a href="#changelog" data-nav="changelog">업데이트 내역</a>에 알려요.</p>
      </section>`;
  }

  const VIEWS = { games: viewGames, modes: viewModes, wiki: viewWiki, changelog: viewChangelog, settings: viewSettings, privacy: viewPrivacy };
  function render() {
    $('#tabs').innerHTML = TABS.map(([k, l]) => `<button class="${state.view === k ? 'on' : ''}" data-nav="${k}">${l}</button>`).join('');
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
    'theme-skin': (el) => { Theme.set({ skin: el.dataset.skin }); render(); },
    'theme-mode': (el) => { Theme.set({ mode: el.dataset.mode }); render(); },
    'theme-accent': (el) => { Theme.set(Theme.current.skin ? { skinAccent: el.dataset.accent } : { accent: el.dataset.accent }); render(); },
    'theme-make': (el) => themeForm('', Number(el.dataset.lv)),
    'theme-edit': () => themeForm(Theme.current.skin, 2),
    'theme-del': () => { if (confirm('이 테마를 지울까요?')) { Theme.removeMine(Theme.current.skin); render(); } },
    stage: (el) => Modes.startStage(Number(el.dataset.i)),
    mission: (el) => Modes.startMission(Number(el.dataset.i)),
    arcade: () => Modes.startArcade(),
    'arcade-next': () => Modes.nextArcade(),
    cat: (el) => { state.cat = el.dataset.cat; render(); },
    cur: (el) => { MiniGames.setCursor(el.dataset.cur); render(); },
    'mg-open': (el) => { Modes.cancel(); MiniGames.open(el.dataset.game); },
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
  document.addEventListener('input', (ev) => {
    if (ev.target.id !== 'wikiQ') return;
    state.wq = ev.target.value; const pos = ev.target.selectionStart; render();
    const n = $('#wikiQ'); if (n) { n.focus(); n.setSelectionRange(pos, pos); }
  });
  document.addEventListener('change', (ev) => {
    if (ev.target.id === 'themeCustom') { const cur = Theme.current; Theme.set(cur.skin ? { skinAccent: 'custom', custom: ev.target.value } : { accent: 'custom', custom: ev.target.value }); render(); }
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
  Modes.onChange((msg) => { if (msg) toast(msg); if (state.view === 'modes' && !document.body.classList.contains('mg-open')) render(); });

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
    if (seen && seen < VERSION_CODE) setTimeout(() => toast(`${APP_VERSION_LABEL}(으)로 업데이트했어요`), 600);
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
  document.addEventListener('visibilitychange', () => { if (!document.hidden) Updater.autoCheck(ui); });
  Updater.autoCheck(ui);
  if ('serviceWorker' in navigator && Updater.isWeb() && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
