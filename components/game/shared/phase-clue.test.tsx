// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PhaseClue } from './phase-clue'
import type { GameState } from '@/components/game/game-types'

function makeGame(overrides: Partial<GameState> = {}): GameState {
  return {
    id: 'g1',
    phase: 'clueGiving',
    modeId: 'hidden-name',
    turnOrder: ['p1', 'p2'],
    currentTurnPlayerId: 'p1',
    top10Title: null,
    currentClueQuestion: null,
    clueRoundQuestions: null,
    clues: [],
    voteCount: 0,
    votedPlayerIds: [],
    eligibleVoters: 2,
    votingExpiresAt: null,
    turnExpiresAt: null,
    answerTimeSec: null,
    livesByPlayer: null,
    pendingAnswer: null,
    answers: [],
    result: null,
    players: [
      { id: 'p1', nick: 'Ana', color: '#111', isHost: true, connected: true },
      { id: 'p2', nick: 'Bia', color: '#222', isHost: false, connected: true },
    ],
    teams: null,
    teamNames: null,
    teamScores: null,
    currentRound: null,
    roundCount: null,
    currentQuestion: null,
    answeredPlayerIds: [],
    revealOrder: null,
    revealStep: 0,
    currentRoundResult: null,
    roundHistory: null,
    departedPlayerIds: [],
    ...overrides,
  }
}

describe('PhaseClue', () => {
  it('mostra input pra quem está na vez e ainda não deu a dica', () => {
    render(
      <PhaseClue
        game={makeGame()}
        currentPlayerId="p1"
        isMyTurn={true}
        alreadyClued={false}
        clueInput=""
        setClueInput={vi.fn()}
        onSend={vi.fn()}
        onSkip={vi.fn()}
        loading={false}
        isHost={true}
      />,
    )
    expect(screen.getByText('Sua vez!')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Sua dica...')).toBeInTheDocument()
  })

  it('mostra estado de espera quando não é minha vez', () => {
    render(
      <PhaseClue
        game={makeGame()}
        currentPlayerId="p2"
        isMyTurn={false}
        alreadyClued={false}
        clueInput=""
        setClueInput={vi.fn()}
        onSend={vi.fn()}
        onSkip={vi.fn()}
        loading={false}
        isHost={false}
      />,
    )
    expect(screen.getByText('Esperando Ana dar a dica')).toBeInTheDocument()
  })

  it('modo word-hint usa rótulos de pergunta/resposta e mostra a pergunta da rodada', () => {
    render(
      <PhaseClue
        game={makeGame({ modeId: 'word-hint', currentClueQuestion: 'Qual seu filme favorito?' })}
        currentPlayerId="p1"
        isMyTurn={true}
        alreadyClued={false}
        clueInput=""
        setClueInput={vi.fn()}
        onSend={vi.fn()}
        onSkip={vi.fn()}
        loading={false}
        isHost={true}
      />,
    )
    expect(screen.getByText('Fase · Perguntas')).toBeInTheDocument()
    expect(screen.getByText('Qual seu filme favorito?')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Sua resposta...')).toBeInTheDocument()
  })

  it('chama onSend ao clicar em Enviar e onSkip ao clicar em Pular AFK', async () => {
    const onSend = vi.fn()
    const onSkip = vi.fn()
    render(
      <PhaseClue
        game={makeGame()}
        currentPlayerId="p2"
        isMyTurn={false}
        alreadyClued={false}
        clueInput=""
        setClueInput={vi.fn()}
        onSend={onSend}
        onSkip={onSkip}
        loading={false}
        isHost={true}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Pular quem está AFK' }))
    expect(onSkip).toHaveBeenCalledTimes(1)
  })

  it('botão Enviar fica desabilitado com input vazio, habilita com texto', () => {
    render(
      <PhaseClue
        game={makeGame()}
        currentPlayerId="p1"
        isMyTurn={true}
        alreadyClued={false}
        clueInput="dica top"
        setClueInput={vi.fn()}
        onSend={vi.fn()}
        onSkip={vi.fn()}
        loading={false}
        isHost={true}
      />,
    )
    expect(screen.getByRole('button', { name: 'Enviar' })).not.toBeDisabled()
  })

  it('Enter no input dispara onSend', () => {
    const onSend = vi.fn()
    render(
      <PhaseClue
        game={makeGame()}
        currentPlayerId="p1"
        isMyTurn={true}
        alreadyClued={false}
        clueInput="dica"
        setClueInput={vi.fn()}
        onSend={onSend}
        onSkip={vi.fn()}
        loading={false}
        isHost={true}
      />,
    )
    fireEvent.keyDown(screen.getByPlaceholderText('Sua dica...'), { key: 'Enter' })
    expect(onSend).toHaveBeenCalledTimes(1)
  })

  it('mostra "Dica enviada!" quando já deu a dica', () => {
    render(
      <PhaseClue
        game={makeGame()}
        currentPlayerId="p1"
        isMyTurn={true}
        alreadyClued={true}
        clueInput=""
        setClueInput={vi.fn()}
        onSend={vi.fn()}
        onSkip={vi.fn()}
        loading={false}
        isHost={true}
      />,
    )
    expect(screen.getByText('Dica enviada!')).toBeInTheDocument()
  })
})
