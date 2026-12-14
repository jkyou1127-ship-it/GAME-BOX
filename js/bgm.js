/* GAME BOX BGM
 * - 리듬 게임: Candy Coated Sprint, 그 밖의 게임: Final Lap — 각자 기본으로 켜져 있고 끌 수 있어요.
 * - 상점의 Rhythm Pass 를 사면 어떤 게임에서도 두 곡 중 골라 들을 수 있어요.
 * - 상점의 Victory Lap BGM 도 같은 방식으로 추가돼요.
 * - 상점의 Midnight Arcade Run BGM 을 사면 세 번째 곡이 어디서나 추가돼요. */
(() => {
  // 파일이 앱 · 사이트에 없거나 받지 못하면 서버(release/app/assets)에서 받아요
  const REMOTE = 'https://raw.githubusercontent.com/jkyou1127-ship-it/mini-game-moum/claude/affectionate-bohr-3si2e9/release/app/';
  const withFallback = (el) => { el.addEventListener('error', () => { const s = el.currentSrc || el.src || ''; if (s && !s.startsWith(REMOTE)) { const m = s.match(/assets\/[^/?#]+\.mp3/); if (m) { el.src = REMOTE + m[0]; try { el.load(); } catch (e) { /* 무시 */ } } } }); return el; };
  const TRACKS = [{ src: 'assets/bgm.mp3', name: 'Candy Coated Sprint' }, { src: 'assets/bgm2.mp3', name: 'Final Lap' }, { src: 'assets/bgm3.mp3', name: 'Midnight Arcade Run' }, { src: 'assets/bgm4.mp3', name: 'Victory Lap' }, { src: 'assets/bgm5.mp3', name: 'Pocket Arcade Sunday' }];
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { /* 무시 */ } return null; };
  const au = withFallback(new Audio()); au.loop = true; au.preload = 'auto'; au.volume = 0.45;
  const on = () => ls('moum.bgm') !== 'off';
  const hasPass = () => !!(window.Shop && Shop.owned('rpass'));
  const isRhythm = (root) => {
    const t = root.getAttribute('aria-label') || '';
    const g = (window.PACK_LIST || []).find((x) => x.name === t);
    return !!(g && g.cat === 'rhythm') || /리듬|박자|레인|비트|BPM|엇박/.test(t);
  };
  const stop = () => { try { au.pause(); } catch (e) { /* 무시 */ } };
  // 웹은 사용자가 화면을 누르거나 뗀 뒤에야 소리를 내 줘요. 게임이 열려 있고 BGM 이 켜져 있는데 멈춰 있으면 다음 조작 때 다시 시도해요
  let cur = null, retry = null;
  const ensure = () => { if (!cur || !document.querySelector('.mg')) return; if (on() && au.paused) cur(); };
  ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'click', 'keydown'].forEach((ev) => document.addEventListener(ev, ensure, { capture: true, passive: true }));
  au.addEventListener('canplay', () => { if (cur && on() && au.paused && document.querySelector('.mg')) cur(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) ensure(); });
  function attach(root) {
    if (root.dataset.bgm) return; root.dataset.bgm = '1';
    const own = (id) => !!(window.Shop && Shop.owned(id));
    const def = isRhythm(root) ? 0 : 1;
    const avail = own('rpass') ? [0, 1] : [def]; if (own('bgm3')) avail.push(2); if (own('bgm4')) avail.push(3); avail.push(4);
    const svt = ls('moum.bgmTrack'); let ti = svt === null || svt === '' ? -1 : Number(svt); if (!avail.includes(ti)) ti = def;
    const pass = avail.length > 1;
    const head = root.querySelector('.mg-head'); if (!head) return;
    const mk = (t) => { const b = document.createElement('button'); b.className = 'btn sm ghost'; b.type = 'button'; b.textContent = t; head.insertBefore(b, head.querySelector('[data-mg="close"]')); return b; };
    const btn = mk(''), sw = pass ? mk('🔀') : null;
    const paint = () => { btn.textContent = on() ? '🎵 BGM 켬' : '🔇 BGM 끔'; if (sw) sw.title = TRACKS[ti].name; btn.title = TRACKS[ti].name; };
    const play = () => { cur = play; if (!on()) { stop(); return; } const u = new URL(TRACKS[ti].src, location.href).href; if (!au.src.endsWith(TRACKS[ti].src)) { au.src = u; try { au.load(); } catch (e) { /* 무시 */ } } const p = au.play(); if (p && p.catch) p.catch(() => { /* 다음 조작 때 ensure 가 다시 시도 */ }); };
    btn.addEventListener('click', () => { ls('moum.bgm', on() ? 'off' : 'on'); paint(); play(); });
    if (sw) sw.addEventListener('click', () => { ti = avail[(avail.indexOf(ti) + 1) % avail.length]; ls('moum.bgmTrack', String(ti)); paint(); if (!on()) ls('moum.bgm', 'on'); paint(); play(); });
    paint(); play();
  }
  new MutationObserver(() => {
    const root = document.querySelector('.mg');
    if (root) attach(root); else { cur = null; if (!au.paused) stop(); }
  }).observe(document.body, { childList: true, subtree: true });
  let pv = null, pvT = 0;
  const preview = (i) => { try { if (pv) pv.pause(); clearTimeout(pvT); pv = withFallback(new Audio(TRACKS[i].src)); pv.volume = 0.5; const p = pv.play(); if (p && p.catch) p.catch(() => {}); pvT = setTimeout(() => { try { pv.pause(); } catch (e) { /* 무시 */ } }, 7000); } catch (e) { /* 무시 */ } };
  window.Bgm = { stop, preview, lockOf(i) { return [null, 'rpass', 'bgm3', 'bgm4'][0] || ({ 0: 'rpass', 1: 'rpass', 2: 'bgm3', 3: 'bgm4' }[i] || null); }, get menuOn() { try { return localStorage.getItem('moum.menubgm') !== 'off'; } catch (e) { return true; } }, setMenuOn(v) { ls('moum.menubgm', v ? 'on' : 'off'); window.dispatchEvent(new Event('menubgm-change')); }, TRACKS, owned: () => { const own = (id) => !!(window.Shop && Shop.owned(id)); const o = [4]; if (own('rpass')) o.push(0, 1); if (own('bgm3')) o.push(2); if (own('bgm4')) o.push(3); return o.sort(); }, get track() { const v = ls('moum.bgmTrack'); return v === null || v === '' ? -1 : Number(v); }, setTrack(i) { ls('moum.bgmTrack', i < 0 ? '' : String(i)); }, get on() { return on(); }, setOn(v) { ls('moum.bgm', v ? 'on' : 'off'); } };
})();

/* 메인 화면 · 메뉴 음악: Pocket Arcade Sunday. 게임을 열면 멈추고 닫으면 다시 나와요. 오른쪽 아래 버튼으로 끄고 켜요. */
(() => {
  // 파일이 앱 · 사이트에 없거나 받지 못하면 서버(release/app/assets)에서 받아요
  const REMOTE = 'https://raw.githubusercontent.com/jkyou1127-ship-it/mini-game-moum/claude/affectionate-bohr-3si2e9/release/app/';
  const withFallback = (el) => { el.addEventListener('error', () => { const s = el.currentSrc || el.src || ''; if (s && !s.startsWith(REMOTE)) { const m = s.match(/assets\/[^/?#]+\.mp3/); if (m) { el.src = REMOTE + m[0]; try { el.load(); } catch (e) { /* 무시 */ } } } }); return el; };
  const KEY = 'moum.menubgm';
  const get = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; } };
  const au = withFallback(new Audio('assets/bgm5.mp3')); au.loop = true; au.preload = 'auto'; au.volume = 0.35;
  let armed = false;
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'menu-bgm'; btn.setAttribute('aria-label', '메뉴 음악 켜고 끄기');
  const paint = () => { btn.textContent = get() ? '🎵' : '🔇'; btn.title = get() ? '메뉴 음악 끄기' : '메뉴 음악 켜기'; };
  const inGame = () => document.body.classList.contains('mg-open') || !!document.querySelector('.mg');
  const sync = () => { if (armed && get() && !inGame() && !document.hidden) au.play().catch(() => { pend = true; }); else au.pause(); };
  let pend = false;
  btn.addEventListener('click', () => { try { localStorage.setItem(KEY, get() ? 'off' : 'on'); } catch (e) { /* 무시 */ } armed = true; paint(); sync(); });
  // 브라우저는 첫 터치 뒤에야 소리를 허용해요
  const arm = () => { armed = true; if (pend || au.paused) { pend = false; sync(); } };
  ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'click', 'keydown'].forEach((ev) => document.addEventListener(ev, arm, { capture: true, passive: true }));
  au.addEventListener('canplay', () => { if (au.paused) sync(); });
  document.addEventListener('visibilitychange', sync);
  new MutationObserver(sync).observe(document.body, { childList: true, attributes: true, attributeFilter: ['class'] });
  window.addEventListener('menubgm-change', () => { armed = true; paint(); sync(); });
  paint(); document.body.append(btn);
})();
