/* 메이커 팩 (70코인): 퍼즐 5종 + 모드 1개(내 게임 챌린지). 에디터 기능(10코인)도 이 팩과 함께 상점에 올라가요 */
(() => {
  const S = window.STAGE; const A = window.PACK_API; if (!S || !A) return;
  const REG = S.newPack('lab', '메이커 팩', '퍼즐 5종(나이트 순회 · 도미노 잇기 · 개구리 자리 바꾸기 · 사분면 돌리기 · 줄 밀기)과 모드 "내 게임 챌린지"(내가 만든 게임을 차례로 푸는 작업대 화면)가 들어 있어요.', 0, 70);
  (window.SHOP_PACKS = window.SHOP_PACKS || []).push({ id: 'editor', kind: 'mode', name: '미니게임 에디터', price: 10, desc: '에디터 탭이 열려요. 리듬 채보와 과녁 · 피하기 · 순서 기억 · 반응 · 초 감각 틀로 나만의 게임을 만들고 목숨도 정해요. 만든 게임은 코드로 주고받을 수 있어요.', games: [], store: true });
  (window.SHOP_PACKS = window.SHOP_PACKS || []).push({ id: 'editor2', kind: 'mode', name: '에디터 확장팩', price: 10, desc: '에디터에서 "자유 제작"(오브젝트 · 움직임 · 조작 · 점수 · 목숨 · 시간 · 목표를 처음부터 끝까지 직접 정해서 어떤 게임이든 만들기)이 열리고, 게임 틀 10종도 더 열려요: 풍선 키우기 · 신호등 건너기 · 손전등 찾기 · 자석 구슬 · 스프링 점프 · 지연 커서 · 그네 밀기 · 우산 쓰기 · 막대 세우기 · 몸집 바꾸기. 목숨과 난이도 슬라이더로 나만의 게임을 만들어요. (에디터가 있어야 해요)', games: [], store: true });
  if (Array.isArray(window.PUZ_SPARE) && window.PUZ_SPARE.length) REG(window.PUZ_SPARE);

  const KIT = () => window.PM_KIT;
  const sv = (() => { try { return JSON.parse(localStorage.getItem('moum.mychal') || '{}'); } catch (e) { return {}; } })();
  const save = () => { try { localStorage.setItem('moum.mychal', JSON.stringify(sv)); } catch (e) { /* 무시 */ } };
  const owned = () => !!(window.Shop && window.Shop.owned('lab'));
  void owned;

  const mygame = { k: 'mygame', n: '내 게임 챌린지', d: '작업대 화면! 내가 에디터로 만든 게임을 차례로 풀어요', st: () => `최고 ${sv.best || 0}점`, open() {
    const K = KIT(); if (!K) return;
    const mine = () => (window.EDITOR ? window.EDITOR.list() : []);
    const GOALS = window.PACK_GOALS || {};
    const tierOf = (id, sc) => { const t = GOALS[id] || []; for (let i = 2; i >= 0; i--) if (sc >= t[i]) return i; return -1; };
    const g = { ids: [], i: 0, pts: 0, log: [], over: false, started: false };
    const begin = () => { g.ids = mine().map((x) => x.id).sort(() => Math.random() - 0.5).slice(0, 5); g.i = 0; g.pts = 0; g.log = []; g.over = false; g.started = false; };
    begin();
    K.setCur({ render() {
      if (!owned()) return K.screen('mygame', '내 게임 챌린지', '<div class="mc"><b>🔒 메이커 팩이 필요해요</b><p class="muted small">상점에서 메이커 팩(🪙 10)을 사면 열려요.</p><button class="btn primary" data-pm="close">닫기</button></div>');
      if (!mine().length) return K.screen('mygame', '내 게임 챌린지', '<div class="mc"><b>만든 게임이 없어요</b><p class="muted small">에디터 탭에서 게임을 먼저 만들어 보세요.</p><button class="btn primary" data-pm="close">닫기</button></div>');
      const rows = g.ids.map((id, i) => { const x = mine().find((q) => q.id === id); const r = g.log[i]; return `<div class="mc-row ${i === g.i && !g.over ? 'now' : ''}"><span>${i + 1}</span><b>${K.esc(x ? x.name : id)}</b><em>${r === undefined ? '' : r >= 0 ? ['★', '★★', '★★★'][r] : '실패'}</em></div>`; }).join('');
      K.screen('mygame', '내 게임 챌린지', `<div class="mc"><div class="mc-bench">🛠️ 작업대</div><div class="mc-pts">${g.pts}점</div>${rows}${g.over ? '<div class="mc-msg">완료!</div><button class="btn primary" data-pm="again">다시</button>' : `<button class="btn primary" data-pm="go">${g.started ? '다음 게임' : '시작'}</button>`}</div>`);
    }, act(a2) {
      if (a2 === 'close') return K.closePm();
      if (a2 === 'again') { begin(); return K.cur.render(); }
      if (a2 !== 'go' || g.over || !g.ids.length) return;
      g.started = true; const id = g.ids[g.i];
      K.play(id, (sc) => { const t = tierOf(id, sc); g.log[g.i] = t; if (t >= 0) g.pts += (t + 1) * 100; g.i++; if (g.i >= g.ids.length) { g.over = true; if (g.pts > (sv.best || 0)) { sv.best = g.pts; save(); } K.coin(Math.round(g.pts / 50), '내 게임 챌린지'); } });
    } });
    K.cur.render(); } };
  window.PACK_MODES = (window.PACK_MODES || []).concat([mygame]);
})();
