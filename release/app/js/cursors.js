/* GAME BOX 마우스 포인터 추가 (게임 화면에서 써요): 기본 5개 + 상점에서 코인으로 사는 5개.
 * 설정 > 게임 포인터 에서 고르고, 고른 모양은 이 기기에 저장돼요. */
(() => {
  if (typeof MiniGames === 'undefined' || !MiniGames.addCursor) return;
  const S = (body, s = 32) => `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}">${body}</svg>`;
  const add = MiniGames.addCursor;
  // 기본(무료) 5개
  add('plus', '굵은 +', S('<path d="M16 3v26M3 16h26" stroke="#000" stroke-width="6"/><path d="M16 3v26M3 16h26" stroke="#fff" stroke-width="2.5"/>'), 16, 16);
  add('diamond', '다이아', S('<path d="M16 3L29 16 16 29 3 16Z" fill="#4dd0e1" stroke="#000" stroke-width="2.5" stroke-linejoin="round"/>'), 16, 16);
  add('heart', '하트', S('<path d="M16 28C5 20 3 13 7 8c3-3 7-2 9 2 2-4 6-5 9-2 4 5 2 12-9 20Z" fill="#ff5c7a" stroke="#000" stroke-width="2.5" stroke-linejoin="round"/>'), 16, 16);
  add('bullseye', '과녁', S('<circle cx="16" cy="16" r="12" fill="none" stroke="#000" stroke-width="5"/><circle cx="16" cy="16" r="12" fill="none" stroke="#ff3b3b" stroke-width="2.5"/><circle cx="16" cy="16" r="4" fill="#ff3b3b" stroke="#000" stroke-width="1.5"/>'), 16, 16);
  add('square', '네모', S('<rect x="6" y="6" width="20" height="20" fill="none" stroke="#000" stroke-width="5"/><rect x="6" y="6" width="20" height="20" fill="none" stroke="#7CFC00" stroke-width="2.5"/>'), 16, 16);
  // 상점 포인터 5개 (코인으로 구매)
  add('neon', '네온 링', S('<circle cx="16" cy="16" r="11" fill="none" stroke="#00e5ff" stroke-width="6" opacity=".35"/><circle cx="16" cy="16" r="11" fill="none" stroke="#e0ffff" stroke-width="2.5"/><circle cx="16" cy="16" r="2" fill="#fff"/>'), 16, 16, 'crosshair', 'cur_neon');
  add('crown', '왕관', S('<path d="M4 24L6 9l7 8 3-10 3 10 7-8 2 15Z" fill="#ffd54a" stroke="#000" stroke-width="2.5" stroke-linejoin="round"/>'), 16, 20, 'crosshair', 'cur_crown');
  add('flame', '불꽃', S('<path d="M16 2c2 6 9 9 9 17a9 9 0 0 1-18 0c0-4 2-6 4-8 0 3 1 4 3 4-1-6-1-9 2-13Z" fill="#ff7a1a" stroke="#000" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 16c3 3 4 5 4 8a4 4 0 0 1-8 0c0-2 2-4 4-8Z" fill="#ffe14a"/>'), 16, 20, 'crosshair', 'cur_flame');
  add('moon', '초승달', S('<path d="M21 3a13 13 0 1 0 8 20A11 11 0 0 1 21 3Z" fill="#fff3a8" stroke="#000" stroke-width="2.5" stroke-linejoin="round"/>'), 16, 16, 'crosshair', 'cur_moon');
  add('sparkle', '반짝이', S('<path d="M16 2l3.5 10.5L30 16l-10.500 3.500L16 30l-3.500-10.500L2 16l10.500-3.500Z" fill="#c9a0ff" stroke="#000" stroke-width="2.5" stroke-linejoin="round"/><circle cx="16" cy="16" r="2.500" fill="#fff"/>'), 16, 16, 'crosshair', 'cur_sparkle');
  const cur = (id, name, price) => ({ id: 'cur_' + id, kind: 'cursor', cur: id, name: `포인터 · ${name}`, price, desc: `게임 화면에서 쓰는 마우스 포인터예요. 설정 > 게임 포인터에서 고를 수 있어요.`, games: [] });
  window.SHOP_PACKS = (window.SHOP_PACKS || []).concat([cur('neon', '네온 링', 150), cur('crown', '왕관', 200), cur('flame', '불꽃', 200), cur('moon', '초승달', 250), cur('sparkle', '반짝이', 300)]);
})();
