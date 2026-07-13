# Phase 2 - 플레이어 기본 조작 (상세)

`docs_temp/ALL_Phases_goal.md`의 Phase 2를 구체화한 문서. 대상 기획은 `docs/features/game_rule.md`의 "플레이어" 항목. 풍선/장애물은 아직 없으므로(Phase 3, 5) 이동과 발사 동작 자체만 검증한다.

## 1. 입력 처리

키보드 입력을 매 프레임 폴링(polling) 방식으로 읽는다. `keydown`/`keyup` 이벤트로 눌림 상태를 집합에 저장해두고, `update(dt)`에서 그 상태를 읽어 이동/발사를 판단한다. React state로 입력을 다루지 않는다 (매 프레임 리렌더가 발생해 Phase 0에서 정한 React/Canvas 역할 분담에 어긋남).

- `src/game/core/input.js`
  - 내부에 눌린 키 코드의 `Set`을 유지.
  - `window`에 `keydown`/`keyup` 리스너를 등록/해제하는 `attachInput() -> detachFn` 제공.
  - `isDown(code)`: 특정 키가 눌려있는지 조회.
  - 사용 키: `ArrowLeft`, `ArrowRight`, `Space`.

```js
// 개념
const pressed = new Set()

export function attachInput() {
  function onKeyDown(e) { pressed.add(e.code) }
  function onKeyUp(e) { pressed.delete(e.code) }
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
  return () => {
    window.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('keyup', onKeyUp)
  }
}

export function isDown(code) {
  return pressed.has(code)
}
```

## 2. 엔티티 구조

Phase 0에서 비워둔 `src/game/entities/`를 이번 Phase부터 채운다. 엔티티는 클래스가 아닌 "상태 객체 + 그 상태를 다루는 순수 함수" 조합으로 만든다 (React와 무관한 순수 JS 로직 유지, 테스트하기 쉬움).

```
src/game/entities/
  player.js   # createPlayer(), updatePlayer(player, dt)
  wire.js     # createWire(x, y), updateWire(wire, dt)
```

### player.js

- 상태: `{ x, y, width, height, speed }`
  - `y`는 바닥 근처 고정값 (`GAME_HEIGHT - PLAYER_HEIGHT - GROUND_MARGIN`).
  - `speed`: 프레임당이 아닌 초당 이동 속도(px/s)로 정의해 `dt`(ms)와 곱해 사용.
- `updatePlayer(player, dt)`:
  - `isDown('ArrowLeft')` / `isDown('ArrowRight')`로 `x` 갱신.
  - `x`를 `[0, GAME_WIDTH - width]` 범위로 clamp해 화면 밖으로 나가지 않게 한다.

### wire.js

- 상태: `{ x, y, active }` (한 번에 하나만 존재하는 단발 와이어, 원작 팡의 연사 제한 규칙 반영).
- 발사 조건: `isDown('Space')`이고 현재 활성 와이어가 없을 때만 새로 생성 (Space를 누르고 있어도 자동 연사되지 않도록, "눌리는 순간"만 감지하는 edge-trigger 처리 필요 → `input.js`에 `wasPressed(code)` 같은 1프레임 엣지 감지를 추가하거나, GameCanvas 쪽에서 이전 프레임 대비 상태 변화를 직접 추적).
- `updateWire(wire, dt)`:
  - 활성 상태면 `y`를 위로 이동.
  - `y <= 0`(천장 도달) 시 `active = false`로 소멸 처리.
  - 장애물 충돌 로직은 Phase 5에서 추가 (지금은 천장 도달까지만).

## 3. GameCanvas 연동

`GameCanvas.jsx`의 `useEffect` 내부에서:

1. 마운트 시 `attachInput()` 호출, 언마운트 시 해제 함수 실행.
2. `player`, `wire` 상태를 `useRef`로 보관 (React state 아님 — 매 프레임 변경되므로 리렌더 유발 금지).
3. `update(dt)`:
   - `updatePlayer(playerRef.current, dt)`.
   - Space 눌림 감지 시 `wireRef.current`가 없거나 비활성이면 새 와이어 생성.
   - `wireRef.current`가 있으면 `updateWire(...)` 호출, `active`가 `false`가 되면 참조 제거.
4. `render()`:
   - 배경 채우기 (기존과 동일).
   - 플레이어를 사각형으로 그리기.
   - 활성 와이어를 얇은 세로 선(또는 좁은 사각형)으로 그리기.
   - 기존 프레임 카운터 디버그 텍스트는 유지 (동작 확인용, Phase 8에서 정리 여부 결정).

Phase 0의 fixed-timestep 루프(`startLoop`)는 변경하지 않고 그대로 사용한다.

## 4. 상수 추가

`src/game/core/constants.js`에 다음을 추가한다:

- `PLAYER_WIDTH`, `PLAYER_HEIGHT`, `PLAYER_SPEED`(px/s), `GROUND_MARGIN`
- `WIRE_WIDTH`, `WIRE_SPEED`(px/s)

정확한 수치는 시각적으로 자연스러운 값(예: 플레이어 24x24, 속도 200px/s, 와이어 속도 400px/s)으로 우선 설정하고, 이후 플레이테스트로 조정한다.

## 5. Phase 2 구현 범위

- `src/game/core/input.js` 신규 (키 입력 폴링 + edge-trigger 지원).
- `src/game/entities/player.js`, `src/game/entities/wire.js` 신규.
- `src/game/core/constants.js`에 플레이어/와이어 관련 상수 추가.
- `GameCanvas.jsx`에 입력 연결, 플레이어/와이어 상태 관리, 렌더링 로직 추가.

## 6. 완료 기준

- 메인 페이지에서 시작 후, 좌/우 방향키로 플레이어(사각형)가 화면 하단에서 좌우로 이동하며 화면 경계를 벗어나지 않는다.
- Space를 누르면 플레이어 위치에서 와이어가 발사되어 위로 이동하다 천장에서 사라진다.
- Space를 누르고 있어도 연속으로 여러 와이어가 나가지 않고, 기존 와이어가 소멸된 뒤에만 재발사된다.

## 비고

- 풍선, 장애물, 충돌 판정은 이번 Phase 범위가 아니다 (Phase 3~5).
- 와이어가 장애물에 막히는 로직은 Phase 5에서 추가되므로, 지금은 천장(`y <= 0`) 도달만으로 소멸 조건을 둔다.
