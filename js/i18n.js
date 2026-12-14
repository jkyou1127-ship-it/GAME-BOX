/* GAME BOX 언어: 한국어(기본) · English. 화면의 주요 글자(메뉴 · 설정 · 상점 · 모드 · 단추)를 영어로 바꿔 보여 줘요.
   게임 이름 · 설명 · 위키 본문은 아직 한국어예요. 설정 > 언어 에서 바꿔요 (바꾸면 새로고침). */
(() => {
  const KEY = 'moum.lang';
  const get = () => { try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'ko'; } catch (e) { return 'ko'; } };
  const set = (l) => { try { localStorage.setItem(KEY, l); } catch (e) { /* 무시 */ } location.reload(); };
  window.I18N = { get, set };
  if (get() !== 'en') return;
  document.documentElement.lang = 'en';
  const D = {
    '게임': 'Games', '모드': 'Modes', '에디터': 'Editor', '상점': 'Shop', '위키': 'Wiki', '업데이트 로그': 'Update log', '설정': 'Settings', '개인정보': 'Privacy',
    '미니게임 모음집': 'Mini game collection', '전체': 'All', '★ 즐겨찾기': '★ Favorites', '리듬 전용': 'Rhythm', '순발력': 'Reflex', '감각': 'Sense', '순발': 'Reflex', '두뇌': 'Brain', '기억': 'Memory', '리듬': 'Rhythm',
    '게임 검색 (이름 · 설명 · 분류)': 'Search games (name · description · category)', '검색': 'Search', '검색 결과가 없어요': 'No results', '기기 전체': 'All devices', 'M 모바일': 'M Mobile', '격자': 'Grid', '목록': 'List', '설명': 'Details',
    '시리즈로 보기': 'By series', '전체 보기': 'Show all', '더 보기': 'Show more', '구매한 팩만 보기': 'Owned packs only', '도전': 'tried', '종': ' games',
    '기본 모드': 'Basic modes', '도전 모드': 'Challenge modes', '누르면 따로 열려요': 'tap to open', '스테이지': 'Stage', '오늘의 미션': 'Daily missions', '특수 미션': 'Special missions', '아케이드': 'Arcade', '서바이벌': 'Survival', '보스전': 'Boss battle', '리듬 코스': 'Rhythm course', '타임 어택': 'Time attack', '마라톤': 'Marathon', '리듬 러시': 'Rhythm rush', '팩 챌린지': 'Pack challenge',
    '코인 오락실': 'Coin Arcade', '스피드런': 'Speedrun', '토너먼트': 'Tournament', '별 모으기': 'Star Collector', '룰렛': 'Roulette', '내 게임 챌린지': 'My Game Challenge',
    '시작': 'Start', '다시': 'Again', '다음': 'Next', '닫기': 'Close', '✕ 닫기': '✕ Close', '저장': 'Save', '삭제': 'Delete', '확인': 'OK', '취소': 'Cancel', '플레이': 'Play', '고치기': 'Edit', '코드 복사': 'Copy code', '가져오기': 'Import', '시험 플레이': 'Test play', '모두 지우기': 'Clear all',
    '다시 하기': 'Play again', '시작하기': 'Start', '최고': 'Best', '점': ' pts', '초': 's', '목숨': 'Lives', '목표': 'Goal', '쉬움': 'Easy', '보통': 'Normal', '어려움': 'Hard', '이상': 'or more', '이하': 'or less',
    '상점으로': 'Go to shop', '상점으로 가기': 'Go to shop', '상점에서 팩 사기': 'Buy a pack in the shop', '구매': 'Buy', '구매함': 'Owned', '무료': 'Free', '받기': 'Get', '코인': 'Coins', '최근 코인': 'Recent coins',
    '추가팩': 'Packs', '오락실 1팩': 'Arcade Pack 1', '오락실 2팩': 'Arcade Pack 2', '오락실 3팩': 'Arcade Pack 3', '오락실 4팩': 'Arcade Pack 4', '오락실 5팩': 'Arcade Pack 5', '사과팩': 'Apple Pack', '리듬 마스터팩': 'Rhythm Master Pack', '두뇌 퍼즐팩': 'Brain Puzzle Pack', '메이커 팩': 'Maker Pack', '미니게임 에디터': 'Mini Game Editor', '내가 만든 게임': 'My games',
    '계정 · 기록 동기화': 'Account · sync', '로그인': 'Sign in', '로그아웃': 'Sign out', '가입': 'Sign up', '지금 동기화': 'Sync now', '이메일': 'Email', '비밀번호 (6자 이상)': 'Password (6+ chars)', '비밀번호 재설정': 'Reset password', '이메일 링크로 로그인': 'Sign in with email link', '로그아웃 상태': 'Signed out', '동기화됨': 'Synced', '동기화하는 중…': 'Syncing…', '연결하는 중…': 'Connecting…', '오프라인': 'Offline',
    '테마': 'Theme', '글꼴': 'Font', '언어': 'Language', '배경음악': 'Music', '게임 BGM 켬': 'Game BGM on', '끔': 'Off', '자동': 'Auto', '게임 안 마우스 포인터': 'In-game mouse pointer', '기록 옮기기': 'Move records', '버전': 'Version', '앱 받기': 'Get the app', '튜토리얼': 'Tutorial',
    '밤 (다크)': 'Night (dark)', '종이 (라이트)': 'Paper (light)', '기기 설정 따라': 'Follow device', '시스템 기본': 'System default', '둥근 고딕': 'Rounded', '고정폭': 'Monospace', '명조': 'Serif',
    '새 리듬 게임 만들기': 'New rhythm game', '내가 만든 게임': 'My games', '코드로 가져오기': 'Import from code', '이름': 'Name', '길이': 'Length', '칸': ' steps',
    '게스트 계정': 'Guest account', '업데이트 확인': 'Check for updates', '새 버전이 있어요': 'A new version is available', '개인정보 처리방침': 'Privacy policy',
  };
  const keys = Object.keys(D).sort((a, b) => b.length - a.length);
  const tr = (s) => { const t = s.trim(); if (!t) return s; if (D[t]) return s.replace(t, D[t]); let o = s; for (const k of keys) { if (k.length >= 4 && o.includes(k)) o = o.split(k).join(D[k]); } o = o.replace(/(\d+)\s*초/g, '$1s').replace(/(\d+)\s*점/g, '$1 pts').replace(/(\d+)\s*종/g, '$1 games').replace(/(\d+)\s*판/g, '$1 rounds'); return o; };
  const ATTR = ['placeholder', 'title', 'aria-label'];
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { const v = tr(root.nodeValue); if (v !== root.nodeValue) root.nodeValue = v; return; }
    if (root.nodeType !== 1 || /^(SCRIPT|STYLE|CANVAS)$/.test(root.tagName)) return;
    ATTR.forEach((a) => { const v = root.getAttribute(a); if (v) { const n = tr(v); if (n !== v) root.setAttribute(a, n); } });
    root.childNodes.forEach(walk);
  }
  let busy = false;
  const run = () => { if (busy) return; busy = true; try { walk(document.body); } finally { busy = false; } };
  new MutationObserver(() => { if (!busy) { busy = true; setTimeout(() => { busy = false; run(); }, 30); } }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  document.addEventListener('DOMContentLoaded', run); window.addEventListener('load', run);
})();
