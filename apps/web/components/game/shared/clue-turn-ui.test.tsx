// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ClueList, TurnReel } from './clue-turn-ui'
import type { GameState, Player, Clue } from '@/components/game/game-types'

const players: Player[] = [
  { id: 'p1', nick: 'Ana', color: '#111', isHost: true, connected: true },
  { id: 'p2', nick: 'Bia', color: '#222', isHost: false, connected: true },
]

const clues: Clue[] = [
  { playerId: 'p1', nick: 'Ana', text: 'praia', order: 0 },
  { playerId: 'p2', nick: 'Bia', text: '', order: 1 },
]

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
    players,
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

describe('ClueList', () => {
  afterEach(() => vi.useRealTimers())

  it('não renderiza nada quando não há dicas', () => {
    const { container } = render(<ClueList clues={[]} players={players} />)
    expect(container.firstChild).toBeNull()
  })

  it('lista as dicas com o nick de cada jogador, e mostra "pulou" para texto vazio', () => {
    render(<ClueList clues={clues} players={players} />)
    expect(screen.getByText('praia')).toBeInTheDocument()
    expect(screen.getByText('pulou')).toBeInTheDocument()
    expect(screen.getByText('Dicas até agora')).toBeInTheDocument()
  })

  it('agrupa por rodada quando há perguntas (modo word-hint)', () => {
    render(
      <ClueList
        clues={clues}
        players={players}
        questions={['Pergunta 1']}
        uniquePlayerCount={2}
      />,
    )
    expect(screen.getByText('Pergunta 1')).toBeInTheDocument()
    expect(screen.getByText('praia')).toBeInTheDocument()
  })
})

describe('TurnReel', () => {
  it('mostra quem está na vez', () => {
    render(<TurnReel game={makeGame()} isHost={true} onTimeout={vi.fn()} />)
    expect(screen.getAllByText('Ana').length).toBeGreaterThan(0)
    expect(screen.getByText(/Vez de/)).toBeInTheDocument()
  })

  it('mostra o número da rodada quando há mais de uma rodada no turnOrder', () => {
    render(
      <TurnReel
        game={makeGame({ turnOrder: ['p1', 'p2', 'p1', 'p2'] })}
        isHost={true}
        onTimeout={vi.fn()}
      />,
    )
    expect(screen.getByText('Rodada 1 de 2')).toBeInTheDocument()
  })

  it('dispara onTimeout uma vez quando o timer do turno esgota (host)', () => {
    vi.useFakeTimers()
    const now = Date.now()
    vi.setSystemTime(now)
    const onTimeout = vi.fn()
    render(
      <TurnReel
        game={makeGame({ turnExpiresAt: now + 200, answerTimeSec: 1 })}
        isHost={true}
        onTimeout={onTimeout}
      />,
    )
    vi.advanceTimersByTime(1000)
    expect(onTimeout).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(1000)
    expect(onTimeout).toHaveBeenCalledTimes(1)
  })

  it('não dispara onTimeout quando não é host', () => {
    vi.useFakeTimers()
    const now = Date.now()
    vi.setSystemTime(now)
    const onTimeout = vi.fn()
    render(
      <TurnReel
        game={makeGame({ turnExpiresAt: now + 200, answerTimeSec: 1 })}
        isHost={false}
        onTimeout={onTimeout}
      />,
    )
    vi.advanceTimersByTime(1000)
    expect(onTimeout).not.toHaveBeenCalled()
  })
})
