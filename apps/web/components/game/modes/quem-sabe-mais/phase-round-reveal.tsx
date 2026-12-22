'use client'

import { Eye, EyeOff, TriangleAlert, Clock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Avatar } from '@/components/ui/avatar'
import { Coin } from '@/components/ui/coin'
import type { GameState } from '@/components/game/game-types'

export function PhaseRoundReveal({
  game,
  isHost,
  onAdvance,
  loading,
}: {
  game: GameState
  isHost: boolean
  onAdvance: () => void
  loading: boolean
}) {
  const round = (game.qsmCurrentRoundIndex ?? 0) + 1
  const total = game.qsmRoundCount ?? 0
  const roundResult = game.qsmCurrentRoundResult
  const revealOrder = game.qsmRevealOrder ?? []
  const revealStep = game.qsmRevealStep ?? 0
  const playersById = new Map(game.players.map((p) => [p.id, p]))
  const isLastRound = round >= total
  const fullyRevealed = revealStep >= revealOrder.length

  const nextLabel = !fullyRevealed
    ? `Revelar ${playersById.get(revealOrder[revealStep])?.nick ?? ''}`
    : isLastRound
    ? 'Ver placar final'
    : 'Próxima rodada'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
        <Badge tone="neutral">Rodada {round} de {total}</Badge>
        <Badge tone="info">Revelação</Badge>
      </div>

      {roundResult && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--color-paper-2)', border: '2.5px solid var(--color-ink)', borderRadius: 16, padding: '12px 16px', boxShadow: 'var(--shadow-hard)' }}>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-ink-soft)' }}>
            Resposta certa
          </span>
          {fullyRevealed && roundResult.answer !== null ? (
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 28, color: 'var(--color-ink)', lineHeight: 1 }}>
              {roundResult.answer} {roundResult.unit && <span style={{ fontSize: 16, color: 'var(--color-ink-soft)' }}>{roundResult.unit}</span>}
            </span>
          ) : (
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, color: 'var(--color-ink-soft)' }}>
              revelando...
            </span>
          )}
        </div>
      )}

      {roundResult && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {revealOrder.map((playerId, i) => {
            const p = playersById.get(playerId)
            if (!p) return null
            const shown = i < revealStep
            const pr = roundResult.playerResults.find((r) => r.playerId === playerId)

            if (!shown || !pr || pr.guess === null) {
              return (
                <div key={playerId} style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '13px 14px', border: '2.5px solid var(--color-ink)', borderRadius: 14, background: 'var(--color-paper-2)' }}>
                  <EyeOff size={18} color="var(--color-ink-faint)" />
                  <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--color-ink-faint)' }}>Aguardando revelação...</span>
                </div>
              )
            }

            const bust = !pr.qualified
            const isFirst = pr.place === 1

            return (
              <div
                key={playerId}
                style={{
                  display: 'flex', alignItems: 'center', gap: 11, padding: '11px 13px',
                  border: '2.5px solid var(--color-ink)', borderRadius: 14,
                  background: isFirst ? 'var(--color-marigold)' : 'var(--color-paper)',
                  boxShadow: isFirst ? 'var(--shadow-hard)' : 'var(--shadow-hard-sm)',
                }}
              >
                <Avatar nick={p.nick} color={p.color} size={40} shadow={false} tilt={isFirst ? -4 : 0} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, color: 'var(--color-ink)' }}>{p.nick}</span>
                    {isFirst && <Badge tone="paper">1º</Badge>}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 3 }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 19, color: 'var(--color-ink)' }}>{pr.guess}</span>
                    {bust ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11.5, fontWeight: 700, fontFamily: 'var(--font-display)', letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--color-tomato)' }}>
                        <TriangleAlert size={13} /> Estourou
                      </span>
                    ) : fullyRevealed && roundResult.answer !== null ? (
                      <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-ink-soft)' }}>
                        a {roundResult.answer - pr.guess} de distância
                      </span>
                    ) : null}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, opacity: pr.coins ? 1 : 0.4 }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 20, color: 'var(--color-ink)' }}>
                    {(pr.coins ?? 0) > 0 ? `+${pr.coins}` : (pr.coins ?? 0)}
                  </span>
                  <Coin size={17} />
                </div>
              </div>
            )
          })}
        </div>
      )}

      {isLastRound && fullyRevealed && roundResult?.bets && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          <Badge tone="neutral">Apostas</Badge>
          {roundResult.bets.map((b, i) => {
            const by = playersById.get(b.bettorId)
            const on = playersById.get(b.targetPlayerId)
            if (!by || !on) return null
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 13px', border: '2.5px solid var(--color-ink)', borderRadius: 14, background: b.correct ? 'var(--color-paper)' : 'var(--color-paper-2)', boxShadow: 'var(--shadow-hard-sm)' }}>
                <Avatar nick={by.nick} color={by.color} size={34} shadow={false} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14.5, color: 'var(--color-ink)' }}>{by.nick}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 600, color: 'var(--color-ink-soft)', marginTop: 1 }}>
                    <span>apostou {b.amount}</span><Coin size={12} /><span>em <strong style={{ color: 'var(--color-ink)' }}>{b.bettorId === b.targetPlayerId ? 'si' : on.nick}</strong></span>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, color: b.correct ? 'var(--color-teal)' : 'var(--color-tomato)', lineHeight: 1 }}>
                    {b.correct ? `+${b.amount}` : `−${b.amount}`}
                  </div>
                  <div style={{ fontSize: 10, fontWeight: 700, fontFamily: 'var(--font-display)', letterSpacing: '0.05em', textTransform: 'uppercase', color: b.correct ? 'var(--color-teal)' : 'var(--color-tomato)' }}>
                    {b.correct ? 'dobrou' : 'perdeu'}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {isHost ? (
        <Button variant="accent" size="lg" fullWidth onClick={onAdvance} disabled={loading}>
          {nextLabel} <Eye size={18} />
        </Button>
      ) : (
        <Card variant="sunken" padding={13}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, justifyContent: 'center' }}>
            <Clock size={16} color="var(--color-ink-soft)" />
            <span style={{ fontWeight: 600, color: 'var(--color-ink-soft)', fontSize: 14 }}>
              Esperando o host revelar
            </span>
          </div>
        </Card>
      )}
    </div>
  )
}
