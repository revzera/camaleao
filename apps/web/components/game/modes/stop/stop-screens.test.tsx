// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import type { GameState } from '@/components/game/game-types'
import type { StopState } from '@/lib/game/modes/stop'
import { simpleScreen } from '@/lib/game/tv-simple'
import { TvStop } from '@/components/tv/stop-scene'
import { PhaseStop } from './phase-stop'
import { StopRevealView } from './reveal-view'

vi.mock('canvas-confetti', () => ({ default: vi.fn() }))

const players = ['Ana', 'Bia', '<i>Caio</i>'].map((nick, i) => ({ id: `p${i}`, nick, color: '#3A47A6', isHost: i === 0, connected: true, face: null }))
const base = {
  moment: '1.0', round: 1, totalRounds: 3, themes: ['Nome', 'Comida', 'Lugar', '<b>Coisa</b>'], timeSec: 60, activePlayerIds: ['p0', 'p1', 'p2'],
  scores: { p0: 15, p1: 35, p2: 0 }, letter: 'M', filled: { p0: 0, p1: 2, p2: 4 }, stoppedBy: null, check: null, lastRound: null, highlights: null,
} as StopState
const rows = [
  { playerId: 'p0', text: 'Milho', against: ['p2'], out: null, points: 10 },
  { playerId: 'p1', text: '<u>Mel</u>', against: [], out: null, points: 10 },
  { playerId: 'p2', text: '', against: [], out: 'vazia' as const, points: 0 },
]
const NOW = 1_800_000_000_000

const reply = (answers: string[] = []) => vi.fn(async () => new Response(JSON.stringify({ answers })))
let http: ReturnType<typeof reply>
const useServer = (answers?: string[]) => { http = reply(answers); vi.stubGlobal('fetch', http) }
const posts = () => (http.mock.calls as unknown as [string, RequestInit?][]).filter((c) => c[1]?.method === 'POST').map((c) => JSON.parse(String(c[1]!.body)))
beforeEach(() => { vi.useFakeTimers({ now: NOW }); useServer() })
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals() })
const wait = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms) })

function show(phase: string, stop: Partial<StopState> = {}, me = 'p0') {
  const onMove = vi.fn(async () => true)
  const onSound = vi.fn()
  const ui = (p: string, more: Partial<StopState> = {}) => (
    <PhaseStop gameId="g" phase={p} stop={{ ...base, ...stop, ...more }} expiresAt={p === 'stopWrite' ? NOW + 60_000 : null} players={players} currentPlayerId={me}
      isHost={me === 'p0'} loading={false} onMove={onMove} onSound={onSound} />
  )
  const view = render(ui(phase))
  return { onMove, onSound, turn: (p: string, more?: Partial<StopState>) => view.rerender(ui(p, more)) }
}
const field = (name: string) => screen.getByRole('textbox', { name: new RegExp(`^${name}`) })
const type = (name: string, value: string) => fireEvent.change(field(name), { target: { value } })

describe('escrever', () => {
  it('o STOP só libera com tudo certo, e o Enter pula pro que falta', async () => {
    const { onMove } = show('stopWrite')
    await wait(10)
    type('Nome', 'Maria'); type('Lugar', 'Bahia')
    expect(screen.getByText('Tem que começar com M')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Faltam 3' })).toBeDisabled()
    type('Comida', 'Milho')
    fireEvent.keyDown(field('Nome'), { key: 'Enter' })
    expect(field('Lugar')).toHaveFocus()
    type('Lugar', 'Manaus'); type('<b>Coisa', ' Mesa ')
    fireEvent.click(screen.getByRole('button', { name: 'STOP!' }))
    expect(onMove).toHaveBeenCalledExactlyOnceWith({ move: 'stop', answers: ['Maria', 'Milho', 'Manaus', 'Mesa'], moment: '1.0' })
  })
  it('guarda enquanto escreve e entrega tudo quando alguém para', async () => {
    const { turn } = show('stopWrite')
    await wait(10)
    type('Nome', 'Maria')
    await wait(1500)
    expect(posts()).toEqual([{ move: 'fill', moment: '1.0', answers: ['Maria', '', '', ''] }])
    type('Comida', 'Mil')
    turn('stopCollect', { stoppedBy: 'p1' })
    await wait(10)
    expect(posts().at(-1)).toEqual({ move: 'hand', moment: '1.0', answers: ['Maria', 'Mil', '', ''] })
    expect(field('Nome')).toHaveAttribute('readonly')
    expect(screen.getByText('Bia parou todo mundo')).toBeInTheDocument()
  })
  it('página reaberta no meio do STOP entrega o que já estava guardado, nunca em branco', async () => {
    useServer(['Maria', 'Milho', '', ''])
    show('stopCollect', { stoppedBy: 'p1' })
    await wait(10)
    expect(posts()).toEqual([{ move: 'hand', moment: '1.0', answers: ['Maria', 'Milho', '', ''] }])
  })
  it('quem digita sem parar também vai sendo guardado', async () => {
    show('stopWrite')
    await wait(10)
    for (const text of ['M', 'Ma', 'Mar', 'Mari', 'Maria']) { type('Nome', text); await wait(400) }
    expect(posts().length).toBeGreaterThan(0)
  })
  it('sem saber o que já estava guardado, não manda nada por cima', async () => {
    http.mockRejectedValueOnce(new Error('sem rede'))
    show('stopWrite')
    await wait(10)
    type('Nome', 'Maria')
    await wait(1400)
    expect(posts()).toEqual([])
  })
  it('entrega de novo se a internet falhar', async () => {
    const { turn } = show('stopWrite')
    await wait(10)
    type('Nome', 'Maria')
    http.mockRejectedValueOnce(new Error('sem rede'))
    turn('stopCollect')
    await wait(700)
    expect(posts()).toHaveLength(2)
  })
  it('antes da hora só aparece o sorteio', async () => {
    render(<PhaseStop gameId="g" phase="stopWrite" stop={base} expiresAt={NOW + 63_500} players={players} currentPlayerId="p0" isHost loading={false} onMove={vi.fn()} onSound={vi.fn()} />)
    await wait(300)
    expect(screen.getByRole('status', { name: 'Sorteando a letra' })).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).toBeNull()
    await wait(3400)
    expect(field('Nome')).toBeInTheDocument()
  })
})

it('da escrita ao placar, cada tela sai inteira quando a outra entra', async () => {
  const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
  const { turn } = show('stopWrite')
  await wait(10)
  turn('stopCollect', { stoppedBy: 'p1' })
  await wait(10)
  turn('stopCheck', { stoppedBy: 'p1', check: { theme: 0, rows } })
  await wait(10)
  expect(screen.queryByRole('textbox')).toBeNull()
  turn('stopCheck', { stoppedBy: 'p1', check: { theme: 1, rows } })
  expect(screen.queryByText('STOP!')).toBeNull()
  turn('roundReveal', { lastRound: { letter: 'M', points: { p0: 15, p1: 35, p2: 0 } } })
  expect(screen.getAllByRole('heading')).toHaveLength(1)
  expect(errors).not.toHaveBeenCalled()
  errors.mockRestore()
})

describe('conferir', () => {
  const check = { theme: 1, rows }
  it('contesta e desfaz; a própria e a em branco não têm botão', async () => {
    const { onMove, turn } = show('stopCheck', { check, moment: '1.1' })
    expect(screen.queryByRole('button', { name: /Milho/ })).toBeNull()
    expect(screen.queryByRole('button', { name: /Em branco/ })).toBeNull()
    await wait(800)
    await act(async () => fireEvent.click(screen.getByRole('button', { name: /Mel/ })))
    expect(screen.getByRole('button', { name: /Mel/ })).toHaveAttribute('aria-pressed', 'true')
    expect(onMove).toHaveBeenLastCalledWith({ move: 'strike', target: 'p1', on: true, moment: '1.1' })
    turn('stopCheck', { check: { theme: 1, rows: rows.map((r) => (r.playerId === 'p1' ? { ...r, against: ['p0'] } : r)) } })
    expect(screen.getAllByText('1 de 2 contra')).toHaveLength(2)
    await act(async () => fireEvent.click(screen.getByRole('button', { name: /Mel/ })))
    expect(onMove).toHaveBeenLastCalledWith({ move: 'strike', target: 'p1', on: false, moment: '1.1' })
  })
  it('quem escreveu igual fica num cartão só, e as em branco vão pro fim', () => {
    const same = [{ ...rows[2], playerId: 'p0' }, { ...rows[0], playerId: 'p1', against: [], points: 5 }, { ...rows[0], playerId: 'p2', text: 'o milho', against: [], points: 5 }]
    show('stopCheck', { check: { theme: 1, rows: same } })
    const cards = within(screen.getAllByRole('list').at(-1)!).getAllByRole('listitem')
    expect(cards).toHaveLength(2)
    expect(cards[0]).toHaveTextContent('Milho5BBia<<i>Caio</i>Repetida')
    expect(cards[1]).toHaveTextContent('Em branco')
  })
  it('o host só passa de tema depois de um instante', async () => {
    const { turn } = show('stopCheck', { check })
    const next = () => screen.getByRole('button', { name: 'Próximo tema' })
    expect(next()).toBeDisabled()
    await wait(800)
    expect(next()).toBeEnabled()
    turn('stopCheck', { check: { ...check, theme: 2 } })
    expect(next()).toBeDisabled()
  })
})

it('placar parcial: começa como estava e a galera troca de posição', async () => {
  show('roundReveal', { scores: { p0: 40, p1: 35, p2: 0 }, lastRound: { letter: 'M', points: { p0: 30, p1: 5, p2: 0 } } })
  const list = () => within(screen.getByRole('list', { name: 'Placar' })).getAllByRole('listitem')
  expect(list()[0]).toHaveTextContent('2ºAVocê+3010')
  await wait(1800)
  expect(list()[0]).toHaveTextContent('1ºAVocê+3040')
})

it('fim no celular', () => {
  render(<StopRevealView result={{ winner: 'players', winnerPlayerIds: ['p1'], reason: '35 pontos', impostorIds: [], eliminatedId: null } as unknown as NonNullable<GameState['result']>}
    players={players} stop={{ ...base, highlights: { fastest: { playerIds: ['p1'], count: 2 }, bestRound: { playerId: 'p1', letter: 'M', points: 35 } } }} currentPlayerId="p0" isHost onReset={vi.fn()} loading={false} />)
  expect(screen.getByText('Mais rápido no STOP: Bia, 2 vezes')).toBeInTheDocument()
  expect(screen.getByText('Melhor letra: Bia, 35 pontos no M')).toBeInTheDocument()
})

describe('na TV', () => {
  const game = (phase: string, stop: Partial<StopState> = {}) => ({
    id: 'g', modeId: 'stop', phase, players, stop: { ...base, ...stop }, turnExpiresAt: null, result: phase === 'reveal' ? { winnerPlayerIds: ['p1'] } : null, clues: [], serverNow: NOW,
  }) as unknown as GameState
  const cases: [string, Partial<StopState>, string][] = [
    ['stopReady', { letter: null, filled: null }, 'Preparados?'], ['stopWrite', {}, 'Tudo com M!'], ['stopCollect', { stoppedBy: 'p1' }, 'STOP!'],
    ['stopCheck', { stoppedBy: 'p1', check: { theme: 1, rows } }, 'Comida'], ['roundReveal', { lastRound: { letter: 'M', points: { p0: 15, p1: 35, p2: 0 } } }, 'Placar parcial'],
    ['reveal', {}, 'Bia'],
  ]
  it('as cenas não se empilham', () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
    const tv = (phase: string, stop: Partial<StopState>) => <TvStop game={game(phase, stop)} resumed={false} onSound={vi.fn()} />
    const { container, rerender } = render(tv('stopCollect', { stoppedBy: 'p1' }))
    rerender(tv('stopCheck', { stoppedBy: 'p1', check: { theme: 0, rows } }))
    expect(container.querySelectorAll('h1')).toHaveLength(1)
    expect(errors).not.toHaveBeenCalled()
    errors.mockRestore()
  })
  it.each(cases)('%s aparece na completa e na simples, com texto escapado', (phase, stop, text) => {
    const { container } = render(<TvStop game={game(phase, stop)} resumed={false} onSound={vi.fn()} />)
    expect(container).toHaveTextContent(text)
    const simple = simpleScreen({ room: { id: 'r', code: 'AB12', modeId: 'stop', config: {}, players }, serverNow: NOW, game: game(phase, stop) } as unknown as Parameters<typeof simpleScreen>[0], 'https://x.app').html
    expect(simple).toContain(text)
    expect(simple).not.toMatch(/<u>|<b>Coisa|<i>Caio/)
  })
})
