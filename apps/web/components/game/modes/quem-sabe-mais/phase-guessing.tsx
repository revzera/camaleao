'use client'

import { useEffect, type ReactNode } from 'react'
import { Check } from 'lucide-react'
import { ActionBar } from '@/components/ui/action-bar'
import { Coins } from '@/components/ui/coin'
import { Keypad } from '@/components/ui/keypad'
import { AnswerCountdownBar } from '@/components/game/shared/answer-countdown-bar'
import { TableRing } from '@/components/table/table-ring'
import { GameCardBack } from '@/components/table/game-card'
import type { GameState } from '@/components/game/game-types'
import { NO_SOUND, useDoneSound, useHurrySound } from '@/components/game/modes/quem-sabe-mais/sounds'
import type { GameSound } from '@/lib/hooks/use-game-sounds'
import { LookAtTv } from '@/components/game/tv-watch'

/** Rodada e saldo de moedas: vale pro palpite e pra aposta. */
export function ModeHeader({ round, total, myCoins, tag }: { round: number; total: number; myCoins: number; tag?: string }) {
  return (
    <div className="round-line">
      <span>Rodada {round} de {total}{tag ? ` · ${tag}` : ''}</span>
      <Coins value={myCoins} size={20} />
    </div>
  )
}

/** Já mandou a sua: a mesa mostra de quem ainda falta. */
export function WaitingTable({ game, currentPlayerId, doneIds, title, status, isHost, onSkipPending, loading, onTv = false, children }: {
  game: GameState
  currentPlayerId: string
  doneIds: string[]
  title: string
  status: string
  isHost: boolean
  onSkipPending: () => void
  loading: boolean
  onTv?: boolean
  children: ReactNode
}) {
  const pendingCount = game.players.length - doneIds.length
  return (
    <div className="phase phase--fill">
      <h2 className="phase-title">{title}</h2>
      {onTv ? <LookAtTv /> : (
        <>
          <TableRing
            people={game.players}
            meId={currentPlayerId}
            faded={(p) => !doneIds.includes(p.id)}
            badge={(p) => (doneIds.includes(p.id) ? <span className="seat-check"><Check size={15} strokeWidth={4} /></span> : null)}
          >
            {children}
          </TableRing>
          <p className="phase-status" role="status">{doneIds.length} de {game.players.length} {status}</p>
        </>
      )}
      {isHost && pendingCount > 0 && (
        <ActionBar>
          <button type="button" className="cml-btn cml-btn--ghost cml-btn--big" onClick={onSkipPending} disabled={loading}>
            Pular quem faltou ({pendingCount} AFK)
          </button>
        </ActionBar>
      )}
    </div>
  )
}

export function PhaseGuessing({
  game, currentPlayerId, guessInput, setGuessInput, onSend, loading, isHost, onSkipPending, onTv = false, onSound = NO_SOUND,
}: {
  game: GameState
  currentPlayerId: string
  guessInput: string
  setGuessInput: (v: string) => void
  onSend: (value: number) => void
  loading: boolean
  isHost: boolean
  onSkipPending: () => void
  onTv?: boolean
  onSound?: (sound: GameSound) => void
}) {
  const round = (game.qsmCurrentRoundIndex ?? 0) + 1
  const total = game.qsmRoundCount ?? 0
  const isLastRound = round === total
  const doneIds = game.qsmAnsweredPlayerIds ?? []
  useEffect(() => { onSound('pergunta') }, [onSound])
  useDoneSound(doneIds.length, 'trava', onSound)
  useHurrySound(game.turnExpiresAt, onSound)
  // Pergunta comprida empurra o teclado pra fora da tela: com a TV, ela fica só lá.
  const onlyOnTv = onTv && (game.currentQuestionText?.length ?? 0) > 110

  if (doneIds.includes(currentPlayerId)) {
    return (
      <WaitingTable
        game={game} currentPlayerId={currentPlayerId} doneIds={doneIds} isHost={isHost} loading={loading}
        onSkipPending={onSkipPending} title="Palpite travado!" status="responderam" onTv={onTv}
      >
        <GameCardBack modeId="quem-sabe-mais" className="toss-card" />
      </WaitingTable>
    )
  }

  return (
    <div className="phase phase--fill">
      <ModeHeader round={round} total={total} myCoins={game.qsmPlayerCoins?.[currentPlayerId] ?? 0} tag={isLastRound ? 'Última pergunta' : undefined} />
      <h2 className={`phase-question ${onTv || (game.currentQuestionText?.length ?? 0) > 80 ? 'phase-question--long' : ''}`}>{onlyOnTv ? 'A pergunta está na TV' : game.currentQuestionText}</h2>
      {!!game.turnExpiresAt && !!game.answerTimeSec && (
        <AnswerCountdownBar key={game.turnExpiresAt} expiresAt={game.turnExpiresAt} totalSec={game.answerTimeSec} />
      )}
      <Keypad value={guessInput} onChange={setGuessInput} unit={game.currentQuestionUnit ?? undefined} />
      {!onTv && (
        <p className="phase-note">
          {game.qsmScoringMode === 'closest-farthest' ? 'O mais perto ganha, o mais longe perde.' : 'Ganha quem chegar mais perto sem passar.'}
          {isLastRound && ' Depois tem aposta.'}
        </p>
      )}
      <ActionBar>
        <button
          type="button"
          className="cml-btn cml-btn--accent cml-btn--big"
          disabled={!guessInput || loading}
          onClick={() => onSend(Number(guessInput.replace(',', '.')))}
        >
          {isLastRound ? 'Travar e apostar' : 'Travar palpite'}
        </button>
      </ActionBar>
    </div>
  )
}
