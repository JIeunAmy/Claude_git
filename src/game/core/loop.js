import { FIXED_DT } from './constants'

const MAX_DELTA = 250

export function startLoop(update, render) {
  let running = true
  let rafId = null
  let lastTimestamp = null
  let accumulator = 0

  function frame(timestamp) {
    if (!running) return

    if (lastTimestamp === null) {
      lastTimestamp = timestamp
    }

    const delta = Math.min(timestamp - lastTimestamp, MAX_DELTA)
    lastTimestamp = timestamp
    accumulator += delta

    while (accumulator >= FIXED_DT) {
      update(FIXED_DT)
      accumulator -= FIXED_DT
    }

    render()
    rafId = requestAnimationFrame(frame)
  }

  rafId = requestAnimationFrame(frame)

  return function stopLoop() {
    running = false
    if (rafId !== null) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
  }
}
