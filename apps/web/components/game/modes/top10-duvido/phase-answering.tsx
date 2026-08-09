'use client'

import { Heart, HelpCircle, Clock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Avatar } from '@/components/ui/avatar'
import { AnswerCountdownBar } from '@/components/game/shared/answer-countdown-bar'
import type { GameState } from '@/components/game/game-types'

function LivesRow({ game, currentPlayerId }: { game: GameState; currentPlayerId: string }) {
  const lives = game.livesByPlayer ?? {}
  const ids = Object.keys(lives)
  return (
    <div style={{ display: 'flex', gap: 10, overflowX: 'auto', padding: '2px 0', justifyContent: ids.length <= 6 ? 'center' : 'flex-start' }}>
      {ids.map((id) => {
        const p = game.players.find((pl) => pl.id === id)
        if (!p) return null
        const isCurrent = id === game.currentTurnPlayerId
        const eliminated = (lives[id] ?? 0) <= 0
        return (
          <div
            key={id}
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flexShrink: 0,
              opacity: eliminated ? 0.35 : 1,
            }}
          >
            <div
              style={{
                borderRadius: '50%',
                border: isCurrent ? '3px solid var(--color-ink)' : '2px solid transparent',
                boxShadow: isCurrent ? '0 0 0 2px var(--color-marigold)' : 'none',
                transform: isCurrent ? 'scale(1.12)' : 'none',
                transition: 'transform 0.2s, box-shadow 0.2s',
              }}
            >
              <Avatar nick={p.nick} color={p.color} size={38} shadow={false} />
            </div>
            <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--color-ink-soft)', fontFamily: 'var(--font-display)', maxWidth: 46, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {p.nick}{id === currentPlayerId ? '*' : ''}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              {Array.from({ length: Math.max(0, lives[id] ?? 0) }).map((_, i) => (
                <Heart key={i} size={10} fill="var(--color-tomato)" color="var(--color-tomato)" />
              ))}
              {eliminated && <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--color-ink-faint)' }}>fora</span>}
            </span>
          </div>
        )
      })}
    </div>
  )
}

export function PhaseAnswering({
  game,
  currentPlayerId,
  answerInput,
  setAnswerInput,
  onSend,
  onChallenge,
  loading,
}: {
  game: GameState
  currentPlayerId: string
  answerInput: string
  setAnswerInput: (v: string) => void
  onSend: () => void
  onChallenge: () => void
  loading: boolean
}) {
  const pending = game.pendingAnswer
  const isMyTurn = game.currentTurnPlayerId === currentPlayerId
  const answererNick = game.players.find((p) => p.id === game.currentTurnPlayerId)?.nick ?? ''

  // Sem prazo: o botão de duvidar fica sempre ativo enquanto houver uma
  // resposta pendente — some só quando o próximo jogador responder.
  const canChallenge = !!pending && pending.playerId !== currentPlayerId && (game.livesByPlayer?.[currentPlayerId] ?? 0) > 0

  const recentAnswers = [...game.answers].reverse().slice(0, 6)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ textAlign: 'center' }}>
        <Badge tone="gold">Fase · Respostas</Badge>
      </div>

      <LivesRow game={game} currentPlayerId={currentPlayerId} />

      {/* Resposta pendente — sempre duvidável, sem prazo, até a próxima resposta */}
      {pending && (
        <Card variant="sunken" padding={16}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Avatar
              nick={game.players.find((p) => p.id === pending.playerId)?.nick ?? ''}
              color={game.players.find((p) => p.id === pending.playerId)?.color ?? '#999'}
              size={44}
              shadow={false}
            />
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: 'var(--color-ink-soft)' }}>
                {game.players.find((p) => p.id === pending.playerId)?.nick} disse
              </p>
              <p style={{ margin: '2px 0 0', fontSize: 19, fontWeight: 800, color: 'var(--color-ink)', fontFamily: 'var(--font-display)' }}>
                {pending.text}
              </p>
            </div>
          </div>

          <Button
            variant="accent"
            size="lg"
            fullWidth
            style={{ marginTop: 14 }}
            onClick={onChallenge}
            disabled={loading || !canChallenge}
          >
            <HelpCircle size={18} /> Duvido!
          </Button>
        </Card>
      )}

      {/* Timer do turno — visível pra todo mundo, não só quem está respondendo,
          já que o resto da mesa também acompanha o tempo esgotando. */}
      {!!game.turnExpiresAt && !!game.answerTimeSec && (
        <AnswerCountdownBar key={game.turnExpiresAt} expiresAt={game.turnExpiresAt} totalSec={game.answerTimeSec} />
      )}

      {/* Vez de responder — independente de haver ou não uma pendente acima */}
      {isMyTurn ? (
        <div>
          <div style={{ marginBottom: 10, textAlign: 'center' }}>
            <Badge tone="success">Sua vez!</Badge>
          </div>
          <div style={{ display: 'flex', gap: 9 }}>
            <Input
              value={answerInput}
              onChange={(e) => setAnswerInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onSend()}
              placeholder="Diga um item da lista..."
              maxLength={60}
              style={{ flex: 1 }}
              autoFocus
            />
            <Button variant="primary" size="md" onClick={onSend} disabled={loading || !answerInput.trim()}>
              Enviar
            </Button>
          </div>
        </div>
      ) : (
        <Card variant="sunken" padding={13}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, justifyContent: 'center' }}>
            <Clock size={16} color="var(--color-ink-soft)" />
            <span style={{ fontWeight: 600, color: 'var(--color-ink-soft)', fontSize: 14 }}>
              Esperando {answererNick}
            </span>
          </div>
        </Card>
      )}

      {recentAnswers.length > 0 && (
        <div>
          <div style={{ marginBottom: 6 }}>
            <Badge tone="neutral">Respostas recentes</Badge>
          </div>
          {recentAnswers.map((a) => (
            <div
              key={`${a.playerId}-${a.order}`}
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 0', borderBottom: '2px dashed var(--color-paper-3)' }}
            >
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12.5, color: 'var(--color-ink-soft)', width: 64, flexShrink: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {a.nick}
              </span>
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-ink)', flex: 1 }}>{a.text}</span>
              {a.challenged ? (
                <Badge tone={a.valid ? 'success' : 'impostor'}>{a.valid ? 'verdade' : 'blefe'}</Badge>
              ) : (
                <Badge tone="neutral">aceito</Badge>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
