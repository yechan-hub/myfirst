# 코드 그래프

이 문서는 현재 저장소의 실행 구조와 모듈 의존성을 한눈에 보여준다. `src/bundle*.js`, `FpsGame.jsx.clean`, `recover*`, `scratch/`는 복구·중간 산출물로 판단하여 실제 런타임 그래프에서는 제외했다.

## 런타임 모듈 그래프

```mermaid
flowchart TD
  HTML["index.html<br/>#root"] --> MAIN["src/main.jsx<br/>React 진입점"]
  MAIN --> APP["src/App.jsx<br/>게임 선택/화면 전환"]
  MAIN --> CSS["src/styles.css<br/>전역 UI·게임별 스타일"]

  APP --> LADDER_UI["src/LadderGame.jsx<br/>사다리 UI·SVG 애니메이션"]
  APP --> MYSTERY_UI["src/MysteryGame.jsx<br/>추리 UI·점수·통계"]
  APP --> AMONG_UI["src/AmongUsGame.jsx<br/>맵·AI·회의·미니게임"]
  APP --> FPS_UI["src/FpsGame.jsx<br/>2D 대전·물리·Canvas"]
  APP --> MATH_UI["src/MathPlanetGame.jsx<br/>수학 탐험 UI·진행·피드백"]

  LADDER_UI --> LADDER_LOGIC["src/ladder.js<br/>사다리 생성·경로 계산"]
  LADDER_UI --> SOUND["src/sounds.js<br/>Web Audio 합성"]

  MYSTERY_UI --> MYSTERY_LOGIC["src/mystery.js<br/>사건·단서·심문 생성"]
  MYSTERY_UI --> SOUND
  MYSTERY_UI --> STORAGE["localStorage<br/>agy_detective_stats"]

  AMONG_UI --> AMONG_DATA["src/amongus.js<br/>캐릭터·방·임무·벤트·대화"]
  AMONG_UI --> SOUND
  AMONG_UI --> IMAGES["public/images/<br/>용의자/캐릭터 이미지"]

  FPS_UI --> AUDIO["내장 SoundSynthesizer<br/>Web Audio"]
  FPS_UI --> CANVAS["Canvas 2D<br/>게임 루프·그리기"]
  MATH_UI --> MATH_LOGIC["src/mathPlanet.js<br/>학년별 문제·채점·힌트"]
```

## 화면과 상태 흐름

```mermaid
stateDiagram-v2
  [*] --> MainMenu
  MainMenu --> Ladder: ladder 선택
  MainMenu --> Mystery: mystery 선택
  MainMenu --> AmongUs: amongus 선택
  MainMenu --> Battle: fps 선택
  Ladder --> MainMenu: 메인 화면으로 복귀
  Mystery --> MainMenu: 메인 화면으로 복귀
  AmongUs --> MainMenu: 메인 화면으로 복귀
  Battle --> MainMenu: 메인 화면으로 복귀

  state Mystery {
    [*] --> Intro
    Intro --> Play
    Play --> Won
    Play --> Lost
    Won --> Intro
    Lost --> Intro
  }

  state AmongUs {
    [*] --> Lobby
    Lobby --> Play
    Play --> Meeting
    Meeting --> Ejection
    Ejection --> Play
    Play --> Victory
    Play --> Defeat
  }

  state Battle {
    [*] --> Title
    Title --> Playing
    Playing --> Victory
    Playing --> Defeat
  }
```

## 게임별 핵심 호출 흐름

### 사다리

`LadderGame.play()` → `tracePath()` → SVG 경로 생성 → `requestAnimationFrame` 애니메이션 → 결과 공개. 찬스 모드에서는 중간 지점에서 원래 경로 또는 아직 선택되지 않은 결과로 분기한다.

### 명탐정

`start()` → `makeCase()` → 단서 공개/심문 → `interrogate()` → 범인 지목 → 점수 계산 → `localStorage` 통계 반영. `mystery.js`가 범인을 유일하게 특정할 수 있을 때까지 참인 단서를 생성한다.

### 우주선 추리

`initGame()` → 플레이어/역할/시나리오 초기화 → Canvas 게임 루프 → 이동·임무·킬·벤트·사보타주 → `triggerMeeting()` → `generateChatMessages()` → 투표/방출 → 승패 판정.

### 2D 대전

`startGame()` → `stateRef` 초기화 → `requestAnimationFrame` 루프 → `updateGame()`/`updateAI()` → 투사체·소환물·충돌 처리 → `render2D()` → 체력에 따른 승패 판정. React state는 메뉴와 HUD에, 고빈도 게임 상태는 ref에 둔다.

## 빌드·배포 그래프

```mermaid
flowchart LR
  DEV["npm run dev"] --> VITE["Vite 개발 서버 :5173"]
  BUILD["npm run build"] --> DIST["dist/"]
  DEPLOY["npm run deploy<br/>또는 deploy.sh"] --> BUILD
  DIST --> PAGES["gh-pages 브랜치"]
  UPDATE["update.sh"] --> COMMIT["git add/commit"] --> PUSH["origin main"]
  TEST["npx vitest run"] --> QA["AmongUsGame.test.jsx"]
```

## 구조상 주의 지점

- `AmongUsGame.jsx`(약 2,100줄), `FpsGame.jsx`(약 4,000줄), `styles.css`(약 4,700줄)는 책임이 집중된 대형 파일이다. 새 학습 게임은 별도 컴포넌트와 별도 로직 모듈로 추가하는 편이 안전하다.
- `FpsGame.jsx`의 실제 내용은 우주선 FPS보다는 캐릭터 기반 2D 대전 게임에 가깝다. `App.jsx`의 제목·설명과 실제 게임 사이에 불일치가 있다.
- 자동 테스트는 현재 `AmongUsGame`의 주요 시나리오 7개에 집중돼 있다. 사다리 로직, 추리 사건 생성, 2D 대전에는 회귀 테스트가 없다.
- `bundle*.js`, `FpsGame.jsx.clean`, `recover*`, `scratch/`는 앱에서 import되지 않는다. 삭제 전에는 복구 목적 여부를 확인해야 한다.
- 이미지 경로는 `./images/...` 형태다. 현재 Vite `base: '/'`와는 맞지만 GitHub Pages의 하위 경로 배포 설정을 바꾸면 확인이 필요하다.
