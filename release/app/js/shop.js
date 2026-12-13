/* GAME BOX 상점: 게임을 하며 모은 코인으로 추가팩(게임 묶음)을 산다.
 * 코인과 구매 내역은 이 기기에만 저장한다 (계정에는 올라가지 않아요).
 * 추가팩 목록은 js/packshop.js 가 window.SHOP_PACKS 로 내놓는다.
 */
const Shop = (() => {
  const KEY = 'moum.shop';
  let st = { coins: 0, total: 0, owned: [], log: [] };
  try { st = Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* 기본값 */ }
  if (!Array.isArray(st.owned)) st.owned = []; if (!Array.isArray(st.log)) st.log = [];
  const fns = new Set();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* 무시 */ } fns.forEach((f) => f()); };
  const S = {
    get coins() { return st.coins; },
    get total() { return st.total; },
    get log() { return st.log; },
    onChange(fn) { fns.add(fn); },
    /** 코인 얻기 */
    add(n, why = '') {
      n = Math.floor(Number(n)); if (!(n > 0)) return;
      st.coins += n; st.total += n; st.log.unshift({ n, why, at: Date.now() }); st.log = st.log.slice(0, 20); save();
    },
    packs() { return window.SHOP_PACKS || []; },
    owned(id) { return st.owned.includes(id); },
    /** 사기: 성공하면 true */
    buy(id) {
      const p = S.packs().find((x) => x.id === id);
      if (!p || S.owned(id) || st.coins < p.price) return false;
      st.coins -= p.price; st.owned.push(id); st.log.unshift({ n: -p.price, why: `${p.name} 구매`, at: Date.now() }); st.log = st.log.slice(0, 20); save(); return true;
    },
  };
  window.Shop = S;
  return S;
})();
