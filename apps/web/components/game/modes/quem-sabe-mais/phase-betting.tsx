'use client'

import { useState } from 'react'
import { ActionBar } from '@/components/ui/action-bar'
import { TableRing } from '@/components/table/table-ring'
import { formatNumber, formatWithUnit } from '@/lib/format-number'
import type { GameState } from '@/components/game/game-types'
import { NO_SOUND, useDoneSound } from '@/components/game/modes/quem-sabe-mais/sounds'
import type { GameSound } from '@/lib/hooks/use-game-sounds'
import { ModeHeader, WaitingTable } from '@/components/game/modes/quem-sabe-mais/phase-guessing'

/** A aposta é uma moeda: escolhe quanto ela vale e joga em alguém. */
export function PhaseBetting({
  game, currentPlayerId, loading, onSend, isHost, onSkipPending, onTv = false, onSound = NO_SOUND,
}: {
  game: GameState
  currentPlayerId: string
  loading: boolean
  onSend: (targetPlayerId: string, amount: number) => void
  isHost: boolean
  onSkipPending: () => void
  onTv?: boolean
  onSound?: (sound: GameSound) => void
}) {
  const round = (game.qsmCurrentRoundIndex ?? 0) + 1
  const total = game.qsmRoundCount ?? 0
  const myCoins = game.qsmPlayerCoins?.[currentPlayerId] ?? 0
  const doneIds = game.qsmBettedPlayerIds ?? []

  useDoneSound(doneIds.length, 'ficha', onSound)

  const [pick, setPick] = useState<string | null>(null)
  const [amount, setAmount] = useState(0)

  if (doneIds.includes(currentPlayerId)) {
    return (
      <WaitingTable
        game={game} currentPlayerId={currentPlayerId} doneIds={doneIds} isHost={isHost} loading={loading}
        onSkipPending={onSkipPending} title="Aposta travada!" status="apostaram" onTv={onTv}
      >
        <span className="big-coin">?</span>
      </WaitingTable>
    )
  }

  const pickedPlayer = game.players.find((p) => p.id === pick)
  const guesses = game.qsmCurrentRoundGuesses ?? {}
  const unit = game.currentQuestionUnit
  // Mesa cheia: com a unidade em cada cabeça, os palpites se atropelam.
  const crowded = game.players.length > 8

  return (
    <div className="phase phase--fill">
      <ModeHeader round={round} total={total} myCoins={myCoins} tag="Aposta" />
      <div>
        <h2 className="phase-title">Quem vence a final?</h2>
        <p className="phase-lead">Jogue a moeda em quem chegou mais perto. Vale em você.</p>
        {unit && crowded && <p className="phase-note">Palpites em {unit}</p>}
      </div>

      <TableRing
        people={game.players}
        meId={currentPlayerId}
        height="clamp(310px, 44dvh, 440px)"
        onSeat={(p) => { if (!loading) setPick(p.id) }}
        lit={(p) => p.id === pick}
        badge={(p) => (guesses[p.id] != null ? <span className={`seat-guess ${crowded ? 'seat-guess--small' : ''}`}>{crowded || formatWithUnit(guesses[p.id]!, unit).length > 11 ? formatNumber(guesses[p.id]!, unit) : formatWithUnit(guesses[p.id]!, unit)}</span> : null)}
        toss={{ givenTo: pick, disabled: loading, width: 104 }}
      >
        <span className="big-coin">{amount}</span>
      </TableRing>

      <div className="bet">
        <input
          type="range" min={0} max={myCoins} value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          aria-label="Quantidade a apostar"
        />
        <div className="segment">
          {([['Nada', 0], ['Metade', Math.round(myCoins / 2)], ['Tudo', myCoins]] as const).map(([label, value]) => (
            <button key={label} type="button" aria-pressed={amount === value && (value > 0 || label === 'Nada')} onClick={() => setAmount(value)}>{label}</button>
          ))}
        </div>
        <p className="phase-note">Acertou, dobra o que apostou. Errou, perde.</p>
      </div>

      <ActionBar>
        <button type="button" className="cml-btn cml-btn--accent cml-btn--big" disabled={!pick || loading} onClick={() => pick && onSend(pick, amount)}>
          {pickedPlayer ? `Confirmar aposta em ${pickedPlayer.id === currentPlayerId ? 'você' : pickedPlayer.nick}` : 'Escolha em quem apostar'}
        </button>
      </ActionBar>
    </div>
  )
}
