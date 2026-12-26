'use client'

import { useEffect } from 'react'
import { ActionBar } from '@/components/ui/action-bar'
import { Avatar } from '@/components/ui/avatar'
import { reducedMotion, useSteps } from '@/components/game/modes/amigo-da-onca/parts'
import { medidaRoundSteps, medidaStage } from '@/components/tv/na-medida-timing'
import type { Player } from '@/components/game/game-types'
import type { MedidaRound, MedidaState } from '@/lib/game/modes/na-medida'
import { BULLSEYE } from '@/lib/game/modes/na-medida-rules'
import { soundAt, type GameSound } from '@/lib/hooks/use-game-sounds'
import { Opposites } from './dial'
import { RevealDial } from './reveal-dial'
import { medidorLine, verdictOf } from './standings'
import type { SendMedida } from './phase-medida'

/** Quando o ponteiro crava (`med-nail`). */
const NAIL_MS = 430
/** Quando o ponteiro começa a desabar (`med-flop`). */
const FALL_MS = 200

/** Passos e sons da revelação: os mesmos no celular e na TV. */
export function useMedidaReveal(round: MedidaRound, settled: boolean, onSound: (sound: GameSound) => void) {
  const needles = Object.keys(round.guesses).length
  const steps = medidaRoundSteps(needles)
  const [now] = useSteps(steps)
  const step = settled ? steps.length : now
  const stage = medidaStage(step, needles)
  const best = Math.max(0, ...Object.values(round.points))
  useEffect(() => {
    if (settled) return
    if (step === needles) { if (!reducedMotion()) onSound('suspense') }
    else if (step < needles) { if (step > 0) onSound('aberto') }
    else if (step === needles + 1) onSound('aberto')
    else if (step > needles + 2) onSound(best > 0 ? 'leva' : 'rasgou')
    else if (best === BULLSEYE) return soundAt(onSound, 'crava', NAIL_MS)
    else if (best === 0 && needles > 0) return soundAt(onSound, 'queda', FALL_MS)
  }, [step, needles, best, settled, onSound])
  return stage
}

const TITLES = ['Passou longe', 'Raspou', 'Chegou perto', 'Quase na mosca', 'Na mosca!']

export function MedidaRoundReveal({ medida, round, players, meId, isHost, loading, send, settled, onSound }: {
  medida: MedidaState
  round: MedidaRound
  players: Player[]
  meId: string
  isHost: boolean
  loading: boolean
  send: SendMedida
  /** A TV já revelou: mostra direto como ficou. */
  settled: boolean
  onSound: (sound: GameSound) => void
}) {
  const { shown, opened, suspense, judged, scored } = useMedidaReveal(round, settled, onSound)
  const nick = (id: string) => (id === meId ? 'Você' : players.find((p) => p.id === id)?.nick ?? 'Quem saiu')
  const people = players.filter((p) => p.id in round.guesses)
  const rows = people.slice().sort((a, b) => round.points[b.id] - round.points[a.id])
  const medidor = players.find((p) => p.id === round.medidorId)
  const isMedidor = round.medidorId === meId
  const mine = round.points[meId] as number | undefined
  const title = isMedidor ? (round.medidorPoints ? 'Boa, Medidor!' : 'Ninguém te entendeu')
    : mine === undefined ? verdictOf(round, nick) : TITLES[mine]
  const gain = isMedidor ? round.medidorPoints : mine
  const nailed = judged && !settled && mine === BULLSEYE
  useEffect(() => {
    if (!nailed) return
    const t = setTimeout(() => { try { navigator.vibrate?.([20, 40, 90]) } catch { /* sem suporte */ } }, 430)
    return () => clearTimeout(t)
  }, [nailed])
  const isLast = medida.round >= medida.totalRounds

  return (
    <div className="phase phase--fill med-phase">
      <div className="med-clue"><div><span>{nick(round.medidorId)} disse</span></div><h2 className={round.clue.length > 26 ? 'is-long' : undefined}>{round.clue}</h2></div>
      <RevealDial
        className="med-dial--numbers" round={round} people={people} shown={shown} judged={judged} scored={scored} still={settled}
        lid={opened ? 'open' : suspense ? 'shaking' : 'closed'}
        sizes={[40, 34]}
        face={(p, size) => <Avatar nick={p.nick} color={p.color} size={Math.round(size * 0.86)} shadow={false} disc />}
      />
      <Opposites left={round.left} right={round.right} />
      {!scored ? <p className="phase-status" role="status">{opened ? 'Olha o ponto!' : 'Cadê o ponto?'}</p> : (
        <>
          <div className="med-verdict" role="status">
            <h2>{title}</h2>
            {!!gain && <b>+{gain}</b>}
          </div>
          {medidorLine(round, nick) && <p className="med-average">{medidorLine(round, nick)}</p>}
          <ol className="tally med-tally">
            {round.medidorPoints !== null && medidor && (
              <li className="is-medidor">
                <Avatar nick={medidor.nick} color={medidor.color} size={38} shadow={false} disc />
                <span className="tally-name"><strong>{nick(medidor.id)}</strong><small>Medidor</small></span>
                <span className="tally-score">{round.medidorPoints > 0 && '+'}{round.medidorPoints}</span>
              </li>
            )}
            {rows.map((p) => (
              <li key={p.id} className={round.points[p.id] === BULLSEYE ? 'is-culprit' : undefined}>
                <Avatar nick={p.nick} color={p.color} size={38} shadow={false} disc />
                <span className="tally-name"><strong>{nick(p.id)}</strong></span>
                <span className="tally-score">{round.points[p.id] > 0 && '+'}{round.points[p.id]}</span>
              </li>
            ))}
          </ol>
          <ActionBar>
            {isHost
              ? <button type="button" className="cml-btn cml-btn--gold cml-btn--big" disabled={loading} onClick={() => send({ move: 'next' })}>{isLast ? 'Ver quem ganhou' : 'Próxima rodada'}</button>
              : <p className="cml-bar-note">{isLast ? 'Foi a última rodada!' : 'Esperando o host abrir a próxima'}</p>}
          </ActionBar>
        </>
      )}
    </div>
  )
}
