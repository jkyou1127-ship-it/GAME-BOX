# GAME BOX

BEATLOG(리듬게임 통합 트래커)의 미니게임 탭에 있던 게임 14종을 한곳에 모은 모음집입니다. (리듬게임 허브 기능 — 성과 기록 · 커뮤니티 · 로그인 — 은 넣지 않았습니다.)

| 분류 | 게임 |
|---|---|
| 리듬 전용 | 리듬 따라 치기 · 트릴 연타 · 롱노트 떼기 · 하이스피드 맞추기 |
| 순발력 | 반응 속도 · 마우스 연타 · 타이밍 멈추기 · 글자 색 맞히기 |
| 감각 | 원 그리기 · 막대 따라가기 · 패턴 기억하기 · 음높이 비교 |
| 힐링 | 카드 태그 · 닉네임 정하기 |

최고 기록은 기기 안(localStorage)에 저장되고, 설정에서 JSON으로 백업/가져오기를 할 수 있습니다.

## 버전

ControlPad · BEATLOG와 같은 방식입니다. `js/version.js`의 `VERSION_CODE`(비교용 정수) · `CODENAME`(코드명) · `BUILD`(화면 표시용 빌드 번호).
베타는 끝났어요. **GAME BOX 1기** — 2026-12-13 선언. 1.21(mg50)부터는 **1.5기**예요. 지금은 `1.30 (mg59)` 처럼 표시합니다 (베타 때는 `BOX 28 BETA (mg28)`). 핫픽스는 `HF년.월.일.시.분`.

## 배포 (BEATLOG와 같은 다방면 배포)

| 환경 | 방법 |
|---|---|
| 웹 (PC · 모바일 화면) | GitHub Pages (`.github/workflows/pages.yml`). 열 때마다 서버 최신 파일 사용 |
| iOS | 웹 전용. Safari → 공유 → 홈 화면에 추가 |
| Android | `release/GameBox.apk` (패키지 `com.gamebox.app`). 웹 파일을 WebView로 열고 앱 안 업데이트(APK 설치) 지원 |
| PC | `release/GameBox.exe` (Electron 포터블, 설치 없이 실행). 화면 파일 · 본체 · exe 순으로 자동 업데이트 |

새 버전 내는 법:

```bash
# 1. js/version.js 의 VERSION_CODE 를 1 올리고 CODENAME · BUILD · CHANGELOG 맨 위 항목을 추가
scripts/publish.sh "바뀐 점"          # release/ · CHANGELOG.md · sw.js 갱신
scripts/publish.sh --fix "고친 점"    # 핫픽스
git add -A && git commit -m "..." && git push
```

푸시하면 GitHub Actions가 APK(`android.yml`)와 Windows exe(`windows.yml`)를 빌드해 `release/`에 올립니다.
업데이트 주소는 `js/updater.js` · `desktop/app-main.js` · `android/.../Updater.kt`의 저장소/브랜치 값입니다 (브랜치를 바꾸면 세 곳과 `pages.yml`을 같이 고치세요).

## 로컬 실행

```bash
python3 -m http.server 8080           # 웹 http://localhost:8080
cd desktop && npm install && npm start  # 데스크톱(Electron)
```

## 삭제된 게임 (다시 만들지 않기)

사용자가 요청해서 삭제한 게임은 **다시 복원해 달라는 요청이 있기 전에는 어떤 이유로도 다시 만들지 않습니다.**
- 두뇌 분류의 **수학 관련 게임 전부**(덧셈 · 뺄셈 · 곱셈 · 제곱 · 분수 · 소수 · 평균 · 단위 · 수열 · 달력 계산 등)
- **나라 · 수도 관련 게임**
- **암산 러시**(수학이라 삭제)
- **타자 게임 전부**(타자 분류 자체를 없앰)
