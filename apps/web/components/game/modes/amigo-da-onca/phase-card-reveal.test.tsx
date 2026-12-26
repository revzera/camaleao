// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import { PhaseCardReveal } from './phase-card-reveal'

const players = ['Ana', 'Bia', 'Caio'].map((nick, i) => ({ id: `p${i}`, nick, color: '#3A47A6', isHost: i === 0 }))
const onca = {
  goal: 5, scores: { p0: 0, p1: 2, p2: 0 }, activePlayerIds: ['p0', 'p1', 'p2'], roundNumber: 1, ballot: '0',
  readerId: null, card: null, votedPlayerIds: [], revoteCandidates: null, lastRound: null, hasWinner: false,
}
const votes = { p0: 'p1', p1: 'p1', p2: 'p0' }

describe('PhaseCardReveal: som e animação andam juntos', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  function show(shares: Record<string, number>) {
    const onSound = vi.fn()
    const round = { cardId: 'x', text: 'Quem some?', theme: 'caos', votes, shares }
    render(<PhaseCardReveal onca={onca as never} round={round as never} players={players as never} isHost loading={false} onNext={vi.fn()} onSound={onSound} />)
    return () => onSound.mock.calls.map((c) => c[0])
  }
  const wait = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms) })

  it('suspense, um som por voto aberto e só então a carta entregue', async () => {
    const sounds = show({ p1: 2 })
    expect(sounds()).toEqual(['suspense'])
    await wait(2000)
    await wait(550)
    await wait(550)
    expect(sounds()).toEqual(['suspense', 'aberto', 'aberto', 'aberto'])
    expect(screen.queryByText('levou a carta')).not.toBeInTheDocument()
    await wait(900)
    expect(sounds().at(-1)).toBe('leva')
    expect(screen.getByText('levou a carta')).toBeInTheDocument()
    expect(screen.getByText('Próxima carta')).toBeInTheDocument()
  })

  it('"Mostrar tudo" pula direto pra quem levou', async () => {
    const sounds = show({ p1: 2 })
    await act(async () => { screen.getByRole('button', { name: 'Mostrar tudo' }).click() })
    expect(sounds()).toEqual(['suspense', 'leva'])
  })

  it('com revota, mostra os votos dela e por que quem empatou ficou de fora', async () => {
    const round = { cardId: 'x', text: 'Quem some?', theme: 'caos', votes: { p0: 'p0', p1: 'p1', p2: 'p2' }, revote: { p0: 'p1', p1: 'p1', p2: 'p0' }, shares: { p1: 2 } }
    const { container } = render(<PhaseCardReveal onca={onca as never} round={round as never} players={players as never} isHost settled loading={false} onNext={vi.fn()} onSound={vi.fn()} />)
    expect(screen.getByText('levou a carta na revota')).toBeInTheDocument()
    expect(screen.getByText('Empate com 1 voto: Ana, Bia e Caio. Na revota, Ana e Caio ficaram de fora.')).toBeInTheDocument()
    const rows = [...container.querySelectorAll('.tally li')].map((li) => [li.querySelector('strong')?.textContent, [...li.querySelectorAll('.onca-voters [title]')].map((v) => v.getAttribute('title'))])
    expect(rows).toEqual([['Bia', ['Ana', 'Bia']], ['Ana', ['Caio']], ['Caio', []]])
  })

  it('votação unânime: a patada vem depois de quem levou, sem segurar o botão', async () => {
    const onSound = vi.fn()
    const round = { cardId: 'x', text: 'Quem some?', theme: 'caos', votes: { p0: 'p1', p1: 'p1', p2: 'p1' }, shares: { p1: 2 } }
    render(<PhaseCardReveal onca={onca as never} round={round as never} players={players as never} isHost loading={false} onNext={vi.fn()} onSound={onSound} />)
    await act(async () => { screen.getByRole('button', { name: 'Mostrar tudo' }).click() })
    expect(screen.getByText('Próxima carta')).toBeInTheDocument()
    expect(screen.queryByText('Unanimidade!')).toBeNull()
    await wait(1500)
    expect(screen.getByText('Unanimidade!')).toBeInTheDocument()
    await wait(300)
    expect(onSound.mock.calls.map((c) => c[0])).toEqual(['suspense', 'leva', 'patada'])
  })

  it('empate final rasga a carta', async () => {
    const sounds = show({ p0: 1, p1: 1 })
    for (const ms of [2000, 550, 550, 900]) await wait(ms)
    expect(sounds().at(-1)).toBe('rasgou')
    expect(screen.getByText('Empate de novo: a carta rasgou, meia pra cada.')).toBeInTheDocument()
  })
})
