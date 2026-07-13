import { useEffect, useRef } from 'react'
import { GAME_WIDTH, GAME_HEIGHT } from './core/constants'
import { startLoop } from './core/loop'
import './GameCanvas.css'

function GameCanvas() {
  const canvasRef = useRef(null)
  const frameCountRef = useRef(0)

  useEffect(() => {
    const ctx = canvasRef.current.getContext('2d')

    function update() {
      frameCountRef.current += 1
    }

    function render() {
      ctx.fillStyle = '#101018'
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT)

      ctx.fillStyle = '#ffffff'
      ctx.font = '16px monospace'
      ctx.fillText(`frame: ${frameCountRef.current}`, 16, 24)
    }

    return startLoop(update, render)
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
