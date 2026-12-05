# 정보과학1 Interactive Lab

정보과학1 PT(손코딩) 대비용 **비공식 개인 학습 웹앱**입니다. 학교가 제공하거나 승인한 서비스가 아니며, 문제 60개와 모의고사 3세트는 모두 자체 제작입니다(학교 기출 아님).

설계 근거와 원본 자료는 `docs_for_project/ksa_handoff/` 에 그대로 있습니다. 이 앱은 그 폴더의 `spec/` 과 `data/` 를 구현한 것입니다.

## 실행

Node.js 20 이상이 필요합니다.

```bash
npm install
```

```bash
npm run dev
```

터미널에 표시되는 주소(기본 `http://localhost:5173`)를 브라우저로 엽니다.

## 빌드 · 배포

```bash
npm run build
```

`dist/` 에 정적 파일이 생성됩니다. 서버·로그인·API 없이 어떤 정적 호스팅(또는 `npm run preview`)에서도 동작합니다. 해시 라우팅(`#/lesson/CH06`)과 상대 경로를 쓰므로 하위 경로에 올려도 됩니다.

```bash
npm run build:single
```

`dist-single/index.html` 한 파일로 묶습니다. 파일을 더블클릭해 바로 열 수 있습니다. 제약: 학습 기록은 그 파일을 연 브라우저·경로에 묶여 저장되고, Python 실행 채점은 브라우저 정책에 따라 `file://` 에서 막힐 수 있습니다(그 경우 자가 채점으로 진행).

## 검증

```bash
npm test
```

단위 테스트 38개: 데이터 ID 정합성, 시뮬레이터(최댓값 음수 입력, quantifier 빈 리스트, 중첩 반복 중복 제거, while 종료·무한 루프 가드, 로봇 벽·회전·수집), 시험 타이머 복원·만료, 기록 내보내기/가져오기 검증, 기기 간 기록 병합, 학생용 인쇄물의 정답 누출 없음.

```bash
npm run validate
```

문제은행의 참고 풀이를 실제 Python 으로 돌려 177개 테스트를 확인합니다(`src/data/validate.py`, Python 3 필요).

브라우저에서 직접 확인한 항목(2026-12-05): 대시보드, 15개 챕터의 모든 시뮬레이터를 끝 단계까지 진행, 문제 제출(오답·정답·무한 루프 6초 중단·float 반환), 모의고사 시작 → 새로고침 후 답안·남은 시간 복원 → 시험 중 화면 잠금 → 제출 → 실행 채점, 오답노트, 문제지 인쇄 화면, 375px 모바일 폭.

## 화면

| 화면 | 내용 |
| --- | --- |
| 대시보드 | D-day(한국 시간), 학습 완료 vs 독립 해결, 취약 패턴, 오늘 추천 3문제, 진단 시작 |
| 커리큘럼 | 15개 챕터(기초/반복 패턴/로봇/수학/PT 훈련), 공식 범위 대응·PT 보강 구분과 필터 |
| 수업 | 목표 문제 → 수학적 정의 → Python 개념 → 실행 시각화(다음 상태 예측) → 흔한 오류와 수정 → 독립 구현 문제 |
| 문제 | 3단계 힌트, 풀이 계획, 코드 입력/종이 손코딩, 제출·테스트 결과, 자기평가(오답 원인·부분점수), 해설 |
| 모의고사 | 타이머, 문항 이동·표시, 자동 저장, 시험 중 힌트·실행·해설 차단, 제출 후 채점과 해설 |
| 오답노트 | 최초/최근 답안, 힌트 사용, 오답 원인, 재도전일, 기록 JSON 내보내기·가져오기·초기화 |
| 모의고사 리뷰 | 응시 기록에 붙는 총평·문항별 리뷰. Supabase `reviews` 표에서 본인 것만 읽어 온다(로그인 필요). 리뷰는 대시보드 SQL Editor 로만 넣는다 |
| 인쇄 | A4 문제지(답안 공간 포함)와 해설지를 따로 출력 |
| 설정 | 시험일, 모의고사 제한 시간, 테마, 교사 모드 |

시뮬레이터 14종: binding, functions, branch, boolean, list, maxmin, counter, quantifier, while, robot, integer, combinations, math, debug. 각각 **미리 정의된 예제의 상태 전이 모델**이며 임의의 Python 코드를 실행하지 않습니다.

## 채점 방식

- **실행 채점(선택)**: Pyodide 0.26.4 를 CDN(jsdelivr)에서 내려받아 Web Worker 에서 실제 Python 으로 답안을 실행하고, 반환값과 타입을 검사합니다(float 는 허용 오차 1e-9). 6초 안에 끝나지 않으면 Worker 를 종료합니다. **네트워크가 필요**하며 첫 실행 때 수 MB 를 내려받습니다.
- **자가 채점**: 네트워크가 없거나 실행을 원하지 않으면 "실행 없이 제출" 후 테스트 표와 비교해 스스로 정오를 표시합니다. 이 경우 화면에 자가 채점으로 표시됩니다.
- **부분점수**: 입출력 계약·초기화 20% / 핵심 알고리즘 45% / 조건·경계·반환 25% / 문법·명료성 10%. 자체 제안 기준입니다.
- "독립 해결"은 힌트와 제출 전 해설 없이 정답을 낸 경우만 인정됩니다.

## 기기 간 동기화 (Supabase + Google 로그인, 선택)

설정하지 않으면 기록은 기기별 브라우저에만 저장됩니다. 설정하면 Google 로그인 후 패드와 컴퓨터의 기록이 자동으로 합쳐집니다. 제출·시험 기록은 어느 기기에서 만들었든 모두 보존하고, 같은 항목은 더 최근에 바뀐 쪽을 따릅니다.

1. **Supabase 프로젝트 만들기**: supabase.com 에서 프로젝트를 만든다.
2. **테이블 만들기**: 대시보드 SQL Editor 에 `supabase/schema.sql` 내용을 붙여 넣고 실행한다. 사용자는 자기 행만 읽고 쓸 수 있다(RLS).
3. **Google 로그인 켜기**: Google Cloud Console 에서 OAuth 클라이언트(웹 애플리케이션)를 만들고, 승인된 리디렉션 URI 에 Supabase 가 알려 주는 콜백 주소(`https://<프로젝트>.supabase.co/auth/v1/callback`)를 넣는다. 발급된 클라이언트 ID·보안 비밀을 Supabase 의 Authentication → Providers → Google 에 입력한다.
4. **돌아올 주소 허용**: Supabase 의 Authentication → URL Configuration 에서 Site URL 을 배포 주소로 두고, Redirect URLs 에 배포 주소와 `http://localhost:5173/` 를 추가한다.
5. **키 넣기**: `.env.example` 을 `.env.local` 로 복사해 프로젝트 URL 과 anon(publishable) 키를 채운다. GitHub Pages 배포 빌드는 저장소에 포함된 `.env.production` 의 같은 두 값을 쓴다(공개되어도 되는 값만 둔다).

주의: anon(publishable) 키는 브라우저에 공개되는 것이 정상입니다. `service_role`(secret) 키는 어디에도 넣지 마세요. Google 계정이 있는 사람은 누구나 로그인해 자기 기록을 저장할 수 있으므로, 가족만 쓰게 하려면 Google OAuth 동의 화면을 "테스트" 상태로 두고 테스트 사용자에 해당 계정만 등록하세요.

## 제약 · 구현하지 않은 것

- PT 의 실제 시험 시간·허용 문법·합격선은 확인되지 않았습니다. 90분·100점·12월 19일은 설정에서 바꿀 수 있는 자체 값입니다.
- 학교 Toy Robot API 는 확인되지 않아 예시 API(`move`, `turn_left`, `front_is_clear`, `on_beeper`, `pick_beeper`)를 씁니다.
- 문제의 금지 조건(`max`, `sort`, 문자열, slicing 등) 준수 여부는 자동으로 검사하지 않습니다.
- 모의고사 잠금은 스스로 조건을 지키기 위한 장치일 뿐 실제 시험 수준의 보안이 아닙니다. 클라이언트에 포함된 정답·테스트는 숨겨진 자산이 아닙니다.
- Python 실행은 완전한 보안 샌드박스가 아닙니다. 자기 답안을 돌리는 용도로만 쓰세요.
- 학습 기록은 브라우저 localStorage 에 저장되고, 동기화를 설정하고 로그인한 경우에만 본인 계정의 Supabase 행으로 올라갑니다. 원격 분석은 없습니다.
- 동기화는 실제 Supabase 프로젝트에서 Google 로그인 → 본인 행 업로드까지 확인했습니다(2026-12-05). 두 기기에서 번갈아 쓰는 병합은 단위 테스트로만 검증했고 실제 기기 두 대로는 확인하지 않았습니다.
- Google OAuth 동의 화면은 "테스트" 상태라 테스트 사용자로 등록한 계정만 로그인할 수 있습니다.
- 학교 원본 문서(`docs_for_project/ksa_handoff/sources/`)와 개인정보는 웹 번들에 포함하지 않았습니다.
- 문제은행은 인수인계 데이터 60문제 그대로이며 추가·삭제하지 않았습니다.

## 구조

```
src/
  data/        curriculum.json, problems.json, exams.json, validate.py (인수인계 데이터 사본)
  content/     lessons.ts — 챕터별 수업 내용
  lib/         content(로드·검증), progress(저장), merge·cloud(기기 간 동기화), exam(타이머), py(Pyodide Worker), recommend, router
  sim/         core(계약), traces1·2(trace generator), robotWorld, combos, TracePlayer, VizView, Extras, registry
  pages/       Home(대시보드·커리큘럼·문제은행), Lesson, Problem, Exam, Review(오답노트·설정), Print
supabase/      schema.sql — 동기화용 테이블과 RLS 정책
tests/         core.test.ts, merge.test.ts, print.test.tsx
```

문제를 추가할 때는 `src/data/problems.json` 과 `curriculum.json` 의 `problem_ids` 를 함께 고친 뒤 `npm run validate` 와 `npm test` 를 통과시키세요.
