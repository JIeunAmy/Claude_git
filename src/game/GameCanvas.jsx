import { useEffect, useRef } from 'react'
import { GAME_WIDTH, GAME_HEIGHT, BALLOON_TIERS } from './core/constants'
import { startLoop } from './core/loop'
import { attachInput, wasJustPressed, clearJustPressed } from './core/input'
import { circleIntersectsRect } from './core/collision'
import { createPlayer, updatePlayer } from './entities/player'
import { createWire, updateWire } from './entities/wire'
import { createBalloon, updateBalloon, splitBalloon } from './entities/balloon'
import { drawHeart, drawArrow } from './render/shapes'
import './GameCanvas.css'

function GameCanvas() {
  const canvasRef = useRef(null)
  const frameCountRef = useRef(0)
  const playerRef = useRef(null)
  const wiresRef = useRef([])
  const balloonsRef = useRef([])

  useEffect(() => {
    const ctx = canvasRef.current.getContext('2d')
    const detachInput = attachInput()
    playerRef.current = createPlayer()
    balloonsRef.current = [createBalloon(GAME_WIDTH / 2, 80, 0, 90)]

    function update(dt) {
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

      for (const wire of wires) {
        if (!wire.active) continue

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

      clearJustPressed()
      frameCountRef.current += 1
    }

    function render() {
      ctx.fillStyle = '#101018'
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT)

      for (const balloon of balloonsRef.current) {
        const { radius, color } = BALLOON_TIERS[balloon.tier]
        drawHeart(ctx, balloon.x, balloon.y, radius, color)
      }

      const player = playerRef.current
      ctx.fillStyle = '#4ade80'
      ctx.fillRect(player.x, player.y, player.width, player.height)

      for (const wire of wiresRef.current) {
        drawArrow(ctx, wire.x, wire.y, wire.width, wire.length, '#8b5a2b')
      }

      ctx.fillStyle = '#ffffff'
      ctx.font = '16px monospace'
      ctx.fillText(`frame: ${frameCountRef.current}`, 16, 24)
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
