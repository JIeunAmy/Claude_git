import { useState } from 'react'
import GameCanvas from './game/GameCanvas'
import MainPage from './pages/MainPage'

function App() {
  const [screen, setScreen] = useState('main')

  if (screen === 'main') {
    return <MainPage onStart={() => setScreen('play')} />
  }

  return <GameCanvas />
}

export default App
