import { useEffect, useRef } from 'react'
import type { QsmResult, qsmMoment } from '@/components/tv/quem-sabe-timing'
import { soundAt, type GameSound } from '@/lib/hooks/use-game-sounds'
import { useSecondsLeft } from '@/lib/hooks/use-seconds-left'

type OnSound = (sound: GameSound) => void
export const NO_SOUND: OnSound = () => {}

const CLIMB = ['sobe1', 'sobe2', 'sobe3', 'sobe4', 'sobe5', 'sobe6'] as const
/** Cada palpite que a resposta passa sobe uma nota. Com muita gente, a escada estica. */
const climbSound = (passed: number, passes: number) => CLIMB[Math.min(CLIMB.length, Math.ceil(passes > CLIMB.length ? (passed / passes) * CLIMB.length : passed)) - 1]

/** Quem passou cai depois de a resposta aparecer. */
const FALL_MS = 500

/** A rodada abrindo: a TV e o celular tocam a mesma história. */
export function useRoundSounds(result: QsmResult, { landed, traveling, passed, hesitating, shown, paid, betting }: ReturnType<typeof qsmMoment>, passes: number, silent: boolean, onSound: OnSound) {
  const falls = result.playerResults.some((r) => r.guess !== null && !r.qualified)
  const pays = result.playerResults.some((r) => (r.coins ?? 0) > 0)
  const beat = silent || betting ? null
    : paid ? 'paid' : shown ? 'shown' : hesitating ? 'hesitating'
      : passed > 0 ? `pass${passed}` : !traveling && landed.size > 0 && !result.bets ? `drop${landed.size}` : null
  useEffect(() => {
    if (beat === null) return
    if (beat === 'paid') onSound(pays ? 'moedas' : 'furou')
    else if (beat === 'shown') {
      onSound('certa')
      if (falls) return soundAt(onSound, 'queda', FALL_MS)
    } else if (beat === 'hesitating') onSound('tambor')
    else if (beat.startsWith('drop')) onSound('vira')
    else onSound(climbSound(passed, passes))
  }, [beat, falls, pays, passed, passes, onSound])
}

/** Um som a cada pessoa que termina de mandar a sua. */
export function useDoneSound(count: number, sound: GameSound, onSound: OnSound) {
  const heard = useRef(count)
  useEffect(() => {
    if (count > heard.current) onSound(sound)
    heard.current = count
  }, [count, sound, onSound])
}

/** Os últimos cinco segundos. */
export function useHurrySound(expiresAt: number | null, onSound: OnSound) {
  const seconds = useSecondsLeft(expiresAt)
  const hurry = seconds !== null && seconds > 0 && seconds <= 5
  useEffect(() => { if (hurry) onSound('tique') }, [hurry, seconds, onSound])
  return { seconds, hurry }
}
