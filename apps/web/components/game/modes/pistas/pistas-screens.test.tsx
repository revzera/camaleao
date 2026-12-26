// @vitest-environment jsdom
import { existsSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { GameState } from '@/components/game/game-types'
import type { PistasPrivate, PistasState } from '@/lib/game/modes/pistas'
import { PhasePistas } from './phase-pistas'
import { PistasBoardScene } from './board-scene'
import { PistasRevealView } from './reveal-view'
import { BOARD_H, BOARD_W, UNIT, boardArt, closeCamera, tokenSpot, wideCamera } from './board-layout'
import { PAWN_IDS, pawnUrl } from '@/lib/game/content/pistas-pawns'
import { PISTAS_THEMES } from '@/lib/game/content/library/pistas/card'
import { walkMs } from './board-walk'
import { PISTAS_GOALS, POWERS, type Power } from '@/lib/game/modes/pistas-rules'

vi.mock('canvas-confetti', () => ({ default: vi.fn() }))

const players = ['Ana', 'Bia', 'Caio', 'Duda'].map((nick, i) => ({ id: `p${i + 1}`, nick, color: '#3b82f6', isHost: i === 0, connected: true }))
const ids = players.map((p) => p.id)
const base: PistasState = {
  guessRule: 'vez', judge: 'app', powersOn: true, typing: true, goal: 50, moment: '1.0.1', cardNumber: 1, theme: 'comida',
  clues: [{ spot: 6, text: 'Visto casaco amarelo.' }], answer: null, activePlayerIds: ids, mediatorId: null, pickerId: 'p1',
  guessesLeft: { p1: 1 }, guesses: [], frozenIds: [], freezeNextIds: [], doubledIds: [], usedPowerIds: [], swapped: false, powerLog: [],
  handCounts: { p1: 2, p2: 2, p3: 2, p4: 2 }, markedId: null, contest: null, outcome: null, voided: null,
  scores: { p1: 0, p2: 0, p3: 0, p4: 0 }, pawns: { p1: 'saci', p2: 'iara', p3: 'boto', p4: 'medusa' }, hasWinner: false,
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
  it.each([...PISTAS_GOALS])('%i casas: tem desenho, e cada casa fica perto da vizinha sem ficar em cima', (goal) => {
    const { image, houses, rooms } = boardArt(goal)
    expect(existsSync(`public${image}`)).toBe(true)
    expect(houses).toHaveLength(goal + 1)
    expect(rooms).toHaveLength(goal + 1)
    for (let n = 2; n <= goal; n++) {
      const step = Math.hypot(houses[n].x - houses[n - 1].x, houses[n].y - houses[n - 1].y) / UNIT
      expect(step).toBeGreaterThan(0.2)
      expect(step).toBeLessThan(2.1)
    }
    for (const at of [0, 1, goal]) for (let i = 0; i < 20; i++) {
      const { x, y } = tokenSpot(houses, at, i, 20)
      expect(x > 0 && x < BOARD_W && y > UNIT && y < BOARD_H).toBe(true)
    }
    expect(new Set(Array.from({ length: 20 }, (_, i) => JSON.stringify(tokenSpot(houses, 0, i, 20)))).size).toBe(20)
  })
  it.each([[348, 340], [378, 460], [1200, 640]])('em %ix%i a casa inteira cabe, e de perto o boneco aparece inteiro', (width, height) => {
    const wide = wideCamera(width, height)
    expect(BOARD_H * 0.88 * wide.zoom).toBeLessThanOrEqual(height)
    for (const { x, y } of boardArt(70).houses) {
      const near = closeCamera(width, height, { x, y })
      expect(near.zoom).toBeGreaterThan(wide.zoom)
      const px = near.x + x * near.zoom
      const py = near.y + y * near.zoom
      expect(px > 20 && px < width - 20 && py > 1.4 * UNIT * near.zoom && py < height).toBe(true)
    }
  })
  it('quem acertou e quem mediou andam um de cada vez', () => {
    reduced(false)
    vi.useFakeTimers()
    const onArrive = vi.fn()
    render(<PistasBoardScene goal={30} scores={{ p1: 2, p2: 3 }} before={{ p1: 0, p2: 0 }} people={players.slice(0, 2)} onArrive={onArrive} />)
    const spots = () => [...document.querySelectorAll<HTMLElement>('.pis-token')].map((t) => t.style.transform)
    const start = spots()
    act(() => { vi.advanceTimersByTime(750) })
    expect(spots()[1]).not.toBe(start[1])
    expect(spots()[0]).toBe(start[0])
    for (let i = 0; i < 8; i++) act(() => { vi.advanceTimersByTime(700) })
    expect(spots()[0]).not.toBe(start[0])
    expect(onArrive).toHaveBeenCalledTimes(1)
    vi.useRealTimers()
  })
  it('no celular dá pra achar alguém e voltar pra casa inteira; na TV não há botão', async () => {
    reduced(true)
    const view = render(<PistasBoardScene goal={30} scores={{ p1: 5, p2: 0 }} people={players.slice(0, 2)} meId="p1" explore />)
    await userEvent.click(screen.getByRole('button', { name: 'Achar você, casa 5' }))
    expect(screen.getByText(boardArt(30).rooms[5])).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Ver tudo' }))
    await userEvent.click(screen.getByRole('button', { name: 'Achar Bia, casa 0' }))
    expect(screen.getByText('Jardim')).toBeInTheDocument()
    view.unmount()
    render(<PistasBoardScene goal={30} scores={{ p1: 5 }} people={players.slice(0, 1)} />)
    expect(screen.queryByRole('button')).toBeNull()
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
  expect(document.querySelector(`.pis-final img[src="${pawnUrl('boto')}"]`)).not.toBeNull()
})

describe('bonecos do tabuleiro', () => {
  it('todo boneco da lista tem desenho', () => {
    for (const id of PAWN_IDS) expect(existsSync(`public${pawnUrl(id)}`), id).toBe(true)
  })
  it('troca o seu, e o que já é de alguém fica travado', async () => {
    const { onMove } = show('cluePicking', { guessesLeft: {} })
    await userEvent.click(screen.getByRole('button', { name: 'Seu boneco: Saci. Trocar' }))
    expect(screen.getByRole('button', { name: 'Iara, de Bia' })).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: 'Curupira' }))
    expect(onMove).toHaveBeenCalledWith({ move: 'pawn', pawn: 'curupira', moment: '1.0.1' })
  })
})

describe('Congela no celular', () => {
  const log = [{ playerId: 'p1', power: 'congela' as const, targetId: 'p2' }]
  const el = (me: string, pistas: Partial<PistasState>, onTv = false) => (
    <PhasePistas
      gameId="g" game={{ phase: 'clueGuessing', players, turnExpiresAt: null } as unknown as GameState} pistas={{ ...base, ...pistas }} currentPlayerId={me}
      isHost={false} loading={false} onMove={vi.fn()} onSound={vi.fn()} onExpire={vi.fn()} preview={hand} onTv={onTv}
    />
  )
  const freeze = (me: string, onTv = false) => {
    const view = render(el(me, {}, onTv))
    view.rerender(el(me, { powerLog: log, freezeNextIds: ['p2'] }, onTv))
    return view
  }
  it('sem TV, a nevasca passa pra todo mundo e quem levou fica com gelo na tela', async () => {
    const other = freeze('p3')
    expect(await screen.findByText('Bia congelou!', {}, { timeout: 2000 })).toBeInTheDocument()
    expect(other.container.querySelector('.frost-edges.is-still')).toBeNull()
    other.unmount()
    const mine = freeze('p2')
    expect(await screen.findByText('Congelaram você!', {}, { timeout: 2000 })).toBeInTheDocument()
    expect(mine.container.querySelector('.frost-edges.is-still')).not.toBeNull()
  })
  it('com TV, só o celular de quem levou congela', async () => {
    const other = freeze('p3', true)
    await new Promise((done) => setTimeout(done, 1900))
    expect(screen.queryByText('Bia congelou!')).toBeNull()
    other.unmount()
    freeze('p2', true)
    expect(await screen.findByText('Congelaram você!', {}, { timeout: 2500 })).toBeInTheDocument()
  })
  it('entrar no meio não repete a nevasca', () => {
    render(el('p3', { powerLog: log, freezeNextIds: ['p2'] }))
    expect(screen.queryByText('Bia congelou!')).toBeNull()
  })
})

describe('os outros poderes no celular', () => {
  const el = (me: string, pistas: Partial<PistasState>, { onTv = false, mine = hand } = {}) => (
    <PhasePistas
      gameId="g" game={{ phase: pistas.swapped ? 'cluePicking' : 'clueGuessing', players, turnExpiresAt: null } as unknown as GameState} pistas={{ ...base, ...pistas }} currentPlayerId={me}
      isHost={false} loading={false} onMove={vi.fn()} onSound={vi.fn()} onExpire={vi.fn()} preview={mine} onTv={onTv}
    />
  )
  const wait = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms) })
  const by = (power: Power) => ({ usedPowerIds: ['p1'], powerLog: [{ playerId: 'p1', power, targetId: null }] })
  const scene = () => document.querySelector('.pow-screen')
  beforeEach(() => { vi.unstubAllGlobals(); vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('Trocar: a carta velha fica na mesa até o redemoinho cobrir', async () => {
    const view = render(el('p2', {}))
    view.rerender(el('p2', { ...by('trocar'), theme: 'lugar', clues: [], swapped: true, moment: '1.1.0', guessesLeft: {} }))
    const table = () => screen.getByRole('region', { name: 'Carta da mesa' })
    expect(table()).toHaveTextContent('Visto casaco amarelo.')
    await wait(800)
    expect(table()).not.toHaveTextContent('Visto casaco amarelo.')
    expect(scene()).toHaveTextContent('Carta nova!')
    expect(scene()).toHaveTextContent('Ana trocou a carta da mesa')
    await wait(2800)
    expect(scene()).toBeNull()
  })
  it('Chute extra: a marca só gruda no nome depois da cena, e some quando a pessoa gasta', async () => {
    const view = render(el('p2', {}))
    view.rerender(el('p2', { ...by('extra'), guessesLeft: { p1: 2 } }))
    expect(screen.queryByLabelText('Tem um chute a mais')).toBeNull()
    await wait(800)
    expect(scene()).toHaveTextContent('Mais um chute pra Ana!')
    await wait(2800)
    expect(screen.getByLabelText('Tem um chute a mais')).toBeInTheDocument()
    view.rerender(el('p2', { ...by('extra'), guessesLeft: { p1: 0 } }))
    expect(screen.queryByLabelText('Tem um chute a mais')).toBeNull()
  })
  it('Pista secreta: quem espiou vê a dele se abrir; os outros só sabem que ele espiou', async () => {
    const mine = { ...hand, peeked: [{ spot: 4, text: 'Sou azedo.' }] }
    const view = render(el('p1', {}))
    view.rerender(el('p1', by('secreta'), { mine }))
    const row = () => document.querySelector('.pis-peeked li')!
    expect(row()).toHaveClass('is-new', 'is-held')
    await wait(800)
    expect(scene()).not.toHaveTextContent('Sou azedo.')
    await wait(1800)
    expect(scene()).toHaveTextContent('Só você vê5Sou azedo.')
    // Sobra tempo de ler antes de ela descer pro lugar.
    await wait(2500)
    expect(scene()).toHaveTextContent('Sou azedo.')
    await wait(900)
    expect(scene()).toBeNull()
    expect(row()).toHaveTextContent('Sou azedo.')
    expect(row()).not.toHaveClass('is-new')
    view.unmount()

    const other = render(el('p2', {}))
    other.rerender(el('p2', by('secreta')))
    await wait(800)
    expect(scene()).toHaveTextContent(/^\?{5}A?Ana espiou uma pista!Só Ana viu qual$/)
  })
  it('Pista secreta que demora pra chegar: abre no lugar dela quando a cena acaba', async () => {
    const view = render(el('p1', {}))
    view.rerender(el('p1', by('secreta')))
    await wait(6000)
    expect(scene()).toBeNull()
    view.rerender(el('p1', by('secreta'), { mine: { ...hand, peeked: [{ spot: 4, text: 'Sou azedo.' }] } }))
    expect(document.querySelector('.pis-peeked li')).toHaveClass('is-new')
    expect(document.querySelector('.pis-peeked li')).not.toHaveClass('is-held')
  })
  it('com TV, a pista secreta também aparece grande pra quem usou', async () => {
    const mine = { ...hand, peeked: [{ spot: 4, text: 'Sou azedo.' }] }
    const view = render(el('p1', {}, { onTv: true }))
    view.rerender(el('p1', by('secreta'), { onTv: true, mine }))
    await wait(1200)
    await wait(1800)
    expect(scene()).toHaveTextContent('Sou azedo.')
  })
  it('entrar no meio mostra a pista espiada já aberta', () => {
    render(el('p1', by('secreta'), { mine: { ...hand, peeked: [{ spot: 4, text: 'Sou azedo.' }] } }))
    expect(screen.getByText('Sou azedo.').closest('li')).not.toHaveClass('is-new')
    expect(scene()).toBeNull()
  })
  it.each(['trocar', 'extra', 'secreta', 'dobro'] as const)('com TV, %s não passa no celular de quem não usou', async (power) => {
    const view = render(el('p2', {}, { onTv: true }))
    view.rerender(el('p2', by(power), { onTv: true }))
    await wait(1500)
    expect(scene()).toBeNull()
  })
  it('com TV, quem usou o Dobro sente junto com a TV e fica com a moeda do lado do chute', async () => {
    const view = render(el('p1', {}, { onTv: true }))
    view.rerender(el('p1', { ...by('dobro'), doubledIds: ['p1'] }, { onTv: true }))
    expect(scene()).toBeNull()
    await wait(1200)
    expect(scene()).toHaveTextContent('Você está valendo em dobro!')
    await wait(2800)
    expect(scene()).toBeNull()
    expect(screen.getByLabelText('Dobro valendo')).toBeInTheDocument()
  })
  it('com "reduzir movimento", vai direto pro resultado', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
    const view = render(el('p2', {}))
    view.rerender(el('p2', { ...by('dobro'), doubledIds: ['p1'] }))
    await wait(1)
    expect(scene()).toHaveTextContent('Ana está valendo em dobro!')
  })
  it('gelo, bola e moeda ficam juntos no mesmo nome', () => {
    render(el('p2', { ...by('extra'), guessesLeft: { p1: 1 }, doubledIds: ['p1'], freezeNextIds: ['p1'] }))
    const row = screen.getByLabelText('Dobro valendo').closest('li')!
    expect(row).toHaveClass('is-iced')
    // Já tinha chutado: o único que sobrou é o extra.
    expect(within(row).getByLabelText('Tem um chute a mais')).toBeInTheDocument()
  })
})

describe('Dobro no tabuleiro', () => {
  const walk = (to: number, points: number, goal = 30) => {
    const [onHop, onDouble, onArrive] = [vi.fn(), vi.fn(), vi.fn()]
    render(<PistasBoardScene goal={goal} scores={{ p1: to }} before={{ p1: 0 }} doubled={{ id: 'p1', points }} people={players.slice(0, 1)} onHop={onHop} onDouble={onDouble} onArrive={onArrive} />)
    return { onHop, onDouble, onArrive }
  }
  const tick = (ms: number) => act(() => { vi.advanceTimersByTime(ms) })
  beforeEach(() => { vi.unstubAllGlobals(); vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('conta metade, cai o raio, conta a outra metade, no tempo que o celular espera', () => {
    const { onHop, onDouble, onArrive } = walk(4, 4)
    const count = () => document.querySelector('.pis-left')?.textContent
    expect(count()).toBe('2')
    tick(700)
    expect(count()).toBe('1')
    tick(290)
    expect(document.querySelector('.pis-strike')).not.toBeNull()
    expect(onDouble).toHaveBeenCalledTimes(1)
    tick(290 + 650)
    expect(count()).toBe('1')
    tick(290)
    expect(onHop).toHaveBeenCalledTimes(4)
    expect(onArrive).toHaveBeenCalledTimes(1)
    expect(onDouble).toHaveBeenCalledTimes(1)
    expect(walkMs(30, { p1: 4 }, { p1: 0 }, ['p1'], 'p1')).toBe(700 + 290 + (290 + 650) + 290 + 1300)
  })
  it('avisa quando cada um chega, na ordem', () => {
    const onReach = vi.fn()
    render(<PistasBoardScene goal={30} scores={{ p1: 2, p2: 1 }} before={{ p1: 0, p2: 0 }} people={players.slice(0, 2)} onReach={onReach} />)
    tick(700)
    expect(onReach).not.toHaveBeenCalled()
    tick(290)
    expect(onReach.mock.calls).toEqual([['p1']])
    tick(700)
    expect(onReach.mock.calls).toEqual([['p1'], ['p2']])
  })
  it('quem para no fim do tabuleiro ainda leva o raio antes de chegar', () => {
    const { onDouble, onArrive } = walk(1, 18, 1 + 29)
    tick(1)
    expect(onDouble).toHaveBeenCalledTimes(1)
    tick(700 + 650)
    expect(onArrive).toHaveBeenCalledTimes(1)
  })
})

it('toda carta de poder e todo tema têm desenho', () => {
  for (const name of [...POWERS, ...Object.keys(PISTAS_THEMES)]) expect(existsSync(`public/cartas/pistas/${name}.svg`), name).toBe(true)
})
