// @vitest-environment jsdom
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { qsmRoundMs, qsmRoundSteps } from '@/components/tv/quem-sabe-timing'
import { PhaseRoundReveal } from './phase-round-reveal'
import type { GameState } from '@/components/game/game-types'

function makeGame(overrides: Partial<GameState> = {}): GameState {
  return {
    id: 'g1',
    phase: 'roundReveal',
    modeId: 'quem-sabe-mais',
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
    currentQuestionText: null,
    currentQuestionUnit: null,
    qsmRoundCount: 3,
    qsmCurrentRoundIndex: 1,
    qsmPlayerCoins: { p1: 5, p2: 3 },
    qsmAnsweredPlayerIds: [],
    qsmBettedPlayerIds: [],
    qsmRevealOrder: ['p1', 'p2'],
    qsmRevealStep: 2,
    qsmCurrentRoundResult: {
      questionId: 'q1',
      questionText: 'Qual a altura?',
      unit: 'cm',
      playerResults: [
        { playerId: 'p1', guess: 180, qualified: true, place: 1, coins: 5 },
        { playerId: 'p2', guess: 200, qualified: false, place: null, coins: 0 },
      ],
      answer: 187,
      bets: null,
    },
    qsmRoundHistory: [],
    ...overrides,
  }
}

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })
const wait = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms) })

function show(game = makeGame(), { me = 'p1', isHost = true, resumed = false } = {}) {
  const onAdvance = vi.fn()
  const onSound = vi.fn()
  const { container } = render(<PhaseRoundReveal game={game} currentPlayerId={me} isHost={isHost} onAdvance={onAdvance} loading={false} onSound={onSound} resumed={resumed} />)
  return { container, onAdvance, sounds: () => onSound.mock.calls.map((c) => c[0]), cards: () => [...container.querySelectorAll('.clue')].map((c) => c.textContent) }
}

describe('PhaseRoundReveal (quem-sabe-mais)', () => {
  it('conta a história sozinha: palpites do menor pro maior, a resposta sobe, abre, e só então as moedas', async () => {
    const game = makeGame()
    const steps = qsmRoundSteps(game.qsmCurrentRoundResult!)
    const { container, sounds, cards, onAdvance } = show(game)
    expect(cards()).toEqual(['?', '?'])
    expect(screen.queryByRole('button')).toBeNull()
    await wait(steps[0])
    expect(cards()).toEqual([expect.stringContaining('180'), '?'])
    await wait(steps[1])
    expect(cards()[1]).toContain('200')
    for (const ms of steps.slice(2, -2)) { expect(container).not.toHaveTextContent('187'); expect(screen.queryByText('Estourou')).toBeNull(); await wait(ms) }
    expect(container.querySelector('.answer-card')).toHaveTextContent('Resposta certa187 cm')
    expect(screen.getByText('Estourou')).toBeInTheDocument()
    expect(screen.queryByText('+5')).toBeNull()
    await wait(steps.at(-2)!)
    expect(screen.getByText('+5')).toBeInTheDocument()
    expect(sounds()).toEqual(['vira', 'vira', 'sobe1', 'tambor', 'certa', 'queda', 'moedas'])
    fireEvent.click(screen.getByRole('button', { name: 'Próxima rodada' }))
    expect(onAdvance).toHaveBeenCalledTimes(1)
  })
  it('celular bloqueado no meio: na volta, já está no passo da mesa', async () => {
    const game = makeGame()
    show(game)
    // O relógio anda, mas os timers do celular ficaram parados.
    vi.setSystemTime(Date.now() + qsmRoundMs(game.qsmCurrentRoundResult!))
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')) })
    expect(screen.getByRole('button', { name: 'Próxima rodada' })).toBeInTheDocument()
  })
  it('TV que liga no meio da cena do celular não esconde nem repete', async () => {
    const game = makeGame()
    const view = (onTv: boolean) => <PhaseRoundReveal game={game} currentPlayerId="p1" isHost onAdvance={vi.fn()} loading={false} onTv={onTv} />
    const { rerender } = render(view(false))
    await wait(1500)
    rerender(view(true))
    expect(screen.queryByText('Olhe pra TV')).toBeNull()
    expect(screen.getByText('180')).toBeInTheDocument()
  })
  it('quem não é host só espera a próxima, e na última é o placar final', () => {
    show(makeGame(), { isHost: false, resumed: true })
    expect(screen.getByText('O host chama a próxima rodada')).toBeInTheDocument()
    expect(screen.queryByRole('button')).toBeNull()
    show(makeGame({ qsmCurrentRoundIndex: 2 }), { resumed: true })
    expect(screen.getByRole('button', { name: 'Ver placar final' })).toBeInTheDocument()
  })
  it('recarregou no meio: vai direto pro resultado, sem som', () => {
    const { sounds } = show(makeGame(), { resumed: true })
    expect(screen.getByText('Estourou')).toBeInTheDocument()
    expect(sounds()).toEqual([])
  })
  it('na final os palpites já estão na mesa, e as apostas esperam a resposta', async () => {
    const game = makeGame({ qsmCurrentRoundIndex: 2 })
    game.qsmCurrentRoundResult!.bets = [{ bettorId: 'p2', targetPlayerId: 'p1', amount: 2, correct: true }]
    const { cards } = show(game)
    expect(cards().join()).toMatch(/180.*200/)
    expect(screen.queryByText('Apostas')).toBeNull()
    for (const ms of qsmRoundSteps(game.qsmCurrentRoundResult!)) await wait(ms)
    expect(screen.getByText('Apostas')).toBeInTheDocument()
    expect(qsmRoundMs(game.qsmCurrentRoundResult!)).toBeGreaterThan(0)
  })
  it('regra de mais perto e mais longe: sem "Estourou", e quem perde aparece', () => {
    const game = makeGame()
    game.qsmCurrentRoundResult!.playerResults = [{ playerId: 'p1', guess: 180, qualified: true, place: null, coins: 1 }, { playerId: 'p2', guess: 300, qualified: true, place: null, coins: -1 }]
    show(game, { resumed: true })
    expect(screen.queryByText('Estourou')).toBeNull()
    expect(screen.getByText('+1')).toBeInTheDocument()
    expect(screen.getByText('-1')).toBeInTheDocument()
  })
  it('no fim, quem pontuou vem antes de quem estourou, e a própria pessoa é "Você"', () => {
    const { cards } = show(makeGame({ qsmRevealOrder: ['p2', 'p1'] }), { me: 'p2', resumed: true })
    expect(cards()[0]).toContain('Ana')
    expect(cards()[1]).toContain('Você')
  })
  it('ninguém mandou palpite: abre a resposta mesmo assim', async () => {
    const game = makeGame()
    game.qsmCurrentRoundResult!.playerResults = ['p1', 'p2'].map((playerId) => ({ playerId, guess: null, qualified: false, place: null, coins: 0 }))
    show(game)
    for (const ms of qsmRoundSteps(game.qsmCurrentRoundResult!)) await wait(ms)
    expect(screen.getAllByText('Sem palpite')).toHaveLength(2)
    expect(screen.getByText('187')).toBeInTheDocument()
  })
  it('partida que estava no meio da revelação antiga: o host abre o resto', () => {
    const game = makeGame({ qsmRevealStep: 1 })
    game.qsmCurrentRoundResult!.answer = null
    const { onAdvance } = show(game)
    fireEvent.click(screen.getByRole('button', { name: 'Abrir os palpites' }))
    expect(onAdvance).toHaveBeenCalledTimes(1)
  })
})
