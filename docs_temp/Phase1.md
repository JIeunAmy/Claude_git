# Phase 1 - 메인 페이지 (상세)

`docs_temp/ALL_Phases_goal.md`의 Phase 1을 구체화한 문서. 대상 기획은 `docs/features/main.md`. Phase 0에서 만든 `GameCanvas`(게임 루프+캔버스)는 그대로 두고, 그 앞단에 화면 전환 구조를 추가한다.

## 1. 화면 전환 방식

라우팅 라이브러리(react-router 등)는 도입하지 않는다.

- 이유: 화면 종류가 메인/플레이/게임오버 정도로 적고, URL 기반 라우팅이 필요한 요구사항(딥링크, 뒤로가기 등)이 없다. `App.jsx`에서 `useState`로 현재 화면(`screen`)을 관리하는 단순한 상태 기반 전환으로 충분하다.
- `App.jsx`가 화면 전환의 최상위 컨트롤러 역할을 한다.

```jsx
// App.jsx (개념)
const [screen, setScreen] = useState('main') // 'main' | 'play'

return screen === 'main'
  ? <MainPage onStart={() => setScreen('play')} />
  : <GameCanvas />
```

- `screen` 값은 Phase 1에서는 `'main' | 'play'` 두 가지만 다룬다. 게임오버 화면은 Phase 4에서 `'gameover'`를 추가하는 식으로 확장한다 (지금 미리 만들지 않음, YAGNI).

## 2. 폴더 구조 추가

```
src/
  pages/
    MainPage.jsx     # 메인 화면 컴포넌트
    MainPage.css
  game/
    core/
      highscore.js    # localStorage 기반 최고 점수 읽기/쓰기 유틸
    GameCanvas.jsx     # (기존, 변경 없음)
  App.jsx              # screen 상태로 MainPage / GameCanvas 전환
```

- `src/pages/`는 `docs_temp/Phase0.md`에서 예고했던 대로 화면 단위 컴포넌트를 담는 용도로 이번에 처음 사용한다.

## 3. MainPage 구성

`docs/features/main.md`의 구성 요소를 그대로 구현한다.

- **게임 타이틀**: `<h1>PANG</h1>` 수준의 텍스트 타이틀 (별도 로고 이미지는 이후 폴리싱 단계에서 고려, 지금은 텍스트로 충분).
- **시작 버튼**: 클릭 시 `onStart()` 호출. 추가로 `Enter`/`Space` 키 입력에도 동일하게 반응하도록 `useEffect` + `keydown` 리스너를 등록한다.
- **하이스코어 표시**: `highscore.js`의 `getHighScore()`로 읽은 값을 표시 (없으면 0).
- **조작 안내**: "← → 이동 · Space 발사" 정도의 한 줄 텍스트.
- **버전/크레딧**: 화면 하단에 작은 텍스트로 "PANG (Web)" 정도만 표기 (상세 크레딧 없음).

### highscore.js 최소 구현

Phase 1 시점에는 점수 시스템(Phase 7)이 아직 없으므로, 이 유틸은 다음 두 함수만 제공하고 실제 저장은 Phase 7에서 연결한다.

```js
const KEY = 'pang.highscore'

export function getHighScore() {
  const raw = localStorage.getItem(KEY)
  const value = raw ? Number(raw) : 0
  return Number.isFinite(value) ? value : 0
}

export function setHighScoreIfHigher(score) {
  if (score > getHighScore()) {
    localStorage.setItem(KEY, String(score))
  }
}
```

- Phase 1에서는 `getHighScore()`만 MainPage에서 사용한다. `setHighScoreIfHigher`는 Phase 7에서 사용될 예정이므로 지금은 정의만 해두고 호출하지 않는다.

## 4. 스타일링

- `GameCanvas.css`의 전체화면/다크 배경 톤과 통일감을 주기 위해 `MainPage`도 화면 전체를 채우는 검은 배경 위에 중앙 정렬된 텍스트/버튼 레이아웃으로 구성한다.
- 별도 디자인 시스템 없이 최소한의 flexbox 중앙 정렬 + 기본 버튼 스타일 정도로 처리 (비주얼 폴리싱은 Phase 8).

## 5. 게임 플레이 화면 연결

- Phase 1에서는 시작 버튼을 누르면 `GameCanvas`(Phase 0에서 만든, 아직 아무 게임 로직 없는 빈 캔버스)로 전환되는 것까지만 확인한다.
- 실제 미션/풍선 등의 게임 로직은 Phase 2 이후에서 채워지므로, 이 시점의 "플레이 화면"은 여전히 빈 캔버스 + 프레임 카운터 상태 그대로다.

## 6. Phase 1 구현 범위

- `src/game/core/highscore.js` 신규 작성.
- `src/pages/MainPage.jsx`, `src/pages/MainPage.css` 신규 작성.
- `src/App.jsx`를 `screen` 상태 기반 전환 구조로 변경 (`MainPage` ↔ `GameCanvas`).

## 7. 완료 기준

- `npm run dev` 실행 시 첫 화면으로 메인 페이지(타이틀, 시작 버튼, 하이스코어 "0", 조작 안내)가 보인다.
- 시작 버튼 클릭 또는 Enter/Space 입력 시 Phase 0의 캔버스 화면(프레임 카운터 증가)으로 전환된다.
- 브라우저 새로고침 후에도 메인 페이지부터 다시 시작되는 정상적인 흐름을 유지한다.

## 비고

- 게임오버 후 메인으로 복귀하는 흐름(`docs/features/main.md`의 3번 항목)은 게임오버 화면 자체가 아직 없으므로 Phase 1 범위에서 제외하고, Phase 4(라이프/게임오버) 이후에 연결한다.
- 아이템/사운드/애니메이션 등은 포함하지 않는다.
