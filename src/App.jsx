import { useState } from 'react'
import GameCanvas from './game/GameCanvas'
import MainPage from './pages/MainPage'
import GameOverPage from './pages/GameOverPage'
import ClearPage from './pages/ClearPage'

function App() {
  const [screen, setScreen] = useState('main')
  const [missionIndex, setMissionIndex] = useState(0)

  function startGame() {
    setMissionIndex(0)
    setScreen('play')
  }

  function goToMain() {
    setMissionIndex(0)
    setScreen('main')
  }

  function handleMissionClear(hasNextMission) {
    if (hasNextMission) {
      setMissionIndex((index) => index + 1)
    } else {
      setScreen('gameclear')
    }
  }

  if (screen === 'main') {
    return <MainPage onStart={startGame} />
  }

  if (screen === 'gameover') {
    return <GameOverPage onRestart={startGame} onMainMenu={goToMain} />
  }

  if (screen === 'gameclear') {
    return <ClearPage onRestart={startGame} onMainMenu={goToMain} />
  }

  return (
    <GameCanvas
      key={missionIndex}
      missionIndex={missionIndex}
      onGameOver={() => setScreen('gameover')}
      onMissionClear={handleMissionClear}
    />
  )
}

export default App
