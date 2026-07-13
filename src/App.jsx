import { useState } from 'react'
import GameCanvas from './game/GameCanvas'
import MainPage from './pages/MainPage'
import GameOverPage from './pages/GameOverPage'

function App() {
  const [screen, setScreen] = useState('main')

  if (screen === 'main') {
    return <MainPage onStart={() => setScreen('play')} />
  }

  if (screen === 'gameover') {
    return (
      <GameOverPage
        onRestart={() => setScreen('play')}
        onMainMenu={() => setScreen('main')}
      />
    )
  }

  return <GameCanvas onGameOver={() => setScreen('gameover')} />
}

export default App
