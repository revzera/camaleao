// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, render, screen } from '@testing-library/react'
import type { GameState, Player } from '@/components/game/game-types'
import { ImpostorRevealView } from './impostor-reveal-view'
import { PhaseGuess } from './phase-impostor-guess'
import { PHONE_BEAT_MS, phoneBeats } from './unmask'

vi.mock('canvas-confetti', () => ({ default: vi.fn() }))

type Result = NonNullable<GameState['result']>
const players: Player[] = ['Ana', 'Bia', 'Caio', 'Duda'].map((nick, i) => ({ id: `p${i}`, nick, color: '#3A47A6', isHost: i === 0, connected: true }))
const SECRET_WORDS = /Praia|Lugar de sol|Messi|Neymar/
const result = (over: Partial<Result> = {}): Result => ({
  winner: 'civilian', impostorIds: ['p1'], eliminatedId: 'p1', reason: 'Impostor foi pego', voteLog: [],
  revealSecrets: { civilian: { word: 'Praia', name: 'Messi' }, impostor: { hint: 'Lugar de sol', name: 'Neymar' } }, ...over,
})
const wait = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms) })
const vibrate = vi.fn()

function phone({ modeId = 'word-hint', me = 'p0', fresh = true, settled = false, guesserId = null as string | null, ...over }: Partial<Result> & { modeId?: string; me?: string; fresh?: boolean; settled?: boolean; guesserId?: string | null } = {}) {
  const onSound = vi.fn()
  const { container } = render(
    <ImpostorRevealView
      result={result(over)} players={players} clues={[]} modeId={modeId} turnOrder={[]} clueRoundQuestions={null}
      isHost={false} onReset={vi.fn()} loading={false} fresh={fresh} settled={settled} guesserId={guesserId} currentPlayerId={me} onSound={onSound}
    />,
  )
  return { container, sounds: () => onSound.mock.calls.map((c) => c[0]) }
}

beforeEach(() => {
  vi.useFakeTimers()
  vibrate.mockClear()
  Object.defineProperty(navigator, 'vibrate', { value: vibrate, configurable: true })
})
afterEach(() => { cleanup(); vi.useRealTimers() })

describe('segredo: ninguém descobre olhando o celular do lado', () => {
  for (const modeId of ['word-hint', 'hidden-name']) {
    it(`${modeId}: a pergunta é igual em todo celular, seja quem for o impostor`, async () => {
      const seen: unknown[] = []
      // O celular de cada pessoa da sala, com cada pessoa de impostor.
      for (const me of players) {
        for (const impostor of players) {
          const { container, sounds } = phone({ modeId, me: me.id, impostorIds: [impostor.id] })
          const start = container.innerHTML
          await wait(PHONE_BEAT_MS.ask - 1)
          expect(container.innerHTML).toBe(start)
          seen.push([start.replace(/_r_\w+_/g, 'id'), sounds(), vibrate.mock.calls.length])
          cleanup()
        }
      }
      for (const s of seen) expect(s).toEqual(seen[0])
      expect(String(seen[0])).toContain('Era impostor?')
      expect(String(seen[0])).not.toMatch(SECRET_WORDS)
    })
  }
  it('a vibração de quem levou os votos vem na mesma hora e do mesmo jeito, culpado ou não', async () => {
    const seen: unknown[] = []
    for (const impostorIds of [['p1'], ['p3']]) {
      phone({ me: 'p1', impostorIds })
      await wait(PHONE_BEAT_MS.ask - 1)
      expect(vibrate).not.toHaveBeenCalled()
      await wait(1)
      seen.push(vibrate.mock.calls.slice())
      vibrate.mockClear()
      cleanup()
    }
    expect(seen[0]).toHaveLength(1)
    expect(seen[1]).toEqual(seen[0])
  })
})

describe('quem era, no celular', () => {
  it('era o camaleão: a língua erra a mosca, e depois vem o resultado', async () => {
    const { container, sounds } = phone()
    await wait(PHONE_BEAT_MS.ask)
    expect(screen.getByRole('heading')).toHaveTextContent('Era impostor!')
    // Pego não come: a mosca continua solta e a língua volta mole.
    expect(container.querySelector('.dsf.is-guilty .is-limp')).not.toBeNull()
    expect(container.querySelector('.dsf-caught')).toBeNull()
    await wait(PHONE_BEAT_MS.guilty)
    expect(screen.getByText('Civis venceram!')).toBeInTheDocument()
    expect(container.querySelector('.dsf-screen')).toBeNull()
    expect(sounds()).toEqual(['votacao', 'leva', 'lingua', 'fim'])
  })
  it('não era: auréola, e quem escapou aparece logo depois', async () => {
    const { container } = phone({ winner: 'impostor', impostorIds: ['p3'] })
    await wait(PHONE_BEAT_MS.ask)
    expect(screen.getByRole('heading')).toHaveTextContent('Não era impostor!')
    expect(container.querySelector('.dsf-halo')).not.toBeNull()
    expect(container).not.toHaveTextContent('Duda')
    await wait(PHONE_BEAT_MS.clear)
    expect(screen.getByRole('heading')).toHaveTextContent('O impostor era outro!')
    expect(container).toHaveTextContent('Duda')
    expect(container.querySelector('.dsf.is-truth .dsf-caught')).not.toBeNull()
  })
  it('disfarce quebrado mostra o nome que estava na carta', async () => {
    const { container } = phone({ modeId: 'hidden-name' })
    await wait(PHONE_BEAT_MS.ask)
    expect(container).toHaveTextContent('A carta diziaNeymar')
    cleanup()
    // Dois escaparam: a carta só vem com eles, nunca na pergunta nem no inocente.
    const two = phone({ modeId: 'hidden-name', winner: 'impostor', impostorIds: ['p2', 'p3'] }).container
    await wait(PHONE_BEAT_MS.ask)
    expect(two).not.toHaveTextContent('Neymar')
    await wait(PHONE_BEAT_MS.clear)
    expect(two).toHaveTextContent('As cartas diziamNeymar')
  })
  it('vai direto pro resultado se a TV já contou, se abriu depois, se houve palpite ou se anulou', () => {
    for (const over of [{ settled: true }, { fresh: false }, { guesserId: 'p1' }, { winner: 'none' as const }]) {
      const { container } = phone(over)
      expect(container.querySelector('.dsf-screen')).toBeNull()
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
      cleanup()
    }
  })
  it('nenhum desfecho passa de 4 segundos', () => {
    const ms = (over: Partial<Result>) => phoneBeats({ result: result(over), guesserId: null }).reduce((t, b) => t + PHONE_BEAT_MS[b], 0)
    for (const over of [{}, { impostorIds: ['p1', 'p2'] }, { impostorIds: ['p3'] }, { eliminatedId: null }]) {
      expect(ms(over)).toBeGreaterThan(0)
      expect(ms(over)).toBeLessThanOrEqual(4000)
    }
  })
})

describe('última chance', () => {
  const props = { guessInput: '', setGuessInput: vi.fn(), onGuess: vi.fn(), onSkip: vi.fn(), loading: false, caught: players[1] }
  it('quem palpita já começa com o campo; os outros veem quem foi pego e depois o botão', async () => {
    render(<PhaseGuess {...props} isImpostor />)
    expect(screen.getByRole('button', { name: 'Palpitar' })).toBeInTheDocument()
    cleanup()
    render(<PhaseGuess {...props} isImpostor={false} isHost />)
    expect(screen.getByRole('heading')).toHaveTextContent('Era impostor!')
    await wait(PHONE_BEAT_MS.guilty)
    expect(screen.getByRole('button', { name: 'Encerrar sem palpite' })).toBeInTheDocument()
  })
})
