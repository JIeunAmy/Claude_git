export const GAME_WIDTH = 480
export const GAME_HEIGHT = 640

export const FIXED_DT = 1000 / 60

export const PLAYER_WIDTH = 24
export const PLAYER_HEIGHT = 24
export const PLAYER_SPEED = 200 // px/s
export const GROUND_MARGIN = 16

export const WIRE_WIDTH = 4
export const WIRE_LENGTH = 56 // short fixed-length bolt, not a growing rope
export const WIRE_SPEED = 700 // px/s

export const GRAVITY = 500 // px/s^2

// index 0 = large -> 2 = small; smaller balloons are worth more points
export const BALLOON_TIERS = [
  { radius: 40, speed: 100, color: '#ffc2e2', score: 10 }, // 연분홍
  { radius: 26, speed: 140, color: '#ff6fb0', score: 20 }, // 분홍
  { radius: 14, speed: 190, color: '#e6194b', score: 30 }, // 빨강
]

export const BALLOON_SPLIT_VY = -260 // px/s, upward pop on split

export const INITIAL_LIVES = 3
export const INVULNERABLE_DURATION = 1500 // ms of invincibility after taking a hit

// Score multiplier based on how quickly the next balloon is popped after the
// previous one. First matching (elapsed <= maxSeconds) tier wins.
export const TIME_BONUS_TIERS = [
  { maxSeconds: 3, multiplier: 10 },
  { maxSeconds: 7, multiplier: 5 },
  { maxSeconds: 10, multiplier: 1 },
]
export const DEFAULT_TIME_BONUS_MULTIPLIER = 1 // beyond the last tier's maxSeconds
