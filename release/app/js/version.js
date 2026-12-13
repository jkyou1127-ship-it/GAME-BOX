/* GAME BOX 버전 정보 & 업데이트 로그
 *
 * ControlPad(control) · BEATLOG(rgr)와 같은 방식:
 *   VERSION_CODE — 정수. 업데이트 비교에 쓴다(클수록 새 버전).
 *   CODENAME     — 코드명(versionName). 버전을 확인할 때 쓴다.
 *   BUILD        — 빌드 번호. 화면에 보여 줄 때 쓴다. 베타 동안은 'BOX 10', 정식부터는 '1.0', '1.1' … 처럼.
 *                  베타면 'BOX 10 BETA (mg10)', 정식이면 '1.1 (mg15)' 처럼 표시.
 * 코드명과 빌드 번호는 같게 하지 않는다.
 * 핫픽스(scripts/publish.sh --fix)는 코드명 · 빌드 번호 모두 HF년.월.일.시.분(한국 시간)으로 한다.
 *
 * 새 버전을 낼 때: VERSION_CODE를 1 올리고 CODENAME · BUILD를 정한 뒤 CHANGELOG 맨 위에 항목을 하나 더한다
 * (맨 위 항목의 version은 CODENAME과 같아야 한다). 그다음 scripts/publish.sh "바뀐 점".
 */
const APP_NAME = 'GAME BOX';
const VERSION_CODE = 24;
const CODENAME = 'mg24';
const BUILD = 'BOX 24';
/** 베타 기간 표시. 베타 동안 true, 정식(1.0)부터 false. 비교에는 쓰지 않는다(VERSION_CODE 로 비교). */
const BETA = true;

/** 화면에 보여 줄 이름: '빌드 번호 BETA (코드명)' */
const versionLabel = (build, codename, beta) => {
  const b = `${build || ''}${beta ? ' BETA' : ''}`.trim();
  return b && build !== codename ? `${b} (${codename})` : `${codename}${beta ? ' BETA' : ''}`;
};
const APP_VERSION_LABEL = versionLabel(BUILD, CODENAME, BETA);

/**
 * 버전별로 바뀐 점. code = VERSION_CODE, version = 코드명, build = 빌드 번호, date = 낸 날(한국 시간).
 * only(선택) = 특정 플랫폼 버그만 고친 패치: ['android'] · ['pc'] · ['ios'] · ['wedapp'] · ['web'](웹 전부).
 */
const CHANGELOG = [
  { code: 24, version: 'mg24', build: 'BOX 24', beta: true, date: '2026-12-13', notes: ['테마 에디터의 모서리 둥글기가 태그 · 배지 · 닉네임 창 · 노트 등 모든 곳에 적용돼요 (따로 박혀 있던 모서리 값을 없앴어요)'] },
  { code: 23, version: 'mg23', build: 'BOX 23', beta: true, date: '2026-12-13', notes: ['로그인하면 오락실 이름 입력처럼 닉네임 입력창이 바로 떠요 (나중에도 가능)','닉네임을 쓰는 중에 화면이 다시 그려져 글자가 지워지던 문제를 고쳤어요'] },
  { code: 22, version: 'mg22', build: 'BOX 22', beta: true, date: '2026-12-13', notes: ['로그인할 때 브라우저가 이메일을 닉네임 칸에 채워 넣던 문제를 고쳤어요 (닉네임 · 글쓰기 칸의 자동완성을 껐어요)','닉네임에 @ 를 쓸 수 없게 했어요. 이메일이 닉네임으로 공개되는 것을 막아요'] },
  { code: 21, version: 'mg21', build: 'BOX 21', beta: true, date: '2026-12-13', notes: ['테마를 .tfrg 파일로 저장하고 가져올 수 있어요 (설정 > 테마). BEATLOG 테마 파일도 열려요'] },
  { code: 20, version: 'mg20', build: 'BOX 20', beta: true, date: '2026-12-13', notes: ['소리가 밀려서 나오던 문제를 고쳤어요: 첫 터치에서 소리 엔진을 미리 켜 두고, 켜지는 중에는 실제 시간에 맞춰 소리를 내요','짧은 입력음은 시작을 더 빠르게 했어요'] },
  { code: 19, version: 'mg19', build: 'BOX 19', beta: true, date: '2026-12-13', notes: ['리듬 게임 10종 추가! 2 · 3 · 4 · 6키 노트, 계단 노트, 동시 노트, 고속 노트, 박자 유지, 엇박 치기, 템포 연타','리듬 따라 치기: 첫 타가 박에서 살짝 어긋나도 전체가 밀린 것으로 보고 채점하고, 채점 직후 실수로 다음 판이 시작되는 문제를 막았어요','결과 창에서 닫기를 누르면 멈추고 무한 로딩되던 버그를 고쳤어요'] },
  { code: 18, version: 'mg18', build: 'BOX 18', beta: true, date: '2026-12-13', notes: ['닉네임이 정해지지 않거나 사라지던 버그를 고쳤어요 (계정별로 저장하고 로그인 직후 다시 불러와요)','닉네임을 입력하는 중에 화면이 새로고침돼 글자가 지워지던 문제를 고쳤어요'] },
  { code: 17, version: 'mg17', build: 'BOX 17', beta: true, games: 50, date: '2026-12-13', notes: ['미니게임 50종 더 추가! (전체 121종) 계산 · 상식 퀴즈 33, 순서 터치 5, 기억 4, 타자 5, 초 감각 3','게임 선택 화면에 보기 방식(격자 · 목록 · 설명)을 추가했어요','리듬 게임은 다시 R 마크로 표시해요','모바일 불가 / PC 불가 표시를 빨간 바탕 + 취소선으로 바꿔 권장 표시와 구분해요','두더지 잡기 → 원잡기로 이름을 바꿨어요','모드가 탭으로 나뉘었어요 (스테이지 · 오늘의 미션 · 특수 미션 · 아케이드 · 서바이벌)','게임이 끝나 결과 창이 뜨면 아래쪽 결과 글은 숨겨요','초록에만 반응: 초록 패널을 직접 눌러도 돼요','위키에 자주 묻는 질문 탭을 추가했어요','새 최고 기록은 로그인(닉네임) 상태면 랭킹에 자동으로 올라가요'] },
  { code: 16, version: 'mg16', build: 'BOX 16', beta: true, date: '2026-12-13', notes: ['키 누르기: 틀리면 맞힌 수가 1개 줄어요 (콤보도 끊겨요)','점수 규칙이 바뀐 키 누르기의 이전 기록은 이 업데이트에서 지워졌어요 (다른 기기 · 서버의 옛 기록도 다시 섞이지 않아요)'] },
  { code: 15, version: 'mg15', build: 'BOX 15', beta: true, games: 50, date: '2026-12-13', notes: ['BIG BETA UP! 이번 빌드는 큰 업데이트예요','미니게임이 끝나면 결과 창이 떠요 (점수 · 이전 최고 · 새 기록 · 모드 결과, 다시 하기)','안 되는 기기는 태그의 M / PC 글씨가 빨갛게 보여요 (예: 타자 게임은 모바일 M 이 빨강)','새 게임 50종: 두뇌(계산 · 논리 32) · 기억(4) · 타자(3) 분류가 생겼고, 순발력(과녁 5 · 반응 3)과 감각(초 감각 3)에도 게임이 늘었어요', '게임 태그에 모바일 M · PC · 둘 다 원활한 CROSS 표시를 붙였어요', '모드를 탭으로 나눴고 특수 미션(연속 도전 · 첫 판 승부 · 올라운더 · 더블 클리어)과 서바이벌(목숨 1개)을 추가했어요','일부 게임(덧셈 · 뺄셈 · 곱셈 · 나눗셈 · 제곱 · 혼합 계산, 과녁 5종)에 난이도(쉬움 · 보통 · 어려움)를 넣었어요. 기록은 난이도별로 따로 남아요','게임 고르기 화면을 바꿨어요: 검색 · 즐겨찾기(★) · 기기 필터 · 정렬','글꼴을 고를 수 있어요(설정 → 글꼴)', '커뮤니티: 닉네임 · 게임별 랭킹 · 게시판 (이메일 로그인 필요, 읽기는 누구나)', '튜토리얼을 추가했어요 (처음 켤 때 자동, 설정에서 다시 보기)', '업데이트 내역을 \'업데이트 로그\'로 바꾸고 타임라인 모양으로 고쳤어요. 베타 기간 기록은 접고 펼 수 있어요', '웹: 설치 버튼(Chrome · Edge)과, 열어 둔 채로도 새 버전 안내가 떠요', 'BEATLOG 테마 코드를 가져오고 내보낼 수 있어요', '앱 로고를 상자 안의 GAME 으로 바꿨어요, 글꼴을 다듬었어요', '동기화 상태 글자가 깜박이던 것을 고쳤어요. 기록 백업은 계정으로만 해요(파일 내려받기 삭제)'] },
  { code: 14, version: 'mg14', build: 'BOX 14', beta: true, date: '2026-12-13', notes: ['앱 안 위키를 추가했어요: 사용법과 게임 21종 공략을 검색해서 볼 수 있어요', '글꼴을 Pretendard로 바꿨어요 (앱에 들어 있어서 오프라인에서도 같아요)'] },
  { code: 13, version: 'mg13', build: 'BOX 13', beta: true, date: '2026-12-13', notes: ['made by cupompu 로고 배경을 투명으로 했어요. 어두운 테마에서는 로고 글자가 밝게 바뀌어요'] },
  { code: 12, version: 'mg12', build: 'BOX 12', beta: true, date: '2026-12-13', only: ['web'], notes: ['웹앱: 새 버전이 있으면 "새 버전 …(으)로 업데이트하겠습니다" 문구가 먼저 뜨고, 업데이트가 끝나면 "…(으)로 업데이트했어요"로 알려 줘요'] },
  { code: 11, version: 'mg11', build: 'BOX 11', beta: true, date: '2026-12-13', notes: ['테마 10종(오락실 밤 · 설계도 · 칠판 · 터미널 · 노을 · 커피 · 크림 소다 · 신문 · 벚꽃 · 바다)과 테마 에디터(새 테마 · S-에디터 · ML-에디터)를 추가했어요. 설정에서 바꿔요', '새 모드 탭: 스테이지(12단계) · 오늘의 미션 · 아케이드(랜덤 5판, 목숨 3개)', '게임 이름 앞에 분류 태그(리듬 · 순발 · 감각)를 붙이고, 오리지널(O) 분류는 없앴어요', 'made by cupompu 로고 판이 테마 색을 따라가요', '이스터 에그가 숨어 있어요', '로고 아래 플랫폼 · 버전 배지를 나란히 놓았어요'] },
  { code: 10, version: 'mg10', build: 'BOX 10', beta: true, date: '2026-12-13', notes: ['오리지널 미니게임 9종을 추가했어요: BPM 감 잡기 · 방향 플릭(리듬) / 에임 연습 · 블록 피하기 · 키 누르기(순발력) / 숫자 순서 터치 · 음 맞추기 · 5초 감각 · 암산 러시(감각)', '카드 태그 · 닉네임 정하기를 뺐어요 (이 앱에서만)', '아이콘에 플랫폼 배지를 달았어요: Android 앱 android · 웹앱 wedapp · iOS ios (PC 앱은 배지 없는 원래 아이콘). 앱 로고 아래에도 플랫폼 배지와 버전 배지(코드명)가 보여요', 'PC 앱(exe)은 새 버전을 받으면 자동 업데이트가 켜져 있을 때 3초 뒤 알아서 다시 시작해요 (Android 앱은 켤 때 새 APK를 받아 설치해요)', '시작 · 다시 하기 버튼이 게임 중에도 안 사라지던 문제를 고쳤어요', '개인정보 처리방침에서 문의 항목을 뺐어요'] },
  { code: 9, version: 'mg09', build: 'BOX 09', beta: true, date: '2026-12-13', notes: ['이메일 링크 로그인(비밀번호 없이 메일의 링크로)과 게스트(익명) 로그인을 추가했어요. 게스트 계정은 나중에 이메일을 연결하면 기록 그대로 이어져요', '설정에 계정 삭제를 추가했어요 (서버의 기록과 계정이 지워져요)', '개인정보 처리방침을 추가했어요 (맨 아래 링크 · 설정)'] },
  { code: 8, version: 'mg08', build: 'BOX 08', beta: true, date: '2026-12-13', notes: ['이메일 로그인 + 기록 동기화: 설정에서 가입 · 로그인하면 최고 기록이 계정에 저장되고, 같은 계정의 웹 · PC 앱 · Android 앱이 같은 기록을 써요 (기기마다 다르면 게임마다 더 좋은 기록이 남아요)'] },
  { code: 7, version: 'mg07', build: 'BOX 07', beta: true, date: '2026-12-13', notes: ['웹 앱에 Firebase 설정(game-box-11737)을 넣어 뒀어요 (아직 쓰는 기능은 없어요)'] },
  { code: 6, version: 'mg06', build: 'BOX 06', beta: true, date: '2026-12-13', only: ['android'], notes: ['Android 앱에 Firebase 설정(game-box 프로젝트)을 연결했어요'] },
  { code: 5, version: 'mg05', build: 'BOX 05', beta: true, date: '2026-12-13', notes: ['made by cupompu 로고를 배경이 투명한 원본으로 바꿨어요'] },
  { code: 4, version: 'mg04', build: 'BOX 04', beta: true, date: '2026-12-13', notes: ['앱 이름을 GAME BOX로 바꿨어요 (APK · exe 파일 이름 GameBox, Android 패키지 com.gamebox.app)'] },
  { code: 3, version: 'mg03', build: 'BOX 03', beta: true, date: '2026-12-13', notes: ['앱 이름을 BEAT BOX로 바꿨어요'] },
  { code: 2, version: 'mg02', build: 'MINI 02', beta: true, date: '2026-12-13', notes: ['made by cupompu 로고를 새 로고로 바꿨어요'] },
  { code: 1, version: 'mg01', build: 'BOX 01', beta: true, date: '2026-12-13', notes: ['BEAT BOX 첫 베타: BEATLOG 미니게임 탭의 게임 14종(리듬 전용 4 · 순발력 4 · 감각 4 · 힐링 2)을 한곳에 모았어요', '웹 · Android 앱(APK) · PC 앱(exe)으로 배포해요 (BEATLOG와 같은 방식)'] },
];
