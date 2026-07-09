'use client'

import { Clock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import type { GameState } from '@/components/game/game-types'
import { TurnReel, ClueList } from '@/components/game/shared/clue-turn-ui'

export function PhaseClue({
  game,
  currentPlayerId,
  isMyTurn,
  alreadyClued,
  clueInput,
  setClueInput,
  onSend,
  onSkip,
  loading,
  isHost,
}: {
  game: GameState
  currentPlayerId: string
  isMyTurn: boolean
  alreadyClued: boolean
  clueInput: string
  setClueInput: (v: string) => void
  onSend: () => void
  onSkip: () => void
  loading: boolean
  isHost: boolean
}) {
  const turnNick = game.players.find((p) => p.id === game.currentTurnPlayerId)?.nick ?? ''
  const isQuestionMode = game.modeId === 'word-hint'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Badge tone="gold">{isQuestionMode ? 'Fase · Perguntas' : 'Fase · Dicas'}</Badge>
      </div>

      {isQuestionMode && game.currentClueQuestion && (
        <Card variant="sunken" padding={15}>
          <p style={{ margin: 0, fontSize: 12, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--color-ink-faint)' }}>
            Pergunta da rodada
          </p>
          <p style={{ margin: '6px 0 0', fontSize: 17, fontWeight: 700, color: 'var(--color-ink)', lineHeight: 1.3 }}>
            {game.currentClueQuestion}
          </p>
        </Card>
      )}

      <TurnReel game={game} isHost={isHost} onTimeout={onSkip} />

      {isMyTurn && !alreadyClued ? (
        <div>
          <div style={{ marginBottom: 10 }}>
            <Badge tone="success">Sua vez!</Badge>
          </div>
          <div style={{ display: 'flex', gap: 9 }}>
            <Input
              value={clueInput}
              onChange={(e) => setClueInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onSend()}
              placeholder={isQuestionMode ? 'Sua resposta...' : 'Sua dica...'}
              maxLength={isQuestionMode ? 140 : 50}
              style={{ flex: 1 }}
              autoFocus
            />
            <Button variant="primary" size="md" onClick={onSend} disabled={loading || !clueInput.trim()}>
              Enviar
            </Button>
          </div>
        </div>
      ) : (
        <Card variant="sunken" padding={13}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, justifyContent: 'center' }}>
            <Clock size={16} color="var(--color-ink-soft)" />
            <span style={{ fontWeight: 600, color: 'var(--color-ink-soft)', fontSize: 14 }}>
              {alreadyClued
                ? (isQuestionMode ? 'Resposta enviada!' : 'Dica enviada!')
                : `Esperando ${turnNick} ${isQuestionMode ? 'responder' : 'dar a dica'}`}
            </span>
          </div>
        </Card>
      )}

      <ClueList
        clues={game.clues}
        players={game.players}
        questions={isQuestionMode ? game.clueRoundQuestions : null}
        uniquePlayerCount={new Set(game.turnOrder).size || game.players.length}
      />

      {isHost && game.currentTurnPlayerId && !isMyTurn && (
        <Button variant="ghost" size="sm" fullWidth onClick={onSkip} disabled={loading}>
          Pular quem está AFK
        </Button>
      )}
    </div>
  )
}
