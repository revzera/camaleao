// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import type { GameState } from '@/components/game/game-types'
import type { LeilaoState } from '@/lib/game/modes/quem-da-menos'
import { simpleScreen } from '@/lib/game/tv-simple'
import { TvLeilao } from '@/components/tv/quem-da-menos-scene'
import { PhaseLeilao } from './phase-leilao'
import { LeilaoRevealView } from './reveal-view'
import { leilaoTurn } from './turn'

vi.mock('canvas-confetti', () => ({ default: vi.fn() }))

const NOW = 1_800_000_000_000
const players = ['Ana', 'Bia', 'Caio', '<i>Duda</i>'].map((nick, i) => ({ id: `p${i}`, nick, color: '#3A47A6', isHost: i === 0, connected: true, face: null }))
const WORDS = ['Vulcão', 'Pastel', 'Azar', 'Robô', 'Laje', 'Fama', 'Eco']
const base = {
  moment: '0.0.0.0', style: 'leilao', clueSec: 30, teams: [{ pivotId: 'p1', playerIds: ['p1', 'p0'] }, { pivotId: 'p2', playerIds: ['p2', 'p3'] }],
  scores: [0, 0], wordNo: 1, bids: [], top: null, turn: 0, playing: null, history: [], over: false, highlights: null,
} as unknown as LeilaoState
const bids = [{ side: 0, playerId: 'p0', n: 4 }, { side: 1, playerId: 'p3', n: 3 }] as LeilaoState['bids']
const playing = { side: 0, of: 3, clue: 2, startsAt: NOW - 1, pivotId: 'p1' } as LeilaoState['playing']
const won = { word: 'Vulcão', side: 0, of: 3, hitAt: 2, won: 0, pivotId: 'p1' } as const

beforeEach(() => { vi.useFakeTimers({ now: NOW }) })
afterEach(() => { vi.useRealTimers() })
const wait = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms) })

function show(phase: string, leilao: Partial<LeilaoState> = {}, me = 'p0', expiresAt = NOW + 20_000, fresh = true) {
  const onMove = vi.fn(async () => true)
  const onSound = vi.fn()
  const at = (p: string, l: Partial<LeilaoState>) => <PhaseLeilao gameId="g" phase={p} leilao={{ ...base, ...l }} expiresAt={expiresAt} players={players} currentPlayerId={me} isHost={me === 'p0'} loading={false} onMove={onMove} onSound={onSound} preview={WORDS} />
  // Entra pelos times, como numa partida de verdade.
  const view = render(at(fresh ? 'leilaoTeams' : phase, fresh ? {} : leilao))
  if (fresh) { view.rerender(at(phase, leilao)); act(() => { vi.advanceTimersByTime(800) }) }
  return { ...view, onMove, onSound }
}
const button = (name: string | RegExp) => screen.getByRole('button', { name })

describe('celular', () => {
  it('times: o pivô é marcado, e com dois no time não dá pra trocar', () => {
    const { onMove } = show('leilaoTeams')
    expect(within(screen.getByRole('region', { name: 'Time Rosa' })).getByText('Bia')).toBeInTheDocument()
    expect(button('Trocar de time')).toBeDisabled()
    fireEvent.click(button('Quero ser o pivô'))
    expect(onMove).toHaveBeenCalledWith({ move: 'pivot', moment: '0.0.0.0' })
  })
  it('toque repetido não gasta a dica seguinte', async () => {
    const { rerender, onMove } = show('leilaoClue', { playing, bids })
    fireEvent.click(button('Errou, próxima dica'))
    rerender(<PhaseLeilao gameId="g" phase="leilaoClue" leilao={{ ...base, bids, moment: '0.0.0.3', playing: { ...playing!, clue: 3 } }} expiresAt={NOW + 20_000} players={players} currentPlayerId="p0" isHost loading={false} onMove={onMove} onSound={vi.fn()} preview={WORDS} />)
    expect(button('Errou, acabaram as dicas')).toBeDisabled()
    await wait(800)
    expect(button('Errou, acabaram as dicas')).toBeEnabled()
    expect(onMove).toHaveBeenCalledOnce()
  })
  it('recarregar no resultado não repete a festa, e as próximas palavras ficam fechadas', () => {
    const { onSound } = show('roundReveal', { history: [won], scores: [1, 0] }, 'p0', NOW, false)
    expect(document.querySelector('.lei-shout')).toBeNull()
    expect(onSound).not.toHaveBeenCalled()
    expect(screen.queryByText('Pastel')).toBeNull()
  })
  it('avisa "sua vez" pra quem fala, não pro pivô nem pro outro time', () => {
    const state = { phase: 'leilaoBid', leilao: { ...base, turn: 0 } as LeilaoState }
    expect(players.filter((p) => leilaoTurn(state, p.id)).map((p) => p.id)).toEqual(['p0'])
    expect(leilaoTurn({ phase: 'roundReveal', leilao: state.leilao }, 'p0')).toBe(false)
  })
  it('lance: só dá pra baixar, e dá pra duvidar', async () => {
    const { onMove } = show('leilaoBid', { bids, top: 3, turn: 0 })
    expect(screen.getByRole('heading', { name: 'Em quantas dicas Bia acerta?' })).toBeInTheDocument()
    expect(button('3 dicas')).toBeDisabled()
    fireEvent.click(button('2 dicas'))
    fireEvent.click(button('1 dica'))
    expect(onMove).toHaveBeenCalledExactlyOnceWith({ move: 'bid', n: 2, moment: '0.0.0.0' })
  })
  it('o pivô não vê palavra nenhuma nem botão de lance', () => {
    show('leilaoBid', { bids, top: 3, turn: 0 }, 'p1')
    for (const w of WORDS) expect(screen.queryByText(w)).toBeNull()
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByText('Você só escuta')).toBeInTheDocument()
  })
  it('dicas: quem fala marca, quem chuta e quem assiste não', async () => {
    const mine = show('leilaoClue', { playing, bids })
    await wait(300)
    expect(screen.getByRole('heading', { name: 'Fale uma dica pra Bia' })).toBeInTheDocument()
    fireEvent.click(button('Acertou!'))
    expect(mine.onMove).toHaveBeenCalledWith({ move: 'hit', moment: '0.0.0.0' })
    mine.unmount()
    show('leilaoClue', { playing, bids }, 'p1')
    expect(screen.getByRole('heading', { name: 'Escute e chute!' })).toBeInTheDocument()
    expect(screen.queryByRole('button')).toBeNull()
  })
  it('primeira dica: conta antes de liberar os botões', async () => {
    show('leilaoClue', { playing: { ...playing!, clue: 1 }, bids: [...bids, { side: 0, playerId: 'p0', n: null }] }, 'p0', NOW + 34_000)
    await wait(300)
    expect(screen.getByText('Duvido!')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Acertou!' })).toBeNull()
    await wait(4000)
    expect(button('Acertou!')).toBeEnabled()
  })
  it('resultado: a festa diz quem fez o ponto, e o host pode corrigir', async () => {
    const { onMove, onSound } = show('roundReveal', { history: [won], scores: [1, 0] })
    expect(document.querySelector('.lei-shout')!).toHaveTextContent('Bia acertou!Ponto do time Rosa')
    expect(onSound).toHaveBeenCalledWith('premio')
    await wait(2700)
    fireEvent.click(button('Marcaram errado'))
    fireEvent.click(button('Dar pro Azul'))
    expect(onMove).toHaveBeenCalledWith({ move: 'fix', won: 1, moment: '0.0.0.0' })
  })
  it('erro: a festa é do outro time, não de quem errou', () => {
    show('roundReveal', { history: [{ ...won, hitAt: null, won: 1 }], scores: [0, 1] })
    expect(document.querySelector('.lei-shout')!).toHaveTextContent('Ponto do Azul!Bia não acertou “Vulcão”')
  })
  it('fim: diz quem ganhou e como foi cada palavra', () => {
    render(<LeilaoRevealView result={{ winner: 'players', reason: '4 a 2', winnerPlayerIds: ['p0', 'p1'] } as never} players={players} leilao={{ ...base, scores: [4, 2], history: [won], highlights: { best: won, doubts: [['Azar'], []] } }} currentPlayerId="p0" isHost onReset={vi.fn()} loading={false} />)
    expect(screen.getByRole('heading', { name: 'Seu time ganhou!' })).toBeInTheDocument()
    expect(screen.getByText('Bia acertou com 2')).toBeInTheDocument()
    expect(screen.getByText('Rosa duvidou e se deu bem em “Azar”')).toBeInTheDocument()
  })
})

describe('TV', () => {
  const cases: [string, Partial<LeilaoState>, string][] = [
    ['leilaoTeams', {}, 'Quem vai ser o pivô?'], ['leilaoBid', { bids, top: 3 }, 'Alguém faz com menos de 3?'],
    ['leilaoClue', { playing, bids }, 'Bia, escute e chute!'], ['roundReveal', { history: [won], scores: [1, 0] }, 'Bia acertou!'],
    ['reveal', { history: [won], scores: [4, 0], highlights: { best: won, doubts: [[], []] } }, 'Time Rosa ganhou!'],
  ]
  const game = (phase: string, leilao: Partial<LeilaoState>) => ({ id: 'g', modeId: 'quem-da-menos', phase, players, leilao: { ...base, ...leilao }, turnExpiresAt: NOW + 20_000, result: phase === 'reveal' ? { winner: 'players', reason: '4 a 0', winnerPlayerIds: ['p0', 'p1'] } : null }) as unknown as GameState
  it.each(cases)('%s', async (phase, leilao, title) => {
    const { container } = render(<TvLeilao game={game(phase, leilao)} resumed={false} onSound={vi.fn()} />)
    await wait(300)
    expect(container.textContent).toContain(title)
    const { html } = simpleScreen({ room: { id: 'r', code: 'AB12', modeId: 'quem-da-menos', config: {}, players }, serverNow: NOW, game: game(phase, leilao) } as unknown as Parameters<typeof simpleScreen>[0], 'https://x.app')
    expect(html).toContain(title)
    expect(html).not.toContain('<i>Duda')
  })
})
