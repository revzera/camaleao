'use client'

import { useState } from 'react'
import { Lock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ActionBar } from '@/components/ui/action-bar'
import { Avatar } from '@/components/ui/avatar'
import { Coin } from '@/components/ui/coin'
import type { GameState } from '@/components/game/game-types'
import { ModeHeader } from '@/components/game/modes/quem-sabe-mais/phase-guessing'

export function PhaseBetting({
  game,
  currentPlayerId,
  loading,
  onSend,
  isHost,
  onSkipPending,
}: {
  game: GameState
  currentPlayerId: string
  loading: boolean
  onSend: (targetPlayerId: string, amount: number) => void
  isHost: boolean
  onSkipPending: () => void
}) {
  const round = (game.qsmCurrentRoundIndex ?? 0) + 1
  const total = game.qsmRoundCount ?? 0
  const myCoins = game.qsmPlayerCoins?.[currentPlayerId] ?? 0
  const betted = (game.qsmBettedPlayerIds ?? []).includes(currentPlayerId)
  const everyone = game.players
  const bettedCount = (game.qsmBettedPlayerIds ?? []).length
  const pendingCount = everyone.length - bettedCount

  const [pick, setPick] = useState<string | null>(null)
  const [amount, setAmount] = useState(0)

  if (betted) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <ModeHeader round={round} total={total} myCoins={myCoins} tag="Aposta" />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 6, padding: '10px 0' }}>
          <div
            style={{
              display: 'inline-flex', width: 60, height: 60, borderRadius: 16,
              border: '2.5px solid var(--color-ink)', background: 'var(--color-marigold)',
              alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-hard)',
              transform: 'rotate(-5deg)', marginBottom: 6,
            }}
          >
            <Lock size={28} color="#211B14" />
          </div>
          <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22, color: 'var(--color-ink)' }}>
            Aposta travada!
          </h3>
          <p style={{ margin: '0 0 8px', fontSize: 14, color: 'var(--color-ink-soft)', fontWeight: 500, maxWidth: 260, lineHeight: 1.4 }}>
            A revelação começa quando todos apostarem.
          </p>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12.5, color: 'var(--color-ink)' }}>
            {bettedCount} de {everyone.length} apostaram
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 4 }}>
            {everyone.map((p) => {
              const done = (game.qsmBettedPlayerIds ?? []).includes(p.id)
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

  const pickedPlayer = game.players.find((p) => p.id === pick)
  const guesses = game.qsmCurrentRoundGuesses ?? {}
  const unit = game.currentQuestionUnit

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <ModeHeader round={round} total={total} myCoins={myCoins} tag="Aposta" />

      <div style={{ textAlign: 'center' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22, letterSpacing: '-0.03em', color: 'var(--color-ink)' }}>
          Quem vence a final?
        </div>
        <p style={{ fontSize: 13, color: 'var(--color-ink-soft)', fontWeight: 600, margin: '4px 0 0' }}>
          Palpites revelados, resposta certa ainda não. Aposte em quem acha que chegou mais perto — até em você.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {game.players.map((p) => {
          const on = pick === p.id
          const guess = guesses[p.id]
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setPick(p.id)}
              disabled={loading}
              aria-pressed={on}
              className={on ? 'on-accent' : undefined}
              style={{
                display: 'flex', alignItems: 'center', gap: 9, padding: '10px 11px',
                cursor: loading ? 'not-allowed' : 'pointer', textAlign: 'left',
                background: on ? 'var(--color-marigold)' : 'var(--color-paper)',
                border: '2.5px solid var(--color-ink)', borderRadius: 14,
                boxShadow: on ? 'var(--shadow-hard-lg)' : 'var(--shadow-hard-sm)',
                transform: on ? 'translate(-1px,-1px)' : 'none',
                transition: 'all .12s',
              }}
            >
              <Avatar nick={p.nick} color={p.color} size={36} shadow={false} />
              <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 15.5, color: 'var(--color-ink)' }}>
                  {p.nick}{p.id === currentPlayerId ? ' (você)' : ''}
                </span>
                {guess != null && (
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12.5, color: 'var(--color-ink-soft)' }}>
                    palpitou {guess}{unit ? ` ${unit}` : ''}
                  </span>
                )}
              </span>
            </button>
          )
        })}
      </div>

      <div>
        <Badge tone="neutral">Quanto arriscar</Badge>
        <div
          style={{
            marginTop: 9, background: 'var(--color-paper-2)', border: '2.5px solid var(--color-ink)',
            borderRadius: 16, boxShadow: 'var(--shadow-hard)', padding: '16px 15px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 9, marginBottom: 14 }}>
            <Coin size={26} />
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 40, color: 'var(--color-ink)', lineHeight: 1 }}>
              {amount}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={myCoins}
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--color-tomato)' }}
            aria-label="Quantidade a apostar"
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 11.5, color: 'var(--color-ink-soft)' }}>
            <span>0</span>
            <span>tenho {myCoins}</span>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 13 }}>
            {[0, Math.round(myCoins / 2), myCoins].map((q, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setAmount(q)}
                className={amount === q ? 'on-accent' : undefined}
                style={{
                  flex: 1, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12.5,
                  padding: '12px 0', borderRadius: 10, border: '2px solid var(--color-ink)',
                  background: amount === q ? 'var(--color-selected-fill)' : 'var(--color-paper)',
                  color: 'var(--color-ink)', cursor: 'pointer',
                }}
              >
                {i === 0 ? 'Nada' : i === 2 ? 'Tudo' : 'Metade'}
              </button>
            ))}
          </div>
        </div>
        <p style={{ textAlign: 'center', fontSize: 12.5, color: 'var(--color-ink-soft)', fontWeight: 600, marginTop: 14, lineHeight: 1.4 }}>
          Acertou quem vence → <strong style={{ color: 'var(--color-teal)' }}>dobra a aposta</strong>. Errou → <strong style={{ color: 'var(--color-tomato)' }}>perde tudo que arriscou</strong>.
        </p>
      </div>

      <ActionBar>
        <Button
          variant="accent"
          size="lg"
          fullWidth
          disabled={!pick || loading}
          onClick={() => pick && onSend(pick, amount)}
        >
          {pickedPlayer ? `Confirmar aposta em ${pickedPlayer.nick}` : 'Escolha em quem apostar'}
        </Button>
      </ActionBar>
    </div>
  )
}
