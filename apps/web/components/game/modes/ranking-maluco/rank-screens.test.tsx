// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import type { GameState } from '@/components/game/game-types'
import type { RankPrivate, RankRound, RankState } from '@/lib/game/modes/ranking-maluco'
import { simpleScreen } from '@/lib/game/tv-simple'
import { TvRank } from '@/components/tv/ranking-maluco-scene'
import { RANK_ROUND_MS, RANK_STEPS } from '@/components/tv/ranking-maluco-timing'
import { ownerLine, verdictOf } from './lines'
import { PhaseRank } from './phase-rank'
import { RankRevealView } from './reveal-view'

vi.mock('canvas-confetti', () => ({ default: vi.fn() }))

const players = ['Ana', 'Bia', '<i>Caio</i>'].map((nick, i) => ({ id: `p${i}`, nick, color: '#3A47A6', isHost: i === 1, connected: true, face: null }))
const question = { text: 'Pelo que {nome} compraria briga?', top: 'Briga feia', bottom: 'Deixa pra lá' }
const items = ['Pizza', 'Fila', 'Janela', 'Karaokê', '<b>Vaga</b>']
const base = {
  moment: '1', round: 1, totalRounds: 3, ownerId: 'p0', activePlayerIds: ['p0', 'p1', 'p2'], scores: { p0: 4, p1: 7, p2: 1 },
  skipped: null, question, items, sentIds: [], ownerSent: false, lastRound: null, highlights: null,
} as unknown as RankState
const lastRound: RankRound = {
  ownerId: 'p0', question: question.text, top: question.top, bottom: question.bottom, items: items.map((text, i) => ({ text, ...(i === 0 && { authorId: 'p2' }) })),
  right: [0, 1, 2, 3, 4], guesses: { p1: [0, 1, 2, 3, 4], p2: [0, 2, 3, 4, 1] }, points: { p1: 7, p2: 1 }, ownerPoints: 4,
}
const button = (name: RegExp | string) => screen.getByRole('button', { name })

function show(phase: string, rank: Partial<RankState> = {}, { me = 'p1', isHost = false, mine = { text: null, order: null } as RankPrivate, onTv = false } = {}) {
  const onMove = vi.fn(async () => true)
  const onSound = vi.fn()
  const ui = (more: Partial<RankState> = {}) => (
    <PhaseRank gameId="g" phase={phase} rank={{ ...base, ...rank, ...more }} players={players} currentPlayerId={me} isHost={isHost}
      loading={false} onMove={onMove} onSound={onSound} preview={mine} onTv={onTv} />
  )
  return { onMove, onSound, ui, ...render(ui()) }
}

describe('pôr em ordem', () => {
  it('toca do 1º ao 5º, sobe uma, devolve outra e manda', async () => {
    const { onMove } = show('rankOrder')
    expect(screen.getByRole('heading', { name: 'Pelo que Ana compraria briga?' })).toBeInTheDocument()
    for (const name of ['Pizza', 'Fila', 'Janela', 'Karaokê']) fireEvent.click(button(name))
    expect(button('Faltam 1')).toBeDisabled()
    fireEvent.click(button('<b>Vaga</b>'))
    fireEvent.click(button('Subir Fila'))
    fireEvent.click(button(/^3º: Janela/))
    fireEvent.click(button('Janela'))
    await act(async () => { fireEvent.click(button('Mandar palpite')) })
    expect(onMove).toHaveBeenCalledExactlyOnceWith({ move: 'order', order: [1, 0, 3, 4, 2], moment: '1' })
    expect(screen.getByText(/^Mandado!/)).toBeInTheDocument()
    fireEvent.click(button('Subir Janela'))
    expect(button('Mudar a ordem')).toBeEnabled()
    fireEvent.click(button(/Voltar pra ela/))
    expect(button(/^5º: Janela/)).toBeInTheDocument()
  })
  it('subir duas vezes no mesmo lugar leva a mesma coisa duas posições', () => {
    show('rankOrder', {}, { mine: { text: null, order: [0, 1, 2, 3, 4] } })
    const third = () => screen.getAllByRole('button', { name: /^Subir/ })[1]
    fireEvent.click(third())
    fireEvent.click(third())
    expect(button(/^1º: Janela/)).toBeInTheDocument()
  })
  it('arrasta pela alça pra qualquer posição, e soltar não conta como toque', () => {
    show('rankOrder', {}, { mine: { text: null, order: [0, 1, 2, 3, 4] } })
    const rows = screen.getByRole('list', { name: 'Sua ordem' }).children;
    [...rows].forEach((row, i) => { row.getBoundingClientRect = () => ({ top: i * 60, bottom: i * 60 + 50, height: 50 }) as DOMRect })
    const handle = button('Descer Pizza')
    fireEvent.pointerDown(handle, { isPrimary: true, button: 0, clientY: 25 })
    fireEvent.pointerMove(handle, { clientY: 150 })
    fireEvent.pointerUp(handle)
    fireEvent.click(handle)
    expect(button(/^3º: Pizza/)).toBeInTheDocument()
  })
  it('toque duplo numa coisa põe uma só; tocar rápido em outra vale', () => {
    show('rankOrder')
    fireEvent.click(button('Janela'), { detail: 1, clientX: 100, clientY: 200 })
    fireEvent.click(button('Fila'), { detail: 2, clientX: 101, clientY: 202 })
    expect(button('Faltam 4')).toBeInTheDocument()
    fireEvent.click(button('Karaokê'), { detail: 1, clientX: 100, clientY: 300 })
    expect(button('Faltam 3')).toBeInTheDocument()
  })
  it('a resposta atrasada do servidor não apaga o que a pessoa já pôs', async () => {
    let answer = (_: unknown) => {}
    vi.stubGlobal('fetch', vi.fn(() => new Promise((r) => { answer = r })))
    render(<PhaseRank gameId="g" phase="rankOrder" rank={base} players={players} currentPlayerId="p1" isHost={false} loading={false} onMove={vi.fn()} onSound={vi.fn()} />)
    fireEvent.click(button('Fila'))
    await act(async () => { answer({ ok: true, json: async () => ({ text: null, order: null }) }) })
    expect(button(/^1º: Fila/)).toBeInTheDocument()
    vi.unstubAllGlobals()
  })
  it('fala com quem está na berlinda, e quem recarrega vê o que mandou', () => {
    show('rankOrder', {}, { me: 'p0', mine: { text: null, order: [4, 3, 2, 1, 0] } })
    expect(screen.getByRole('heading', { name: 'Pelo que você compraria briga?' })).toBeInTheDocument()
    expect(button(/^1º: <b>Vaga/)).toBeInTheDocument()
    expect(screen.getByText(/^Mandado!/)).toBeInTheDocument()
  })
  it('host só fecha com a ordem certa na mão; antes, passa a vez com confirmação', () => {
    const order = { mine: { text: null, order: [0, 1, 2, 3, 4] }, isHost: true }
    const { onMove, unmount } = show('rankOrder', { sentIds: ['p1'] }, order)
    fireEvent.click(button(/Passar a vez de Ana/))
    expect(onMove).not.toHaveBeenCalled()
    fireEvent.click(button('Passar'))
    expect(onMove).toHaveBeenCalledWith({ move: 'skip', moment: '1' })
    unmount()
    const next = show('rankOrder', { sentIds: ['p0', 'p1'], ownerSent: true }, order)
    fireEvent.click(button('Fechar sem esperar (falta 1)'))
    expect(next.onMove).not.toHaveBeenCalled()
    fireEvent.click(button('Fechar'))
    expect(next.onMove).toHaveBeenCalledWith({ move: 'close', moment: '1' })
  })
  it('um som quando mais alguém manda, e nenhum ao abrir', () => {
    const { onSound, rerender, ui } = show('rankOrder', { sentIds: ['p0'] })
    expect(onSound).not.toHaveBeenCalled()
    rerender(ui({ sentIds: ['p0', 'p2'] }))
    expect(onSound.mock.calls).toEqual([['voto']])
  })
})

describe('escrever', () => {
  it('manda sem espaço sobrando e deixa trocar', async () => {
    const { onMove } = show('rankWrite', { items: [] })
    expect(button('Pôr na mesa')).toBeDisabled()
    fireEvent.change(screen.getByLabelText('Sua resposta'), { target: { value: '  Som alto ' } })
    await act(async () => { fireEvent.click(button('Pôr na mesa')) })
    expect(onMove).toHaveBeenCalledWith({ move: 'write', text: 'Som alto', moment: '1' })
    expect(screen.getByText('Som alto')).toBeInTheDocument()
    fireEvent.click(button('Trocar'))
    expect(screen.getByLabelText('Sua resposta')).toHaveValue('Som alto')
  })
  it('quem está na berlinda só espera', () => {
    show('rankWrite', { items: [] }, { me: 'p0' })
    expect(screen.getByText('Estão falando de você')).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).toBeNull()
  })
})

describe('revelação', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })
  const run = async (list: number[]) => { for (const ms of list) await act(async () => { await vi.advanceTimersByTimeAsync(ms) }) }

  it('abre do 5º ao 1º, e o placar só entra no fim', async () => {
    const { container, onSound } = show('roundReveal', { lastRound }, { me: 'p2' })
    expect(container.textContent).not.toContain('Pizza')
    await run(RANK_STEPS.slice(0, 1))
    expect(screen.getByText('<b>Vaga</b>')).toBeInTheDocument()
    await run(RANK_STEPS.slice(1, 4))
    expect(container.textContent).not.toContain('De você')
    expect(screen.getByText('E em primeiro...')).toBeInTheDocument()
    await run(RANK_STEPS.slice(4, 5))
    expect(screen.getByLabelText('Acertaram: Bia, Você')).toBeInTheDocument()
    expect(container.querySelector('.rank-tally')).toBeNull()
    await run(RANK_STEPS.slice(5))
    expect(screen.getByText('Acertou uma')).toBeInTheDocument()
    expect(container.querySelectorAll('.rank-tally li')).toHaveLength(3)
    expect(onSound.mock.calls.map((c) => c[0])).toEqual(['aberto', 'aberto', 'aberto', 'aberto', 'suspense', 'aberto', 'premio'])
  })
  it('quem está na berlinda lê sobre si, com os próprios pontos', async () => {
    show('roundReveal', { lastRound }, { me: 'p0' })
    await run(RANK_STEPS)
    expect(screen.getByRole('status')).toHaveTextContent('A galera te conhece+4')
    expect(screen.getByText('Bia cravou as cinco: leva 7!')).toBeInTheDocument()
  })
  it('na TV, abre com suspense e soma o placar só no fim', async () => {
    const onSound = vi.fn()
    const game = { id: 'g', modeId: 'ranking-maluco', phase: 'roundReveal', players, result: null, rank: { ...base, lastRound } } as unknown as GameState
    const { container } = render(<TvRank game={game} resumed={false} onSound={onSound} />)
    const board = () => within(screen.getByRole('list', { name: 'Placar' })).getAllByRole('listitem').map((li) => li.textContent)
    expect(screen.queryByRole('list', { name: 'Placar' })).toBeNull()
    expect(screen.getByText('Será que conhecem Ana mesmo?')).toBeInTheDocument()
    await run(RANK_STEPS)
    expect(container.querySelectorAll('.tvr-order .is-open')).toHaveLength(5)
    expect(board()[0]).toContain('+7')
    expect(screen.getByText('Bia cravou as cinco: leva 7!')).toBeInTheDocument()
  })
  it('TV recém-aberta: tudo pronto, sem som', () => {
    const onSound = vi.fn()
    const game = { id: 'g', modeId: 'ranking-maluco', phase: 'roundReveal', players, result: null, rank: { ...base, lastRound } } as unknown as GameState
    const { container } = render(<TvRank game={game} resumed onSound={onSound} />)
    expect(container.querySelectorAll('.is-open')).toHaveLength(5)
    expect(onSound).not.toHaveBeenCalled()
  })
})

it('fim: destaques e quem ganhou', () => {
  const rank = { ...base, highlights: { knowsAll: { playerIds: ['p1'], count: 9 }, openBook: { playerId: 'p0', points: 4 } } } as RankState
  render(<RankRevealView result={{ winnerPlayerIds: ['p1'], reason: '7 pontos' } as never} players={players} rank={rank} currentPlayerId="p1" isHost onReset={vi.fn()} loading={false} />)
  expect(screen.getByText('Você acertou mais: 9 posições')).toBeInTheDocument()
  expect(screen.getByText('Ana é um livro aberto: foi quem a galera mais acertou')).toBeInTheDocument()
})

it('as frases da rodada combinam com quem lê', () => {
  const nick = (id: string) => ({ p0: 'Você', p1: 'Bia', p2: 'Caio' })[id] ?? '?'
  expect(verdictOf({ ...lastRound, points: { p1: 2, p2: 2 } }, nick)).toBe('Bia e Caio acertaram mais sobre você')
  expect(verdictOf({ ...lastRound, points: { p1: 0 } }, nick)).toBe('Ninguém conhece você')
  expect(verdictOf({ ...lastRound, points: {} }, nick)).toBe('Ninguém arriscou')
  expect(ownerLine(lastRound, nick)).toBe('Você leva a média da galera: +4')
})

describe('TV simples', () => {
  const simple = (phase: string, more: object = {}) => simpleScreen({
    room: { id: 'r', code: 'ABC234', modeId: 'ranking-maluco', config: {}, players }, serverNow: 0,
    game: { id: 'g', modeId: 'ranking-maluco', phase, players, turnExpiresAt: null, result: phase === 'reveal' ? { winnerPlayerIds: ['p2'] } : null, rank: { ...base, ...more } },
  } as never, 'https://x.y')
  it('mostra cada fase e escapa o que as pessoas escrevem', () => {
    const { html } = simple('rankOrder', { sentIds: ['p1'] })
    expect(html).toContain('1 de 3 mandaram')
    expect(html).toContain('&lt;b&gt;Vaga&lt;/b&gt;')
    expect(html).not.toMatch(/<b>Vaga|<i>Caio|var\(--|\.webp|grid/)
    expect(simple('rankWrite', { items: [] }).html).toContain('Escrevam no celular')
    expect(simple('reveal').html).toContain('&lt;i&gt;Caio&lt;/i&gt;')
  })
  it('revela antes de o celular mostrar, e cada rodada é uma tela nova', () => {
    const { html, key } = simple('roundReveal', { lastRound })
    const waits = [...html.matchAll(/data-(?:ate|depois)="(\d+)"/g)].map((m) => Number(m[1]))
    expect(waits).toHaveLength(2)
    expect(Math.max(...waits) + 2500).toBeLessThanOrEqual(RANK_ROUND_MS)
    expect(simple('roundReveal', { lastRound, moment: '2' }).key).not.toBe(key)
  })
})
