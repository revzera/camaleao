'use client'

import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { ActionBar } from '@/components/ui/action-bar'
import { Input } from '@/components/ui/input'
import type { GameState } from '@/components/game/game-types'
import { TurnReel, ClueList } from '@/components/game/shared/clue-turn-ui'

export function PhaseClue({
  game, currentPlayerId, isMyTurn, alreadyClued, clueInput, setClueInput, onSend, onSkip, loading, isHost, card, onTv = false,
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
  /** Carta secreta de quem está nesta tela: fica no meio da mesa. */
  card?: ReactNode
  /** As dicas estão na TV: aqui só aparecem pra quem está escrevendo a sua. */
  onTv?: boolean
}) {
  const turnNick = game.players.find((p) => p.id === game.currentTurnPlayerId)?.nick ?? ''
  const isQuestionMode = game.modeId === 'word-hint'
  const writing = isMyTurn && !alreadyClued

  return (
    <div className="phase">
      <span className="sr-only">{isQuestionMode ? 'Fase · Perguntas' : 'Fase · Dicas'}</span>
      {isQuestionMode && game.currentClueQuestion && <h2 className="phase-question">{game.currentClueQuestion}</h2>}

      <TurnReel game={game} meId={currentPlayerId} isHost={isHost} onTimeout={onSkip}>{card}</TurnReel>

      {!writing && (
        <p className="phase-status" role="status">
          {alreadyClued
            ? (isQuestionMode ? 'Resposta enviada!' : 'Dica enviada!')
            : `Esperando ${turnNick} ${isQuestionMode ? 'responder' : 'dar a dica'}`}
        </p>
      )}

      {(!onTv || writing) && <ClueList
        clues={game.clues}
        players={game.players}
        questions={isQuestionMode ? game.clueRoundQuestions : null}
        uniquePlayerCount={new Set(game.turnOrder).size || game.players.length}
      />}

      {writing && (
        <ActionBar>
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
            <Button variant="accent" size="md" onClick={onSend} disabled={loading || !clueInput.trim()}>
              Enviar
            </Button>
          </div>
        </ActionBar>
      )}

      {isHost && game.currentTurnPlayerId && !isMyTurn && (
        <ActionBar>
          <button type="button" className="cml-btn cml-btn--ghost cml-btn--big" onClick={onSkip} disabled={loading}>
            Pular quem está AFK
          </button>
        </ActionBar>
      )}
    </div>
  )
}
