/* GAME BOX 상점: 게임을 하며 모은 코인으로 추가팩(게임 묶음)을 산다.
 * 코인과 구매 내역은 이 기기에 저장하고, 로그인하면 계정과 동기화한다.
 * 추가팩 목록은 js/packshop.js 가 window.SHOP_PACKS 로 내놓는다.
 */
const Shop = (() => {
  const KEY = 'moum.shop';
  let st = { coins: 0, total: 0, owned: [], log: [], gift: false };
  try { st = Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* 기본값 */ }
  if (!Array.isArray(st.owned)) st.owned = []; if (!Array.isArray(st.log)) st.log = [];
  // 첫 실행 선물: 기본 코인 1000개 (이미 쓰던 사람도 한 번 받아요)
  if (!st.gift) { st.gift = true; st.coins += 1000; st.total += 1000; st.log.unshift({ n: 1000, why: '기본 코인 선물', at: Date.now() }); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* 무시 */ } }
  // 없앤 상품(같은 게임을 난이도만 바꿔 늘린 옛 추가팩)은 산 사람에게 코인을 돌려줘요
  const GONE = {"adv1": 300, "g9": 600, "ga": 800, "tpaaa": 200, "tpaab": 215, "tpaac": 230, "tpaad": 245, "tpaae": 260, "tpaaf": 275, "tpaag": 290, "tpaah": 305, "tpaai": 320, "tpaaj": 335, "tpaak": 350, "tpaal": 365, "tpaam": 380, "tpaan": 395, "tpaao": 410, "tpaap": 425, "tpaaq": 440, "tpaar": 455, "tpaas": 470, "tpaat": 485};
  { const back = st.owned.filter((id) => GONE[id]); if (back.length) { for (const id of back) { st.coins += GONE[id]; st.log.unshift({ n: GONE[id], why: '없어진 팩 환불', at: Date.now() }); } st.owned = st.owned.filter((id) => !GONE[id]); st.log = st.log.slice(0, 20); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* 무시 */ } } }
  const MULT = 5; // 코인 얻는 양 ×5
  const fns = new Set();
  let quiet = false;
  const save = () => { if (!quiet) st.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* 무시 */ } fns.forEach((f) => f()); };
  const S = {
    get coins() { return st.coins; },
    get total() { return st.total; },
    MULT,
    get log() { return st.log; },
    onChange(fn) { fns.add(fn); },
    /** 계정 동기화용: 코인 · 구매 내역 */
    snapshot() { return { coins: st.coins, total: st.total, owned: st.owned.slice(), got: (st.got || []).slice(), gift: !!st.gift, log: st.log.slice(0, 20), at: st.at || 0 }; },
    /** 서버 값과 합쳐요: 산 팩은 합집합, 코인은 더 나중에 바뀐 쪽. 바뀌었으면 true */
    merge(r) {
      if (!r || typeof r !== 'object') return false;
      const before = JSON.stringify(S.snapshot());
      const u = (a, b) => [...new Set([...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])].filter((x) => typeof x === 'string'))];
      const rt = Number(r.total) || 0; const newer = rt > (st.total || 0) || (rt === (st.total || 0) && Number(r.at) > (st.at || 0)); // 번 코인이 더 많은 쪽(새로 깐 기기가 덮어쓰지 않게)이 먼저, 같으면 나중에 바뀐 쪽
      st.owned = u(st.owned, r.owned); st.got = u(st.got, r.got); st.gift = st.gift || !!r.gift;
      if (newer && Number.isFinite(r.coins) && Number.isFinite(r.total)) { st.coins = Math.max(0, Math.floor(r.coins)); st.total = Math.max(0, Math.floor(r.total)); if (Array.isArray(r.log)) st.log = r.log.slice(0, 20); st.at = Number(r.at) || st.at; }
      if (JSON.stringify(S.snapshot()) === before) return false;
      quiet = true; save(); quiet = false; fns.forEach((f) => f()); return true;
    },
    /** 코인 얻기 */
    add(n, why = '') {
      n = Math.floor(Number(n)) * MULT; if (!(n > 0)) return 0;
      st.coins += n; st.total += n; st.log.unshift({ n, why, at: Date.now() }); st.log = st.log.slice(0, 20); save(); return n;
    },
    /** 장터: 코인 내기(성공하면 true) · 받기 (배수 없이 그대로) */
    pay(n, why = '') { n = Math.floor(Number(n)); if (!(n > 0) || st.coins < n) return false; st.coins -= n; st.log.unshift({ n: -n, why, at: Date.now() }); st.log = st.log.slice(0, 20); save(); return true; },
    credit(n, why = '') { n = Math.floor(Number(n)); if (!(n > 0)) return 0; st.coins += n; st.total += n; st.log.unshift({ n, why, at: Date.now() }); st.log = st.log.slice(0, 20); save(); return n; },
    /** 팩에 gift(코인)가 있으면 그 팩이 처음 보일 때 한 번 줘요 (예: 사과팩 2000코인) */
    packs() {
      const L = window.SHOP_PACKS || []; if (!Array.isArray(st.got)) st.got = [];
      for (const p of L) if (!p.free && p.gift > 0 && st.got.includes(p.id) && !st.owned.includes(p.id)) { st.owned.push(p.id); save(); } // 예전에 무료로 받은 사람은 그대로 보유
      for (const p of L) if (p.gift > 0 && !st.got.includes(p.id) && p.free) { st.got.push(p.id); st.coins += p.gift; st.total += p.gift; st.log.unshift({ n: p.gift, why: `${p.name} 선물`, at: Date.now() }); st.log = st.log.slice(0, 20); save(); }
      return L;
    },
    owned(id) { return st.owned.includes(id) || !!S.packs().find((p) => p.id === id && p.free); },
    /** 사기: 성공하면 true */
    buy(id) {
      const p = S.packs().find((x) => x.id === id);
      if (!p || S.owned(id) || st.coins < p.price) return false;
      st.coins -= p.price; st.owned.push(id); st.log.unshift({ n: -p.price, why: `${p.name} 구매`, at: Date.now() });
      if (p.gift > 0 && !st.got.includes(id)) { st.got.push(id); st.coins += p.gift; st.total += p.gift; st.log.unshift({ n: p.gift, why: `${p.name} 선물`, at: Date.now() }); }
      st.log = st.log.slice(0, 20); save(); return true;
    },
  };
  window.Shop = S;
  return S;
})();
