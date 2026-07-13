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
import { getTimeBonusMultiplier } from './core/scoring'
import { drawHeart, drawArrow, drawCloud, drawGreekTemple } from './render/shapes'
import { MISSIONS } from './missions'
import cupidImageUrl from '../assets/cupid.png'
import './GameCanvas.css'

const CUPID_DRAW_SCALE = 2.5

const cupidImage = new Image()
cupidImage.src = cupidImageUrl

const CLOUDS = [
  { x: 40, y: 90, scale: 1 },
  { x: 260, y: 60, scale: 0.8 },
  { x: 340, y: 200, scale: 1.1 },
  { x: 60, y: 320, scale: 0.9 },
  { x: 300, y: 420, scale: 1 },
  { x: 100, y: 540, scale: 0.7 },
]

function GameCanvas({
  missionIndex = 0,
  initialScore = 0,
  onGameOver,
  onMissionClear,
}) {
  const canvasRef = useRef(null)
  const frameCountRef = useRef(0)
  const playerRef = useRef(null)
  const wiresRef = useRef([])
  const balloonsRef = useRef([])
  const obstaclesRef = useRef([])
  const scoreRef = useRef(initialScore)
  const timeSinceLastPopRef = useRef(0)
  const livesRef = useRef(INITIAL_LIVES)
  const invulnerableRef = useRef(0)
  const gameOverRef = useRef(false)
  const missionClearedRef = useRef(false)
  const hasNextMissionRef = useRef(false)
  const onGameOverRef = useRef(onGameOver)
  const onMissionClearRef = useRef(onMissionClear)

  useEffect(() => {
    onGameOverRef.current = onGameOver
    onMissionClearRef.current = onMissionClear
  }, [onGameOver, onMissionClear])

  useEffect(() => {
    const ctx = canvasRef.current.getContext('2d')
    const detachInput = attachInput()
    const mission = MISSIONS[missionIndex] ?? MISSIONS[MISSIONS.length - 1]

    playerRef.current = createPlayer()
    balloonsRef.current = mission.balloons.map((b) =>
      createBalloon(b.x, b.y, b.tier, b.vx, b.vy ?? 0),
    )
    obstaclesRef.current = mission.obstacles.map((o) =>
      createObstacle(o.x, o.y, o.width, o.height),
    )
    scoreRef.current = initialScore
    timeSinceLastPopRef.current = 0
    livesRef.current = INITIAL_LIVES
    invulnerableRef.current = 0
    gameOverRef.current = false
    missionClearedRef.current = false

    function update(dt) {
      if (gameOverRef.current) return

      if (missionClearedRef.current) {
        if (wasJustPressed('Enter')) {
          onMissionClearRef.current?.(hasNextMissionRef.current, scoreRef.current)
        }
        clearJustPressed()
        return
      }

      timeSinceLastPopRef.current += dt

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
          const hitBalloon = balloons[hitIndex]
          const multiplier = getTimeBonusMultiplier(timeSinceLastPopRef.current)
          scoreRef.current += BALLOON_TIERS[hitBalloon.tier].score * multiplier
          timeSinceLastPopRef.current = 0
          balloons.splice(hitIndex, 1, ...splitBalloon(hitBalloon))
          wire.active = false
        }
      }

      wiresRef.current = wires.filter((wire) => wire.active)

      if (balloons.length === 0) {
        missionClearedRef.current = true
        hasNextMissionRef.current = missionIndex + 1 < MISSIONS.length
        clearJustPressed()
        return
      }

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
            onGameOverRef.current?.(scoreRef.current)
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
      const sky = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT)
      sky.addColorStop(0, '#6ec6f5')
      sky.addColorStop(1, '#dff3ff')
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT)

      for (const cloud of CLOUDS) {
        drawCloud(ctx, cloud.x, cloud.y, cloud.scale)
      }

      for (const obstacle of obstaclesRef.current) {
        drawGreekTemple(ctx, obstacle.x, obstacle.y, obstacle.width, obstacle.height)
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
        const drawWidth = player.width * CUPID_DRAW_SCALE
        const drawHeight = player.height * CUPID_DRAW_SCALE
        const drawX = player.x + player.width / 2 - drawWidth / 2
        const drawY = player.y + player.height / 2 - drawHeight / 2

        if (cupidImage.complete && cupidImage.naturalWidth > 0) {
          ctx.drawImage(cupidImage, drawX, drawY, drawWidth, drawHeight)
        }
      }

      for (const wire of wiresRef.current) {
        drawArrow(ctx, wire.x, wire.y, wire.width, wire.length, '#8b5a2b')
      }

      ctx.fillStyle = '#1e293b'
      ctx.font = '16px monospace'
      ctx.fillText(`MISSION ${missionIndex + 1}`, 16, 24)
      ctx.fillText(`LIVES: ${livesRef.current}`, GAME_WIDTH - 100, 24)
      ctx.textAlign = 'center'
      ctx.fillText(`SCORE: ${scoreRef.current}`, GAME_WIDTH / 2, 24)
      ctx.textAlign = 'left'

      if (missionClearedRef.current) {
        ctx.textAlign = 'center'
        ctx.font = '24px monospace'
        ctx.fillText('MISSION CLEAR!', GAME_WIDTH / 2, GAME_HEIGHT / 2 - 16)
        ctx.font = '16px monospace'
        ctx.fillText(
          'Press ENTER to continue',
          GAME_WIDTH / 2,
          GAME_HEIGHT / 2 + 16,
        )
        ctx.textAlign = 'left'
      }
    }

    const stopLoop = startLoop(update, render)
    return () => {
      stopLoop()
      detachInput()
    }
  }, [missionIndex, initialScore])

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
