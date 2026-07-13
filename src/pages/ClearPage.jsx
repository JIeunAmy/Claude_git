import { useEffect } from 'react'
import { getHighScore } from '../game/core/highscore'
import './ClearPage.css'

function ClearPage({ score, onRestart, onMainMenu }) {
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
    <div className="clear-page">
      <h1 className="clear-page__title">GAME CLEAR!</h1>

      <p className="clear-page__score">SCORE: {score}</p>
      <p className="clear-page__highscore">HIGH SCORE: {getHighScore()}</p>

      <button type="button" className="clear-page__button" onClick={onRestart}>
        다시 시작
      </button>

      <button
        type="button"
        className="clear-page__button clear-page__button--secondary"
        onClick={onMainMenu}
      >
        메인으로
      </button>
    </div>
  )
}

export default ClearPage
