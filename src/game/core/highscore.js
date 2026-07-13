const KEY = 'pang.highscore'

export function getHighScore() {
  const raw = localStorage.getItem(KEY)
  const value = raw ? Number(raw) : 0
  return Number.isFinite(value) ? value : 0
}

export function setHighScoreIfHigher(score) {
  if (score > getHighScore()) {
    localStorage.setItem(KEY, String(score))
  }
}
