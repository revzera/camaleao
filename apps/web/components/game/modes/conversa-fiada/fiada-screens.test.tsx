// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import type { GameState } from '@/components/game/game-types'
import type { FiadaRound, FiadaState } from '@/lib/game/modes/conversa-fiada'
import { simpleScreen } from '@/lib/game/tv-simple'
import type { TvState } from '@/lib/game/tv'
import { TV_SCENES } from '@/components/tv/scenes'
import { fiadaEndMs, fiadaRoundMs, fiadaRoundSteps, revealAt, revealOrder } from '@/components/tv/fiada-timing'
import { PhaseFiada } from './phase-fiada'
import { FiadaRevealView } from './reveal-view'

vi.mock('canvas-confetti', () => ({ default: vi.fn() }))

const players = ['Ana', 'Bia', 'Caio', 'Duda'].map((nick, i) => ({ id: `p${i}`, nick, color: '#3A47A6', isHost: i === 0, connected: true }))
const ids = players.map((p) => p.id)
const base: FiadaState = {
  roundNumber: 1, roundCount: 3, moment: '0:answering', word: 'alfarrábio', kind: 'substantivo', scores: { p0: 0, p1: 0, p2: 0, p3: 0 },
  activePlayerIds: ids, expectedIds: ids, doneIds: [], options: null, lastRound: null, isLast: false, bestLie: null,
}
const texts = ['Tempero do deserto', 'Livro velho', 'Dor no pé']
const voting: FiadaState = { ...base, moment: '0:cardVoting', options: texts.map((text, i) => ({ number: i + 1, text })) }
const round: FiadaRound = {
  word: 'alfarrábio', kind: 'substantivo', gains: { p0: 4, p2: 2 },
  options: [
    { number: 1, text: texts[0], truth: false, authorIds: ['p0'], voterIds: ['p1', 'p3'] },
    { number: 2, text: texts[1], truth: true, authorIds: [], voterIds: ['p0', 'p2'] },
    { number: 3, text: texts[2], truth: false, authorIds: ['p1', 'saiu'], voterIds: [] },
  ],
}
const reveal: FiadaState = { ...base, moment: '0:roundReveal', expectedIds: [], scores: { p0: 4, p1: 0, p2: 2, p3: 0 }, lastRound: round }
const result = { winner: 'players', impostorIds: [], eliminatedId: null, reason: 'A melhor lábia da mesa', winnerPlayerIds: ['p0'] }
const ended: FiadaState = { ...reveal, moment: '0:reveal', lastRound: null, bestLie: { word: 'alfarrábio', text: texts[0], authorIds: ['p0'], fooled: 2 } }

let mine: unknown
beforeEach(() => {
  mine = { text: null, mine: null, vote: null }
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => mine })))
  vi.useFakeTimers()
})
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals() })
/** Aos poucos: cada passo da animação só arma o relógio do próximo depois de aparecer. */
async function wait(ms: number) {
  for (let left = ms; left >= 0; left -= 100) await act(async () => { await vi.advanceTimersByTimeAsync(Math.min(100, left)) })
}

const gameOf = (phase: string, fiada: FiadaState, extra: object = {}) =>
  ({ id: 'g', modeId: 'conversa-fiada', phase, players, turnExpiresAt: null, answerTimeSec: 90, result: null, fiada, ...extra }) as unknown as GameState

function phone(phase: string, fiada: FiadaState, { me = 'p1', onTv = false, extra = {}, ok = true } = {}) {
  const onMove = vi.fn(async () => ok)
  const onSound = vi.fn()
  render(<PhaseFiada gameId="g" game={gameOf(phase, fiada, extra)} fiada={fiada} currentPlayerId={me} isHost={me === 'p0'} loading={false} onMove={onMove} onSound={onSound} onTv={onTv} />)
  return { onMove, onSound }
}

describe('Conversa Fiada no celular', () => {
  it('escreve e manda com o momento da tela; sem palavra não manda', async () => {
    const { onMove } = phone('answering', base)
    const send = screen.getByRole('button', { name: 'Mandar definição' })
    const box = screen.getByLabelText('Sua definição de alfarrábio')
    fireEvent.change(box, { target: { value: ' ... ' } })
    expect(send).toBeDisabled()
    fireEvent.change(box, { target: { value: 'Peixe de rio' } })
    fireEvent.click(send)
    await wait(0)
    expect(onMove).toHaveBeenCalledWith({ move: 'write', moment: '0:answering', text: 'Peixe de rio' })
  })

  it('se o servidor recusar, o texto continua na tela', async () => {
    phone('answering', base, { ok: false })
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Peixe' } })
    fireEvent.click(screen.getByRole('button', { name: 'Mandar definição' }))
    await wait(0)
    expect(screen.getByRole('textbox')).toHaveValue('Peixe')
  })

  it('o tempo acabando, o rascunho vai sozinho, uma vez só', async () => {
    const { onMove } = phone('answering', base, { extra: { turnExpiresAt: Date.now() + 4000 } })
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Peixe de rio' } })
    await wait(1000)
    expect(onMove).not.toHaveBeenCalled()
    await wait(2800)
    expect(onMove).toHaveBeenCalledTimes(1)
  })

  it('já escreveu: vê o próprio texto e pode mudar', async () => {
    mine = { text: 'Peixe de rio', mine: null, vote: null }
    phone('answering', { ...base, doneIds: ['p1'] })
    await wait(0)
    expect(screen.getByText('Peixe de rio')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Mudar/ }))
    expect(screen.getByRole('textbox')).toHaveValue('Peixe de rio')
  })

  it('só o host fecha sem esperar', () => {
    phone('answering', { ...base, doneIds: ['p1'] }, { me: 'p1' })
    expect(screen.queryByRole('button', { name: /Fechar sem esperar/ })).toBeNull()
    const { onMove } = phone('answering', { ...base, doneIds: ['p1'] }, { me: 'p0' })
    fireEvent.click(screen.getByRole('button', { name: /Fechar sem esperar/ }))
    expect(onMove).toHaveBeenCalledWith({ move: 'close', moment: '0:answering' })
  })

  it('na votação, a própria fica travada, e a recusa do servidor desfaz a escolha', async () => {
    mine = { text: 'Livro antigo', mine: 2, vote: null }
    const { onMove } = phone('cardVoting', voting, { ok: false })
    await wait(0)
    const own = screen.getByRole('button', { name: /Livro velho/ })
    expect(own).toBeDisabled()
    expect(own).toHaveTextContent('Juntamos com a sua: “Livro antigo”')
    const other = screen.getByRole('button', { name: /Dor no pé/ })
    fireEvent.click(other)
    expect(onMove).toHaveBeenCalledWith({ move: 'vote', moment: '0:cardVoting', option: 3 })
    await wait(0)
    expect(other).toHaveAttribute('aria-pressed', 'false')
  })

  it('antes de saber qual é a sua, não deixa votar', () => {
    phone('cardVoting', voting)
    expect(screen.getByRole('button', { name: /Dor no pé/ })).toBeDisabled()
  })

  it('texto com código aparece como texto', async () => {
    phone('cardVoting', { ...voting, options: [{ number: 1, text: '<img src=x onerror=alert(1)>' }] })
    expect(screen.getByText('<img src=x onerror=alert(1)>')).toBeInTheDocument()
  })

  it('sem TV, abre uma por uma, com a verdadeira por último, e dá pra pular', async () => {
    phone('roundReveal', reveal)
    expect(screen.queryByText('Dor no pé')).toBeNull()
    await wait(1400)
    expect(screen.getByText('Dor no pé')).toBeInTheDocument()
    expect(screen.queryByText('Livro velho')).toBeNull()
    expect(screen.queryByText('Inventou')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar tudo' }))
    expect(screen.getByText('É a verdadeira!')).toBeInTheDocument()
    expect(screen.getByText('Você não pontuou nesta')).toBeInTheDocument()
    expect(screen.getByText('Quem saiu')).toBeInTheDocument()
  })

  it('com TV, espera ela terminar de revelar', async () => {
    phone('roundReveal', reveal, { onTv: true, me: 'p0' })
    expect(screen.getByText('Olhe pra TV')).toBeInTheDocument()
    await wait(fiadaRoundMs(round) - 100)
    expect(screen.queryByText('É a verdadeira!')).toBeNull()
    await wait(200)
    expect(screen.getByText('Você fez 4 pontos')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Próxima palavra/ })).toBeInTheDocument()
  })

  it('fim: quem ganhou, a mentira da noite e a classificação', () => {
    render(<FiadaRevealView result={result as never} players={players} fiada={ended} currentPlayerId="p0" isHost onReset={vi.fn()} loading={false} />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Você')
    expect(screen.getByText('Enganou 2 pessoas')).toBeInTheDocument()
  })
})

describe('Conversa Fiada na TV', () => {
  const tv = (phase: string, fiada: FiadaState, { resumed = false, extra = {} } = {}) => {
    const Scene = TV_SCENES['conversa-fiada']
    const onSound = vi.fn()
    const { container } = render(<Scene game={gameOf(phase, fiada, extra)} resumed={resumed} onSound={onSound} />)
    return { container, sounds: () => onSound.mock.calls.map((c) => c[0]) }
  }

  it('escrevendo: palavra e quem já escreveu', () => {
    tv('answering', { ...base, doneIds: ['p2'] })
    expect(screen.getByRole('heading')).toHaveTextContent('alfarrábio')
    expect(screen.getByText('1 de 4 escreveram')).toBeInTheDocument()
    expect(screen.getAllByTitle('Já escreveu')).toHaveLength(1)
  })

  it('votando: cartões numerados, sem dono', () => {
    const { container } = tv('cardVoting', { ...voting, doneIds: ['p2'] })
    expect([...container.querySelectorAll('.tvf-board li')].map((li) => li.textContent)).toEqual(texts.map((t, i) => `${i + 1}${t}`))
    expect(screen.getByTitle('Caio já votou')).toBeInTheDocument()
  })

  it('revelação: falsas primeiro, da que enganou menos pra mais, e o placar só no fim', async () => {
    expect(revealOrder(round).map((o) => o.number)).toEqual([3, 1, 2])
    const steps = fiadaRoundSteps(round)
    expect(steps).toHaveLength(revealOrder(round).length * 2 + 1)
    expect(revealAt(steps.length, 3)).toEqual({ shown: 2, open: false, done: true })

    const { container } = tv('roundReveal', reveal)
    const card = () => container.querySelector('.tvf-card')
    expect(card()).toBeNull()
    await wait(steps[0])
    expect(card()).toHaveTextContent('Dor no pé')
    expect(card()).not.toHaveTextContent('Mentira!')
    await wait(steps[1])
    expect(card()).toHaveTextContent('Bia')
    expect(card()).toHaveTextContent('Mentira!')
    await wait(steps[2] + steps[3] + 200)
    expect(card()).toHaveTextContent('Tempero do deserto')
    expect(container.querySelector('.tvf-fell')).toHaveTextContent(/Caíram nessa.*Bia.*Duda/)
    await wait(steps[4] + steps[5])
    expect(card()).toHaveTextContent('Verdadeira!')
    expect(container.querySelector('.tv-ranking')).toBeNull()
    await wait(steps[6])
    expect(container.querySelector('.tv-ranking')).toHaveTextContent(/Ana\+44/)
  })

  it('reaberta no meio, mostra o final sem som', async () => {
    const { container, sounds } = tv('roundReveal', reveal, { resumed: true })
    expect(container.querySelector('.tv-ranking')).not.toBeNull()
    await wait(20_000)
    expect(sounds()).toEqual([])
  })

  it('fim: a mentira da noite, depois o pódio e a coroa no tempo que o celular espera', async () => {
    const { container, sounds } = tv('reveal', ended, { extra: { result } })
    expect(screen.getByText('A mentira da noite')).toBeInTheDocument()
    expect(sounds()).toEqual(['premio'])
    await wait(fiadaEndMs(true))
    expect(container.querySelectorAll('.tvf-podium li.is-up')).toHaveLength(3)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Ana')
    expect(sounds().at(-1)).toBe('coroa')
  })

  it('TV simples: acompanha todas as etapas e escapa o que foi digitado', () => {
    const simple = (phase: string, fiada: FiadaState, extra: object = {}) => simpleScreen({
      room: { id: 'r', code: 'ABC234', modeId: 'conversa-fiada', config: {}, players }, serverNow: 0, game: gameOf(phase, fiada, extra),
    } as unknown as TvState, 'https://x')
    expect(simple('answering', base).html).toContain('alfarrábio')
    expect(simple('cardVoting', { ...voting, options: [{ number: 1, text: '<b>oi</b>' }] }).html).toContain('&lt;b&gt;oi&lt;/b&gt;')
    expect(simple('roundReveal', reveal).html).toMatch(/Mentira![\s\S]*Verdadeira!/)
    expect(simple('reveal', ended, { result }).html).toContain('A mentira da noite')
    expect(simple('answering', base).key).not.toBe(simple('answering', { ...base, moment: '1:answering' }).key)
  })
})
