import { useEffect, useRef } from 'react'
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  BALLOON_TIERS,
  INITIAL_LIVES,
  INVULNERABLE_DURATION,
} from './core/constants'
import { startLoop } from './core/loop'
import { attachInput, wasJustPressed, clearJustPressed } from './core/input'
import {
  circleIntersectsRect,
  rectsIntersect,
  resolveCircleRectBounce,
} from './core/collision'
import { createPlayer, updatePlayer } from './entities/player'
import { createWire, updateWire } from './entities/wire'
import { createBalloon, updateBalloon, splitBalloon } from './entities/balloon'
import { createObstacle } from './entities/obstacle'
import { drawHeart, drawArrow } from './render/shapes'
import './GameCanvas.css'

function GameCanvas({ onGameOver }) {
  const canvasRef = useRef(null)
  const frameCountRef = useRef(0)
  const playerRef = useRef(null)
  const wiresRef = useRef([])
  const balloonsRef = useRef([])
  const obstaclesRef = useRef([])
  const livesRef = useRef(INITIAL_LIVES)
  const invulnerableRef = useRef(0)
  const gameOverRef = useRef(false)
  const onGameOverRef = useRef(onGameOver)

  useEffect(() => {
    onGameOverRef.current = onGameOver
  }, [onGameOver])

  useEffect(() => {
    const ctx = canvasRef.current.getContext('2d')
    const detachInput = attachInput()
    playerRef.current = createPlayer()
    balloonsRef.current = [createBalloon(GAME_WIDTH / 2, 80, 0, 90)]
    obstaclesRef.current = [createObstacle(180, 320, 120, 16)]
    livesRef.current = INITIAL_LIVES
    invulnerableRef.current = 0
    gameOverRef.current = false

    function update(dt) {
      if (gameOverRef.current) return

      const player = playerRef.current
      updatePlayer(player, dt)

      if (wasJustPressed('Space')) {
        wiresRef.current.push(
          createWire(player.x + player.width / 2 - 2, player.y),
        )
      }

      const wires = wiresRef.current
      for (const wire of wires) {
        updateWire(wire, dt)
      }

      const balloons = balloonsRef.current
      for (const balloon of balloons) {
        updateBalloon(balloon, dt)
      }

      const obstacles = obstaclesRef.current
      for (const balloon of balloons) {
        const radius = BALLOON_TIERS[balloon.tier].radius
        for (const obstacle of obstacles) {
          if (
            circleIntersectsRect(
              balloon.x,
              balloon.y,
              radius,
              obstacle.x,
              obstacle.y,
              obstacle.width,
              obstacle.height,
            )
          ) {
            resolveCircleRectBounce(balloon, radius, obstacle)
          }
        }
      }

      for (const wire of wires) {
        if (!wire.active) continue

        const blocked = obstacles.some((obstacle) =>
          rectsIntersect(
            wire.x,
            wire.y,
            wire.width,
            wire.length,
            obstacle.x,
            obstacle.y,
            obstacle.width,
            obstacle.height,
          ),
        )

        if (blocked) {
          wire.active = false
          continue
        }

        const hitIndex = balloons.findIndex((balloon) =>
          circleIntersectsRect(
            balloon.x,
            balloon.y,
            BALLOON_TIERS[balloon.tier].radius,
            wire.x,
            wire.y,
            wire.width,
            wire.length,
          ),
        )

        if (hitIndex !== -1) {
          balloons.splice(hitIndex, 1, ...splitBalloon(balloons[hitIndex]))
          wire.active = false
        }
      }

      wiresRef.current = wires.filter((wire) => wire.active)

      if (invulnerableRef.current > 0) {
        invulnerableRef.current -= dt
      } else {
        const hitPlayer = balloons.some((balloon) =>
          circleIntersectsRect(
            balloon.x,
            balloon.y,
            BALLOON_TIERS[balloon.tier].radius,
            player.x,
            player.y,
            player.width,
            player.height,
          ),
        )

        if (hitPlayer) {
          livesRef.current -= 1

          if (livesRef.current <= 0) {
            gameOverRef.current = true
            onGameOverRef.current?.()
          } else {
            playerRef.current = createPlayer()
            invulnerableRef.current = INVULNERABLE_DURATION
          }
        }
      }

      clearJustPressed()
      frameCountRef.current += 1
    }

    function render() {
      ctx.fillStyle = '#101018'
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT)

      ctx.fillStyle = '#6b7280'
      for (const obstacle of obstaclesRef.current) {
        ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height)
      }

      for (const balloon of balloonsRef.current) {
        const { radius, color } = BALLOON_TIERS[balloon.tier]
        drawHeart(ctx, balloon.x, balloon.y, radius, color)
      }

      const player = playerRef.current
      const isFlickeringOut =
        invulnerableRef.current > 0 &&
        Math.floor(invulnerableRef.current / 100) % 2 === 0
      if (!isFlickeringOut) {
        ctx.fillStyle = '#4ade80'
        ctx.fillRect(player.x, player.y, player.width, player.height)
      }

      for (const wire of wiresRef.current) {
        drawArrow(ctx, wire.x, wire.y, wire.width, wire.length, '#8b5a2b')
      }

      ctx.fillStyle = '#ffffff'
      ctx.font = '16px monospace'
      ctx.fillText(`frame: ${frameCountRef.current}`, 16, 24)
      ctx.fillText(`LIVES: ${livesRef.current}`, GAME_WIDTH - 100, 24)
    }

    const stopLoop = startLoop(update, render)
    return () => {
      stopLoop()
      detachInput()
    }
  }, [])

  return (
    <div className="game-canvas-wrapper">
      <canvas
        ref={canvasRef}
        width={GAME_WIDTH}
        height={GAME_HEIGHT}
        className="game-canvas"
      />
    </div>
  )
}

export default GameCanvas
