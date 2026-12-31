# 휘슬 나비

휘슬 3.x 홈에서 열 수 있는 정적 웹앱입니다. Android 프로젝트와 별도인 `whistle-nabi` 저장소용입니다. 첫 화면에는 2026년 12월 30일 기준 공공서비스 10,825건과 행사 1,510건이 들어 있습니다. 맞춤 조건이 연결된 8,565건과 자동차 관련 공고는 공공서비스에 이미 포함돼 있습니다. 지난 행사는 진행 중인 행사와 분리합니다.

## 바로 열기

[나비 홈](https://kimcheol.github.io/whistle-nabi/) · [민트색 차 누르기](https://kimcheol.github.io/whistle-nabi/entry.html) · [앱 WebView](https://kimcheol.github.io/whistle-nabi/?embed=whistle) · [출처별 기준일](https://kimcheol.github.io/whistle-nabi/data/version.json)

운영 중인 이 저장소는 이미 초기화했습니다. **같은 저장소에 첫 배포 절차를 반복할 필요가 없습니다.** 관리자는 [Actions Secrets](https://github.com/KimCheol/whistle-nabi/settings/secrets/actions)에 사용할 출처의 키만 등록하고 [Nabi Pages](https://github.com/KimCheol/whistle-nabi/actions/workflows/nabi-pages.yml)에서 수집 옵션을 켜고 실행하면 됩니다. 키가 없는 경우에는 기준일이 표시된 기존 자료로 열립니다.

## 새 계정의 저장소에 처음 배포하는 경우

Git과 GitHub CLI가 필요합니다. CLI가 없으면 [GitHub CLI](https://cli.github.com/)를 설치하세요. Homebrew에서는 `brew install gh`로 설치할 수 있습니다.

압축을 푼 로컬 배포 폴더에서 아래 명령을 실행합니다. `publish.command`는 최초 설정용이라 공개 저장소에는 올리지 않습니다.

```bash
cd "$HOME/Downloads/Whistle-Nabi-Pages"
bash publish.command
```

1. GitHub에 인증한 뒤 터미널에 표시된 개인 계정을 확인합니다. 계정을 바꾸려면 중단한 뒤 `gh auth switch -h github.com`을 사용합니다. 워크플로 업로드 권한이 없는 기존 로그인은 `gh auth refresh -h github.com -s workflow`로 갱신합니다.
2. `whistle-nabi`를 입력하면 해당 계정에 **공개 저장소**를 만들고 웹, 데이터, 테스트, 워크플로만 올립니다. 같은 이름의 빈 공개 저장소는 사용할 수 있습니다. 커밋이 있거나 비공개이면 중단합니다. 공개 범위와 콘텐츠 사용 권한을 확인한 계정에서 실행하세요.
3. Pages 소스를 GitHub Actions로 설정한 뒤 동봉 자료로 첫 배포를 실행합니다. 출력되는 실제 Pages 주소에서 웹과 홈 미리보기를 확인합니다.
4. 사용할 출처만 y를 누르고 GitHub CLI의 가려진 입력란에 키를 넣습니다. 하나라도 등록하면 바로 갱신을 시도합니다. 키를 코드, 커밋, 채팅이나 브라우저 설정에 넣지 마세요.

처음 푼 폴더에는 원격 저장소 연결이 남지 않습니다. 이후 변경할 때는 새 저장소를 `gh repo clone 계정명/whistle-nabi`로 받아 작업하세요. 자동 수집도 기본 브랜치에 쓰므로 수정 전 `git pull --ff-only`로 최신 자료를 받으세요.

## 배포 주소

기본 도메인에서 계정명이 USER라면 다음 경로를 사용합니다. 실제 URL은 Settings → Pages에서 확인합니다.

| 용도 | 경로 |
| --- | --- |
| 웹 화면 | `https://USER.github.io/whistle-nabi/` |
| 홈에서 민트색 차 누르기 | `https://USER.github.io/whistle-nabi/entry.html` |
| Android 전용 WebView | `https://USER.github.io/whistle-nabi/?embed=whistle` |
| 출처별 기준일과 건수 | `https://USER.github.io/whistle-nabi/data/version.json` |
| 기계 판독용 데이터 | `https://USER.github.io/whistle-nabi/data/benefits.json` |

앱의 X와 뒤로 가기가 기본 상단 바에 있으므로 앱에서는 `?embed=whistle`을 유지합니다. 미리보기의 비회원 홈은 버튼 확인용입니다. 프로필, 저장함과 관심 없어요는 브라우저 또는 WebView 사이트 저장소에만 남습니다. 이전 호스트의 값은 자동 이전되지 않습니다.

## 데이터 키

[공공데이터포털](https://www.data.go.kr/)에서 해당 데이터의 활용 신청과 승인 상태를 확인합니다. 저장소 Settings → Secrets and variables → Actions → New repository secret에서 다음 이름으로 넣어도 됩니다. 키를 추가한 뒤 Actions → Nabi Pages → Run workflow에서 **공공데이터도 갱신하기**를 켜고 실행합니다. 단계 요약과 `data/version.json`을 함께 확인하세요.

| Secret | 대상 | 수집 범위 |
| --- | --- | --- |
| `GOV24_SERVICE_KEY` | [행정안전부 대한민국 공공서비스 정보](https://www.data.go.kr/data/15113968/openapi.do) | 정부24 사업 목록 및 지원 조건 전체. 자동차·생활 혜택 검색과 맞춤 정보에 사용 |
| `TOUR_SERVICE_KEY` | [한국관광공사 국문 관광정보](https://www.data.go.kr/data/15101578/openapi.do) | 축제 목록과 이용요금. 오늘 전 14일에서 이후 35일까지 조회 |
| `CULTURE_SERVICE_KEY` | [문화포털 공연·전시](https://culture.go.kr/portal/main/contents.do?menuNo=200155) | 문화정보 기간별 목록과 상세 요금. 오늘 전 3일에서 이후 14일까지 조회 |

인코딩된 키와 일반 키를 모두 처리합니다. 정부24는 목록과 조건을 100건씩 읽습니다. 행사 요금은 출처별 실행당 최대 160건을 미확인·오래된 항목부터 순환 조회합니다. 무료가 명시된 경우만 새로 올립니다. 기준일은 수집처 실행일이며 모든 행사 상세가 당일 확인됐다는 의미는 아닙니다. KOPIS 기존 행사, 장소 목록, 직접 작성한 할인 안내, 사진은 이번 자동 갱신 대상에서 제외됩니다. 해당 카드는 별도 검토가 필요합니다. 지원 자격과 신청 가능 여부는 기관의 원문으로 확인하세요.

## 운영

- `.github/workflows/nabi-pages.yml`은 매일 18시 17분 UTC, 한국 시각 다음 날 03시 17분으로 예약했습니다. GitHub의 실제 시작 시간은 늦어질 수 있습니다. 공개 저장소가 장기 미사용 상태라면 [예약 작업 안내](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)에 따라 활성화 상태를 확인하세요.
- 기본 브랜치에서 배포 파일을 변경하거나 수동 실행할 때 갱신 옵션을 끄면 수집 없이 검증·빌드·배포합니다. 키가 하나도 없으면 수집과 재배포를 건너뛰고 요약과 경고에 키 미등록 상태를 남깁니다.
- 정부24 누락, 중복, 건수 급감이나 페이지 변동이 있으면 해당 결과를 버립니다. 일부 출처만 실패하면 그 출처의 자료와 기준일은 유지하고 정상 출처만 배포합니다. 이 경우에도 실패가 보이도록 마지막 단계를 실패 처리합니다. 모두 실패하면 배포하지 않습니다.
- 검증을 통과한 `data/benefits.json`만 봇으로 커밋하고 같은 결과를 배포합니다. 새 혜택은 웹에서 주제 분류 규칙을 적용합니다. 최근 변경 이력은 90일간 관리합니다. 최초 갱신은 실제 원문과 기존 자료의 표기 차이로 변경이 많이 잡힐 수 있습니다.
- 저장소 정책상 기본 브랜치에 봇 쓰기가 거부되면 배포 이전에 중단됩니다. 보호 규칙이나 조직 정책을 바꾸기 전에 해당 저장소 관리자와 확인하세요. 잘못된 수집을 되돌릴 때는 Actions에서 갱신을 잠시 끄고 정상 커밋의 `data/benefits.json`만 복구하여 새 커밋으로 배포합니다.
- 웹 공개물에 Android 앱 코드나 수집 인증키는 포함하지 않습니다. 앱 설정과 프로필을 수집 API로 전송하지 않습니다. 영업용 배포 전 사진 및 기관별 출처·이용 허락 범위를 확인하세요. Pretendard 글꼴의 이용 조건은 `web/OFL.txt`를 참고하세요.

## 수동 초기 설정과 복구

스크립트 없이 배포할 때는 빈 저장소의 기본 브랜치에 `.github/workflows/nabi-pages.yml`, `data`, `ops`, `tests`, `web`, `README.md`, `.gitignore`를 올립니다. 첫 push 직후 Pages 설정이 늦어 실패했거나 도중에 스크립트가 끊긴 경우에도 이미 올라간 파일을 그대로 두고 다음 순서로 이어갑니다.

1. 저장소 Settings → Pages → Build and deployment → Source에서 **GitHub Actions**를 선택합니다.
2. Actions → Nabi Pages → Run workflow에서 **공공데이터도 갱신하기**를 해제해 동봉 자료 배포를 확인합니다.
3. Secret을 넣은 다음 갱신을 켜서 한 번 더 실행합니다. 갱신 실패 시 Actions의 요약에서 수집처와 상태를 확인합니다. 날짜가 그대로라면 해당 기관의 서비스 승인, 호출량, 응답 필드를 확인합니다.

## 로컬 검증

Python 3.12와 Node.js 24를 기준으로 합니다. 별도 패키지 설치 없이 사용할 수 있습니다. `web`만 열면 데이터 묶음이 없으므로 반드시 빌드한 `dist`를 엽니다.

```bash
python3 -m unittest discover -s tests -p 'test_*.py'
python3 ops/build.py
node tests/ui.cjs
python3 -m http.server 8080 --directory dist
```

[홈 미리보기](http://127.0.0.1:8080/entry.html)에서 각 동작과 열고 닫기를 확인합니다. 실제 키가 설정된 환경의 `python3 ops/refresh.py`는 성공 시 `data/benefits.json`을 교체합니다. 테스트는 네트워크 없이 동작하며 실제 공공 API 승인이나 GitHub 배포를 보증하지 않습니다.
