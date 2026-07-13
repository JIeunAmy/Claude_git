import {
  GAME_WIDTH,
  GAME_HEIGHT,
  PLAYER_WIDTH,
  PLAYER_HEIGHT,
  PLAYER_SPEED,
  GROUND_MARGIN,
} from '../core/constants'
import { isDown } from '../core/input'

export function createPlayer() {
  return {
    x: (GAME_WIDTH - PLAYER_WIDTH) / 2,
    y: GAME_HEIGHT - PLAYER_HEIGHT - GROUND_MARGIN,
    width: PLAYER_WIDTH,
    height: PLAYER_HEIGHT,
    speed: PLAYER_SPEED,
  }
}

export function updatePlayer(player, dt) {
  const dtSeconds = dt / 1000
  let dx = 0
  if (isDown('ArrowLeft')) dx -= 1
  if (isDown('ArrowRight')) dx += 1

  player.x += dx * player.speed * dtSeconds
  player.x = Math.max(0, Math.min(player.x, GAME_WIDTH - player.width))
}
