'use client'

import { useState, useEffect, useCallback, useRef, type ReactNode } from 'react'
import { Check } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { TableRing } from '@/components/table/table-ring'
import type { GameState, Player, Clue } from '@/components/game/game-types'

/** O que a pessoa disse, numa carta com a cabeça dela em cima. */
export function ClueRow({ clue, players }: { clue: Clue; players: Player[] }) {
  const player = players.find((p) => p.id === clue.playerId)
  // Palavra comprida encolhe em vez de quebrar no meio.
  const longest = Math.max(1, ...clue.text.split(/\s+/).map((w) => w.length))
  const size = Math.max(13, Math.min(clue.text.length > 60 ? 16 : clue.text.length > 22 ? 19 : 23, 232 / longest))
  return (
    <li className={`clue ${clue.text ? '' : 'clue--empty'}`}>
      <span className="clue-who">
        {player && <Avatar nick={player.nick} color={player.color} size={46} shadow={false} />}
        <span>{clue.nick}</span>
      </span>
      <span className="clue-text" style={{ fontSize: size }}>{clue.text || 'pulou'}</span>
    </li>
  )
}

export function ClueList({ clues, players, questions, uniquePlayerCount }: {
  clues: Clue[]
  players: Player[]
  questions?: string[] | null
  uniquePlayerCount?: number
}) {
  if (clues.length === 0) return null

  const grid = (list: Clue[]) => (
    <ul className="clue-grid">
      {list.map((c) => <ClueRow key={`${c.playerId}-${c.order}`} clue={c} players={players} />)}
    </ul>
  )

  // Com pergunta por rodada, agrupa por ela; a mais recente vem primeiro, pra
  // ninguém precisar rolar até a pergunta atual.
  if (questions && questions.length > 0 && uniquePlayerCount) {
    const byRound = new Map<number, Clue[]>()
    clues.forEach((c, i) => {
      const round = c.round ?? Math.floor(i / uniquePlayerCount)
      byRound.set(round, [...(byRound.get(round) ?? []), c])
    })
    return (
      <>
        {[...byRound].sort(([a], [b]) => b - a).map(([index, roundClues]) => (
          <section key={index}>
            <h3 className="cml-label">{questions[index] ?? `Rodada ${index + 1}`}</h3>
            {grid(roundClues)}
          </section>
        ))}
      </>
    )
  }

  return (
    <section>
      <h3 className="cml-label">Dicas até agora</h3>
      {grid(clues)}
    </section>
  )
}

// Anel circular ao redor do avatar do jogador atual, esgotando conforme o
// tempo passa. Client-driven, igual o timer da votação — quando zera, se for
// o host, dispara onTimeout() (pula o turno) uma única vez por deadline.
export function TurnTimerRing({
  expiresAt,
  totalSec,
  isHost,
  onTimeout,
}: {
  expiresAt: number
  totalSec: number
  isHost: boolean
  onTimeout: () => void
}) {
  const SIZE = 44
  const STROKE = 3
  const RADIUS = (SIZE - STROKE) / 2
  const CIRC = 2 * Math.PI * RADIUS

  const getSecsLeft = useCallback(
    () => Math.max(0, (expiresAt - Date.now()) / 1000),
    [expiresAt],
  )
  const [secsLeft, setSecsLeft] = useState(getSecsLeft)
  const timedOutRef = useRef(false)
  const onTimeoutRef = useRef(onTimeout)
  useEffect(() => { onTimeoutRef.current = onTimeout }, [onTimeout])

  useEffect(() => {
    timedOutRef.current = false
    setTimeout(() => setSecsLeft(getSecsLeft()), 0)
    const id = setInterval(() => {
      const left = getSecsLeft()
      setSecsLeft(left)
      if (left <= 0 && isHost && !timedOutRef.current) {
        timedOutRef.current = true
        onTimeoutRef.current()
      }
    }, 200)
    return () => clearInterval(id)
  }, [expiresAt, getSecsLeft, isHost])

  const pct = totalSec > 0 ? Math.max(0, Math.min(1, secsLeft / totalSec)) : 0
  const urgent = secsLeft <= 10

  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      aria-hidden
      style={{ position: 'absolute', width: 'calc(var(--head) * 1.2)', height: 'calc(var(--head) * 1.2)', top: '50%', left: '50%', transform: 'translate(-50%, -50%) rotate(-90deg)', pointerEvents: 'none' }}
    >
      <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} fill="none" stroke="rgb(0 0 0 / 0.25)" strokeWidth={STROKE} />
      <circle
        cx={SIZE / 2}
        cy={SIZE / 2}
        r={RADIUS}
        fill="none"
        stroke={urgent ? '#fff' : 'var(--card)'}
        strokeWidth={STROKE}
        strokeLinecap="round"
        // O servidor e o celular calculam o tempo em instantes diferentes.
        suppressHydrationWarning
        strokeDasharray={CIRC}
        strokeDashoffset={CIRC * (1 - pct)}
        style={{ transition: 'stroke-dashoffset 0.2s linear, stroke 0.3s' }}
      />
    </svg>
  )
}

export function TurnReel({ game, meId, isHost, onTimeout, children }: {
  game: GameState
  meId?: string
  isHost: boolean
  onTimeout: () => void
  children?: ReactNode
}) {
  // Jogadores únicos na ordem da primeira rodada (sem duplicatas)
  const seen = new Set<string>()
  const uniqueOrdered = game.turnOrder
    .map((id) => game.players.find((p) => p.id === id))
    .filter((p): p is Player => !!p && !seen.has(p.id) && !!(seen.add(p.id)))

  const uniqueCount = uniqueOrdered.length || game.players.length
  const countById = new Map<string, number>()
  for (const id of game.turnOrder) countById.set(id, (countById.get(id) ?? 0) + 1)
  const totalRounds = Math.max(1, ...countById.values())
  const roundIndex = game.clueRound ?? Math.floor(game.clues.length / uniqueCount)
  const currentRound = roundIndex + 1

  // IDs que já deram dica nesta rodada
  const cluedThisRound = new Set(
    game.clues.filter((c) => (c.round ?? Math.floor(c.order / uniqueCount)) === roundIndex).map((c) => c.playerId),
  )

  const currentPlayer = game.players.find((p) => p.id === game.currentTurnPlayerId)

  return (
    <div>
      {totalRounds > 1 && <p className="phase-round">Rodada {currentRound} de {totalRounds}</p>}
      {currentPlayer && <p className="sr-only" aria-live="polite">Vez de {currentPlayer.nick}</p>}
      <TableRing
        people={uniqueOrdered}
        meId={meId}
        height="clamp(300px, 47dvh, 470px)"
        lit={(p) => p.id === game.currentTurnPlayerId}
        badge={(p) => (
          p.id === game.currentTurnPlayerId && game.turnExpiresAt && game.answerTimeSec ? (
            <TurnTimerRing expiresAt={game.turnExpiresAt} totalSec={game.answerTimeSec} isHost={isHost} onTimeout={onTimeout} />
          ) : cluedThisRound.has(p.id) ? (
            <span className="seat-check"><Check size={15} strokeWidth={4} /></span>
          ) : null
        )}
      >
        {children}
      </TableRing>
    </div>
  )
}
