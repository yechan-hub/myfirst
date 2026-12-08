# LLM Wiki: mygame

이 문서는 LLM이나 새 개발자가 저장소를 빠르게 이해하고 안전하게 수정할 수 있도록 만든 작업 지침이다.

## 프로젝트 한 줄 요약

React 18 + Vite 기반의 한국어 미니게임 모음이다. 메인 메뉴에서 수학 행성 탐험, 사다리, 명탐정 추리, 우주선 추리, Canvas 2D 대전 게임을 선택한다. 백엔드와 라우터는 없고 브라우저에서만 실행된다.

## 기술 스택과 명령어

- 런타임: React 18, React DOM
- 개발/번들링: Vite 5
- 테스트: Vitest, Testing Library, jsdom
- 그래픽: SVG(사다리), Canvas 2D(우주선/대전)
- 오디오: Web Audio API로 실시간 합성
- 저장: 명탐정 누적 통계만 `localStorage` 사용
- 개발: `npm run dev`
- 빌드: `npm run build`
- 테스트: `npx vitest run`
- 배포: `npm run deploy`

## 가장 먼저 읽을 파일

1. `src/App.jsx`: 게임 목록과 최상위 화면 전환
2. `src/main.jsx`: React 마운트와 전역 CSS 연결
3. 수정할 게임의 `*Game.jsx`: UI와 상태 전이
4. 해당 게임의 로직 파일: `ladder.js`, `mystery.js`, `amongus.js`
5. `src/sounds.js`: 공용 효과음/BGM
6. `src/styles.css`: 모든 게임의 스타일
7. `docs/CODE_GRAPH.md`: 전체 의존성과 흐름

## 디렉터리 지도

| 경로 | 역할 | 수정 시 유의점 |
|---|---|---|
| `src/main.jsx` | 앱 진입점 | `#root`에 `App` 마운트 |
| `src/App.jsx` | 게임 카탈로그와 화면 선택 | 새 게임 추가 시 import, `GAMES`, 조건부 렌더링을 함께 변경 |
| `src/LadderGame.jsx` | 사다리 설정·표시·애니메이션 | RAF 취소와 결과 중복 방지 유지 |
| `src/ladder.js` | 순수 사다리 생성/추적 | UI 없이 단위 테스트하기 좋은 영역 |
| `src/MysteryGame.jsx` | 추리 진행·점수·통계·연출 | `phase`와 심문/단서 비용 계산을 함께 확인 |
| `src/mystery.js` | 사건/용의자/단서 생성 | 단서가 범인을 유일하게 남기는 불변식 유지 |
| `src/AmongUsGame.jsx` | 맵 이동·봇·임무·회의·투표 | 타이머, RAF, stale state, 시나리오 분기 주의 |
| `src/amongus.js` | 정적 맵 데이터와 회의 대화 | 방 key, task room, vent 연결의 참조 무결성 유지 |
| `src/FpsGame.jsx` | 2D 대전 엔진·AI·그리기·UI | React state와 `stateRef` 동기화 필요 |
| `src/MathPlanetGame.jsx` | 1~4학년 수학 탐험 UI | 라운드·점수·힌트 상태 관리 |
| `src/mathPlanet.js` | 학년별 문제 생성·채점·힌트 | 정수 범위와 나눗셈 불변식 유지 |
| `src/sounds.js` | 공용 Web Audio | 사용자 입력 전에 AudioContext를 강제 시작하지 말 것 |
| `src/styles.css` | 전역/게임별 스타일 | 전역 선택자와 클래스 충돌 주의 |
| `public/images` | 캐릭터 이미지 | 브라우저 공개 경로 기준으로 참조 |

## 핵심 설계 규칙

### 공통

- 별도 라우터 대신 `App`의 `game` state가 현재 화면을 결정한다.
- 게임을 나가면 해당 컴포넌트가 언마운트되므로 interval, timeout, RAF, 오디오 루프를 cleanup해야 한다.
- 브라우저 전용 API(Canvas, Audio, localStorage)를 테스트할 때는 mock이 필요하다.
- 무작위 로직은 `Math.random()`을 직접 사용한다. 재현 가능한 테스트에서는 이를 mock한다.

### 사다리 불변식

- 같은 층에서 인접한 두 가로 발판을 동시에 만들지 않는다.
- `tracePath` 결과는 항상 `0 <= endCol < cols`여야 한다.
- 이미 공개된 결과와 찬스 결과가 충돌하지 않도록 `revealed`를 기준으로 남은 결과를 계산한다.

### 명탐정 불변식

- `culpritId`는 반드시 `suspects` 중 한 명이다.
- 생성된 단서를 모두 적용하면 범인 한 명만 남아야 한다.
- 무고한 용의자는 `claimedPlace === place`, 범인은 서로 달라야 한다.
- 통계 저장 키는 `agy_detective_stats`다. 스키마를 바꾸면 이전 데이터 마이그레이션을 고려한다.

### 우주선 게임 불변식

- 방·임무·벤트는 문자열 room key로 연결된다.
- 플레이어 한 명과 임포스터 역할 분배가 항상 유효해야 한다.
- 회의 대상은 생존자 중심이며, 방출 후 즉시 승패 조건을 다시 확인한다.
- Canvas 좌표계는 800×480 기준이다. DOM 표시 크기와 포인터 좌표 변환을 분리한다.
- 타이머/채팅/사보타주 interval은 phase가 바뀔 때 정리해야 한다.

### 2D 대전 불변식

- 프레임마다 변하는 물리 상태는 `stateRef.current`가 기준이다.
- React state는 체력바, 메뉴, 인벤토리처럼 다시 렌더링해야 하는 값에 사용한다.
- 장비 변경 시 React의 `equippedTools`와 ref 안의 플레이어 장비를 같이 갱신한다.
- 게임 루프는 컴포넌트 언마운트 또는 비플레이 상태에서 중지되어야 한다.

## 새 게임 추가 절차

1. `src/NewGame.jsx`에 독립 컴포넌트를 만든다.
2. 무작위 생성·채점·문제 생성처럼 테스트 가능한 규칙은 `src/newGame.js`로 분리한다.
3. `App.jsx`에서 컴포넌트를 import하고 `GAMES`에 항목을 추가한다.
4. 삼항 연산자 체인을 늘리기보다 게임 id → 컴포넌트 맵으로 리팩터링하는 것을 권장한다.
5. 게임 전용 CSS에는 고유 접두사(예: `.math-quest__`)를 붙인다.
6. 최소한 문제 생성, 정답 판정, 난이도 경계값을 단위 테스트한다.
7. `npm run build`와 `npx vitest run`을 실행한다.

## 학습 게임을 위한 권장 공통 인터페이스

새 학습 게임마다 아래 개념을 맞추면 메뉴, 저장, 난이도 선택을 통합하기 쉽다.

```js
{
  id: 'math-planet',
  title: '수학 행성 탐험대',
  subject: 'math',
  gradeBand: [1, 4],
  createRound({ level, seed }),
  checkAnswer(round, answer),
  getHint(round),
  score({ correct, attempts, elapsedMs })
}
```

- `seed`를 받으면 같은 문제를 재현하고 테스트할 수 있다.
- 오답은 벌점만 주지 말고 단계형 힌트와 짧은 설명을 제공한다.
- 제한 시간은 기본값이 아니라 선택 옵션으로 두는 편이 초등학생에게 안전하다.
- 점수 외에 “연속 도전”, “힌트 사용”, “배운 개념”을 피드백한다.

## 알려진 기술 부채와 개선 순서

1. `App.jsx`의 게임 선택을 컴포넌트 맵으로 단순화한다.
2. `AmongUsGame.jsx`를 맵 루프, 회의, 임무 모달, 시나리오 훅으로 분리한다.
3. `FpsGame.jsx`를 엔진/캐릭터 데이터/렌더러/UI로 분리하고 메뉴 설명을 실제 게임에 맞춘다.
4. `styles.css`를 게임별 CSS로 나누거나 CSS Modules를 도입한다.
5. `ladder.js`, `mystery.js`의 순수 로직 테스트를 추가한다.
6. 복구용·생성된 파일의 보관 정책을 정하고 앱 소스와 분리한다.

## LLM 수정 체크리스트

- 기존 사용자의 미커밋 변경을 덮어쓰지 않았는가?
- import되지 않는 복구 파일을 런타임 코드로 오인하지 않았는가?
- interval/timeout/RAF/오디오 cleanup을 추가했는가?
- 무작위 로직의 경계값과 재현성을 테스트했는가?
- Canvas 로직을 DOM 테스트만으로 검증했다고 과신하지 않았는가?
- 한국어 UI 문구와 실제 게임 규칙이 일치하는가?
- 모바일 화면, 키보드 없이 가능한 조작, 색상 외 구분 수단을 고려했는가?
- `npm run build` 및 `npx vitest run`이 통과하는가?

## 현재 검증 기준선

2026-08-16 기준 프로덕션 빌드 성공. Vitest 테스트 파일 2개, 테스트 15개가 모두 통과한다. 테스트 범위는 `AmongUsGame`의 로비·시나리오·자유 플레이 흐름과 `mathPlanet.js`의 문제 재현성·학년별 범위·나눗셈·채점·힌트다.
