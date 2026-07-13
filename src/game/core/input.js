const pressed = new Set()
const justPressed = new Set()

function onKeyDown(event) {
  if (!pressed.has(event.code)) {
    justPressed.add(event.code)
  }
  pressed.add(event.code)
}

function onKeyUp(event) {
  pressed.delete(event.code)
}

export function attachInput() {
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)

  return function detachInput() {
    window.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('keyup', onKeyUp)
    pressed.clear()
    justPressed.clear()
  }
}

export function isDown(code) {
  return pressed.has(code)
}

export function wasJustPressed(code) {
  return justPressed.has(code)
}

export function clearJustPressed() {
  justPressed.clear()
}
