// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { GameState } from '@/components/game/game-types'
import type { PistasPrivate, PistasState } from '@/lib/game/modes/pistas'
import { PhasePistas } from './phase-pistas'
import { PistasBoardScene } from './board-scene'
import { PistasRevealView } from './reveal-view'
import { boardLayout } from './board-layout'

vi.mock('canvas-confetti', () => ({ default: vi.fn() }))

const players = ['Ana', 'Bia', 'Caio', 'Duda'].map((nick, i) => ({ id: `p${i + 1}`, nick, color: '#3b82f6', isHost: i === 0, connected: true }))
const ids = players.map((p) => p.id)
const base: PistasState = {
  guessRule: 'vez', judge: 'app', powersOn: true, typing: true, goal: 50, moment: '1.0.1', cardNumber: 1, theme: 'comida',
  clues: [{ spot: 6, text: 'Visto casaco amarelo.' }], answer: null, activePlayerIds: ids, mediatorId: null, pickerId: 'p1',
  guessesLeft: { p1: 1 }, guesses: [], frozenIds: [], freezeNextIds: [], doubledIds: [], usedPowerIds: [], swapped: false, powerLog: [],
  handCounts: { p1: 2, p2: 2, p3: 2, p4: 2 }, markedId: null, contest: null, outcome: null, voided: null,
  scores: { p1: 0, p2: 0, p3: 0, p4: 0 }, hasWinner: false,
}
const hand: PistasPrivate = { answer: null, hand: ['congela', 'dobro'], peeked: [] }

function show(phase: string, pistas: Partial<PistasState> = {}, { me = 'p1', mine = hand, expiresAt = null as number | null } = {}) {
  const onMove = vi.fn().mockResolvedValue(true)
  const onSound = vi.fn()
  const state = { ...base, ...pistas }
  render(
    <PhasePistas
      gameId="g" game={{ phase, players, turnExpiresAt: expiresAt } as unknown as GameState} pistas={state} currentPlayerId={me}
      isHost={me === 'p1'} loading={false} onMove={onMove} onSound={onSound} onExpire={vi.fn()} preview={mine}
    />,
  )
  return { onMove, onSound }
}

describe('escolher e chutar', () => {
  it('quem está na vez escolhe um número; o que já abriu fica travado', async () => {
    const { onMove } = show('cluePicking', { guessesLeft: {} })
    expect(screen.getByRole('button', { name: 'Pista 7, já aberta' })).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: 'Pista 3' }))
    expect(onMove).toHaveBeenCalledWith({ move: 'pick', spot: 2, moment: '1.0.1' })
  })
  it('fora da vez não há números, e só o host pode pular', () => {
    show('cluePicking', { pickerId: 'p2', guessesLeft: {} }, { me: 'p3' })
    expect(screen.getByRole('status')).toHaveTextContent('Bia escolhe a pista')
    expect(screen.queryByRole('button', { name: 'Pista 3' })).toBeNull()
    expect(screen.queryByText(/Pular/)).toBeNull()
  })
  it('chute digitado e passar mandam quantos chutes a pessoa já deu', async () => {
    const { onMove } = show('clueGuessing', { guessesLeft: { p1: 1 }, guesses: [{ playerId: 'p1', text: 'Manga' }] })
    await userEvent.type(screen.getByLabelText('Seu chute'), ' Banana ')
    await userEvent.click(screen.getByText('Chutar'))
    expect(onMove).toHaveBeenCalledWith({ move: 'guess', text: 'Banana', nth: 1, moment: '1.0.1' })
    await userEvent.click(screen.getByText('Passar'))
    expect(onMove).toHaveBeenLastCalledWith({ move: 'guess', text: null, nth: 1, moment: '1.0.1' })
  })
  it('presencial com mediador não mostra campo de texto', () => {
    show('clueGuessing', { judge: 'mediador', mediatorId: 'p2', typing: false })
    expect(screen.queryByLabelText('Seu chute')).toBeNull()
    expect(screen.getByText('Chute em voz alta')).toBeInTheDocument()
  })
  it('depois das 10 pistas, a resposta espera um toque', async () => {
    const { onMove } = show('cluePicking', { guessesLeft: {}, clues: Array.from({ length: 10 }, (_, spot) => ({ spot, text: `Pista ${spot}` })) })
    await userEvent.click(screen.getByText('Mostrar a resposta'))
    expect(onMove).toHaveBeenCalledWith({ move: 'giveUp', moment: '1.0.1' })
  })
})

describe('mediador', () => {
  const med = { judge: 'mediador', mediatorId: 'p1', pickerId: 'p2', guessRule: 'livre', guessesLeft: { p2: 1, p3: 2 }, frozenIds: ['p4'] } satisfies Partial<PistasState>
  it('vê a resposta e os avisos, e marca quem acertou ou ninguém', async () => {
    const { onMove } = show('clueGuessing', med, { mine: { answer: 'Banana', hand: [], peeked: [] } })
    expect(screen.getByText('Banana')).toBeInTheDocument()
    expect(screen.getByText('Caio tem 2 chutes nesta pista')).toBeInTheDocument()
    expect(screen.getByText('Duda está sem chute nesta pista')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Duda/ })).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: /Caio/ }))
    expect(onMove).toHaveBeenCalledWith({ move: 'mark', targetId: 'p3', moment: '1.0.1' })
    await userEvent.click(screen.getByText('Ninguém acertou'))
    expect(onMove).toHaveBeenLastCalledWith({ move: 'mark', targetId: null, moment: '1.0.1' })
  })
  it('só ele tem o botão de desfazer', () => {
    show('clueMarked', { ...med, markedId: 'p2' }, { me: 'p3', expiresAt: Date.now() + 4000 })
    expect(screen.queryByText(/Desfazer/)).toBeNull()
    expect(screen.getByRole('status')).toHaveTextContent('Bia acertou!')
  })
})

describe('contestar', () => {
  it('avisa que a carta acaba antes de confirmar', async () => {
    const { onMove } = show('cluePicking', { pickerId: 'p2', guessesLeft: {}, guesses: [{ playerId: 'p1', text: 'Bananeira' }] })
    await userEvent.click(screen.getByText('Contestar chute'))
    expect(onMove).not.toHaveBeenCalled()
    expect(screen.getByText('Esta carta acaba aqui')).toBeInTheDocument()
    await userEvent.click(screen.getByText('Contestar e mostrar a resposta'))
    expect(onMove).toHaveBeenCalledWith({ move: 'contest', moment: '1.0.1' })
  })
  it('quem passou ou joga com mediador não contesta', () => {
    show('cluePicking', { pickerId: 'p2', guessesLeft: {}, guesses: [{ playerId: 'p1', text: null }] })
    expect(screen.queryByText('Contestar chute')).toBeNull()
  })
  it('os outros votam; quem contestou e quem já votou não', async () => {
    const contest = { playerId: 'p2', text: 'Bananeira', votes: {}, hostDecides: false }
    const { onMove } = show('clueContest', { contest, answer: 'Banana' }, { expiresAt: Date.now() + 5000 })
    await userEvent.click(screen.getByText('Valeu'))
    expect(onMove).toHaveBeenCalledWith({ move: 'vote', ok: true, moment: '1.0.1' })
  })
  it('no empate só o host decide', () => {
    const contest = { playerId: 'p2', text: 'Bananeira', votes: { p1: true, p3: false }, hostDecides: true }
    show('clueContest', { contest, answer: 'Banana' }, { me: 'p3' })
    expect(screen.queryByText('Valeu')).toBeNull()
    expect(screen.getByText('Deu empate. Quem decide é Ana.')).toBeInTheDocument()
  })
})

describe('cartas de poder', () => {
  it('Congela pede o alvo e não oferece quem já está congelado', async () => {
    const { onMove } = show('clueGuessing', { frozenIds: ['p3'] })
    await userEvent.click(screen.getByRole('button', { name: 'Suas cartas: 2' }))
    await userEvent.click(screen.getByText('Congela'))
    const sheet = screen.getByText('Congelar quem?').closest<HTMLElement>('[role="dialog"]')!
    expect(within(sheet).queryByText('Caio')).toBeNull()
    await userEvent.click(within(sheet).getByText('Bia'))
    expect(onMove).toHaveBeenCalledWith({ move: 'power', power: 'congela', targetId: 'p2', moment: '1.0.1' })
  })
  it('já usou uma nesta pista: as outras ficam travadas e dizem por quê', async () => {
    show('clueGuessing', { usedPowerIds: ['p1'] })
    await userEvent.click(screen.getByRole('button', { name: 'Suas cartas: 2' }))
    expect(screen.getAllByText('Você já usou uma carta nesta pista.')).toHaveLength(2)
  })
  it('sem cartas de poder, nada disso aparece', () => {
    show('clueGuessing', { powersOn: false })
    expect(screen.queryByRole('button', { name: /Suas cartas/ })).toBeNull()
  })
})

describe('tabuleiro', () => {
  const token = () => document.querySelector<HTMLElement>('.pis-token')!.style.transform
  const reduced = (matches: boolean) => vi.stubGlobal('matchMedia', () => ({ matches, addEventListener() {}, removeEventListener() {} }))
  beforeEach(() => { vi.unstubAllGlobals(); vi.useRealTimers() })

  it('anda casa por casa, com um som em cada, e para na casa certa', () => {
    reduced(false)
    vi.useFakeTimers()
    const onHop = vi.fn()
    const onArrive = vi.fn()
    render(<PistasBoardScene goal={30} scores={{ p1: 5 }} before={{ p1: 2 }} people={players.slice(0, 1)} onHop={onHop} onArrive={onArrive} />)
    const places = [token()]
    for (let i = 0; i < 6; i++) { act(() => { vi.advanceTimersByTime(700) }); places.push(token()) }
    expect(new Set(places).size).toBe(4)
    expect(onHop).toHaveBeenCalledTimes(3)
    expect(onArrive).toHaveBeenCalledTimes(1)
    vi.useRealTimers()
  })
  it('com "reduzir movimento", vai direto e sem som', async () => {
    reduced(true)
    const onHop = vi.fn()
    const onArrive = vi.fn()
    render(<PistasBoardScene goal={30} scores={{ p1: 9 }} before={{ p1: 0 }} people={players.slice(0, 1)} onHop={onHop} onArrive={onArrive} />)
    await waitFor(() => expect(onArrive).toHaveBeenCalledTimes(1))
    expect(onHop).not.toHaveBeenCalled()
  })
  it('passou do fim: para na última casa', () => {
    reduced(true)
    render(<PistasBoardScene goal={30} scores={{ p1: 34 }} people={players.slice(0, 1)} />)
    expect(screen.getByRole('img')).toHaveAccessibleName('Tabuleiro de 30 casas. Ana: 30')
  })
  it.each([[30, 324], [50, 324], [70, 324], [70, 1200]])('%i casas em %ipx: vizinhas ficam lado a lado e 20 bonecos cabem', (goal, width) => {
    const board = boardLayout(goal, width, 20)
    for (let n = 1; n < goal; n++) {
      const [a, b] = [board.house(n), board.house(n + 1)]
      expect(Math.abs(a.x - b.x) / board.cell + Math.abs(a.y - b.y) / board.cellH).toBeCloseTo(1)
    }
    for (const at of [0, 1, goal]) for (let i = 0; i < 20; i++) {
      const { x, y, size } = board.token(at, i, 20)
      expect(size).toBeGreaterThanOrEqual(16)
      expect(x - size / 2).toBeGreaterThanOrEqual(-4)
      expect(x + size / 2).toBeLessThanOrEqual(width + 4)
      expect(y + size / 2).toBeLessThanOrEqual(board.height + 4)
    }
  })
  it('só o host abre a próxima carta', async () => {
    const outcome = { cardNumber: 1, theme: 'comida' as const, answer: 'Banana', opened: 1, winnerId: 'p2', points: 9, doubled: false, mediatorId: null, mediatorPoints: 0, contestLostBy: null, before: base.scores }
    const { onMove } = show('clueBoard', { outcome, answer: 'Banana', scores: { ...base.scores, p2: 9 } })
    expect(screen.getByText('Banana')).toBeInTheDocument()
    await userEvent.click(screen.getByText('Próxima carta'))
    expect(onMove).toHaveBeenCalledWith({ move: 'next', moment: '1.0.1' })
  })
})

it('fim: destaca quem ganhou e quem empata divide a posição', () => {
  render(
    <PistasRevealView
      result={{ winner: 'players', impostorIds: [], eliminatedId: null, reason: 'Chegou primeiro', winnerPlayerIds: ['p3'] }}
      players={players} pistas={{ ...base, scores: { p1: 20, p2: 20, p3: 52, p4: 3 } }} currentPlayerId="p1" isHost onReset={vi.fn()} loading={false}
    />,
  )
  const rows = within(screen.getByRole('list')).getAllByRole('listitem')
    .map((li) => `${li.firstElementChild!.textContent} ${li.querySelector('strong')!.textContent} ${li.lastElementChild!.textContent}`)
  expect(rows).toEqual(['1º Caio 52', '2º Você 20', '2º Bia 20', '4º Duda 3'])
  expect(screen.getByText('Jogar de novo')).toBeInTheDocument()
})
