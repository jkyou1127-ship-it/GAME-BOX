/* 로컬 저장소 (localStorage). 미니게임 최고 기록 { [게임 id]: { score, ..., at } }.
 * 반응 속도(react) · 글자 색(color)은 낮을수록 좋고, 나머지는 높을수록 좋다. */
const STORE_KEY = 'moum.v1';
const MG_LOWER_IS_BETTER = { react: true, color: true };
const mgBetter = (id, x, y) => !y || (MG_LOWER_IS_BETTER[id] ? x.score < y.score : x.score > y.score);

const Store = {
  data: { schema: 1, minigames: {} },
  load() {
    try {
      const d = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
      if (d && typeof d === 'object' && d.minigames && typeof d.minigames === 'object') this.data.minigames = d.minigames;
    } catch (e) { /* 깨진 저장값은 무시 */ }
  },
  save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(this.data)); } catch (e) { /* 저장 공간 없음 */ } },
  /** 백업(JSON) 내려받기 / 가져오기: 가져올 때는 게임마다 더 좋은 기록을 남긴다 */
  exportJson() { return JSON.stringify({ app: 'minigame-moum', ...this.data }, null, 2); },
  importJson(text) {
    const d = JSON.parse(text);
    const inc = (d && d.minigames) || {};
    for (const [k, r] of Object.entries(inc)) {
      if (/^[a-z]{2,12}$/.test(k) && r && Number.isFinite(r.score) && mgBetter(k, r, this.data.minigames[k])) this.data.minigames[k] = r;
    }
    this.save();
  },
};
Store.load();
