// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PhaseRoundReveal } from './phase-round-reveal'
import type { GameState } from '@/components/game/game-types'

function makeGame(overrides: Partial<GameState> = {}): GameState {
  return {
    id: 'g1',
    phase: 'roundReveal',
    modeId: 'who-knows-you',
    turnOrder: [],
    currentTurnPlayerId: null,
    top10Title: null,
    currentClueQuestion: null,
    clueRoundQuestions: null,
    clues: [],
    voteCount: 0,
    votedPlayerIds: [],
    eligibleVoters: 0,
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
    teams: {
      'team-1': [{ playerId: 'p1', nick: 'Ana', color: '#111' }],
      'team-2': [{ playerId: 'p2', nick: 'Bia', color: '#222' }],
    },
    teamNames: null,
    teamScores: { 'team-1': 3, 'team-2': 1 },
    currentRound: 1,
    roundCount: 3,
    currentQuestion: null,
    answeredPlayerIds: [],
    revealOrder: ['team-1', 'team-2'],
    revealStep: 0,
    currentRoundResult: {
      questionId: 'q1',
      type: 'free',
      text: 'Qual sua comida favorita?',
      teamResults: [
        { teamId: 'team-1', questionText: 'Qual sua comida favorita?', matchCount: 1, pointsAwarded: 1, playerAnswers: [{ playerId: 'p1', nick: 'Ana', value: 'Pizza' }] },
        { teamId: 'team-2', questionText: 'Qual sua comida favorita?', matchCount: null, pointsAwarded: null, playerAnswers: null },
      ],
    },
    roundHistory: null,
    departedPlayerIds: [],
    ...overrides,
  }
}

describe('PhaseRoundReveal', () => {
  it('mostra time já revelado e time ainda oculto', () => {
    render(<PhaseRoundReveal game={makeGame()} isHost={true} onAdvance={vi.fn()} loading={false} />)
    expect(screen.getByText('Pizza')).toBeInTheDocument()
    expect(screen.getByText('Aguardando revelação...')).toBeInTheDocument()
  })

  it('host vê botão pra revelar o próximo time', async () => {
    const onAdvance = vi.fn()
    render(<PhaseRoundReveal game={makeGame()} isHost={true} onAdvance={onAdvance} loading={false} />)
    const btn = screen.getByRole('button', { name: /Revelar Time 1/ })
    await userEvent.click(btn)
    expect(onAdvance).toHaveBeenCalledTimes(1)
  })

  it('não-host vê mensagem de espera', () => {
    render(<PhaseRoundReveal game={makeGame()} isHost={false} onAdvance={vi.fn()} loading={false} />)
    expect(screen.getByText('Esperando o host revelar')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('mostra "Ver placar final" quando é a última rodada e todos times revelados', () => {
    render(
      <PhaseRoundReveal
        game={makeGame({ revealStep: 2, currentRound: 3, roundCount: 3 })}
        isHost={true}
        onAdvance={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByRole('button', { name: /Ver placar final/ })).toBeInTheDocument()
  })

  it('mostra "Próxima rodada" quando todos times revelados mas não é a última rodada', () => {
    render(
      <PhaseRoundReveal
        game={makeGame({ revealStep: 2, currentRound: 1, roundCount: 3 })}
        isHost={true}
        onAdvance={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByRole('button', { name: /Próxima rodada/ })).toBeInTheDocument()
  })

  it('sem TV: as iguais batem com Bro!, e só então vêm o "+5", o placar, o som e a vibrada', async () => {
    vi.useFakeTimers()
    const vibrate = vi.fn()
    Object.assign(navigator, { vibrate })
    const onSound = vi.fn()
    const wait = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms) })
    const members = ['Ana', 'Bia', 'Caio', 'Duda', 'Edu'].map((nick, i) => ({ playerId: `p${i + 1}`, nick, color: '#111' }))
    const values = ['Pizza', 'Sushi', 'pizza', 'Sushi', 'Pizza']
    const game = makeGame({
      teams: { 'team-1': members, 'team-2': [] }, teamScores: { 'team-1': 5, 'team-2': 0 }, revealOrder: ['team-1', 'team-2'], revealStep: 1,
      currentRoundResult: {
        questionId: 'q1', type: 'free', text: 'Comida?',
        teamResults: [{ teamId: 'team-1', questionText: 'Comida?', matchCount: 3, matchedIds: ['p1', 'p3', 'p5'], pointsAwarded: 5, playerAnswers: members.map((m, i) => ({ playerId: m.playerId, nick: m.nick, value: values[i] })) }],
      },
    })
    const { container } = render(<PhaseRoundReveal game={game} currentPlayerId="p3" isHost={false} onAdvance={vi.fn()} loading={false} onSound={onSound} />)
    const score = () => container.querySelector('.team-scores strong')
    expect(score()).toHaveTextContent('5')
    expect(container.querySelector('.brx-bro, .burst')).toBeNull()
    expect(container.querySelector('.team-points')).toHaveClass('is-waiting')
    await wait(5 * 180 + 350)
    expect([...container.querySelectorAll('.brx-bro')].map((c) => c.getAttribute('data-id'))).toEqual(['p1', 'p3', 'p5'])
    expect(container.querySelectorAll('.brx-near')).toHaveLength(2)
    expect(container.querySelector('.burst')).toHaveTextContent('Bro!')
    expect(score()).toHaveTextContent('5')
    expect(onSound).not.toHaveBeenCalled()
    await wait(620)
    expect(onSound.mock.calls).toEqual([['bro']])
    expect(vibrate).toHaveBeenCalledTimes(1)
    await wait(280)
    expect(score()).toHaveTextContent('10')
    expect(container.querySelector('.team-points')).not.toHaveClass('is-waiting')
    expect(screen.getByText('Só vale o maior grupo do time')).toBeInTheDocument()
    expect(screen.getByText('Você')).toBeInTheDocument()
    vi.useRealTimers()
  })
})
