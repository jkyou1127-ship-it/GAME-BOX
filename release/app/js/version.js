/* GAME BOX 버전 정보 & 업데이트 내역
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
const VERSION_CODE = 14;
const CODENAME = 'mg14';
const BUILD = 'BOX 14';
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
