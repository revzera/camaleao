'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Badge } from '@/components/ui/badge'
import { Avatar } from '@/components/ui/avatar'
import type { GameState, Player, Clue } from '@/components/game/game-types'

export function ClueRow({ clue, players }: { clue: Clue; players: Player[] }) {
  const player = players.find((p) => p.id === clue.playerId)
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 11,
        padding: '9px 0',
        borderBottom: '2px dashed var(--color-paper-3)',
      }}
    >
      {player && (
        <Avatar nick={player.nick} color={player.color} size={30} shadow={false} />
      )}
      <span
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 700,
          fontSize: 13,
          color: 'var(--color-ink-soft)',
          width: 56,
          flexShrink: 0,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {clue.nick}
      </span>
      <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-ink)' }}>
        {clue.text || <em style={{ color: 'var(--color-ink-faint)' }}>pulou</em>}
      </span>
    </div>
  )
}

export function ClueList({
  clues,
  players,
  questions,
  uniquePlayerCount,
}: {
  clues: Clue[]
  players: Player[]
  questions?: string[] | null
  uniquePlayerCount?: number
}) {
  if (clues.length === 0) return null

  // word-hint repaginado: agrupa as respostas por rodada, com a pergunta
  // daquela rodada como cabeçalho — ajuda a reconstituir pistas no reveal.
  // Rodada mais recente primeiro, pra ver as respostas da pergunta atual sem
  // precisar rolar por baixo das rodadas anteriores.
  if (questions && questions.length > 0 && uniquePlayerCount) {
    const byRound = new Map<number, Clue[]>()
    clues.forEach((c, i) => {
      const round = c.round ?? Math.floor(i / uniquePlayerCount)
      byRound.set(round, [...(byRound.get(round) ?? []), c])
    })
    const rounds = [...byRound].sort(([a], [b]) => a - b).map(([index, roundClues]) => ({ index, clues: roundClues }))
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {[...rounds].reverse().map(({ index, clues: roundClues }) => (
          <div key={index}>
            <div style={{ marginBottom: 6 }}>
              <Badge tone="neutral">{questions[index] ?? `Rodada ${index + 1}`}</Badge>
            </div>
            {roundClues.map((c) => (
              <ClueRow key={`${c.playerId}-${c.order}`} clue={c} players={players} />
            ))}
          </div>
        ))}
      </div>
    )
  }

  return (
    <div>
      <div style={{ marginBottom: 6 }}>
        <Badge tone="neutral">Dicas até agora</Badge>
      </div>
      {clues.map((c) => (
        <ClueRow key={`${c.playerId}-${c.order}`} clue={c} players={players} />
      ))}
    </div>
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
      width={SIZE}
      height={SIZE}
      style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%) rotate(-90deg)', pointerEvents: 'none' }}
    >
      <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} fill="none" stroke="var(--color-paper-3)" strokeWidth={STROKE} />
      <circle
        cx={SIZE / 2}
        cy={SIZE / 2}
        r={RADIUS}
        fill="none"
        stroke={urgent ? 'var(--color-tomato)' : 'var(--color-marigold)'}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeDasharray={CIRC}
        strokeDashoffset={CIRC * (1 - pct)}
        style={{ transition: 'stroke-dashoffset 0.2s linear, stroke 0.3s' }}
      />
    </svg>
  )
}

export function TurnReel({ game, isHost, onTimeout }: { game: GameState; isHost: boolean; onTimeout: () => void }) {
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
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      {totalRounds > 1 && (
        <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: 'var(--color-ink-soft)', fontFamily: 'var(--font-display)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
          Rodada {currentRound} de {totalRounds}
        </p>
      )}
      <div
        style={{
          display: 'flex',
          gap: 8,
          overflowX: 'auto',
          padding: '4px 0 2px',
          width: '100%',
          justifyContent: uniqueOrdered.length <= 6 ? 'center' : 'flex-start',
        }}
      >
        {uniqueOrdered.map((p) => {
          const isCurrent = p.id === game.currentTurnPlayerId
          const hasClued = cluedThisRound.has(p.id)
          return (
            <div
              key={p.id}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
                flexShrink: 0,
                opacity: hasClued && !isCurrent ? 0.4 : 1,
                transition: 'opacity 0.2s',
              }}
            >
              <div
                style={{
                  position: 'relative',
                  borderRadius: '50%',
                  border: isCurrent ? '3px solid var(--color-ink)' : '2px solid transparent',
                  boxShadow: isCurrent ? '0 0 0 2px var(--color-marigold)' : 'none',
                  transform: isCurrent ? 'scale(1.15)' : 'none',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                }}
              >
                <Avatar nick={p.nick} color={p.color} size={38} shadow={false} />
                {isCurrent && game.turnExpiresAt && game.answerTimeSec && (
                  <TurnTimerRing
                    expiresAt={game.turnExpiresAt}
                    totalSec={game.answerTimeSec}
                    isHost={isHost}
                    onTimeout={onTimeout}
                  />
                )}
              </div>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: isCurrent ? 700 : 600,
                  color: isCurrent ? 'var(--color-ink)' : 'var(--color-ink-soft)',
                  maxWidth: 44,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  fontFamily: 'var(--font-display)',
                }}
              >
                {p.nick}
              </span>
            </div>
          )
        })}
      </div>
      {currentPlayer && (
        <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-ink-soft)', margin: 0, fontFamily: 'var(--font-display)' }}>
          Vez de <span style={{ color: 'var(--color-ink)' }}>{currentPlayer.nick}</span>
        </p>
      )}
    </div>
  )
}
