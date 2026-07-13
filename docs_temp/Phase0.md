# Phase 0 - 기술 기반 설계 (상세)

`docs_temp/ALL_Phases_goal.md`의 Phase 0을 구체화한 문서. 이후 모든 Phase(플레이어, 풍선, 장애물, 미션 등)는 여기서 정한 골격 위에 기능을 추가하는 방식으로 진행한다.

## 1. 렌더링 방식 결정

**Canvas 2D를 채택한다.**

- 이유:
  - 풍선/와이어/장애물처럼 매 프레임 좌표가 바뀌는 다수의 물체를 다뤄야 하는데, DOM 노드로 관리하면 리플로우/리렌더 비용이 커지고 물리 계산과 UI 상태(React state)를 매 프레임 동기화하기 번거롭다.
  - Canvas는 게임 루프 내부에서 직접 그리기(draw) 호출로 처리되어 React 렌더 사이클과 분리할 수 있다.
- React와의 역할 분담:
  - **React**: 화면 전환(메인/플레이/게임오버 등 라우팅), 점수·라이프 같은 HUD 텍스트, 버튼 등 정적/저빈도 UI.
  - **Canvas(게임 루프)**: 플레이어, 풍선, 와이어, 장애물 등 매 프레임 갱신되는 게임 오브젝트의 물리 계산과 렌더링.
  - 게임 내부 상태(점수, 라이프 등 HUD에 필요한 값)가 바뀔 때만 React state로 끌어올려 리렌더를 최소화한다 (예: 콜백을 통해 필요한 시점에만 setState 호출).

## 2. 게임 루프 구조

`requestAnimationFrame` 기반으로 하되, 프레임 드랍 시에도 물리가 일정하게 동작하도록 **고정 타임스텝(fixed timestep) 업데이트 + 가변 렌더링**을 사용한다.

```
loop(timestamp):
  delta = timestamp - lastTimestamp
  accumulator += delta
  while (accumulator >= FIXED_DT):
    update(FIXED_DT)      # 물리/충돌/상태 갱신 (예: 1/60초 고정)
    accumulator -= FIXED_DT
  render()                # 매 프레임 그리기
  requestAnimationFrame(loop)
```

- `FIXED_DT`: 1000 / 60 ms로 시작 (추후 밸런싱 단계에서 조정 가능).
- `update`: 입력 반영, 위치 갱신, 충돌 판정 등 게임 로직 전담. React와 무관하게 순수 JS 객체(state)를 조작한다.
- `render`: 현재 상태를 Canvas에 그리기만 수행 (로직 없음).
- React 컴포넌트(`GameCanvas` 등)는 `useEffect`에서 루프를 시작하고, 언마운트 시 `cancelAnimationFrame`으로 정리한다.

## 3. 좌표계 및 해상도

- 내부 논리 해상도: `480 x 640` (세로형, 아케이드 팡 스타일에 맞춘 좁고 긴 화면) 고정.
  - 모든 물리/좌표 계산은 이 논리 좌표계 기준으로 수행.
  - 실제 화면 표시 크기는 CSS로 스케일링(비율 유지, letterbox)하여 다양한 화면 크기에 대응. Canvas의 `width`/`height` 속성(내부 해상도)과 CSS `width`/`height`(표시 크기)를 분리해서 관리.
- 좌표 원점: 좌상단 `(0, 0)`, x는 오른쪽으로 증가, y는 아래로 증가 (Canvas 기본 좌표계와 동일하게 유지해 변환 비용 없앰).
- 단위: 픽셀(px) 기준의 논리 좌표 1단위 = 1px로 통일 (별도 월드 단위 변환 없음).

## 4. 폴더 구조

```
src/
  game/
    core/
      loop.js          # requestAnimationFrame 기반 fixed-timestep 루프
      constants.js      # 해상도, FIXED_DT 등 전역 상수
    entities/           # Phase 2~ 에서 채워질 예정 (Player, Balloon, Wire, Obstacle)
    GameCanvas.jsx      # 캔버스를 마운트하고 게임 루프를 구동하는 React 컴포넌트
  pages/                # Phase 1~ 에서 채워질 예정 (Main, Play, GameOver 등 화면 단위)
  App.jsx
  main.jsx
```

- `game/` 디렉터리는 React와 독립적인 게임 로직을 담는다 (엔티티, 물리, 루프).
- `pages/` 디렉터리는 화면 단위 React 컴포넌트를 담아 Phase 1(메인 페이지)부터 사용한다.
- 이번 Phase 0에서는 `game/core/`와 `GameCanvas.jsx`만 최소 구현하고, `entities/`, `pages/`는 폴더/기능 없이 이후 Phase에서 채운다.

## 5. Phase 0 구현 범위

- `src/game/core/constants.js`: 논리 해상도(`480x640`), `FIXED_DT` 상수 정의.
- `src/game/core/loop.js`: fixed-timestep 루프 유틸(`startLoop(update, render) -> stopFn`) 구현.
- `src/game/GameCanvas.jsx`:
  - `<canvas>` 엘리먼트를 논리 해상도로 생성.
  - CSS로 화면에 맞게 스케일링(비율 유지).
  - `useEffect`에서 `startLoop`를 호출해 루프 시작, cleanup에서 정지.
  - `update`는 아직 아무 로직 없이 빈 함수, `render`는 배경색을 채우는 정도로 최소 동작만 확인.
- `App.jsx`에서 `GameCanvas`를 임시로 렌더링해 화면에 캔버스가 정상 표시되는지 확인 (Phase 1에서 라우팅/페이지 구조로 대체됨).

## 6. 완료 기준

- 브라우저에서 `npm run dev` 실행 시, 지정한 논리 해상도의 캔버스가 비율을 유지한 채 화면에 표시된다.
- 콘솔 에러 없이 `update`/`render` 루프가 매 프레임 정상 동작한다 (예: 임시로 카운터를 증가시켜 확인 가능).
- 창 크기를 조절해도 캔버스 비율이 깨지지 않는다.

## 비고

- 사운드, 입력 처리(키보드 등)는 Phase 0 범위에 포함하지 않는다 (Phase 2에서 다룸).
- 여기서 정한 폴더 구조/루프 방식은 이후 Phase 진행 중 필요 시 조정될 수 있다.
