// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import type { MedidaPrivate, MedidaState } from '@/lib/game/modes/na-medida'
import { medidaRoundMs } from '@/components/tv/na-medida-timing'
import { NAIL_MS, SPIN_MS } from './dial'
import { PhaseMedida } from './phase-medida'
import { MedidaRevealView } from './reveal-view'

vi.mock('canvas-confetti', () => ({ default: vi.fn() }))

const players = ['Ana', 'Bia', 'Caio'].map((nick, i) => ({ id: `p${i}`, nick, color: '#3A47A6', isHost: i === 1, connected: true }))
const ids = players.map((p) => p.id)
const ruler = { left: 'Dá vergonha', right: 'Dá orgulho', clue: '<b>Karaokê</b>' }
const base = {
  moment: '1.0', style: 'situacao', round: 1, totalRounds: 3, medidorId: 'p0', activePlayerIds: ids, scores: { p0: 4, p1: 4, p2: 0 },
  skipped: null, ruler: null, confirmedIds: [], lastRound: null, highlights: null,
} as unknown as MedidaState
const lastRound = { medidorId: 'p0', ...ruler, target: 70, guesses: { p1: 71, p2: 5 }, points: { p1: 4, p2: 0 }, medidorPoints: 2 }
const secret = { left: ruler.left, right: ruler.right, idea: 'churrasco', target: 73, canSwap: true }

function show(phase: string, medida: Partial<MedidaState>, { me = 'p1', isHost = false, mine = { secret: null, guess: null } as MedidaPrivate, onTv = false, ok = true } = {}) {
  const onMove = vi.fn(async () => ok)
  const view = render(
    <PhaseMedida gameId="g" phase={phase} medida={{ ...base, ...medida }} players={players} currentPlayerId={me} isHost={isHost}
      loading={false} onMove={onMove} onSound={vi.fn()} preview={mine} onTv={onTv} />,
  )
  return { onMove, ...view }
}
const button = (name: RegExp | string) => screen.getByRole('button', { name })

describe('Medidor', () => {
  it('vê o ponto, escreve e manda sem espaço sobrando', () => {
    const { onMove } = show('medidaClue', {}, { me: 'p0', mine: { secret, guess: null } })
    expect(screen.getByText(/ponto secreto está em 73/)).toBeInTheDocument()
    expect(screen.getByText('Travou? Pense em: churrasco')).toBeInTheDocument()
    expect(button('Mandar')).toBeDisabled()
    fireEvent.change(screen.getByLabelText('Sua situação'), { target: { value: '  Karaokê ' } })
    fireEvent.click(button('Mandar'))
    expect(onMove).toHaveBeenCalledWith({ move: 'clue', text: 'Karaokê', moment: '1.0' })
  })
  it('o ponteiro gira com a tampa fechada, e ela abre quando ele para', async () => {
    vi.useFakeTimers()
    const { container } = show('medidaClue', {}, { me: 'p0', mine: { secret, guess: null } })
    expect(container.querySelector('.med-lid.is-open')).toBeNull()
    await act(async () => { await vi.advanceTimersByTimeAsync(SPIN_MS + 20) })
    expect(container.querySelector('.med-lid.is-open')).not.toBeNull()
    vi.useRealTimers()
  })
  it('só gira de novo enquanto pode', () => {
    const { onMove, unmount } = show('medidaClue', {}, { me: 'p0', mine: { secret, guess: null } })
    fireEvent.click(button(/Girar de novo/))
    expect(onMove).toHaveBeenCalledWith({ move: 'swap', moment: '1.0' })
    unmount()
    show('medidaClue', {}, { me: 'p0', mine: { secret: { ...secret, canSwap: false }, guess: null } })
    expect(screen.queryByRole('button', { name: /Girar de novo/ })).toBeNull()
  })
  it('os outros já veem os opostos, sem o ponto; passar a vez pede confirmação e é só do host', () => {
    const { container, onMove, unmount } = show('medidaClue', { ruler: { ...ruler, clue: null } }, { isHost: true })
    expect(container.textContent).toContain('Dá vergonha')
    expect(container.querySelector('.med-band')).toBeNull()
    fireEvent.click(button(/Passar a vez de Ana/))
    expect(onMove).not.toHaveBeenCalled()
    fireEvent.click(button('Passar mesmo'))
    expect(onMove).toHaveBeenCalledWith({ move: 'skip', moment: '1.0' })
    unmount()
    show('medidaClue', {})
    expect(screen.queryByRole('button')).toBeNull()
  })
})

describe('ponteiro', () => {
  it('anda pelo teclado, sem passar das pontas', () => {
    show('medidaGuess', { ruler })
    const slider = screen.getByRole('slider', { name: 'Ponteiro entre Dá vergonha e Dá orgulho' })
    expect(slider).toHaveAttribute('aria-valuenow', '50')
    fireEvent.keyDown(slider, { key: 'ArrowRight' })
    fireEvent.keyDown(slider, { key: 'PageUp' })
    expect(slider).toHaveAttribute('aria-valuenow', '61')
    fireEvent.keyDown(slider, { key: 'End' })
    fireEvent.keyDown(slider, { key: 'ArrowRight' })
    expect(slider).toHaveAttribute('aria-valuenow', '100')
    fireEvent.keyDown(slider, { key: 'Home' })
    expect(slider).toHaveAttribute('aria-valuetext', '0 de 100, mais pra Dá vergonha')
  })
  it('segue o dedo', () => {
    show('medidaGuess', { ruler })
    const slider = screen.getByRole('slider')
    slider.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 230 }) as DOMRect
    fireEvent.pointerDown(slider, { clientX: 200, clientY: 50 })
    fireEvent.pointerMove(slider, { clientX: 300, clientY: 100 })
    expect(slider).toHaveAttribute('aria-valuenow', '75')
    fireEvent.pointerUp(slider)
    fireEvent.pointerMove(slider, { clientX: 100, clientY: 100 })
    expect(slider).toHaveAttribute('aria-valuenow', '75')
  })
  it('segurar o rosto parado crava uma vez só; mexer ou soltar antes, não', async () => {
    vi.useFakeTimers()
    const { onMove } = show('medidaGuess', { ruler })
    const slider = screen.getByRole('slider')
    slider.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 230 }) as DOMRect
    const wait = () => act(async () => { await vi.advanceTimersByTimeAsync(NAIL_MS + 20) })
    const onFace = { clientX: 200, clientY: 88 }
    fireEvent.pointerDown(slider, onFace)
    await act(async () => { await vi.advanceTimersByTimeAsync(NAIL_MS - 100) })
    fireEvent.pointerUp(slider)
    await wait()
    fireEvent.pointerDown(slider, onFace)
    fireEvent.pointerMove(slider, { clientX: 230, clientY: 88 })
    await wait()
    fireEvent.pointerUp(slider)
    expect(onMove).not.toHaveBeenCalled()
    fireEvent.keyDown(slider, { key: 'Home' })
    fireEvent.pointerDown(slider, { clientX: 88, clientY: 200 })
    await wait()
    await wait()
    fireEvent.pointerUp(slider)
    expect(onMove).toHaveBeenCalledExactlyOnceWith({ move: 'place', value: 0, moment: '1.0' })
    expect(button('Confirmado')).toBeDisabled()
    vi.useRealTimers()
  })
  it('confirma, e dá pra mudar depois', async () => {
    const { onMove, container } = show('medidaGuess', { ruler })
    await act(async () => { fireEvent.click(button('Confirmar')) })
    expect(onMove).toHaveBeenLastCalledWith({ move: 'place', value: 50, moment: '1.0' })
    expect(button('Confirmado')).toBeDisabled()
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowLeft' })
    await act(async () => { fireEvent.click(button('Mudar pra cá')) })
    expect(onMove).toHaveBeenLastCalledWith({ move: 'place', value: 49, moment: '1.0' })
    // O que a pessoa digitou é texto, nunca HTML.
    expect(container.querySelector('h2')?.textContent).toBe('<b>Karaokê</b>')
  })
  it('se o envio falhar, não diz que marcou', async () => {
    show('medidaGuess', { ruler }, { ok: false })
    await act(async () => { fireEvent.click(button('Confirmar')) })
    expect(button('Confirmar')).toBeEnabled()
  })
  it('quem recarregou volta pro lugar que tinha marcado', () => {
    show('medidaGuess', { ruler }, { mine: { secret: null, guess: 62 } })
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '62')
    expect(button('Confirmado')).toBeDisabled()
  })
  it('host que já marcou, ou que é o Medidor, pode fechar sem esperar', () => {
    const { onMove, unmount } = show('medidaGuess', { ruler, confirmedIds: ['p1'] }, { isHost: true, mine: { secret: null, guess: 62 } })
    fireEvent.click(button('Fechar sem esperar (falta 1)'))
    expect(onMove).toHaveBeenCalledWith({ move: 'close', moment: '1.0' })
    unmount()
    show('medidaGuess', { ruler }, { me: 'p0', isHost: true, mine: { secret, guess: null } })
    expect(button('Fechar sem esperar (faltam 2)')).toBeEnabled()
    expect(screen.queryByRole('slider')).toBeNull()
  })
})

describe('revelação', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('segura o resultado até a tampa abrir', async () => {
    show('roundReveal', { lastRound })
    expect(screen.queryByText('Na mosca!')).toBeNull()
    for (let i = 0; i < 6; i++) await act(async () => { await vi.advanceTimersByTimeAsync(2000) })
    expect(screen.getByText('Na mosca!')).toBeInTheDocument()
    expect(screen.getByText('Ana leva a média de vocês: +2')).toBeInTheDocument()
    expect(document.querySelector('.med-gain')).toHaveTextContent('+4')
  })
  it('com TV, o celular espera a TV contar', async () => {
    show('roundReveal', { lastRound }, { onTv: true, isHost: true })
    expect(screen.queryByText('Na mosca!')).toBeNull()
    await act(async () => { await vi.advanceTimersByTimeAsync(medidaRoundMs(2) + 50) })
    expect(screen.getByText('Na mosca!')).toBeInTheDocument()
    expect(button('Próxima rodada')).toBeEnabled()
  })
  it('no fim, empate divide a coroa', () => {
    render(<MedidaRevealView result={{ winner: 'players', impostorIds: [], eliminatedId: null, reason: '4 pontos', winnerPlayerIds: ['p0', 'p1'] } as never}
      players={players} medida={{ ...base, highlights: { bullseyes: null, clearest: { playerId: 'p1', clue: 'Karaokê', points: 4 } } }} currentPlayerId="p1" isHost onReset={vi.fn()} loading={false} />)
    expect(screen.getByRole('heading', { name: 'Ana e Você' })).toBeInTheDocument()
    expect(screen.getAllByText('1º')).toHaveLength(2)
    expect(screen.getByText('A dica mais clara foi a sua')).toBeInTheDocument()
  })
})
