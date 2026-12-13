/* GAME BOX BGM
 * - 리듬 게임: Candy Coated Sprint, 그 밖의 게임: Final Lap — 각자 기본으로 켜져 있고 끌 수 있어요.
 * - 상점의 Rhythm Pass 를 사면 어떤 게임에서도 두 곡 중 골라 들을 수 있어요.
 * - 상점의 Victory Lap BGM 도 같은 방식으로 추가돼요.
 * - 상점의 Midnight Arcade Run BGM 을 사면 세 번째 곡이 어디서나 추가돼요. */
(() => {
  const TRACKS = [{ src: 'assets/bgm.mp3', name: 'Candy Coated Sprint' }, { src: 'assets/bgm2.mp3', name: 'Final Lap' }, { src: 'assets/bgm3.mp3', name: 'Midnight Arcade Run' }, { src: 'assets/bgm4.mp3', name: 'Victory Lap' }, { src: 'assets/bgm5.mp3', name: 'Pocket Arcade Sunday' }];
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { /* 무시 */ } return null; };
  const au = new Audio(); au.loop = true; au.preload = 'none'; au.volume = 0.45;
  const on = () => ls('moum.bgm') !== 'off';
  const hasPass = () => !!(window.Shop && Shop.owned('rpass'));
  const isRhythm = (root) => {
    const t = root.getAttribute('aria-label') || '';
    const g = (window.PACK_LIST || []).find((x) => x.name === t);
    return !!(g && g.cat === 'rhythm') || /리듬|박자|레인|비트|BPM|엇박/.test(t);
  };
  const stop = () => { try { au.pause(); } catch (e) { /* 무시 */ } };
  function attach(root) {
    if (root.dataset.bgm) return; root.dataset.bgm = '1';
    const own = (id) => !!(window.Shop && Shop.owned(id));
    const def = isRhythm(root) ? 0 : 1;
    const avail = own('rpass') ? [0, 1] : [def]; if (own('bgm3')) avail.push(2); if (own('bgm4')) avail.push(3); if (own('bgm5')) avail.push(4);
    let ti = Number(ls('moum.bgmTrack')); if (!avail.includes(ti)) ti = def;
    const pass = avail.length > 1;
    const head = root.querySelector('.mg-head'); if (!head) return;
    const mk = (t) => { const b = document.createElement('button'); b.className = 'btn sm ghost'; b.type = 'button'; b.textContent = t; head.insertBefore(b, head.querySelector('[data-mg="close"]')); return b; };
    const btn = mk(''), sw = pass ? mk('🔀') : null;
    const paint = () => { btn.textContent = on() ? '🎵 BGM 켬' : '🔇 BGM 끔'; if (sw) sw.title = TRACKS[ti].name; btn.title = TRACKS[ti].name; };
    const play = () => { if (!on()) { stop(); return; } const u = new URL(TRACKS[ti].src, location.href).href; if (au.src !== u) au.src = u; au.play().catch(() => {}); };
    btn.addEventListener('click', () => { ls('moum.bgm', on() ? 'off' : 'on'); paint(); play(); });
    if (sw) sw.addEventListener('click', () => { ti = avail[(avail.indexOf(ti) + 1) % avail.length]; ls('moum.bgmTrack', String(ti)); paint(); if (!on()) ls('moum.bgm', 'on'); paint(); play(); });
    paint(); play();
  }
  new MutationObserver(() => {
    const root = document.querySelector('.mg');
    if (root) attach(root); else if (!au.paused) stop();
  }).observe(document.body, { childList: true });
  window.Bgm = { stop };
})();
