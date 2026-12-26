// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { act, render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { actMs } from '@/components/tv/top10-timing'
import { PhaseAnswering } from './phase-answering'
import type { GameState } from '@/components/game/game-types'

function makeGame(overrides: Partial<GameState> = {}): GameState {
  return {
    id: 'g1',
    phase: 'answering',
    modeId: 'top10-duvido',
    turnOrder: ['p1', 'p2'],
    currentTurnPlayerId: 'p1',
    top10Title: 'Top 10 filmes',
    currentClueQuestion: null,
    clueRoundQuestions: null,
    clues: [],
    voteCount: 0,
    votedPlayerIds: [],
    eligibleVoters: 2,
    votingExpiresAt: null,
    turnExpiresAt: null,
    answerTimeSec: null,
    livesByPlayer: { p1: 3, p2: 3 },
    pendingAnswer: null,
    answers: [],
    result: null,
    players: [
      { id: 'p1', nick: 'Ana', color: '#111', isHost: true, connected: true },
      { id: 'p2', nick: 'Bia', color: '#222', isHost: false, connected: true },
    ],
    teams: null,
    teamNames: null,
    teamScores: null,
    currentRound: null,
    roundCount: null,
    currentQuestion: null,
    answeredPlayerIds: [],
    revealOrder: null,
    revealStep: 0,
    currentRoundResult: null,
    roundHistory: null,
    departedPlayerIds: [],
    ...overrides,
  }
}

describe('PhaseAnswering', () => {
  it('mostra input para quem está na vez', () => {
    render(
      <PhaseAnswering
        game={makeGame()}
        currentPlayerId="p1"
        answerInput=""
        setAnswerInput={vi.fn()}
        onSend={vi.fn()}
        onChallenge={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByPlaceholderText('Diga um item da lista...')).toBeInTheDocument()
  })

  it('mostra espera para quem não está na vez', () => {
    render(
      <PhaseAnswering
        game={makeGame()}
        currentPlayerId="p2"
        answerInput=""
        setAnswerInput={vi.fn()}
        onSend={vi.fn()}
        onChallenge={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByText('Esperando Ana')).toBeInTheDocument()
  })

  it('mostra a resposta pendente e permite duvidar de outro jogador com vidas', async () => {
    const onChallenge = vi.fn()
    render(
      <PhaseAnswering
        game={makeGame({ pendingAnswer: { playerId: 'p1', text: 'Matrix' } })}
        currentPlayerId="p2"
        answerInput=""
        setAnswerInput={vi.fn()}
        onSend={vi.fn()}
        onChallenge={onChallenge}
        loading={false}
      />,
    )
    expect(screen.getByText('Matrix')).toBeInTheDocument()
    const btn = screen.getByRole('button', { name: /Duvido!/ })
    expect(btn).not.toBeDisabled()
    await userEvent.click(btn)
    expect(onChallenge).toHaveBeenCalledTimes(1)
  })

  it('desabilita "Duvido!" para o próprio autor da resposta pendente', () => {
    render(
      <PhaseAnswering
        game={makeGame({ pendingAnswer: { playerId: 'p1', text: 'Matrix' }, currentTurnPlayerId: 'p2' })}
        currentPlayerId="p1"
        answerInput=""
        setAnswerInput={vi.fn()}
        onSend={vi.fn()}
        onChallenge={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByRole('button', { name: /Duvido!/ })).toBeDisabled()
  })

  it('desabilita "Duvido!" quando o jogador não tem vidas restantes', () => {
    render(
      <PhaseAnswering
        game={makeGame({ pendingAnswer: { playerId: 'p1', text: 'Matrix' }, livesByPlayer: { p1: 3, p2: 0 } })}
        currentPlayerId="p2"
        answerInput=""
        setAnswerInput={vi.fn()}
        onSend={vi.fn()}
        onChallenge={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByRole('button', { name: /Duvido!/ })).toBeDisabled()
  })

  it('envia resposta com Enter e chama onSend', () => {
    const onSend = vi.fn()
    render(
      <PhaseAnswering
        game={makeGame()}
        currentPlayerId="p1"
        answerInput="Matrix"
        setAnswerInput={vi.fn()}
        onSend={onSend}
        onChallenge={vi.fn()}
        loading={false}
      />,
    )
    fireEvent.keyDown(screen.getByPlaceholderText('Diga um item da lista...'), { key: 'Enter' })
    expect(onSend).toHaveBeenCalledTimes(1)
  })

  describe('com cena na TV', () => {
    const show = (game: Partial<GameState>, me: string, onTv = true) => (
      <PhaseAnswering game={makeGame(game)} currentPlayerId={me} answerInput="" setAnswerInput={vi.fn()} onSend={vi.fn()} onChallenge={vi.fn()} loading={false} onTv={onTv} />
    )
    const answers = [{ playerId: 'p2', nick: 'Bia', text: 'Titanic', order: 1, challenged: true, valid: false }]

    it('na vez: responde e vê o que já falaram, sem o veredito que a TV vai mostrar', () => {
      const { container } = render(show({ answers }, 'p1'))
      expect(screen.getByPlaceholderText('Diga um item da lista...')).toBeInTheDocument()
      expect(screen.getByText('Titanic')).toBeInTheDocument()
      expect(container).not.toHaveTextContent('blefe')
    })
    it('quem pode duvidar fica com o botão; quem falou só olha pra TV', () => {
      const game = { pendingAnswer: { playerId: 'p1', text: 'Matrix' }, currentTurnPlayerId: 'p2' }
      const { rerender } = render(show(game, 'p2'))
      expect(screen.getByRole('button', { name: /Duvido!/ })).toBeEnabled()
      rerender(show(game, 'p1'))
      expect(screen.queryByRole('button')).toBeNull()
      expect(screen.getByText('Você disse Matrix')).toBeInTheDocument()
    })
    it('quem perdeu a última vida descobre pela TV, e na hora se ela cair', () => {
      vi.useFakeTimers()
      const lost = { livesByPlayer: { p1: 1, p2: 0 } }
      const { rerender } = render(show(lost, 'p2'))
      expect(screen.queryByText(/Suas vidas acabaram/)).toBeNull()
      act(() => { vi.advanceTimersByTime(actMs('doubt')) })
      expect(screen.getByText(/Suas vidas acabaram/)).toBeInTheDocument()
      rerender(show(lost, 'p2', false))
      expect(screen.getByText('fora')).toBeInTheDocument()
      vi.useRealTimers()
    })
  })

  it('jogar a carta longe ou dar um tapa nela duvida; esbarrar não', () => {
    const onChallenge = vi.fn()
    const el = (me: string) => (
      <PhaseAnswering
        game={makeGame({ pendingAnswer: { playerId: 'p1', text: 'Matrix' }, currentTurnPlayerId: 'p2' })}
        currentPlayerId={me} answerInput="" setAnswerInput={vi.fn()} onSend={vi.fn()} onChallenge={onChallenge} loading={false}
      />
    )
    const { container, rerender } = render(el('p2'))
    const drag = (to: number, pause = 500) => {
      const card = container.querySelector('.mesa-middle')!
      const at = (type: string, clientX: number, time: number) => {
        const e = new MouseEvent(type, { bubbles: true, clientX, clientY: 0 })
        Object.defineProperty(e, 'timeStamp', { value: time })
        fireEvent(card, e)
      }
      at('pointerdown', 0, 1)
      if (to) at('pointermove', to, pause)
      at('pointerup', to, pause + 200)
    }
    drag(30)
    expect(onChallenge).not.toHaveBeenCalled()
    drag(120)
    expect(onChallenge).toHaveBeenCalledTimes(1)
    drag(0)
    expect(onChallenge).toHaveBeenCalledTimes(2)
    // Quem disse não duvida de si.
    rerender(el('p1'))
    drag(120)
    expect(onChallenge).toHaveBeenCalledTimes(2)
  })

  it('o que já saiu vira etiqueta, com o veredito de quem foi duvidado', () => {
    render(
      <PhaseAnswering
        game={makeGame({
          answers: [
            { playerId: 'p1', nick: 'Ana', text: 'Matrix', order: 0, challenged: false, valid: null },
            { playerId: 'p2', nick: 'Bia', text: 'Titanic', order: 1, challenged: true, valid: false },
          ],
        })}
        currentPlayerId="p1"
        answerInput=""
        setAnswerInput={vi.fn()}
        onSend={vi.fn()}
        onChallenge={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByText('Matrix')).toBeInTheDocument()
    expect(screen.queryByText('verdade')).toBeNull()
    expect(screen.getByText('blefe')).toBeInTheDocument()
  })

  it('sem TV, o veredito não aparece embaixo antes de a cena contar', async () => {
    vi.useFakeTimers()
    const said = { playerId: 'p1', nick: 'Ana', text: 'Matrix', order: 0, challenged: false, valid: null }
    const el = (game: GameState) => <PhaseAnswering game={game} currentPlayerId="p2" answerInput="" setAnswerInput={vi.fn()} onSend={vi.fn()} onChallenge={vi.fn()} loading={false} />
    const { rerender } = render(el(makeGame({ answers: [said], pendingAnswer: { playerId: 'p1', text: 'Matrix' } })))
    rerender(el(makeGame({ currentTurnPlayerId: 'p2', livesByPlayer: { p1: 2, p2: 3 }, answers: [{ ...said, challenged: true, valid: false, challengedBy: 'p2' }] })))
    expect(screen.getByText('DUVIDO!')).toBeInTheDocument()
    expect(screen.queryByText('blefe')).toBeNull()
    // Quem é a vez já pode escrever.
    expect(screen.getByPlaceholderText('Diga um item da lista...')).toBeEnabled()
    for (const ms of [1500, 2600]) { expect(screen.queryByText('blefe')).toBeNull(); await act(async () => { await vi.advanceTimersByTimeAsync(ms) }) }
    expect(screen.getByText('blefe')).toBeInTheDocument()
    vi.useRealTimers()
  })
})
