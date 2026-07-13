import { useEffect } from 'react'
import { getHighScore } from '../game/core/highscore'
import './MainPage.css'

function MainPage({ onStart }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.code === 'Enter' || event.code === 'Space') {
        onStart()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onStart])

  return (
    <div className="main-page">
      <h1 className="main-page__title">PANG</h1>

      <button type="button" className="main-page__start" onClick={onStart}>
        시작하기
      </button>

      <p className="main-page__highscore">HIGH SCORE: {getHighScore()}</p>

      <p className="main-page__controls">← → 이동 · Space 발사</p>

      <p className="main-page__credit">PANG (Web)</p>
    </div>
  )
}

export default MainPage
