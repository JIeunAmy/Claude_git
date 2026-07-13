import { useEffect, useRef } from 'react'
import { GAME_WIDTH, GAME_HEIGHT } from './core/constants'
import { startLoop } from './core/loop'
import { attachInput, wasJustPressed, clearJustPressed } from './core/input'
import { createPlayer, updatePlayer } from './entities/player'
import { createWire, updateWire } from './entities/wire'
import './GameCanvas.css'

function GameCanvas() {
  const canvasRef = useRef(null)
  const frameCountRef = useRef(0)
  const playerRef = useRef(null)
  const wireRef = useRef(null)

  useEffect(() => {
    const ctx = canvasRef.current.getContext('2d')
    const detachInput = attachInput()
    playerRef.current = createPlayer()

    function update(dt) {
      const player = playerRef.current
      updatePlayer(player, dt)

      if (wasJustPressed('Space') && !wireRef.current?.active) {
        wireRef.current = createWire(
          player.x + player.width / 2 - 2,
          player.y,
        )
      }

      if (wireRef.current?.active) {
        updateWire(wireRef.current, dt)
      }

      clearJustPressed()
      frameCountRef.current += 1
    }

    function render() {
      ctx.fillStyle = '#101018'
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT)

      const player = playerRef.current
      ctx.fillStyle = '#4ade80'
      ctx.fillRect(player.x, player.y, player.width, player.height)

      const wire = wireRef.current
      if (wire?.active) {
        ctx.fillStyle = '#facc15'
        ctx.fillRect(wire.x, wire.y, wire.width, player.y - wire.y)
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
