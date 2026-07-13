'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Lock, TrendingUp, Flame } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar } from '@/components/ui/avatar'
import { Coins } from '@/components/ui/coin'
import { Keypad } from '@/components/ui/keypad'
import type { GameState } from '@/components/game/game-types'

/** Barra de contagem regressiva do palpite, espelhando o padrão de
 * PhaseVoting (barra + rótulo em segundos) — dirigida por
 * `game.turnExpiresAt`/`game.answerTimeSec` (genéricos no engine, ver
 * lib/game/engine/index.ts). O servidor já fecha a rodada sozinho quando o
 * timer vence (resolveExpiredTimers) mesmo sem ninguém aqui — isto é só UX:
 * some quando não há limite configurado (answerTimeSec 0/null). */
function GuessingCountdown({ expiresAt, totalSec, onTimeout }: { expiresAt: number; totalSec: number; onTimeout: () => void }) {
  const getSecsLeft = useCallback(() => Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000)), [expiresAt])
  const [secsLeft, setSecsLeft] = useState(getSecsLeft)
  const timedOutRef = useRef(false)
  const onTimeoutRef = useRef(onTimeout)
  useEffect(() => { onTimeoutRef.current = onTimeout }, [onTimeout])

  useEffect(() => {
    timedOutRef.current = false
    const t = setTimeout(() => setSecsLeft(getSecsLeft()), 0)
    const id = setInterval(() => {
      const left = getSecsLeft()
      setSecsLeft(left)
      if (left <= 0 && !timedOutRef.current) {
        timedOutRef.current = true
        onTimeoutRef.current()
      }
    }, 500)
    return () => { clearTimeout(t); clearInterval(id) }
  }, [expiresAt, getSecsLeft])

  const pct = totalSec > 0 ? Math.max(0, Math.min(100, (secsLeft / totalSec) * 100)) : 0
  const urgent = secsLeft <= 5

  return (
    <div>
      <div style={{ height: 6, background: 'var(--color-paper-3)', borderRadius: 99, overflow: 'hidden', border: '1.5px solid var(--color-ink)' }}>
        <div style={{
          height: '100%',
          width: `${pct}%`,
          background: urgent ? 'var(--color-tomato)' : 'var(--color-marigold)',
          transition: 'width 0.5s linear, background 0.3s',
          borderRadius: 99,
        }} />
      </div>
      <p style={{
        margin: '6px 0 0',
        textAlign: 'center',
        fontSize: 13,
        fontWeight: 700,
        color: urgent ? 'var(--color-tomato)' : 'var(--color-ink-soft)',
        fontFamily: 'var(--font-display)',
      }}>
        {secsLeft}s restantes
      </p>
    </div>
  )
}

/** Barra marigold com "Rodada X de Y", nome do modo e saldo de moedas do
 * jogador — usada tanto na fase de palpite quanto na de aposta. */
export function ModeHeader({
  round,
  total,
  myCoins,
  tag,
}: {
  round: number
  total: number
  myCoins: number
  tag?: string
}) {
  return (
    <div>
      <div
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '12px 18px', background: 'var(--color-marigold)',
          border: '2.5px solid var(--color-ink)', borderRadius: 'var(--radius-card)',
        }}
      >
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 10.5, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--color-ink)', opacity: 0.72 }}>
            Rodada {round} de {total}
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 20, color: 'var(--color-ink)', lineHeight: 1.05, marginTop: 1 }}>
            Quem sabe mais?
          </div>
        </div>
        <div
          style={{
            display: 'flex', alignItems: 'center', gap: 6, background: 'var(--color-paper)',
            border: '2.5px solid var(--color-ink)', borderRadius: 11, padding: '6px 11px',
            boxShadow: 'var(--shadow-hard-sm)',
          }}
        >
          <Coins value={myCoins} size={16} />
        </div>
      </div>
      {tag && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '10px 0 0' }}>
          <Badge tone="info">{tag}</Badge>
        </div>
      )}
    </div>
  )
}

function RuleChip() {
  return (
    <div
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 7,
        background: 'var(--color-paper-2)', border: '2px solid var(--color-paper-3)',
        borderRadius: 99, padding: '6px 13px',
      }}
    >
      <TrendingUp size={14} color="var(--color-ink-soft)" />
      <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-ink-soft)' }}>
        Mais perto <strong>sem estourar</strong>
      </span>
    </div>
  )
}

export function PhaseGuessing({
  game,
  currentPlayerId,
  guessInput,
  setGuessInput,
  onSend,
  loading,
  isHost,
  onSkipPending,
}: {
  game: GameState
  currentPlayerId: string
  guessInput: string
  setGuessInput: (v: string) => void
  onSend: (value: number) => void
  loading: boolean
  isHost: boolean
  onSkipPending: () => void
}) {
  const round = (game.qsmCurrentRoundIndex ?? 0) + 1
  const total = game.qsmRoundCount ?? 0
  const myCoins = game.qsmPlayerCoins?.[currentPlayerId] ?? 0
  const isLastRound = round === total
  const answered = (game.qsmAnsweredPlayerIds ?? []).includes(currentPlayerId)
  const everyone = game.players
  const answeredCount = (game.qsmAnsweredPlayerIds ?? []).length
  const pendingCount = everyone.length - answeredCount

  if (answered) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <ModeHeader round={round} total={total} myCoins={myCoins} tag={isLastRound ? 'Última pergunta' : 'Palpite'} />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 6, padding: '10px 0' }}>
          <div
            style={{
              display: 'inline-flex', width: 60, height: 60, borderRadius: 16,
              border: '2.5px solid var(--color-ink)', background: 'var(--color-marigold)',
              alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-hard)',
              transform: 'rotate(-5deg)', marginBottom: 6,
            }}
          >
            <Lock size={28} color="var(--color-ink)" />
          </div>
          <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22, color: 'var(--color-ink)' }}>
            Palpite travado!
          </h3>
          <p style={{ margin: '0 0 8px', fontSize: 14, color: 'var(--color-ink-soft)', fontWeight: 500, maxWidth: 260, lineHeight: 1.4 }}>
            A revelação começa quando todos travarem.
          </p>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12.5, color: 'var(--color-ink)' }}>
            {answeredCount} de {everyone.length} responderam
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 4 }}>
            {everyone.map((p) => {
              const done = (game.qsmAnsweredPlayerIds ?? []).includes(p.id)
              return (
                <span key={p.id} style={{ opacity: done ? 1 : 0.4 }}>
                  <Avatar nick={p.nick} color={p.color} size={38} shadow={false} connected={done} />
                </span>
              )
            })}
          </div>
          {isHost && pendingCount > 0 && (
            <Button variant="ghost" size="sm" fullWidth onClick={onSkipPending} disabled={loading} style={{ marginTop: 8 }}>
              Pular quem faltou ({pendingCount} AFK)
            </Button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <ModeHeader round={round} total={total} myCoins={myCoins} tag={isLastRound ? 'Última pergunta' : 'Palpite'} />
      {isLastRound && (
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <span
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 7, background: 'var(--color-tomato)',
              color: 'var(--color-paper)', border: '2.5px solid var(--color-ink)', borderRadius: 99,
              padding: '6px 14px', boxShadow: 'var(--shadow-hard-sm)', fontFamily: 'var(--font-display)',
              fontWeight: 700, fontSize: 12.5,
            }}
          >
            <Flame size={15} /> Última pergunta — depois tem aposta
          </span>
        </div>
      )}
      <p style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 26, letterSpacing: '-0.03em', lineHeight: 1.1, color: 'var(--color-ink)', textAlign: 'center' }}>
        {game.currentQuestionText}
      </p>
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <RuleChip />
      </div>
      {!!game.turnExpiresAt && !!game.answerTimeSec && (
        <GuessingCountdown
          expiresAt={game.turnExpiresAt}
          totalSec={game.answerTimeSec}
          onTimeout={() => { if (isHost) onSkipPending() }}
        />
      )}
      <Keypad value={guessInput} onChange={setGuessInput} unit={game.currentQuestionUnit ?? undefined} />
      <Button
        variant="primary"
        size="lg"
        fullWidth
        disabled={!guessInput || loading}
        onClick={() => onSend(Number(guessInput.replace(',', '.')))}
      >
        {isLastRound ? 'Travar e apostar' : 'Travar palpite'}
      </Button>
    </div>
  )
}
