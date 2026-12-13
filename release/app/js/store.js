/* 로컬 저장소 (localStorage). 미니게임 최고 기록 { [게임 id]: { score, ..., at } }.
 * 반응 속도(react) · 글자 색(color)은 낮을수록 좋고, 나머지는 높을수록 좋다. */
const STORE_KEY = 'moum.v1';
const MG_LOWER_IS_BETTER = { react: true, color: true, schulte: true, pairs: true, sndrt: true, gonogo: true, arrowrt: true, revsch: true, oddsch: true, alphsch: true, minisch: true, hansch: true };
const mgBetter = (id, x, y) => !y || (MG_LOWER_IS_BETTER[id] ? x.score < y.score : x.score > y.score);

/* 점수 규칙이 바뀐 게임은 그 시각 이전 기록을 버린다 (이 기기 · 서버 · 다른 기기에서 받은 기록 모두). 예전 기록이 다시 섞여 들어오지 않게 여기서 걸러요 */
const RESET_BEFORE = { keys: 1797151433101 }; // 키 누르기: 틀리면 맞힌 수 −1 규칙 (BOX 16)

/** 기록 정리: 게임 id · 점수가 올바른 것만 */
function cleanMinigames(m) {
  const out = {};
  if (m && typeof m === 'object') for (const [k, r] of Object.entries(m)) if (/^[a-z]{2,16}$/.test(k) && r && typeof r === 'object' && Number.isFinite(r.score) && !(RESET_BEFORE[k] && !(r.at >= RESET_BEFORE[k]))) out[k] = r;
  return out;
}
/** 두 기기의 기록: 게임마다 더 좋은 쪽. 그래서 어느 쪽이 먼저든 같은 결과가 되고 충돌이 없다 */
function mergeMinigames(a, b) {
  const out = cleanMinigames(a);
  for (const [k, r] of Object.entries(cleanMinigames(b))) if (mgBetter(k, r, out[k])) out[k] = r;
  return out;
}

const Store = {
  data: { schema: 1, minigames: {} },
  listeners: [],
  /** 기록이 저장될 때마다 부른다 (계정 동기화가 올린다) */
  onSave(fn) { this.listeners.push(fn); },
  /** 서버에서 받은 기록을 넣는다: 저장은 하지만 onSave 는 부르지 않는다 (받은 걸 다시 올리지 않게) */
  setMinigames(m) { this.data.minigames = m; try { localStorage.setItem(STORE_KEY, JSON.stringify(this.data)); } catch (e) { /* 저장 공간 없음 */ } },
  load() {
    try {
      const d = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
      if (d && typeof d === 'object' && d.minigames && typeof d.minigames === 'object') this.data.minigames = cleanMinigames(d.minigames);
    } catch (e) { /* 깨진 저장값은 무시 */ }
  },
  save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(this.data)); } catch (e) { /* 저장 공간 없음 */ } this.listeners.forEach((f) => f()); },
  /** 백업(JSON) 내려받기 / 가져오기: 가져올 때는 게임마다 더 좋은 기록을 남긴다 */
  exportJson() { return JSON.stringify({ app: 'minigame-moum', ...this.data }, null, 2); },
  importJson(text) {
    const d = JSON.parse(text);
    this.data.minigames = mergeMinigames(this.data.minigames, d && d.minigames);
    this.save();
  },
};
Store.load();
