import { useEffect } from 'react'
import './GameOverPage.css'

function GameOverPage({ onRestart, onMainMenu }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.code === 'Enter' || event.code === 'Space') {
        onRestart()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onRestart])

  return (
    <div className="gameover-page">
      <h1 className="gameover-page__title">GAME OVER</h1>

      <button type="button" className="gameover-page__button" onClick={onRestart}>
        다시 시작
      </button>

      <button
        type="button"
        className="gameover-page__button gameover-page__button--secondary"
        onClick={onMainMenu}
      >
        메인으로
      </button>
    </div>
  )
}

export default GameOverPage
