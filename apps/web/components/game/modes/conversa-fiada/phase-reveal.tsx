'use client'

import { useEffect, useRef } from 'react'
import { ArrowRight, Crown } from 'lucide-react'
import { ActionBar } from '@/components/ui/action-bar'
import type { Player } from '@/components/game/game-types'
import type { FiadaRound, FiadaState } from '@/lib/game/modes/conversa-fiada'
import type { GameSound } from '@/lib/hooks/use-game-sounds'
import { fiadaRoundSteps, revealAt, revealOrder } from '@/components/tv/fiada-timing'
import { useSteps } from '@/components/game/modes/amigo-da-onca/parts'
import { FiadaCard, FiadaScores, FiadaWord, points, type SendFiada } from './parts'

/** As definições se abrem uma por uma; a verdadeira por último. */
export function PhaseFiadaReveal({ fiada, round, players, currentPlayerId, isHost, loading, onMove, onSound, settled }: {
  fiada: FiadaState
  round: FiadaRound
  players: Player[]
  currentPlayerId: string
  isHost: boolean
  loading: boolean
  onMove: SendFiada
  onSound: (sound: GameSound) => void
  /** A TV já revelou: mostra o resultado direto. */
  settled: boolean
}) {
  const order = revealOrder(round)
  const [step, skip] = useSteps(fiadaRoundSteps(round))
  const at = revealAt(step, order.length)
  const done = settled || at.done
  const current = order[at.shown]
  const sound: GameSound | null = done || !at.open ? null : current.truth ? 'leva' : 'aberto'
  useEffect(() => { if (sound) onSound(sound) }, [sound, step, onSound])

  const opening = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!done && at.shown > 0) opening.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' })
  }, [done, at.shown, at.open])

  if (!done) {
    return (
      <div className="phase">
        <FiadaWord word={round.word} kind={round.kind} small />
        <ol className="fia-options" aria-live="polite">
          {order.slice(0, at.shown + 1).map((o, i) => (
            <FiadaCard key={o.number} option={o} open={i < at.shown || at.open} players={players} meId={currentPlayerId} />
          ))}
        </ol>
        {at.shown < 0 && <h2 className="phase-title" role="status">Quem caiu em quê?</h2>}
        <div ref={opening} className="fia-anchor" />
        <ActionBar>
          <button type="button" className="cml-btn cml-btn--ghost cml-btn--big" onClick={skip}>Mostrar tudo</button>
        </ActionBar>
      </div>
    )
  }

  const gain = round.gains[currentPlayerId] ?? 0
  const played = fiada.activePlayerIds.includes(currentPlayerId)
  // No fim a verdadeira sobe: é o que todo mundo quer reler.
  return (
    <div className="phase">
      <FiadaWord word={round.word} kind={round.kind} />
      {played && <p className="phase-status">{gain ? `Você fez ${points(gain)}` : 'Você não pontuou nesta'}</p>}
      <ol className="fia-options">
        {[...order].reverse().map((o) => <FiadaCard key={o.number} option={o} open players={players} meId={currentPlayerId} />)}
      </ol>
      <FiadaScores fiada={fiada} players={players} meId={currentPlayerId} gains={round.gains} />
      <ActionBar>
        {isHost ? (
          <button type="button" className="cml-btn cml-btn--accent cml-btn--big" disabled={loading} onClick={() => onMove({ move: 'next', moment: fiada.moment })}>
            {fiada.isLast ? <><Crown size={19} /> Ver quem ganhou</> : <>Próxima palavra <ArrowRight size={19} /></>}
          </button>
        ) : (
          <p className="cml-bar-note">Esperando o host {fiada.isLast ? 'abrir o resultado' : 'abrir a próxima palavra'}</p>
        )}
      </ActionBar>
    </div>
  )
}
