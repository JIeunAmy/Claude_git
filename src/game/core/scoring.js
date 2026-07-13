import { TIME_BONUS_TIERS, DEFAULT_TIME_BONUS_MULTIPLIER } from './constants'

export function getTimeBonusMultiplier(elapsedMs) {
  const elapsedSeconds = elapsedMs / 1000

  for (const tier of TIME_BONUS_TIERS) {
    if (elapsedSeconds <= tier.maxSeconds) {
      return tier.multiplier
    }
  }

  return DEFAULT_TIME_BONUS_MULTIPLIER
}
