import { WIRE_WIDTH, WIRE_SPEED } from '../core/constants'

export function createWire(x, y) {
  return {
    x,
    y,
    width: WIRE_WIDTH,
    speed: WIRE_SPEED,
    active: true,
  }
}

export function updateWire(wire, dt) {
  const dtSeconds = dt / 1000
  wire.y -= wire.speed * dtSeconds

  if (wire.y <= 0) {
    wire.y = 0
    wire.active = false
  }
}
