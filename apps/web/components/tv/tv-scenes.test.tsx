// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import type { GameState } from '@/components/game/game-types'
import { TV_SCENE_MODES, oncaRoundMs, pistasBoardMs } from '@/components/game/tv-timing'
import { TvHold } from '@/components/game/tv-watch'
import { OncaRevealView } from '@/components/game/modes/amigo-da-onca/reveal-view'
import { TV_SCENES } from './scenes'
import { sideFit } from './pistas-scene'

vi.mock('canvas-confetti', () => ({ default: vi.fn() }))

const players = ['Ana', 'Bia', 'Caio'].map((nick, i) => ({ id: `p${i}`, nick, color: '#3A47A6', isHost: i === 0, connected: true }))
const ids = players.map((p) => p.id)
const wait = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms) })

const round = { cardId: 'x', text: 'Quem some?', theme: 'caos', votes: { p0: 'p1', p1: 'p1', p2: 'p0' }, shares: { p1: 2 } }
const onca = {
  goal: 5, scores: { p0: 0, p1: 2, p2: 0 }, activePlayerIds: ids, roundNumber: 1, ballot: '0', readerId: null,
  card: { text: 'Quem some?', theme: 'caos' }, votedPlayerIds: ['p0'], revoteCandidates: null, lastRound: null, hasWinner: false,
}
const pistas = {
  guessRule: 'vez', judge: 'mediador', powersOn: true, typing: false, goal: 30, moment: '1', cardNumber: 1, theme: 'comida',
  clues: [{ spot: 6, text: 'Visto casaco amarelo.' }], answer: null, activePlayerIds: ids, mediatorId: 'p0', pickerId: 'p1',
  guessesLeft: { p1: 1 }, guesses: [], frozenIds: [], freezeNextIds: [], doubledIds: [], usedPowerIds: [], swapped: false,
  powerLog: [] as { playerId: string; power: string; targetId: string | null }[],
  handCounts: {}, markedId: null, contest: null, outcome: null, voided: null, scores: { p0: 0, p1: 0, p2: 0 }, hasWinner: false,
}
const outcome = {
  cardNumber: 1, theme: 'comida', answer: 'Banana', opened: 1, winnerId: 'p1', points: 4, doubled: false,
  mediatorId: 'p0', mediatorPoints: 1, contestLostBy: null, before: { p0: 0, p1: 0, p2: 0 },
}

function show(modeId: string, state: Record<string, unknown>, resumed = false) {
  const Scene = TV_SCENES[modeId]
  const onSound = vi.fn()
  const el = (s: Record<string, unknown>) => <Scene game={{ id: 'g', modeId, players, turnExpiresAt: null, ...s } as unknown as GameState} resumed={resumed} onSound={onSound} />
  const { rerender, container } = render(el(state))
  return { sounds: () => onSound.mock.calls.map((c) => c[0]), update: (s: Record<string, unknown>) => rerender(el(s)), container }
}

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

it('os modos que viram controle no celular são os que têm cena', () => {
  expect(Object.keys(TV_SCENES).sort()).toEqual([...TV_SCENE_MODES].sort())
})

it('placar do Pistas: quanto mais gente, menos chutes, e ninguém fica de fora', () => {
  expect(sideFit(4, 4, false)).toEqual({ many: false, guesses: 4 })
  expect(sideFit(8, 0, false)).toEqual({ many: false, guesses: 0 })
  expect(sideFit(8, 2, false)).toEqual({ many: true, guesses: 2 })
  expect(sideFit(20, 4, false)).toEqual({ many: true, guesses: 1 })
  expect(sideFit(20, 4, true).guesses).toBe(0)
})

it('todo rosto na TV vem com a cor da pessoa', () => {
  const { container } = show('amigo-da-onca', { phase: 'cardVoting', onca })
  const medals = [...container.querySelectorAll<HTMLElement>('.tv-medal')]
  expect(medals).toHaveLength(3)
  expect(medals.every((m) => m.style.getPropertyValue('--who') === '#3A47A6')).toBe(true)
})

describe('Amigo da Onça na TV', () => {
  it('na votação mostra quem já votou', () => {
    const { sounds } = show('amigo-da-onca', { phase: 'cardVoting', onca })
    expect(screen.getByText('1 de 3 votaram')).toBeInTheDocument()
    expect(screen.getAllByTitle('Já votou')).toHaveLength(1)
    expect(sounds()).toEqual(['carta'])
  })
  it('com leitor, a carta fica só com ele', () => {
    show('amigo-da-onca', { phase: 'cardVoting', onca: { ...onca, card: null, readerId: 'p2' } })
    expect(screen.getByRole('heading')).toHaveTextContent('Caio lê a carta em voz alta')
  })
  it('suspense, a pessoa pula na carta, depois quem votou em quem, no tempo que o celular espera', async () => {
    const { sounds, container } = show('amigo-da-onca', { phase: 'roundReveal', onca: { ...onca, lastRound: round } })
    const groups = () => [...container.querySelectorAll('.tv-votes li')].map((li) => li.textContent)
    expect(screen.getByText('E a carta vai pra...')).toBeInTheDocument()
    expect(container.querySelector('.is-winner')).toBeNull()
    await wait(2000)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Bia levou a carta')
    expect(container.querySelector('.is-winner')).toHaveTextContent('Bia')
    expect(groups()).toEqual([])
    await wait(1900)
    expect(groups()).toHaveLength(1)
    expect(groups()[0]).toMatch(/2 votos em Bia.*Ana.*Bia.*\(em si\)/)
    await wait(1100)
    expect(groups()[1]).toMatch(/1 voto em Ana.*Caio/)
    await wait(1100)
    expect(sounds()).toEqual(['suspense', 'leva', 'fantasia', 'aberto', 'aberto'])
    expect(oncaRoundMs(round as never)).toBeGreaterThanOrEqual(2000 + 1900 + 2 * 1100)
  })
  it('com revota, a lista é dos votos que decidiram a carta', () => {
    const tied = { ...round, votes: { p0: 'p0', p1: 'p1', p2: 'p2' }, revote: { p0: 'p1', p1: 'p1', p2: 'p1' } }
    const { container } = show('amigo-da-onca', { phase: 'roundReveal', onca: { ...onca, lastRound: tied } }, true)
    expect(screen.getByText(/^Empate com 1 voto: .* Na revota, Ana e Caio ficaram de fora\.$/)).toBeInTheDocument()
    expect(container.querySelectorAll('.tv-votes li')).toHaveLength(1)
    expect(container.querySelector('.tv-votes li')).toHaveTextContent('3 votos em Bia')
  })
  it('quem leva se veste do tema da carta', async () => {
    const { container } = show('amigo-da-onca', { phase: 'roundReveal', onca: { ...onca, lastRound: round } })
    expect(container.querySelector('.onca-costume')).toBeNull()
    await wait(2000)
    expect(container.querySelectorAll('.onca-costume')).toHaveLength(1)
    expect(container.querySelector('.is-winner .onca-costume')).toHaveAttribute('data-theme', 'caos')
    expect(container.querySelector('.onca-swipe')).toBeNull()
  })
  it('votação unânime: depois da lista vem a patada, e o celular espera por ela', async () => {
    const all = { ...round, votes: { p0: 'p1', p1: 'p1', p2: 'p1' } }
    const { sounds, container } = show('amigo-da-onca', { phase: 'roundReveal', onca: { ...onca, lastRound: all } })
    for (const ms of [2000, 1900]) await wait(ms)
    expect(container.querySelectorAll('.tv-votes li')).toHaveLength(1)
    expect(screen.queryByText('Unanimidade!')).toBeNull()
    await wait(1100)
    expect(screen.getByText('Unanimidade!')).toBeInTheDocument()
    expect(container.querySelector('.onca-paw')).not.toBeNull()
    await wait(300)
    expect(sounds()).toEqual(['suspense', 'leva', 'fantasia', 'aberto', 'patada'])
    expect(oncaRoundMs(all as never)).toBe(2000 + 1900 + 1100 + 1500 + 900)
  })
  it('na volta, a votação unânime mostra só a marca', () => {
    const all = { ...round, votes: { p0: 'p1', p1: 'p1', p2: 'p1' } }
    const { sounds, container } = show('amigo-da-onca', { phase: 'roundReveal', onca: { ...onca, lastRound: all } }, true)
    expect(screen.getByText('Unanimidade!')).toBeInTheDocument()
    expect(container.querySelector('.onca-paw')).toBeNull()
    expect(sounds()).toEqual([])
  })
  it('TV que voltou no meio mostra o final, sem animação nem som', () => {
    const { sounds, container } = show('amigo-da-onca', { phase: 'roundReveal', onca: { ...onca, lastRound: round } }, true)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Bia levou a carta')
    expect(container.querySelectorAll('.tv-votes li')).toHaveLength(2)
    expect(sounds()).toEqual([])
  })
})

describe('fim do Amigo da Onça: as cartas com as frases', () => {
  const cards = [
    { text: 'Quem some?', theme: 'caos', shares: { p1: 2 } },
    { text: 'Quem mente?', theme: 'ego', shares: { p0: 1, p1: 1 } },
    { text: 'Quem chora?', theme: 'amor', shares: { p2: 2 } },
  ]
  const result = { winnerPlayerIds: ['p1'], oncaCards: cards, oncaAwards: [] }

  it('na TV, o baralho de quem ganhou entra depois da coroa', async () => {
    const { container } = show('amigo-da-onca', { phase: 'reveal', onca, result })
    expect(container.querySelector('.is-crowned .onca-paw')).not.toBeNull()
    await wait(3000)
    await wait(3000)
    await wait(6000)
    expect(screen.getByRole('heading')).toHaveTextContent('As cartas de Bia')
    expect(screen.getByText('Quem some?')).toBeInTheDocument()
    expect(screen.getByText('Quem mente?')).toBeInTheDocument()
    expect(screen.queryByText('Quem chora?')).toBeNull()
    expect(screen.getAllByText('Meia')).toHaveLength(1)
  })
  it('no celular, cada um vê as suas, mesmo sem ganhar', () => {
    render(<OncaRevealView result={result as never} players={players as never} onca={onca as never} currentPlayerId="p2" isHost={false} onReset={vi.fn()} loading={false} settled />)
    const mine = screen.getByRole('list', { name: 'As cartas que você levou' })
    expect(mine).toHaveTextContent('Quem chora?')
    expect(mine).not.toHaveTextContent('Quem some?')
  })
})

describe('Pistas na TV', () => {
  it('anuncia a carta de poder e depois some', async () => {
    const { update } = show('pistas', { phase: 'clueGuessing', pistas })
    expect(screen.queryByText('Pista secreta')).toBeNull()
    update({ phase: 'clueGuessing', pistas: { ...pistas, powerLog: [{ playerId: 'p1', power: 'secreta', targetId: null }] } })
    expect(screen.getByRole('status')).toHaveTextContent('Bia usou Pista secreta')
    await wait(4000)
    expect(screen.queryByText('Pista secreta')).toBeNull()
  })
  it('Congela: a carta estoura, a nevasca prende a pessoa e o gelo fica no nome', async () => {
    const used = { ...pistas, freezeNextIds: ['p2'], powerLog: [{ playerId: 'p1', power: 'congela', targetId: 'p2' }] }
    const { update, sounds, container } = show('pistas', { phase: 'clueGuessing', pistas })
    update({ phase: 'clueGuessing', pistas: used })
    expect(screen.getByRole('status')).toHaveTextContent('Bia usou Congela em Caio')
    expect(container.querySelector('.is-iced')).toHaveTextContent('Caio')
    await wait(1200)
    expect(screen.getByRole('status')).toHaveTextContent('Caio congelou!')
    await wait(1)
    expect(sounds()).toContain('congela')
    await wait(2800)
    expect(screen.queryByRole('status')).toBeNull()
    // Vale a pista em que a pessoa fica sem chutar; na escolha seguinte quebra.
    update({ phase: 'clueGuessing', pistas: { ...used, freezeNextIds: [], frozenIds: ['p2'] } })
    expect(container.querySelectorAll('.is-iced')).toHaveLength(1)
    update({ phase: 'cluePicking', pistas: { ...used, freezeNextIds: [], frozenIds: ['p2'] } })
    expect(container.querySelector('.is-iced')).toBeNull()
    expect(container.querySelector('.is-thawing')).toHaveTextContent('Caio')
    await wait(900)
    expect(container.querySelector('.is-thawing')).toBeNull()
  })
  it.each([
    ['trocar', 'Carta nova!Bia trocou a carta da mesa'], ['extra', 'Mais um chute pra Bia!'],
    ['secreta', 'Bia espiou uma pista!Só Bia viu qual'], ['dobro', 'Bia está valendo em dobro!'],
  ])('%s: a carta, a cena com quem usou e some em 4s', async (power, text) => {
    const { update } = show('pistas', { phase: 'clueGuessing', pistas })
    update({ phase: 'clueGuessing', pistas: { ...pistas, powerLog: [{ playerId: 'p1', power, targetId: null }] } })
    await wait(1200)
    expect(screen.getByRole('status')).toHaveTextContent(text)
    await wait(2800)
    expect(screen.queryByRole('status')).toBeNull()
  })
  it('Trocar: a TV só mostra a carta nova quando o redemoinho cobre a mesa', async () => {
    const { update, container } = show('pistas', { phase: 'clueGuessing', pistas })
    update({ phase: 'cluePicking', pistas: { ...pistas, theme: 'lugar', clues: [], swapped: true, powerLog: [{ playerId: 'p1', power: 'trocar', targetId: null }] } })
    expect(container.querySelector('.pis-card')).toHaveTextContent('Visto casaco amarelo.')
    await wait(1200)
    expect(container.querySelector('.pis-card')).not.toHaveTextContent('Visto casaco amarelo.')
  })
  it('Dobro fica no nome até a carta acabar; no tabuleiro, só com quem acertou', async () => {
    const { update } = show('pistas', { phase: 'clueGuessing', pistas: { ...pistas, doubledIds: ['p1', 'p2'] } })
    expect(screen.getAllByLabelText('Dobro valendo')).toHaveLength(2)
    const scores = { p0: 0, p1: 8, p2: 0 }
    const won = { ...pistas, answer: 'Banana', scores, doubledIds: ['p1', 'p2'], outcome: { ...outcome, mediatorId: null, points: 8, doubled: true } }
    update({ phase: 'clueBoard', pistas: won })
    await wait(2800)
    const row = () => screen.getByLabelText('Dobro valendo').closest('li')
    // O placar só sobe quando o boneco chega.
    expect(row()).toHaveTextContent(/Bia2x0$/)
    expect(screen.getByText(/anda 4 casas em dobro:\s8!$/)).toBeInTheDocument()
    for (let i = 0; i < 12; i++) await wait(700)
    expect(row()).toHaveTextContent(/Bia2x8$/)
    expect(pistasBoardMs(won as never)).toBe(2800 + (700 + 7 * 290 + 650) + 1300 + 900)
  })
  it('TV que voltou no meio não repete a cena, mas mostra as marcas', () => {
    show('pistas', { phase: 'clueGuessing', pistas: { ...pistas, doubledIds: ['p2'], powerLog: [{ playerId: 'p2', power: 'dobro', targetId: null }] } }, true)
    expect(screen.queryByRole('status')).toBeNull()
    expect(screen.getByLabelText('Dobro valendo')).toBeInTheDocument()
  })
  it('a resposta sozinha, depois o tabuleiro andando', async () => {
    const scores = { p0: 1, p1: 4, p2: 0 }
    const { sounds, container } = show('pistas', { phase: 'clueBoard', pistas: { ...pistas, answer: 'Banana', scores, outcome } })
    expect(screen.getByRole('heading')).toHaveTextContent('Banana')
    expect(container.querySelector('.pis-board')).toBeNull()
    await wait(2800)
    expect(container.querySelector('.pis-board')).not.toBeNull()
    for (let i = 0; i < 12; i++) await wait(700)
    expect(sounds()).toEqual(['leva', ...Array(5).fill('tique')])
    // 4 casas de quem acertou e 1 de quem mediou.
    expect(pistasBoardMs({ ...pistas, scores, outcome } as never)).toBe(2800 + (700 + 3 * 290) + 700 + 1300 + 900)
  })
})

describe('TvHold: o celular espera a TV', () => {
  const hold = (on: boolean) => <TvHold on={on} ms={3000}>Bia levou</TvHold>
  it('só mostra depois da animação', async () => {
    render(hold(true))
    expect(screen.queryByText('Bia levou')).toBeNull()
    expect(screen.getByText('Olhe pra TV')).toBeInTheDocument()
    await wait(3000)
    expect(screen.getByText('Bia levou')).toBeInTheDocument()
  })
  it('se a TV cair, mostra na hora', () => {
    const { rerender } = render(hold(true))
    rerender(hold(false))
    expect(screen.getByText('Bia levou')).toBeInTheDocument()
  })
})
