/* GAME BOX 모드 전용 화면 꾸밈 + 게임 안에서도 남는 모드 표시줄(HUD).
   모드마다 색 · 아이콘 · 말투가 따로 있고, 게임을 켜도 위쪽에 그 모드의 현재 상태가 계속 보여요. */
(() => {
  const LOOK = {
    stage: { e: '🗺️', c: '#4aa8ff', n: '스테이지' }, mission: { e: '📋', c: '#58c46a', n: '오늘의 미션' }, special: { e: '✨', c: '#d98cff', n: '스페셜' },
    arcade: { e: '🕹️', c: '#ff6b9d', n: '아케이드' }, survival: { e: '💀', c: '#ff5a46', n: '서바이벌' }, boss: { e: '👹', c: '#c0392b', n: '보스전' },
    course: { e: '🎵', c: '#35d0c8', n: '리듬 코스' }, timeattack: { e: '⏱️', c: '#ffb020', n: '타임 어택' }, run: { e: '🏁', c: '#9aa5ff', n: '도전' },
    credit: { e: '🪙', c: '#f2c200', n: '코인 오락실' }, speedrun: { e: '⚡', c: '#ffd23f', n: '스피드런' }, bracket: { e: '🏆', c: '#e0a458', n: '토너먼트' }, stars: { e: '⭐', c: '#7aa2ff', n: '별 모으기' }, roulette: { e: '🎡', c: '#ff8a3d', n: '룰렛' }, mygame: { e: '🛠️', c: '#5fd0a0', n: '내 게임 챌린지' },
  };
  const look = (k) => LOOK[k] || (Modes && Modes.RUNS && Modes.RUNS[k] ? LOOK.run : { e: '🎮', c: '#888', n: '모드' });
  const key = (k) => (LOOK[k] ? k : (Modes && Modes.RUNS && Modes.RUNS[k] ? 'run' : k));
  let bar = null;
  const hearts = (n) => '❤'.repeat(Math.max(0, Math.min(n, 5))) + (n > 5 ? '+' : '');
  function status() {
    const pm = document.getElementById('pmScreen');
    if (pm && (!Modes.sess)) { const k = (pm.className.match(/pm-(\w+)/) || [])[1]; const name = (pm.querySelector('.md-head b') || {}).textContent || ''; const pick = (sel) => { const e = pm.querySelector(sel); return e ? e.textContent.replace(/\s+/g, ' ').trim().slice(0, 40) : ''; }; const sub = pick('.cab-lcd .cab-row:nth-child(2)') + ' ' + pick('.sw-clock') + pick('.sk-total') + pick('.rl-top') + pick('.pm-hud'); return { k, n: name, s: sub.trim() || '진행 중' }; }
    const M = Modes; if (!M || !M.sess) return null;
    const s = M.sess, g = M.goalText ? M.goalText(s.g, s.tier) : '';
    const goal = `목표 ${g}`;
    switch (s.mode) {
      case 'stage': return { n: `스테이지 ${s.i + 1}`, s: goal };
      case 'mission': return { n: `미션 ${s.i + 1}`, s: goal };
      case 'arcade': { const a = M.arc; return a ? { n: `아케이드 ${a.n + 1}/${a.games.length}`, s: `${hearts(a.lives)} · ${a.points}점` } : null; }
      case 'survival': { const v = M.surv; return v ? { n: `서바이벌 ${v.n}연속`, s: `${hearts(1)} · ${goal}` } : null; }
      case 'boss': { const b = M.boss; return b ? { n: `보스 ${b.n + 1}/${b.games.length}`, s: `어려움 · ${goal}` } : null; }
      case 'course': { const c = M.course; return c ? { n: `코스 ${c.n + 1}/5`, s: `${hearts(c.lives)} · ${c.points}점` } : null; }
      case 'timeattack': { const t = M.ta; if (!t) return null; const left = Math.max(0, Math.ceil((t.end - Date.now()) / 1000)); return { n: `타임 어택 ${t.n}개`, s: `남은 시간 ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` }; }
      case 'run': { const r = (M.runs || {})[s.k], c = M.RUNS[s.k]; return r ? { n: `${c.name} ${r.n + 1}${c.total ? '/' + c.total : ''}`, s: `${c.lives < 90 ? hearts(r.lives) + ' · ' : ''}${r.points}점 · ${goal}` } : null; }
      default: return { n: look(s.mode).n, s: goal };
    }
  }
  function tick() {
    const open = document.body.classList.contains('mg-open');
    const st = open ? status() : null;
    if (!st) { if (bar) { bar.remove(); bar = null; document.body.removeAttribute('data-hud'); } return; }
    const s = Modes.sess || {}; const L = look(st.k || (s.mode === 'run' ? s.k : s.mode)); const kind = st.k || key(s.mode);
    if (!bar) { bar = document.createElement('div'); bar.className = 'mhud'; document.body.append(bar); }
    bar.dataset.mode = kind; bar.style.setProperty('--mc', L.c);
    const html = `<span class="mh-e">${L.e}</span><b>${st.n}</b><span class="mh-s">${st.s}</span>`;
    if (bar.innerHTML !== html) bar.innerHTML = html;
    document.body.dataset.hud = kind; document.body.style.setProperty('--mc', L.c);
  }
  setInterval(tick, 400);
  new MutationObserver(tick).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  window.ModeHUD = { look, key, LOOK };
})();
