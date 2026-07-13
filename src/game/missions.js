import { GAME_WIDTH } from './core/constants'

// Each mission is self-contained data: initial balloons (tier 0 = large) and
// obstacles. Adding mission 2+ later just means appending another entry here.
export const MISSIONS = [
  {
    balloons: [
      { x: GAME_WIDTH / 2 - 100, y: 80, tier: 0, vx: 70 },
      { x: GAME_WIDTH / 2 + 100, y: 80, tier: 0, vx: -70 },
    ],
    obstacles: [{ x: 180, y: 320, width: 120, height: 16 }],
  },
]
