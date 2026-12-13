/* GAME BOX 리듬 팩 3 (리듬 159종 더): 패턴 12 × 키 수 × 속도로 만든 레인 노트 110종 + 박자 감각 49종(종류 7 × BPM 7).
 * 틀은 js/rhythm.js 의 RHYTHM_API 를 쓰고, 게임 고르기에서는 시리즈로 묶여 보여요.
 */
(() => {
  const R = window.RHYTHM_API; const A = window.PACK_API; const P4 = window.PACK4; if (!R || !A || !P4) return;
  const { lanes, timing, dev, PTS } = R; const { ri, shuffle, add } = A; const { L3 } = P4;
  const T0 = 1000;
  const line = (gaps, ls) => { let t = T0; return ls.map((l, i) => { const o = (Array.isArray(l) ? l : [l]).map((x) => ({ t, l: x })); t += gaps[i % gaps.length]; return o; }).flat(); };
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const rnd = (n) => ri(n);
  const chord = (n, k) => shuffle(Array.from({ length: n }, (_, i) => i)).slice(0, k);

  /* [이름, 최소 키 수, 만드는 함수(n 키, 간격 g, 개수 c)] */
  const KINDS = [
    ['랜덤', 2, (n, g, c) => line([g], rep(c, () => rnd(n)))],
    ['계단', 3, (n, g, c) => line([g], rep(c, (i) => { const m = 2 * n - 2; const j = i % m; return j < n ? j : m - j; }))],
    ['역계단', 3, (n, g, c) => line([g], rep(c, (i) => { const m = 2 * n - 2; const j = i % m; return n - 1 - (j < n ? j : m - j); }))],
    ['안팎', 4, (n, g, c) => line([g], rep(c, (i) => { const h = Math.floor(i / 2) % Math.ceil(n / 2); return i % 2 ? n - 1 - h : h; }))],
    ['트릴', 4, (n, g, c) => line([Math.round(g * 0.7)], rep(c, (i) => { const a = (Math.floor(i / 8) * 2) % (n - (n % 2)); return a + (i % 2); }))],
    ['잭', 2, (n, g, c) => line([g], rep(c, (i) => { const l = Math.floor(i / 2); return (l * 3 + 1) % n; }))],
    ['3연타', 3, (n, g, c) => { const o = []; let t = T0; for (let b = 0; b < Math.floor(c / 4); b++) { const l = rnd(n); for (let k = 0; k < 3; k++) { o.push({ t, l }); t += Math.round(g * 0.6); } t += g; } return o; }],
    ['4연타', 3, (n, g, c) => line([Math.round(g * 0.65)], rep(c, (i) => Math.floor(i / 4) % n))],
    ['동시', 3, (n, g, c) => line([Math.round(g * 1.4)], rep(Math.floor(c * 0.6), () => (Math.random() < 0.7 ? chord(n, 2) : [rnd(n)])))],
    ['섞어치기', 4, (n, g, c) => line([Math.round(g * 1.1)], rep(Math.floor(c * 0.8), () => (Math.random() < 0.35 ? chord(n, 2) : [rnd(n)])))],
    ['엇박', 2, (n, g, c) => line([Math.round(g * 1.25), Math.round(g * 0.55)], rep(c, () => rnd(n)))],
    ['변속', 2, (n, g, c) => { const o = []; let t = T0; for (let i = 0; i < c; i++) { o.push({ t, l: rnd(n) }); t += Math.round(g * (0.6 + Math.random() * 0.9)); } return o; }],
  ];
  const KEYN = [3, 4, 5, 6];
  const SPD = [['느림', 520, 1400, [60, 75, 88]], ['보통', 360, 1050, [50, 68, 82]], ['빠름', 250, 760, [40, 58, 74]]];
  let li = 0;
  lane: for (const [sn, g, fall, ref] of SPD) for (const n of KEYN) for (const [kn, minN, make] of KINDS) {
    if (n < minN) continue; if (li >= 110) break lane;
    const id = 'rl' + L3(li++); const name = `레인 ${kn} ${n}키 · ${sn}`;
    const count = Math.min(44, Math.round(11000 / g));
    add(id, 'rhythm', name, `${n}개 레인의 ${kn} 패턴 (${sn})`, '노트가 아니라 판정선 근처를 보세요. 패턴은 손가락으로 외우면 돼요.', ref,
      lanes(id, name, n, () => make(n, g, count), fall, `${kn} 패턴 노트예요 (${sn}).`), PTS, { ...dev, series: '레인 노트 모음' });
  }

  const TK = [
    ['keep', '박자 유지', [50, 68, 82], (b) => `박자 4번을 듣고 소리 없이 같은 속도로 8번 이어 쳐요 (${b} BPM).`],
    ['off', '엇박 치기', [45, 62, 78], (b) => `박자 소리 사이사이, 정확히 한가운데를 쳐요 (${b} BPM).`],
    ['tempo', '템포 연타', [50, 68, 82], (b) => `${b} BPM 속도로 일정하게 13번 쳐요. 시작은 소리 없이 스스로 잡아요.`],
    ['every2', '두 박에 한 번', [45, 62, 78], (b) => `박자 소리를 들으며 두 박에 한 번씩만 쳐요 (${b} BPM).`],
    ['every3', '세 박에 한 번', [45, 62, 78], (b) => `박자 소리를 들으며 세 박에 한 번씩만 쳐요 (${b} BPM).`],
    ['every4', '네 박에 한 번', [45, 62, 78], (b) => `박자 소리를 들으며 네 박에 한 번씩만 쳐요 (${b} BPM).`],
    ['rest', '쉬는 박 맞추기', [40, 58, 74], (b) => `박자 소리 중 빠진 박에 쳐요 (${b} BPM).`],
  ];
  const BPMS = [60, 80, 100, 120, 140, 160, 180];
  let ti = 0;
  for (const [kind, kn, ref, help] of TK) for (const bpm of BPMS) {
    const id = 'rt' + L3(ti++); const name = `${kn} · ${bpm}BPM`;
    add(id, 'rhythm', name, `${help(bpm).split('(')[0].trim()} (${bpm}BPM)`, '발로 박을 세면서 하면 훨씬 정확해져요.', ref, timing(id, name, kind, help(bpm), [bpm, bpm]), PTS, kind === 'off' ? { ...dev, pc: false, x: 'pc', series: '박자 감각 모음' } : { ...dev, series: '박자 감각 모음' });
  }
})();
