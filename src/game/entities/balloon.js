import {
  GAME_WIDTH,
  GAME_HEIGHT,
  GRAVITY,
  BALLOON_TIERS,
  BALLOON_SPLIT_VY,
} from '../core/constants'

export function createBalloon(x, y, tier, vx, vy = 0) {
  return { x, y, vx, vy, tier }
}

export function updateBalloon(balloon, dt) {
  const dtSeconds = dt / 1000
  const radius = BALLOON_TIERS[balloon.tier].radius

  balloon.vy += GRAVITY * dtSeconds
  balloon.x += balloon.vx * dtSeconds
  balloon.y += balloon.vy * dtSeconds

  if (balloon.x - radius < 0) {
    balloon.x = radius
    balloon.vx = -balloon.vx
  } else if (balloon.x + radius > GAME_WIDTH) {
    balloon.x = GAME_WIDTH - radius
    balloon.vx = -balloon.vx
  }

  if (balloon.y - radius < 0) {
    balloon.y = radius
    balloon.vy = -balloon.vy
  } else if (balloon.y + radius > GAME_HEIGHT) {
    balloon.y = GAME_HEIGHT - radius
    balloon.vy = -balloon.vy
  }
}

// Returns the balloons this one splits into when popped, or [] if it fully
// disappears (smallest tier).
export function splitBalloon(balloon) {
  const nextTier = balloon.tier + 1
  if (nextTier >= BALLOON_TIERS.length) {
    return []
  }

  const speed = BALLOON_TIERS[nextTier].speed
  return [
    createBalloon(balloon.x, balloon.y, nextTier, speed, BALLOON_SPLIT_VY),
    createBalloon(balloon.x, balloon.y, nextTier, -speed, BALLOON_SPLIT_VY),
  ]
}
