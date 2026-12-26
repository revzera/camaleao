'use client'

import { useEffect, useRef } from 'react'
import { ArrowRight, Crown } from 'lucide-react'
import { ActionBar } from '@/components/ui/action-bar'
import type { Player } from '@/components/game/game-types'
import type { FiadaRound, FiadaState } from '@/lib/game/modes/conversa-fiada'
import type { GameSound } from '@/lib/hooks/use-game-sounds'
import { fiadaRoundSteps, revealAt, revealScenes } from '@/components/tv/fiada-timing'
import { useSteps } from '@/components/game/modes/amigo-da-onca/parts'
import { gainsOf, type FiadaGain } from '@/lib/game/modes/conversa-fiada-rules'
import { MyFate } from './bait'
import { FiadaCard, FiadaLies, FiadaScores, FiadaWord, type SendFiada } from './parts'

const BECAUSE: Record<FiadaGain['why'], (points: number) => string> = {
  // Quantos caíram já está no título.
  enganou: (n) => (n === 1 ? 'ponto' : 'pontos'),
  achou: () => 'achou a verdadeira',
  sabia: () => 'sabia e escreveu a certa',
}

/** O que aconteceu com esta pessoa, na frase mais importante. */
function headline(round: FiadaRound, gains: FiadaGain[], players: Player[], meId: string): string {
  const [first] = gains
  if (first?.why === 'enganou') return `Sua mentira enganou ${first.points}`
  if (first) return first.why === 'sabia' ? 'Você sabia!' : 'Você achou!'
  const trap = round.options.find((o) => o.voterIds.includes(meId))
  if (!trap) return 'Desta vez, nada'
  const author = players.find((p) => trap.authorIds.includes(p.id))
  return author ? `Você caiu na de ${author.nick}` : 'Você caiu numa mentira'
}

/** As definições se abrem no ritmo da TV; a verdadeira por último. */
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
  const scenes = revealScenes(round)
  const [step, skip] = useSteps(fiadaRoundSteps(round))
  const at = revealAt(step, scenes.length)
  const done = settled || at.done
  const sound: GameSound | null = done || !at.open ? null : scenes[at.shown][0].truth ? 'leva' : 'aberto'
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
          {scenes.slice(0, at.shown + 1).flatMap((scene, i) => scene.map((o) => (
            <FiadaCard key={o.number} option={o} open={i < at.shown || at.open} players={players} meId={currentPlayerId} />
          )))}
        </ol>
        {at.shown < 0 && <h2 className="phase-title" role="status">Quem caiu em quê?</h2>}
        <div ref={opening} className="fia-anchor" />
        <ActionBar>
          <button type="button" className="cml-btn cml-btn--ghost cml-btn--big" onClick={skip}>Mostrar tudo</button>
        </ActionBar>
      </div>
    )
  }

  const gains = gainsOf(round, currentPlayerId)
  const me = players.find((p) => p.id === currentPlayerId)
  const fooled = gains.find((g) => g.why === 'enganou')?.points ?? 0
  const fell = !gains.length && round.options.some((o) => !o.truth && o.voterIds.includes(currentPlayerId))
  const all = scenes.flat()
  const truth = all[all.length - 1]
  // Primeiro o que é da pessoa. As mentiras ficam resumidas, a que mais enganou em cima.
  return (
    <div className="phase">
      {fiada.activePlayerIds.includes(currentPlayerId) && (
        <section className="fia-me">
          {me && (fooled > 0 || fell) && <MyFate me={me} fooled={fooled} />}
          <h2>{headline(round, gains, players, currentPlayerId)}</h2>
          {gains.map(({ why, points }) => <p key={why}><b>+{points}</b> {BECAUSE[why](points)}</p>)}
          {gains.length === 0 && <p>Sem pontos nesta palavra</p>}
        </section>
      )}
      <section>
        <h3 className="cml-label">{round.word}</h3>
        <ol className="fia-options"><FiadaCard option={truth} open players={players} meId={currentPlayerId} /></ol>
      </section>
      <FiadaScores fiada={fiada} players={players} meId={currentPlayerId} round={round} />
      {all.length > 1 && (
        <section>
          <h3 className="cml-label">As mentiras</h3>
          <FiadaLies options={all.slice(0, -1).reverse()} players={players} meId={currentPlayerId} />
        </section>
      )}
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
