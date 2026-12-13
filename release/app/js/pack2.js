/* GAME BOX 게임 팩 2 (오리지널 50종 더).
 * 4지선다 러시 33 · 순서 터치 5 · 기억(무엇이 없었을까) 4 · 타자 5 · 초 감각 3.
 * 틀(ch · typing · seconds)은 js/pack.js 가 window.PACK_API 로 내놓는다.
 */
(() => {
  const A = window.PACK_API; if (!A) return;
  const { K, $, ri, pick, shuffle, frame, record, best, near, add, ch, seconds, typing, LIST } = A;
  const { shell } = K;
  const bt = (id) => K.bestText(id);
  const PTS = (b) => `최고 ${b.score}점`;
  const uniq = (a) => [...new Set(a)];
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const DAYS = ['월', '화', '수', '목', '금', '토', '일'];

  /* ---------------- 4지선다 러시 33 ---------------- */
  ch('cubes', 'brain', '세제곱 러시', '세제곱의 값을 고르기 (2~9). 30초', '2³=8, 3³=27, 4³=64, 5³=125 … 외워 두면 빨라요.', '세제곱의 값을 고르세요.',
    () => { const n = 2 + ri(8); return { q: `${n}³`, a: n ** 3, w: near(n ** 3, 3, n * 4) }; }, [5, 9, 13]);
  ch('triadd', 'brain', '세 수 더하기', '두 자리 세 수의 합 고르기. 30초', '10 단위로 만들어지는 짝부터 묶으세요.', '세 수의 합을 고르세요.',
    () => { const a = 5 + ri(35); const b = 5 + ri(35); const c = 5 + ri(35); return { q: `${a} + ${b} + ${c}`, a: a + b + c, w: near(a + b + c, 3, 10) }; }, [6, 11, 16]);
  ch('multiple', 'brain', '배수 찾기', '주어진 수의 배수를 고르기. 30초', '배수는 그 수를 한 번 더, 두 번 더 더한 수예요. 3의 배수는 각 자리의 합이 3의 배수예요.', '배수를 고르세요.',
    () => { const k = pick([3, 4, 6, 7, 8, 9, 11]); const a = k * (2 + ri(Math.floor(99 / k) - 1)); const w = new Set(); while (w.size < 3) { const c = 10 + ri(90); if (c % k) w.add(c); } return { q: `${k}의 배수는?`, a, w: [...w] }; }, [6, 11, 16]);
  ch('discount', 'brain', '할인 가격', '○% 할인한 가격 고르기. 30초', '10%는 자릿수를 한 칸 줄이고, 25%는 반의 반이에요.', '할인된 가격을 고르세요.',
    () => { const p = 1000 * (2 + ri(19)); const d = pick([10, 20, 25, 50]); const r = p * (100 - d) / 100; const f = (n) => `${n.toLocaleString('ko-KR')}원`; return { q: `${f(p)}에서 ${d}% 할인`, a: f(r), w: [p * (100 + d) / 100, p * d / 100, r + 500, r - 500].filter((x) => x !== r && x > 0).map(f) }; }, [5, 9, 13]);
  const HHMM = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  ch('timediff', 'brain', '시간 차이', '두 시각 사이가 몇 분인지 고르기. 30초', '정각까지 남은 분 + 정각 이후의 분으로 나눠 세세요.', '몇 분인지 고르세요.',
    () => { const s = (1 + ri(9)) * 60 + 5 * ri(12); const d = 20 + 5 * ri(30); return { q: `${HHMM(s)} → ${HHMM(s + d)}`, a: `${d}분`, w: [d - 10, d + 10, d - 5, d + 5, d + 15].filter((x) => x > 0).map((x) => `${x}분`) }; }, [5, 9, 13]);
  ch('rounding', 'brain', '반올림', '십의 자리까지 반올림한 값 고르기. 30초', '일의 자리가 5 이상이면 올림, 4 이하면 버림이에요.', '십의 자리까지 반올림하세요.',
    () => { const n = 100 + ri(900); const a = Math.round(n / 10) * 10; return { q: `${n}`, a, w: [a - 10, a + 10, a + 20, a - 20].filter((x) => x !== a) }; }, [8, 14, 20]);
  ch('divcount', 'brain', '약수의 개수', '수의 약수가 몇 개인지 고르기. 30초', '1과 자기 자신부터 쓰고, 작은 수부터 나누어떨어지는지 보세요.', '약수의 개수를 고르세요.',
    () => { const n = pick([6, 8, 10, 12, 14, 15, 16, 18, 20, 24, 28, 30, 36]); let c = 0; for (let i = 1; i <= n; i++) if (n % i === 0) c++; return { q: `${n}의 약수는 몇 개?`, a: c, w: near(c, 3, 3).filter((x) => x > 1) }; }, [4, 8, 12]);
  ch('gcdr', 'brain', '최대공약수', '두 수의 최대공약수 고르기. 30초', '두 수를 모두 나누는 가장 큰 수예요. 작은 수의 약수부터 확인하세요.', '최대공약수를 고르세요.',
    () => { const g = 2 + ri(8); let x = 1 + ri(8); let y = 1 + ri(8); if (x === y) y++; const a = g * x; const b = g * y; const r = gcd(a, b); return { q: `${a}, ${b}`, a: r, w: near(r, 3, 4).filter((v) => v > 0) }; }, [5, 9, 13]);
  ch('lcmr', 'brain', '최소공배수', '두 수의 최소공배수 고르기. 30초', '큰 수의 배수를 차례로 늘어놓고 작은 수로 나누어떨어지는지 보세요.', '최소공배수를 고르세요.',
    () => { const a = 2 + ri(8); let b = 2 + ri(8); if (a === b) b = b === 9 ? 2 : b + 1; const r = a * b / gcd(a, b); return { q: `${a}, ${b}`, a: r, w: uniq([a * b, r + a, r + b, r * 2, Math.max(a, b)]).filter((x) => x !== r) }; }, [5, 9, 13]);
  ch('sumton', 'brain', '1부터 합', '1부터 n 까지의 합 고르기. 30초', '(n × (n+1)) ÷ 2 예요. 앞뒤를 짝지으면 쉬워요.', '합을 고르세요.',
    () => { const n = 5 + ri(16); const r = n * (n + 1) / 2; return { q: `1부터 ${n}까지의 합`, a: r, w: near(r, 3, 8) }; }, [5, 9, 13]);
  ch('compexpr', 'brain', '식 비교', '두 곱셈 중 어느 쪽이 큰지 고르기. 30초', '계산하지 않고도 한쪽이 크면 어림해 알 수 있어요.', '크기를 비교하세요.',
    () => { const a = 3 + ri(10); const b = 3 + ri(10); const c = 3 + ri(10); const d = 3 + ri(10); const x = a * b; const y = c * d; return { q: `${a}×${b}  vs  ${c}×${d}`, a: x > y ? '앞이 커요' : x < y ? '뒤가 커요' : '같아요', w: ['앞이 커요', '뒤가 커요', '같아요'].filter((t) => t !== (x > y ? '앞이 커요' : x < y ? '뒤가 커요' : '같아요')) }; }, [8, 14, 20]);
  ch('placeval', 'brain', '자릿값', '네 자리 수에서 ○의 자리 숫자 고르기. 30초', '오른쪽부터 일 · 십 · 백 · 천이에요.', '그 자리의 숫자를 고르세요.',
    () => { const n = String(1000 + ri(9000)); const pos = ri(4); const names = ['천', '백', '십', '일']; const a = n[pos]; const w = new Set(); while (w.size < 3) { const d = String(ri(10)); if (d !== a) w.add(d); } return { q: `${n} 의 ${names[pos]}의 자리`, a, w: [...w] }; }, [8, 14, 20]);
  ch('sqrtr', 'brain', '제곱근', '완전제곱수의 제곱근 고르기. 30초', '제곱수를 외워 두세요: 121=11², 144=12², 169=13² …', '제곱근을 고르세요.',
    () => { const n = 2 + ri(19); return { q: `√${n * n}`, a: n, w: near(n, 3, 4).filter((x) => x > 0) }; }, [6, 11, 16]);
  ch('decadd', 'brain', '소수 덧셈', '소수 한 자리 수의 덧셈 고르기. 30초', '소수점을 맞춰서 자연수처럼 더한 뒤 소수점을 다시 찍으세요.', '합을 고르세요.',
    () => { const a = (1 + ri(98)) / 10; const b = (1 + ri(98)) / 10; const r = Math.round((a + b) * 10) / 10; const f = (x) => x.toFixed(1); return { q: `${f(a)} + ${f(b)}`, a: f(r), w: [r + 0.1, r - 0.1, r + 1, r - 1, r + 0.2].filter((x) => x > 0).map(f) }; }, [6, 11, 16]);
  const FP = [[1, 2, 50], [1, 4, 25], [3, 4, 75], [1, 5, 20], [2, 5, 40], [3, 5, 60], [4, 5, 80], [1, 10, 10], [3, 10, 30], [7, 10, 70], [9, 10, 90], [1, 8, 12.5], [3, 8, 37.5], [5, 8, 62.5]];
  ch('fracpct', 'brain', '분수와 퍼센트', '분수를 퍼센트로 바꾸기. 30초', '분모를 100으로 맞춰 보세요. 1/8 = 12.5%.', '퍼센트를 고르세요.',
    () => { const [a, b, p] = pick(FP); return { q: `${a}/${b}`, a: `${p}%`, w: shuffle(uniq(FP.map((x) => x[2])).filter((x) => x !== p)).slice(0, 3).map((x) => `${x}%`) }; }, [8, 14, 20]);
  ch('unitconv', 'brain', '단위 바꾸기', 'km · kg · 시간 · 분 · m 단위 바꾸기. 30초', '1km=1000m, 1kg=1000g, 1시간=60분, 1분=60초, 1m=100cm.', '값을 고르세요.',
    () => { const U = [['km', 'm', 1000], ['kg', 'g', 1000], ['시간', '분', 60], ['분', '초', 60], ['m', 'cm', 100]]; const [u1, u2, f] = pick(U); const n = 2 + ri(8); const r = n * f; return { q: `${n}${u1} = ? ${u2}`, a: r, w: uniq([r * 10, r / 10, r + f, r - f]).filter((x) => x !== r && x > 0 && Number.isInteger(x)) }; }, [8, 14, 20]);
  ch('changer', 'brain', '거스름돈', '낸 돈에서 물건값을 뺀 거스름돈 고르기. 30초', '물건값에서 낸 돈까지 올려 세면 쉬워요.', '거스름돈을 고르세요.',
    () => { const pay = pick([1000, 5000, 10000]); const price = 100 * (2 + ri(pay / 100 - 3)); const r = pay - price; const f = (n) => `${n.toLocaleString('ko-KR')}원`; return { q: `${f(pay)} 내고 ${f(price)} 구입`, a: f(r), w: [r + 100, r - 100, r + 500, r - 500, r + 1000].filter((x) => x !== r && x > 0).map(f) }; }, [6, 11, 16]);
  ch('yeardiff', 'brain', '햇수 계산', '두 해 사이가 몇 년인지 고르기. 30초', '뒤의 해에서 앞의 해를 빼요.', '몇 년인지 고르세요.',
    () => { const y = 1950 + ri(60); const d = 3 + ri(38); return { q: `${y}년 → ${y + d}년`, a: `${d}년`, w: near(d, 3, 6).filter((x) => x > 0).map((x) => `${x}년`) }; }, [8, 14, 20]);
  ch('monthdays', 'brain', '달의 날수', '그 달이 며칠까지 있는지 고르기 (평년). 30초', '"1 3 5 7 8 10 12월은 31일, 4 6 9 11월은 30일, 2월은 28일".', '며칠까지 있는지 고르세요.',
    () => { const m = 1 + ri(12); const d = m === 2 ? 28 : [4, 6, 9, 11].includes(m) ? 30 : 31; return { q: `${m}월 (평년)`, a: `${d}일`, w: [28, 30, 31].filter((x) => x !== d).map((x) => `${x}일`) }; }, [10, 18, 26]);
  ch('monthsaft', 'brain', '몇 달 뒤', '몇 달 뒤가 몇 월인지 고르기. 30초', '12를 넘으면 12를 빼요.', '몇 월인지 고르세요.',
    () => { const m = 1 + ri(12); const k = 2 + ri(10); const r = ((m - 1 + k) % 12) + 1; const w = uniq([r % 12 + 1, (r + 10) % 12 + 1, (r + 1) % 12 + 1, (r + 4) % 12 + 1]).filter((x) => x !== r); return { q: `${m}월에서 ${k}달 뒤`, a: `${r}월`, w: w.map((x) => `${x}월`) }; }, [6, 11, 16]);
  ch('midpoint', 'brain', '가운데 수', '두 수의 한가운데 수 고르기. 30초', '두 수를 더해서 반으로 나누세요.', '한가운데 수를 고르세요.',
    () => { const a = 2 * (2 + ri(40)); const b = a + 2 * (2 + ri(30)); const r = (a + b) / 2; return { q: `${a} 과 ${b}`, a: r, w: near(r, 3, 6) }; }, [6, 11, 16]);
  const POLY = [['삼각형', 3], ['사각형', 4], ['오각형', 5], ['육각형', 6], ['칠각형', 7], ['팔각형', 8], ['구각형', 9], ['십각형', 10]];
  ch('polygon', 'brain', '다각형의 변', '다각형의 변이 몇 개인지 고르기. 30초', '이름의 숫자가 곧 변의 수예요.', '변의 개수를 고르세요.',
    () => { const [n, k] = pick(POLY); return { q: `${n}의 변은 몇 개?`, a: k, w: near(k, 3, 3).filter((x) => x > 2) }; }, [8, 14, 20]);
  ch('triangle', 'brain', '삼각형의 나머지 각', '삼각형의 나머지 한 각 고르기. 30초', '삼각형의 세 각을 모두 더하면 180°예요.', '나머지 각을 고르세요.',
    () => { const a = 20 + 5 * ri(20); const b = 20 + 5 * ri(20); const r = 180 - a - b; return r > 10 ? { q: `두 각이 ${a}° 와 ${b}°`, a: `${r}°`, w: [r + 10, r - 10, r + 20, r - 20, r + 5].filter((x) => x > 0 && x !== r).map((x) => `${x}°`) } : { q: '두 각이 60° 와 60°', a: '60°', w: ['50°', '70°', '40°'] }; }, [6, 11, 16]);
  ch('perimeter', 'brain', '직사각형 둘레', '가로 · 세로로 둘레 고르기. 30초', '(가로 + 세로) × 2 예요.', '둘레를 고르세요.',
    () => { const w = 3 + ri(13); const h = 3 + ri(13); return { q: `가로 ${w} · 세로 ${h}`, a: 2 * (w + h), w: uniq([w * h, w + h, 2 * (w + h) + 2, 2 * (w + h) - 2]).filter((x) => x !== 2 * (w + h)) }; }, [6, 11, 16]);
  ch('arear', 'brain', '직사각형 넓이', '가로 · 세로로 넓이 고르기. 30초', '가로 × 세로 예요.', '넓이를 고르세요.',
    () => { const w = 3 + ri(13); const h = 3 + ri(13); return { q: `가로 ${w} · 세로 ${h}`, a: w * h, w: uniq([2 * (w + h), w + h, w * h + w, w * h - h]).filter((x) => x !== w * h) }; }, [6, 11, 16]);
  ch('halfdouble', 'brain', '반 · 두 배', '수의 반(절반) 또는 두 배 고르기. 30초', '반은 2로 나누고, 두 배는 자기 자신을 한 번 더 더해요.', '값을 고르세요.',
    () => { if (ri(2)) { const n = 2 * (10 + ri(90)); return { q: `${n} 의 반`, a: n / 2, w: near(n / 2, 3, 6) }; } const n = 15 + ri(85); return { q: `${n} 의 두 배`, a: n * 2, w: near(n * 2, 3, 8) }; });
  ch('oddnum', 'brain', '혼자 다른 수', '짝수 · 홀수 중 혼자 다른 수 고르기. 30초', '끝자리만 보면 돼요. 셋이 같은 쪽, 하나만 다른 쪽이에요.', '혼자 다른 수를 고르세요.',
    () => { const odd = ri(2); const mk = (o) => { let n; do { n = 10 + ri(90); } while ((n % 2 === 1) !== !!o); return n; }; const a = mk(!odd); const w = new Set(); while (w.size < 3) w.add(mk(odd)); return { q: '혼자 다른 수는?', a, w: [...w] }; }, [8, 14, 20]);
  ch('ranksec', 'brain', '두 번째로 큰 수', '네 수 중 두 번째로 큰 수 고르기. 30초', '가장 큰 수를 먼저 빼놓고 다시 찾으세요.', '두 번째로 큰 수를 고르세요.',
    () => { const s = new Set(); while (s.size < 4) s.add(10 + ri(90)); const l = [...s]; const sorted = l.slice().sort((x, y) => y - x); return { q: l.join(', '), a: sorted[1], w: [sorted[0], sorted[2], sorted[3]] }; }, [8, 14, 20]);
  ch('coinsum', 'brain', '동전 합계', '동전의 합을 고르기. 30초', '큰 동전부터 더하세요. 500원 두 개는 1000원이에요.', '합계를 고르세요.',
    () => { const a = 1 + ri(4); const b = 1 + ri(5); const c = 1 + ri(4); const r = 500 * a + 100 * b + 50 * c; const f = (n) => `${n.toLocaleString('ko-KR')}원`; return { q: `500원 ${a}개 + 100원 ${b}개 + 50원 ${c}개`, a: f(r), w: [r + 50, r - 50, r + 100, r - 100, r + 500].filter((x) => x !== r && x > 0).map(f) }; }, [6, 11, 16]);
  const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  ch('alphapos', 'brain', '알파벳 순서', '알파벳이 몇 번째인지, 또는 몇 번째 글자인지 고르기. 30초', 'A=1, E=5, J=10, O=15, T=20, Y=25 를 기준점으로 삼으세요.', '고르세요.',
    () => { if (ri(2)) { const i = ri(26); return { q: `${AZ[i]} 는 알파벳 몇 번째?`, a: `${i + 1}번째`, w: near(i + 1, 3, 3).filter((x) => x > 0 && x < 27).map((x) => `${x}번째`) }; } const i = ri(26); return { q: `알파벳 ${i + 1}번째 글자는?`, a: AZ[i], w: near(i, 3, 3).filter((x) => x < 26).map((x) => AZ[x]) }; }, [6, 11, 16]);
  ch('daysbefore', 'brain', '며칠 전 요일', '며칠 전이 무슨 요일인지 고르기. 30초', '7일 전은 같은 요일이에요. 7로 나눈 나머지만큼만 거슬러 올라가세요.', '요일을 고르세요.',
    () => { const d = ri(7); const k = 2 + ri(19); const r = (((d - k) % 7) + 7) % 7; return { q: `${DAYS[d]}요일의 ${k}일 전`, a: `${DAYS[r]}요일`, w: shuffle(DAYS.filter((x) => x !== DAYS[r])).slice(0, 3).map((x) => `${x}요일`) }; }, [6, 11, 16]);
  const ANT = [['크다', '작다'], ['높다', '낮다'], ['길다', '짧다'], ['많다', '적다'], ['빠르다', '느리다'], ['무겁다', '가볍다'], ['뜨겁다', '차갑다'], ['밝다', '어둡다'], ['넓다', '좁다'], ['두껍다', '얇다'], ['깊다', '얕다'], ['이기다', '지다'], ['열다', '닫다'], ['오르다', '내리다'], ['웃다', '울다'], ['강하다', '약하다'], ['쉽다', '어렵다'], ['새롭다', '낡다']];
  ch('antonym', 'brain', '반대말 찾기', '낱말의 반대말 고르기. 30초', '쓰임이 반대인 짝을 떠올려 보세요.', '반대말을 고르세요.',
    () => { const [x, y] = pick(ANT); const flip = ri(2); const q = flip ? y : x; const a = flip ? x : y; const pool = ANT.flat().filter((t) => t !== q && t !== a); return { q: `"${q}"의 반대말`, a, w: shuffle(pool).slice(0, 3) }; }, [10, 18, 26]);
  const CAP = [['대한민국', '서울'], ['일본', '도쿄'], ['중국', '베이징'], ['프랑스', '파리'], ['영국', '런던'], ['독일', '베를린'], ['이탈리아', '로마'], ['스페인', '마드리드'], ['미국', '워싱턴 D.C.'], ['캐나다', '오타와'], ['호주', '캔버라'], ['이집트', '카이로'], ['러시아', '모스크바'], ['인도', '뉴델리'], ['태국', '방콕'], ['브라질', '브라질리아']];
  ch('capital', 'brain', '나라와 수도', '나라의 수도 고르기. 30초', '호주는 시드니가 아니라 캔버라, 브라질은 리우가 아니라 브라질리아예요.', '수도를 고르세요.',
    () => { const [c, a] = pick(CAP); return { q: `${c}의 수도는?`, a, w: shuffle(CAP.map((x) => x[1]).filter((x) => x !== a)).slice(0, 3) }; }, [8, 14, 20]);

  /* ---------------- 순서 터치 5: 정해진 순서대로 모두 누르기, 빠를수록 좋아요 ---------------- */
  function ordertap(title, seq, cols, help) {
    return function game() {
      const id = LIST.find((g) => g.name === title).id;
      const root = shell(title, frame(`
        <p class="mg-help">${help} 모두 누르는 데 걸린 시간 (빠를수록 좋아요)</p>
        <div class="mg-tapstat"><span>다음 <b data-v="n">${seq[0]}</b></span><span><b data-v="t">0.0</b>초</span></div>
        <div class="mg-grid5 mg-ot" style="grid-template-columns:repeat(${cols},1fr);width:min(100%,${cols * 62}px)"></div>
        <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button></div>`, id));
      const grid = $(root, '.mg-ot'); const go = $(root, '[data-mg="go"]'); const out = $(root, '.mg-out'); const v = (k) => $(root, `[data-v="${k}"]`);
      let next = 0; let t0 = 0; let iv = 0; let running = false;
      function stop(done) {
        running = false; clearInterval(iv); grid.querySelectorAll('button').forEach((b) => { b.disabled = true; });
        if (done) { const ms = Math.round(performance.now() - t0); out.innerHTML = `<b>${(ms / 1000).toFixed(2)}초</b>${best(record(root, id, ms))}`; }
        go.textContent = done ? '다시 하기' : '처음부터'; go.hidden = false;
      }
      grid.addEventListener('pointerdown', (ev) => {
        const b = ev.target.closest('[data-k]'); if (!b || !running || b.disabled) return; ev.preventDefault();
        if (b.dataset.k === String(seq[next])) { b.classList.add('ok'); b.disabled = true; next++; if (next >= seq.length) { stop(true); return; } v('n').textContent = String(seq[next]); }
        else { b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 250); }
      });
      go.addEventListener('click', () => {
        next = 0; v('n').textContent = String(seq[0]); out.textContent = ''; go.hidden = true; running = true;
        grid.innerHTML = shuffle(seq).map((s) => `<button data-k="${s}">${s}</button>`).join(''); t0 = performance.now();
        iv = setInterval(() => { v('t').textContent = ((performance.now() - t0) / 1000).toFixed(1); }, 100);
      });
      K.setCur({ root, stop() { clearInterval(iv); }, pause() { if (running) stop(false); } });
    };
  }
  const OT = (id, name, desc, tip, ref, seq, cols, help) => add(id, 'sense', name, desc, tip, ref, ordertap(name, seq, cols, help), (b) => `최고 ${(b.score / 1000).toFixed(2)}초`, { m: true, pc: true });
  const range = (a, b, step = 1) => { const o = []; for (let i = a; (step > 0 ? i <= b : i >= b); i += step) o.push(i); return o; };
  OT('revsch', '거꾸로 숫자 터치', '25부터 1까지 거꾸로 차례로 누르기. 빠를수록 좋아요', '25, 24, 23 … 다음 숫자를 미리 눈으로 찾아 두세요.', [90000, 60000, 40000], range(25, 1, -1), 5, '섞인 숫자를 <b>25 → 1</b> 순서로 누르세요.');
  OT('oddsch', '홀수만 터치', '1부터 49까지 홀수를 차례로 누르기. 빠를수록 좋아요', '홀수는 2씩 커져요. 다음 수를 계산해서 찾으세요.', [90000, 60000, 40000], range(1, 49, 2), 5, '섞인 홀수를 <b>1, 3, 5 … 49</b> 순서로 누르세요.');
  OT('alphsch', '알파벳 터치', 'A부터 Y까지 알파벳 순서로 누르기. 빠를수록 좋아요', '알파벳 순서를 머릿속에 펼쳐 두면 다음 글자를 바로 찾아요.', [90000, 60000, 40000], 'ABCDEFGHIJKLMNOPQRSTUVWXY'.split(''), 5, '섞인 알파벳을 <b>A → Y</b> 순서로 누르세요.');
  OT('minisch', '미니 숫자 터치', '1부터 9까지 3×3 판에서 차례로 누르기. 빠를수록 좋아요', '작은 판이라 한 번에 시선을 고정하고 하세요.', [20000, 12000, 8000], range(1, 9), 3, '섞인 숫자를 <b>1 → 9</b> 순서로 누르세요.');
  OT('hansch', '자음 순서 터치', 'ㄱ부터 ㅎ까지 자음 순서로 누르기. 빠를수록 좋아요', 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ — 노래처럼 외워 두세요.', [60000, 40000, 28000], 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'.split(''), 4, '섞인 자음을 <b>ㄱ → ㅎ</b> 순서로 누르세요.');

  /* ---------------- 기억 4: 보여 준 것 중 "나오지 않은 것" 찾기. 8판 ---------------- */
  function recall(title, make, help) {
    return function game() {
      const id = LIST.find((g) => g.name === title).id; const R = 8;
      const root = shell(title, frame(`
        <p class="mg-help">${help} ${R}판 중 맞힌 수. 한 번 보여 주고 사라져요.</p>
        <div class="mg-tapstat"><span><b data-v="r">0</b> / ${R}판</span><span>맞힘 <b data-v="n">0</b></span></div>
        <div class="mg-letter mg-qs" data-v="disp" style="font-size:1.7rem;line-height:1.5;min-height:3em">?</div>
        <div class="mg-opts4 mg-ans">${[0, 1, 2, 3].map((i) => `<button data-i="${i}" disabled>${i + 1}</button>`).join('')}</div>
        <div class="row mg-opts"><button class="btn primary" data-mg="go">시작</button></div>`, id));
      const disp = $(root, '[data-v="disp"]'); const go = $(root, '[data-mg="go"]'); const out = $(root, '.mg-out'); const btns = [...root.querySelectorAll('.mg-ans button')]; const v = (k) => $(root, `[data-v="${k}"]`);
      let round = 0; let ok = 0; let ans = ''; let opts = []; let tm = 0; let phase = 'idle';
      function next() {
        if (round >= R) { finish(); return; }
        const p = make(4 + Math.floor(round / 3)); ans = String(p.a); opts = shuffle(uniq([String(p.a), ...p.w.map(String)]).slice(0, 4));
        phase = 'show'; btns.forEach((b) => { b.disabled = true; b.textContent = '·'; }); disp.innerHTML = p.show; v('r').textContent = String(round + 1);
        tm = setTimeout(() => { phase = 'ask'; disp.textContent = p.q; btns.forEach((b, i) => { b.hidden = i >= opts.length; b.textContent = opts[i] === undefined ? '' : opts[i]; b.disabled = false; }); }, 1500 + p.n * 450);
      }
      function choose(i) {
        if (phase !== 'ask' || opts[i] === undefined) return; phase = 'wait';
        if (opts[i] === ans) { ok++; v('n').textContent = String(ok); disp.textContent = '⭕'; } else disp.textContent = `❌ 정답: ${ans}`;
        btns.forEach((b) => { b.disabled = true; }); round++; tm = setTimeout(next, 900);
      }
      function finish() { phase = 'idle'; disp.textContent = '끝!'; out.innerHTML = `<b>${ok} / ${R}</b>${best(record(root, id, ok))}`; go.textContent = '다시 하기'; go.hidden = false; }
      go.addEventListener('click', () => { round = 0; ok = 0; v('n').textContent = '0'; out.textContent = ''; go.hidden = true; next(); });
      $(root, '.mg-ans').addEventListener('pointerdown', (ev) => { const b = ev.target.closest('[data-i]'); if (b && !b.disabled) { ev.preventDefault(); choose(Number(b.dataset.i)); } });
      const kd = (ev) => { const i = ['1', '2', '3', '4'].indexOf(ev.key); if (i >= 0 && !ev.repeat) { ev.preventDefault(); choose(i); } };
      document.addEventListener('keydown', kd);
      K.setCur({ root, stop() { clearTimeout(tm); document.removeEventListener('keydown', kd); }, pause() { if (phase !== 'idle') { clearTimeout(tm); phase = 'idle'; btns.forEach((b) => { b.disabled = true; }); disp.textContent = '멈췄어요'; go.textContent = '처음부터'; go.hidden = false; } } });
    };
  }
  /** pool 에서 n 개를 보여 주고, "나오지 않은 것" 하나 + 보여 준 것 3개를 보기로 */
  const missing = (pool, n, fmt = (x) => x) => { const s = shuffle(pool); const shown = s.slice(0, n); const not = s[n]; return { show: shown.map(fmt).join('  '), q: '나오지 않은 것은?', a: not, w: shuffle(shown).slice(0, 3), n }; };
  const RC = (id, name, desc, tip, mk, help) => add(id, 'memory', name, desc, tip, [3, 5, 7], recall(name, mk, help), (b) => `최고 ${b.score} / 8`, { m: true, pc: true });
  const NOUNS = ['사과', '기차', '가방', '구름', '피아노', '고래', '우산', '시계', '나무', '지도', '거울', '풍선', '연필', '컵', '의자', '열쇠', '모자', '별', '다리', '꽃'];
  RC('wordmem', '낱말 기억', '보여 준 낱말 중 나오지 않은 것 고르기. 8판', '낱말로 이야기를 만들어 외우세요 ("사과를 들고 기차를 탔다").', (n) => missing(NOUNS, n), '잠깐 보여 주는 낱말을 외운 뒤, <b>나오지 않은 낱말</b>을 고르세요.');
  RC('emojimem', '그림 기억', '보여 준 그림 중 나오지 않은 것 고르기. 8판', '그림을 위치 순서대로 훑어 외우세요.', (n) => missing(A.EM.concat(['🍉', '🚗', '🎈', '🌸', '🐟', '🎵']), n), '잠깐 보여 주는 그림을 외운 뒤, <b>나오지 않은 그림</b>을 고르세요.');
  RC('nummem', '숫자 기억 (없던 수)', '보여 준 수 중 나오지 않은 수 고르기. 8판', '두 자리 수를 짝지어 외우거나 합을 만들어 보세요.', (n) => { const p = Array.from({ length: 30 }, (_, i) => 10 + i * 3); return missing(p, n); }, '잠깐 보여 주는 숫자를 외운 뒤, <b>나오지 않은 숫자</b>를 고르세요.');
  const CL = [['빨강', '#e53935'], ['파랑', '#1e88e5'], ['노랑', '#f9a825'], ['초록', '#43a047'], ['보라', '#8e24aa'], ['주황', '#fb8c00'], ['분홍', '#ec407a'], ['하늘', '#29b6f6']];
  RC('colmem', '색 기억', '보여 준 색 중 나오지 않은 색 고르기. 8판', '색 이름을 순서대로 속으로 읽으세요.', (n) => { const s = shuffle(CL); const shown = s.slice(0, n); return { show: shown.map((c) => `<span style="color:${c[1]};font-size:2rem">■</span>`).join(' '), q: '나오지 않은 색은?', a: s[n][0], w: shuffle(shown).slice(0, 3).map((c) => c[0]), n }; }, '잠깐 보여 주는 색을 외운 뒤, <b>나오지 않은 색</b>의 이름을 고르세요.');

  /* ---------------- 타자 5 ---------------- */
  const gen = (chars, len) => () => Array.from({ length: len }, () => chars[ri(chars.length)]).join('');
  const SENT = ['hello world', 'good morning', 'thank you', 'see you soon', 'happy birthday', 'nice to meet you', 'have a nice day', 'how are you', 'i love music', 'play a game', 'time to rest', 'keep it up'];
  const KOS = ['안녕하세요', '고맙습니다', '좋은 하루', '맛있게 드세요', '잘 자요', '다녀오겠습니다', '반갑습니다', '수고했어요', '오늘도 힘내요', '게임 한 판', '행복한 하루', '또 만나요'];
  const T = (id, name, desc, tip, ref, kind, src) => add(id, 'type', name, desc, tip, ref, typing(name, kind, src), (b) => `최고 ${b.score}개`, { pc: true, x: 'm' });
  T('typeshort', '영어 문장 타자', '짧은 영어 문장을 똑같이 입력하기. 30초', '단어 사이 띄어쓰기까지 똑같아야 해요.', [4, 7, 10], 'x', () => pick(SENT));
  T('typeko2', '한글 문장 타자', '짧은 우리말 문장을 똑같이 입력하기. 30초', '띄어쓰기와 받침에 주의하세요.', [4, 7, 10], 'x', () => pick(KOS));
  T('typesym', '기호 타자', '기호가 섞인 글자를 똑같이 입력하기. 30초', 'Shift 키를 쓰는 기호는 손가락 위치를 미리 정해 두세요.', [6, 10, 14], 'x', gen('!@#$%^&*()-_=+[]{};:,.<>?/', 5));
  T('typeup', '대문자 타자', '대문자 영단어를 똑같이 입력하기. 30초', 'Caps Lock 을 켜 두면 편해요.', [8, 14, 20], 'x', () => pick(['APPLE', 'MUSIC', 'LIGHT', 'RIVER', 'GREEN', 'STONE', 'CLOUD', 'DREAM', 'OCEAN', 'STORY', 'HAPPY', 'SOUND', 'WATER', 'PLANET']));
  T('typemix', '영숫자 타자', '영문 소문자와 숫자가 섞인 6글자를 똑같이 입력하기. 30초', '글자와 숫자를 3글자씩 끊어 읽으세요.', [5, 9, 13], 'x', gen('abcdefghjkmnpqrstuvwxyz23456789', 6));

  /* ---------------- 초 감각 3 ---------------- */
  const SF = (b) => `최고 ${b.score}점 (평균 오차 ${b.avgErr == null ? '-' : b.avgErr}ms)`;
  add('sectwo', 'sense', '2초 감각', '시계가 사라진 뒤 정확히 2초에 멈추기. 3판', '"하나, 둘"을 같은 간격으로 세세요.', [700, 850, 950], seconds('2초 감각', 2, 1.2), SF);
  add('secseven', 'sense', '7초 감각', '시계가 사라진 뒤 정확히 7초에 멈추기. 3판', '3초 + 4초로 나눠서 느껴 보세요.', [700, 850, 950], seconds('7초 감각', 7, 0.8), SF);
  add('secfifteen', 'sense', '15초 감각', '시계가 사라진 뒤 정확히 15초에 멈추기. 3판', '5초씩 세 덩어리로 나눠 세세요.', [700, 850, 950], seconds('15초 감각', 15, 0.5), SF);

  ['revsch', 'oddsch', 'alphsch', 'minisch', 'hansch'].forEach((id) => window.PACK_LOW.push(id));
})();
