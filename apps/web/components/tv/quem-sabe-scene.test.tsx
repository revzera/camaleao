// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import type { GameState } from '@/components/game/game-types'
import { PhaseBetting } from '@/components/game/modes/quem-sabe-mais/phase-betting'
import { PhaseGuessing } from '@/components/game/modes/quem-sabe-mais/phase-guessing'
import { PhaseRoundReveal } from '@/components/game/modes/quem-sabe-mais/phase-round-reveal'
import { rankRound, rankRoundClosestFarthest } from '@/lib/game/modes/quem-sabe-mais'
import { RULER_W, rulerOf } from './quem-sabe-ruler'
import { TvQuemSabe } from './quem-sabe-scene'
import { betsFit, matWidth } from './quem-sabe-bets'
import { BETS_STEPS, QSM_END_MS, dropOrder, passesOf, qsmMoment, qsmRoundMs, qsmRoundSteps, type QsmResult } from './quem-sabe-timing'

vi.mock('canvas-confetti', () => ({ default: vi.fn() }))

const players = ['Ana', 'Bia', 'Caio'].map((nick, i) => ({ id: `p${i}`, nick, color: '#3A47A6', isHost: i === 0, connected: true }))
const ids = players.map((p) => p.id)
const wait = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms) })

/** O texto sem a letra do rosto. */
const textOf = (el: Element) => {
  const copy = el.cloneNode(true) as Element
  copy.querySelectorAll('.tv-medal').forEach((m) => m.remove())
  return copy.textContent
}

const GUESSES = { p0: 80, p1: 95, p2: 777 }
/** O que o servidor manda quando o último palpite chega. */
function reveal({ guesses = GUESSES as Record<string, number>, answer = 100, closest = false, bets = null as QsmResult['bets'] } = {}) {
  return game({
    phase: 'roundReveal', qsmRevealOrder: ids, qsmRevealStep: ids.length, qsmScoringMode: closest ? 'closest-farthest' : 'coins',
    qsmCurrentRoundResult: { questionId: 'q', questionText: 'Quantos ossos?', unit: 'ossos', answer, bets, playerResults: (closest ? rankRoundClosestFarthest : rankRound)(ids, guesses, answer) },
  })
}
const game = (state: Partial<GameState>) => ({
  id: 'g', modeId: 'quem-sabe-mais', phase: 'answering', players, turnExpiresAt: null, currentQuestionText: 'Quantos ossos?', currentQuestionUnit: 'ossos',
  qsmRoundCount: 3, qsmCurrentRoundIndex: 0, qsmPlayerCoins: { p0: 5, p1: 9, p2: 0 }, qsmAnsweredPlayerIds: [], qsmBettedPlayerIds: [], qsmScoringMode: 'coins',
  ...state,
}) as unknown as GameState

function show(state: GameState, resumed = false) {
  const onSound = vi.fn()
  const { rerender, container } = render(<TvQuemSabe game={state} resumed={resumed} onSound={onSound} />)
  return {
    container,
    sounds: () => onSound.mock.calls.map((c) => c[0]),
    update: (s: GameState, r = false) => rerender(<TvQuemSabe game={s} resumed={r} onSound={onSound} />),
    onRuler: () => [...container.querySelectorAll<HTMLElement>('.qsm-p')].sort((a, b) => parseFloat(a.style.left) - parseFloat(b.style.left)).map(textOf),
  }
}

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

describe('régua', () => {
  it('é por ordem: distantes e iguais nunca se sobrepõem, de 1 a 20 pessoas', () => {
    for (let n = 1; n <= 20; n++) {
      const marks = Array.from({ length: n }, (_, i) => ({ id: `${i}`, guess: i % 3 ? 7 : 10 ** (i % 7) }))
      for (const answer of [null, 0, 7, 1e9]) {
        const { spots, room, answerX } = rulerOf(marks, n, answer)
        for (const below of [true, false]) {
          const xs = Object.values(spots).filter((s) => s.below === below).map((s) => s.x).sort((a, b) => a - b)
          xs.slice(1).forEach((x, i) => expect(x - xs[i]).toBeGreaterThanOrEqual(room - 0.01))
          if (xs.length) {
            expect(xs[0]).toBeGreaterThanOrEqual(room / 2 - 0.01)
            expect(xs.at(-1)).toBeLessThanOrEqual(RULER_W - room / 2 + 0.01)
          }
        }
        if (answer === null) continue
        const exact = marks.filter((m) => m.guess === answer).map((m) => spots[m.id].x)
        for (const m of marks.filter((o) => o.guess !== answer)) expect(spots[m.id].x < answerX!).toBe(m.guess < answer)
        // Acertou em cheio: a resposta para em quem acertou, sem abrir lugar.
        if (exact.length) expect(answerX).toBeCloseTo((Math.min(...exact) + Math.max(...exact)) / 2)
      }
    }
  })
  it('a resposta passa uma vez só por palpites iguais', () => {
    expect(passesOf(reveal({ guesses: { p0: 5, p1: 5, p2: 100 } }).qsmCurrentRoundResult!)).toBe(2)
    expect(passesOf(reveal({ answer: 1 }).qsmCurrentRoundResult!)).toBe(0)
  })
})

describe('palpite e aposta na TV', () => {
  it('marca quem já respondeu e diz quem falta, sem palpite nenhum', () => {
    const { sounds, update } = show(game({ qsmAnsweredPlayerIds: ['p0'] }))
    expect(screen.getByRole('heading')).toHaveTextContent('Quantos ossos?')
    expect(screen.getAllByTitle('Já respondeu')).toHaveLength(1)
    expect(screen.getByText('Falta Bia e Caio responder')).toBeInTheDocument()
    update(game({ qsmAnsweredPlayerIds: ['p0', 'p1'] }))
    expect(sounds()).toEqual(['pergunta', 'trava'])
  })
  it('conta o tempo', async () => {
    show(game({ turnExpiresAt: Date.now() + 30_000 }))
    await wait(1000)
    expect(screen.getByRole('timer')).toHaveTextContent('29')
  })
  it('na aposta, a régua já tem os palpites em ordem', () => {
    const { onRuler } = show(game({ phase: 'betting', qsmCurrentRoundGuesses: { p0: 90, p2: 3 }, qsmBettedPlayerIds: ['p0'] }))
    expect(onRuler()).toEqual(['Caio3', 'Ana90'])
    expect(screen.getAllByTitle('Já apostou')).toHaveLength(1)
  })
})

describe('pilha de fichas na aposta', () => {
  const betting = (done: string[]) => game({ phase: 'betting', qsmCurrentRoundGuesses: { p0: 90, p1: 5, p2: 3 }, qsmBettedPlayerIds: done })
  const chips = (c: HTMLElement) => [...c.querySelectorAll('.qsm-chip')].map((x) => [x.getAttribute('title'), x.classList.contains('is-thrown')])
  it('cada aposta joga uma ficha, na ordem em que chegou, e o resto fica vazio', () => {
    const { container, update } = show(betting(['p2']), true)
    expect(chips(container)).toEqual([['Caio apostou', false]])
    expect(container.querySelectorAll('.qsm-chip-spot')).toHaveLength(2)
    update(betting(['p0', 'p2']))
    expect(chips(container)).toEqual([['Caio apostou', false], ['Ana apostou', true]])
  })
})

describe('revelação na TV', () => {
  it('ninguém passou, ou no modo de mais perto: a régua fica inteira', () => {
    expect(show(reveal({ guesses: { p0: 1, p1: 2, p2: 3 } }), true).container.querySelector('.qsm-rubble')).toBeNull()
    expect(show(reveal({ closest: true }), true).container.querySelector('.qsm-rubble')).toBeNull()
  })
  it('os palpites pousam sozinhos, do menor pro maior, sem entregar quem passou', async () => {
    const state = reveal({ guesses: { p0: 95, p1: 777, p2: 80 } })
    const steps = qsmRoundSteps(state.qsmCurrentRoundResult!)
    const { onRuler, container } = show(state)
    expect(onRuler()).toEqual([])
    const seen = [['Caio80'], ['Caio80', 'Ana95'], ['Caio80', 'Ana95', 'Bia777']]
    for (const [k, now] of seen.entries()) {
      await wait(steps[k])
      expect(onRuler()).toEqual(now)
      expect(container.querySelector('.is-out, .is-best, .qsm-answer, .qsm-prize')).toBeNull()
    }
  })
  it('a revelação inteira cabe em 20 segundos, com 20 pessoas', () => {
    const people = Array.from({ length: 20 }, (_, i) => `x${i}`)
    const playerResults = rankRound(people, Object.fromEntries(people.map((id, i) => [id, i * 3])), 1000)
    const result = { ...reveal().qsmCurrentRoundResult!, answer: 1000, playerResults }
    expect(qsmRoundMs(result)).toBeLessThan(20_000)
    expect(qsmMoment(result, 5).landed.size).toBe(5)
    expect(dropOrder(result)[0]).toBe('x0')
  })
  it('a resposta anda, para, quem passou cai e só então saem as moedas, no tempo que o celular espera', async () => {
    const state = reveal()
    const steps = qsmRoundSteps(state.qsmCurrentRoundResult!)
    const { container, sounds } = show(state)
    expect(container).not.toHaveTextContent('100')
    for (const ms of steps.slice(0, -2)) { expect(container.querySelector('.is-out')).toBeNull(); expect(container).not.toHaveTextContent('100'); await wait(ms) }
    expect(container.querySelector('.qsm-answer')).toHaveTextContent('100')
    expect(container.querySelector('.is-out')).toHaveTextContent('Caio')
    // A régua quebra na resposta, e quem passou cai.
    expect(container.querySelector('.qsm-p.is-fallen')).toHaveTextContent('Caio')
    expect(container.querySelectorAll('.qsm-rubble').length).toBeGreaterThan(0)
    expect(container.querySelector('.qsm-prize')).toBeNull()
    await wait(steps.at(-2)!)
    expect(screen.getByText('Bia chegou mais perto')).toBeInTheDocument()
    expect(container.querySelector('.is-best')).toHaveTextContent('Bia')
    expect([...container.querySelectorAll('.qsm-prize')].map(textOf)).toEqual(['2º +3 ', '1º +5 '])
    expect(sounds()).toEqual(['vira', 'vira', 'vira', 'sobe1', 'sobe2', 'tambor', 'certa', 'queda', 'moedas'])
    expect(qsmRoundMs(state.qsmCurrentRoundResult!)).toBeGreaterThan(steps.reduce((a, b) => a + b, 0))
  })
  it.each([
    ['Todo mundo passou!', { answer: 1 }],
    ['Ninguém mandou palpite', { guesses: {} }],
    ['Na mosca! Ana acertou', { answer: 80 }],
    ['Todo mundo empatou', { guesses: { p0: 90, p1: 110, p2: 110 }, closest: true }],
  ])('%s', (text, options) => {
    const { sounds } = show(reveal(options), true)
    expect(screen.getByText(text)).toBeInTheDocument()
    expect(sounds()).toEqual([])
  })
  it('no mais perto e mais longe ninguém cai, e o mais longe perde', () => {
    const { container } = show(reveal({ closest: true }), true)
    expect(container.querySelector('.is-out')).toBeNull()
    expect(container.querySelector('.is-worst')).toHaveTextContent('Longe −1')
  })
  it('quem não mandou número aparece pelo nome', () => {
    show(reveal({ guesses: { p0: 80 } }), true)
    expect(screen.getByText('Sem palpite: Bia, Caio')).toBeInTheDocument()
  })
  it('TV que abriu no meio, ou depois das apostas, não pousa ninguém de novo', () => {
    expect(show(reveal(), true).container.querySelector('.is-landing')).toBeNull()
    const { onRuler, container } = show(reveal({ bets: [] }))
    expect(onRuler()).toEqual(['Ana80', 'Bia95', 'Caio777'])
    expect(container.querySelector('.is-landing')).toBeNull()
  })
  it('acerto exato: a festa é no rosto de quem acertou, e só dela', async () => {
    const state = reveal({ answer: 95 })
    const { container } = show(state)
    for (const ms of qsmRoundSteps(state.qsmCurrentRoundResult!).slice(0, -2)) { expect(container.querySelector('.burst')).toBeNull(); await wait(ms) }
    expect(container.querySelectorAll('.burst')).toHaveLength(1)
    expect(container.querySelector('.qsm-p.is-nailed .burst')).toBeInTheDocument()
    expect(container.querySelector('.qsm-p.is-nailed')).toHaveTextContent('Bia')
  })
  it('na final, as apostas vêm depois das moedas, e a mesa só entrega o resultado no fim', async () => {
    const bets = [{ bettorId: 'p0', targetPlayerId: 'p1', amount: 4, correct: true }, { bettorId: 'p2', targetPlayerId: 'p2', amount: 2, correct: false }, { bettorId: 'p1', targetPlayerId: 'p1', amount: 0, correct: true }]
    const state = reveal({ bets })
    const { container } = show(state)
    const steps = qsmRoundSteps(state.qsmCurrentRoundResult!)
    for (const ms of steps.slice(0, -1)) { expect(screen.queryByText('Hora das apostas')).toBeNull(); await wait(ms) }
    // Primeiro as moedas de cada um em cima do palpite. Ninguém ganhou nem perdeu ainda.
    const mats = () => [...container.querySelectorAll('.qsm-mat')].map((m) => [textOf(m.querySelector('.qsm-mat-on')!), [...m.querySelectorAll('.qsm-mat-bets li')].map(textOf)])
    const piles = (mat: string) => [...container.querySelectorAll(`${mat} .qsm-stack`)].map((s) => s.getAttribute('data-coins'))
    expect(mats()).toEqual([['Bia95', ['Ana4']], ['Caio777', ['Caio2']]])
    expect(piles('.qsm-mat')).toEqual(['4', '2'])
    expect(container.querySelector('.is-right, .is-wrong')).toBeNull()
    expect(screen.getByText('Não arriscou:').parentElement).toHaveTextContent('Bia')
    await wait(BETS_STEPS[0])
    expect(screen.getByText('Ana dobrou a aposta!')).toBeInTheDocument()
    expect(mats()).toEqual([['Bia95', ['Ana+4']], ['Caio777', ['Caio−2']]])
    expect(piles('.is-right')).toEqual(['4', '4'])
    expect(BETS_STEPS[0]).toBeLessThan(steps.at(-1)!)
  })
  it('a mesa das apostas cabe de 1 a 20 apostas, juntas ou espalhadas', () => {
    for (let n = 1; n <= 20; n++) {
      for (const counts of [[n], Array<number>(n).fill(1), [Math.ceil(n / 2), ...Array<number>(Math.floor(n / 2)).fill(1)]]) {
        const { cell, lines } = betsFit(counts, 1184, 476)
        expect(cell).toBeGreaterThanOrEqual(76)
        for (const c of counts) expect(matWidth(c, cell, lines)).toBeLessThanOrEqual(1184)
      }
    }
  })
  it('mais moedas do que a pilha aguenta: o número diz quantas', () => {
    const { container } = show(reveal({ bets: [{ bettorId: 'p0', targetPlayerId: 'p1', amount: 23, correct: true }] }), true)
    expect(container.querySelector('.qsm-stack')).toHaveAttribute('data-coins', '10')
    expect(container.querySelector('.qsm-mat-bets')).toHaveTextContent('+23')
  })
})

describe('fim na TV', () => {
  it('segura o placar até a coroa', async () => {
    const { container } = show(game({ phase: 'reveal', result: { winner: 'players', winnerPlayerIds: ['p1'] } as never }))
    expect(container).not.toHaveTextContent('Bia')
    for (let i = 0; i < 3; i++) await wait(1700)
    expect(screen.getByText('Bia sabe mais!')).toBeInTheDocument()
    expect([...container.querySelectorAll('.tv-ranking li')].map(textOf)).toEqual(['Bia9', 'Ana5', 'Caio0'])
    // Quem fez zero não sobe no pódio.
    expect(container.querySelector('.qsm-step.is-3')).not.toHaveTextContent('Caio')
    expect(QSM_END_MS).toBeGreaterThan(3900)
  })
  it('empate não coroa ninguém', () => {
    const { container } = show(game({ phase: 'reveal', qsmPlayerCoins: { p0: 5, p1: 5, p2: 0 }, result: { winner: 'draw' } as never }), true)
    expect(screen.getByText('Empate!')).toBeInTheDocument()
    expect(screen.getByText('5 moedas pra cada')).toBeInTheDocument()
    expect(container.querySelector('.qsm-crown')).toBeNull()
  })
})

describe('celular com a TV ligada', () => {
  const card = (state: GameState, isHost: boolean, onTv = true) => <PhaseRoundReveal game={state} isHost={isHost} onAdvance={vi.fn()} loading={false} onTv={onTv} />

  it('com a TV contando, ninguém tem botão nem vê número', () => {
    const { container } = render(card(reveal(), true))
    expect(screen.getByText('Olhe pra TV')).toBeInTheDocument()
    expect(screen.queryByRole('button')).toBeNull()
    expect(container).not.toHaveTextContent('80')
  })
  it('espera a TV revelar e devolve o botão ao host', async () => {
    const state = reveal()
    render(card(state, true))
    expect(screen.queryByText('Estourou')).toBeNull()
    await wait(qsmRoundMs(state.qsmCurrentRoundResult!))
    expect(screen.getByText('Estourou')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Próxima rodada' })).toBeInTheDocument()
  })
  it('se a TV cair, mostra na hora, e a volta dela não esconde de novo', async () => {
    const { rerender } = render(card(reveal(), true))
    rerender(card(reveal(), true, false))
    expect(screen.getByText('Estourou')).toBeInTheDocument()
    await wait(20_000)
    rerender(card(reveal(), true))
    expect(screen.getByText('Estourou')).toBeInTheDocument()
  })
  it('depois de mandar o palpite ou a aposta, olha pra TV, e o host ainda pula quem faltou', () => {
    const shared = { currentPlayerId: 'p0', onSend: vi.fn(), loading: false, isHost: true, onSkipPending: vi.fn(), onTv: true }
    const { unmount } = render(<PhaseGuessing game={game({ qsmAnsweredPlayerIds: ['p0'] })} guessInput="" setGuessInput={vi.fn()} {...shared} />)
    expect(screen.getByText('Olhe pra TV')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Pular quem faltou/ })).toBeInTheDocument()
    unmount()
    render(<PhaseBetting game={game({ phase: 'betting', qsmBettedPlayerIds: ['p0'] })} {...shared} />)
    expect(screen.getByText('Olhe pra TV')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Pular quem faltou/ })).toBeInTheDocument()
  })
})
