import { useState } from 'react'
import GameCanvas from './game/GameCanvas'
import MainPage from './pages/MainPage'
import GameOverPage from './pages/GameOverPage'
import ClearPage from './pages/ClearPage'
import { setHighScoreIfHigher } from './game/core/highscore'

function App() {
  const [screen, setScreen] = useState('main')
  const [missionIndex, setMissionIndex] = useState(0)
  const [score, setScore] = useState(0)

  function startGame() {
    setMissionIndex(0)
    setScore(0)
    setScreen('play')
  }

  function goToMain() {
    setMissionIndex(0)
    setScreen('main')
  }

  function handleMissionClear(hasNextMission, finalScore) {
    setScore(finalScore)

    if (hasNextMission) {
      setMissionIndex((index) => index + 1)
    } else {
      setHighScoreIfHigher(finalScore)
      setScreen('gameclear')
    }
  }

  function handleGameOver(finalScore) {
    setScore(finalScore)
    setHighScoreIfHigher(finalScore)
    setScreen('gameover')
  }

  if (screen === 'main') {
    return <MainPage onStart={startGame} />
  }

  if (screen === 'gameover') {
    return (
      <GameOverPage score={score} onRestart={startGame} onMainMenu={goToMain} />
    )
  }

  if (screen === 'gameclear') {
    return (
      <ClearPage score={score} onRestart={startGame} onMainMenu={goToMain} />
    )
  }

  return (
    <GameCanvas
      key={missionIndex}
      missionIndex={missionIndex}
      initialScore={score}
      onGameOver={handleGameOver}
      onMissionClear={handleMissionClear}
    />
  )
}

export default App
