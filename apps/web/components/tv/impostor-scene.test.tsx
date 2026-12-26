// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, render, screen } from '@testing-library/react'
import type { GameState } from '@/components/game/game-types'
import { PhaseClue } from '@/components/game/shared/phase-clue'
import { PhaseDiscussion } from '@/components/game/shared/phase-discussion'
import { PhaseGuess } from '@/components/game/shared/phase-impostor-guess'
import { useTvTelling } from '@/components/game/tv-watch'
import { TvImpostor } from './impostor-scene'
import { fitNick } from './tv-person'
import { BEAT_MS, HOP_MS, caughtMs, hopAt, impostorRevealMs, revealBeats } from './impostor-timing'
import { fitText, linesOf, talkPages } from './impostor-layout'

vi.mock('canvas-confetti', () => ({ default: { create: () => Object.assign(vi.fn(), { reset: vi.fn() }) } }))

const players = ['Ana', 'Bia', 'Caio', 'Duda'].map((nick, i) => ({ id: `p${i}`, nick, color: '#3A47A6', isHost: i === 0, connected: true }))
const ids = players.map((p) => p.id)
const wait = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms) })
/** Um de cada vez: cada passo só agenda o seguinte depois de desenhar. */
const spin = async () => { for (const ms of HOP_MS) await wait(ms + 1) }

const SECRETS = { civilian: { word: 'Praia', name: 'Messi' }, impostor: { hint: 'Lugar de sol', name: 'Neymar' } }
const SECRET_WORDS = /Praia|Lugar de sol|Messi|Neymar/
function result(over: Record<string, unknown> = {}) {
  return {
    winner: 'civilian', impostorIds: ['p1'], eliminatedId: 'p1', reason: 'Impostor foi eliminado', revealSecrets: SECRETS,
    voteLog: [{ voterId: 'p0', targetId: 'p1' }, { voterId: 'p2', targetId: 'p1' }, { voterId: 'p1', targetId: 'p0' }], ...over,
  }
}
function state(over: Record<string, unknown> = {}) {
  return {
    id: 'g', modeId: 'word-hint', players, turnOrder: [...ids, ...ids], turnIndex: 5, clueRound: 1, currentTurnPlayerId: 'p1',
    currentClueQuestion: 'Que barulho se ouve?', clueRoundQuestions: ['O que você levaria?', 'Que barulho se ouve?'],
    clues: ['Chinelo', 'Bola', '—', 'Livro', 'Ondas'].map((text, i) => ({ playerId: ids[i % 4], nick: players[i % 4].nick, text, order: i, round: Math.floor(i / 4) })),
    voteCount: 2, votedPlayerIds: ['p0', 'p2'], eligibleVoters: 4, votingExpiresAt: null, turnExpiresAt: null, guesserId: null, guessExpiresAt: null, result: null, ...over,
  } as unknown as GameState
}
function show(over: Record<string, unknown>, resumed = false) {
  const onSound = vi.fn()
  const el = (o: Record<string, unknown>) => <TvImpostor game={state(o)} resumed={resumed} onSound={onSound} />
  const { rerender, container } = render(el(over))
  return { container, sounds: () => onSound.mock.calls.map((c) => c[0]), update: (o: Record<string, unknown>) => rerender(el(o)) }
}
const heading = () => screen.getByRole('heading', { level: 1 })

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { cleanup(); vi.useRealTimers() })

describe('segredo: o impostor também está vendo a TV', () => {
  // O resultado nem existe nessas fases; aqui ele vai junto de propósito.
  const leaky = (over: Record<string, unknown>, impostorIds: string[]) => state({ ...over, result: result({ impostorIds }), revealSecrets: SECRETS })
  const htmlOf = (game: GameState) => {
    const { container } = render(<TvImpostor game={game} resumed={false} onSound={() => {}} />)
    const { innerHTML } = container
    cleanup()
    return innerHTML
  }
  for (const modeId of ['word-hint', 'hidden-name']) {
    for (const phase of ['clueGiving', 'discussion', 'voting']) {
      it(`${modeId}, ${phase}: nada da carta, e a tela é a mesma seja quem for o impostor`, () => {
        const a = htmlOf(leaky({ modeId, phase }, ['p1']))
        expect(a).not.toMatch(SECRET_WORDS)
        expect(htmlOf(leaky({ modeId, phase }, ['p2', 'p3']))).toBe(a)
      })
    }
  }
  it('na última chance, a palavra fica virada e ninguém sabe se há outro impostor', async () => {
    const { container } = show({ phase: 'impostorGuess', guesserId: 'p1', result: result({ impostorIds: ['p1', 'p3'] }) })
    expect(container.innerHTML).not.toMatch(/Era impostor!/)
    await spin()
    for (const ms of [BEAT_MS.spot, BEAT_MS.ask, BEAT_MS.verdict]) await wait(ms)
    expect(heading()).toHaveTextContent('Última chance')
    expect(container.innerHTML).not.toMatch(SECRET_WORDS)
    expect(container).not.toHaveTextContent('Duda')
  })
  it.each(['word-hint', 'hidden-name'])('na revelação de %s, holofote e pergunta são iguais pra culpado e inocente', async (modeId) => {
    const seen: string[][] = []
    for (const impostorIds of [['p1'], ['p3']]) {
      const { container } = show({ modeId, phase: 'reveal', result: result({ impostorIds }) })
      const mine = [container.innerHTML]
      await spin()
      mine.push(container.innerHTML)
      await wait(BEAT_MS.spot)
      mine.push(container.innerHTML)
      seen.push(mine)
      cleanup()
    }
    expect(seen[0][2]).toContain('Era impostor?')
    expect(seen[1]).toEqual(seen[0])
    expect(seen[0].join()).not.toMatch(SECRET_WORDS)
  })
})

describe('dicas, conversa e votação', () => {
  it('mostra as dicas da rodada ao lado de quem deu e destaca a vez', () => {
    const { container, sounds, update } = show({ phase: 'clueGiving' }, true)
    expect(heading()).toHaveTextContent('Que barulho se ouve?')
    expect(screen.getByText('Rodada 2 de 2')).toBeInTheDocument()
    expect(container.querySelector('.is-said')).toHaveTextContent('AnaOndas')
    expect(container.querySelector('.is-turn')).toHaveTextContent('Bia')
    expect(screen.queryByText('Chinelo')).toBeNull()
    expect(sounds()).toEqual([])
    update({ phase: 'clueGiving', currentTurnPlayerId: 'p2', clues: [...state().clues, { playerId: 'p1', nick: 'Bia', text: '—', order: 5, round: 1 }] })
    expect(container.querySelector('.is-skip')).toHaveTextContent('Biapulou')
    expect(sounds()).toEqual(['aberto'])
  })
  it('na conversa, os balões de uma rodada por vez, sem relógio nem recado do host', async () => {
    const { container } = show({ phase: 'discussion' })
    expect(heading()).toHaveTextContent('Quem tá fingindo?')
    for (const text of ['O que você levaria?', 'Chinelo', 'Bola', 'pulou', 'Livro']) expect(container).toHaveTextContent(text)
    expect(screen.getByRole('img', { name: 'Rodada 1 de 2' })).toBeInTheDocument()
    expect(screen.queryByRole('timer')).toBeNull()
    expect(container).not.toHaveTextContent(/host|Tela/)
    await wait(10_000)
    expect(container).toHaveTextContent('Que barulho se ouve?')
    expect(container).toHaveTextContent('Ondas')
    await wait(10_000)
    expect(container).toHaveTextContent('Chinelo')
  })
  it('na votação, quem já votou e nunca em quem; empate avisa a revota', () => {
    const { sounds, update } = show({ phase: 'voting', votingExpiresAt: Date.now() + 30_000, votingRound: 0 })
    expect(screen.getAllByTitle('Já votou')).toHaveLength(2)
    expect(screen.getByText('2 de 4 votaram')).toBeInTheDocument()
    update({ phase: 'voting', votingExpiresAt: Date.now() + 30_040, votingRound: 0 })
    expect(heading()).toHaveTextContent('Quem é o impostor?')
    update({ phase: 'voting', votingExpiresAt: Date.now() + 60_000, votingRound: 1, votedPlayerIds: [], voteCount: 0 })
    expect(heading()).toHaveTextContent('Empatou! Votem de novo')
    expect(sounds()).toEqual(['votacao', 'revota'])
  })
})

describe('revelação', () => {
  it('holofote, pergunta, veredito e o final com palavra e votos', async () => {
    const { container, sounds } = show({ phase: 'reveal', result: result() })
    expect(heading()).toHaveTextContent('Quem levou mais votos foi...')
    await spin()
    expect(container.querySelector('.is-spot')).toHaveTextContent('Bia')
    await wait(BEAT_MS.spot)
    expect(heading()).toHaveTextContent('Era impostor?')
    await wait(BEAT_MS.ask)
    expect(heading()).toHaveTextContent('Era impostor!')
    expect(container.querySelector('.dsf.is-guilty .dsf-hood')).not.toBeNull()
    expect(container.querySelector('.dsf-caught')).toBeNull()
    await wait(BEAT_MS.verdict)
    expect(heading()).toHaveTextContent('Civis venceram!')
    expect(screen.getByText('Praia')).toBeInTheDocument()
    expect(screen.getByText('Bia era o impostor')).toBeInTheDocument()
    const groups = [...container.querySelectorAll('.tv-votes li')].map((li) => li.textContent)
    expect(groups[0]).toMatch(/2 votos em Bia.*Ana.*Caio/)
    expect(groups[1]).toMatch(/1 voto em Ana.*Bia/)
    expect(sounds().filter((s) => s !== 'tique')).toEqual(['suspense', 'votacao', 'leva', 'lingua', 'coroa'])
  })
  it('pegaram a pessoa errada: não vira camaleão, ganha auréola, e a TV conta quem era', async () => {
    const { container } = show({ phase: 'reveal', result: result({ winner: 'impostor', impostorIds: ['p3'] }) })
    await wait(BEAT_MS.spot)
    await wait(BEAT_MS.ask)
    expect(heading()).toHaveTextContent('Não era impostor!')
    expect(container.querySelector('.dsf-hood')).toBeNull()
    expect(container.querySelector('.dsf.is-clear .dsf-halo')).not.toBeNull()
    await wait(BEAT_MS.verdict)
    expect(heading()).toHaveTextContent('O impostor era Duda')
    expect(container.querySelectorAll('.dsf.is-truth .dsf-hood')).toHaveLength(1)
    expect(container.querySelectorAll('.dsf.is-truth .dsf-caught')).toHaveLength(1)
  })
  it('no Impostor Disfarçado, o disfarce quebra e mostra o nome diferente', async () => {
    const { container } = show({ modeId: 'hidden-name', phase: 'reveal', result: result() })
    await wait(BEAT_MS.spot)
    expect(container).not.toHaveTextContent('Neymar')
    await wait(BEAT_MS.ask)
    expect(container.querySelectorAll('.dsf.is-guilty .dsf-shard').length).toBeGreaterThan(4)
    expect(container.querySelector('.imp-other')).toHaveTextContent('A carta diziaNeymar')
    expect(container).not.toHaveTextContent('Messi')
  })
  it('dois disfarçados escaparam: cada um com a sua carta, e só na hora deles', async () => {
    const { container } = show({ modeId: 'hidden-name', phase: 'reveal', result: result({ winner: 'impostor', impostorIds: ['p2', 'p3'] }) })
    await wait(BEAT_MS.spot)
    await wait(BEAT_MS.ask)
    expect(heading()).toHaveTextContent('Não era impostor!')
    expect(container.innerHTML).not.toMatch(SECRET_WORDS)
    await wait(BEAT_MS.verdict)
    expect(heading()).toHaveTextContent('Os impostores eram Caio e Duda')
    expect([...container.querySelectorAll('.imp-other')].map((c) => c.textContent)).toEqual(['A carta diziaNeymar', 'A carta diziaNeymar'])
  })
  it('se ainda falta o palpite, o nome da carta não aparece nem vindo por engano no estado', async () => {
    const { container } = show({ modeId: 'hidden-name', phase: 'impostorGuess', guesserId: 'p1', result: result() })
    await wait(BEAT_MS.spot)
    await wait(BEAT_MS.ask)
    expect(heading()).toHaveTextContent('Era impostor!')
    expect(container.innerHTML).not.toMatch(SECRET_WORDS)
  })
  it('depois do palpite não repete o holofote', async () => {
    const guessed = result({ winner: 'impostor', reason: 'Impostor acertou o palpite' })
    show({ phase: 'reveal', guesserId: 'p1', result: guessed })
    expect(heading()).toHaveTextContent('E o palpite...')
    expect(screen.queryByText('Praia')).toBeNull()
    await wait(BEAT_MS.guess)
    expect(heading()).toHaveTextContent('Acertou!')
    expect(screen.getByText('Praia')).toBeInTheDocument()
  })
  it('TV que voltou no meio mostra o final, sem som', () => {
    const { sounds } = show({ phase: 'reveal', result: result() }, true)
    expect(heading()).toHaveTextContent('Civis venceram!')
    expect(sounds()).toEqual([])
  })
  it('partida anulada vai direto pro final, mesmo com o impostor fora da sala', () => {
    show({ phase: 'reveal', result: result({ winner: 'none', impostorIds: ['foi'], eliminatedId: null, voteLog: [], reason: 'O impostor saiu da sala — partida anulada' }) })
    expect(heading()).toHaveTextContent('Partida anulada')
    expect(screen.getByText('O impostor saiu da sala')).toBeInTheDocument()
  })
  it('os passos de cada desfecho, e o celular espera todos', () => {
    const beats = (r: Record<string, unknown>, guesserId: string | null = null) => revealBeats({ result: result(r) as never, guesserId })
    expect(beats({})).toEqual(['spot', 'ask', 'verdict'])
    expect(beats({ impostorIds: ['p1', 'p2'] })).toEqual(['spot', 'ask', 'verdict', 'truth'])
    expect(beats({ eliminatedId: null })).toEqual(['spot', 'tie', 'truth'])
    expect(beats({}, 'p1')).toEqual(['guess', 'answer'])
    expect(beats({ winner: 'none' })).toEqual([])
    expect(impostorRevealMs({ result: result() as never, guesserId: null })).toBeGreaterThan(BEAT_MS.spot + BEAT_MS.ask + BEAT_MS.verdict)
  })
  it('o holofote sempre termina no mais votado, dentro do tempo dele', () => {
    expect(HOP_MS.reduce((a, b) => a + b, 0)).toBeLessThan(BEAT_MS.spot)
    for (const n of [3, 8, 12]) for (let t = 0; t < n; t++) expect(hopAt(HOP_MS.length, t, n)).toBe(t)
  })
})

describe('medidas', () => {
  it('conta linhas e encolhe a letra até caber', () => {
    expect(linesOf('sol', 200, 20)).toBe(1)
    expect(linesOf('x'.repeat(100), 200, 20)).toBeGreaterThan(4)
    expect(fitText('sol', 300, 60, 40).font).toBe(40)
    expect(fitText('palavra '.repeat(20), 300, 60, 40).font).toBe(20)
  })
  it('na conversa ninguém fica de fora, e resposta comprida ganha balão maior', () => {
    const many = Array.from({ length: 12 }, (_, i) => `p${i}`)
    const pages = (text: string) => talkPages(many, [0, 1], () => text, 452)
    expect(pages('sol')).toEqual([{ round: 0, ids: many }, { round: 1, ids: many }])
    const long = pages('palavra '.repeat(17).trim())
    expect(long.map((p) => p.ids.length)).toEqual([6, 6, 6, 6])
    expect(long.slice(0, 2).flatMap((p) => p.ids)).toEqual(many)
    expect(talkPages(many, [], () => '', 452)).toEqual([])
  })
  it('nome comprido encolhe ou quebra antes de cortar', () => {
    expect(fitNick('Ana', 150, 24)).toEqual({ scale: 1, two: false })
    expect(fitNick('Maria Eduarda', 154, 25)).toMatchObject({ two: false })
    expect(fitNick('Maria Eduarda', 94, 17)).toEqual({ scale: 1, two: true })
    expect(fitNick('Maria Eduarda', 94, 20, 1).two).toBe(false)
    expect(fitNick('Bartolomeuzinhooooooo', 94, 17).two).toBe(true)
  })
})

describe('celular com a TV ligada', () => {
  const clueProps = { currentPlayerId: 'p0', alreadyClued: false, clueInput: '', setClueInput: vi.fn(), onSend: vi.fn(), onSkip: vi.fn(), loading: false, isHost: false, card: <p>carta secreta</p> }
  it('a carta secreta continua; as dicas só pra quem está escrevendo', () => {
    const { rerender } = render(<PhaseClue {...clueProps} game={state({ phase: 'clueGiving' })} isMyTurn={false} onTv />)
    expect(screen.getByText('carta secreta')).toBeInTheDocument()
    expect(screen.queryByText('Chinelo')).toBeNull()
    rerender(<PhaseClue {...clueProps} game={state({ phase: 'clueGiving' })} isMyTurn onTv />)
    expect(screen.getByText('Chinelo')).toBeInTheDocument()
  })
  it('na conversa, a carta e o botão do host ficam', () => {
    render(<PhaseDiscussion clues={state().clues} players={players} isHost loading={false} onNext={vi.fn()} card={<p>carta secreta</p>} onTv />)
    expect(screen.getByText('carta secreta')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Abrir votação/ })).toBeInTheDocument()
    expect(screen.queryByText('Chinelo')).toBeNull()
  })
  it('no palpite, o impostor escreve e o host ainda encerra', () => {
    const props = { guessInput: '', setGuessInput: vi.fn(), onGuess: vi.fn(), loading: false, onSkip: vi.fn(), onTv: true }
    const { rerender } = render(<PhaseGuess {...props} isImpostor />)
    expect(screen.getByRole('button', { name: 'Palpitar' })).toBeInTheDocument()
    rerender(<PhaseGuess {...props} isImpostor={false} isHost />)
    expect(screen.getByText('Olhe pra TV')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Encerrar sem palpite' })).toBeInTheDocument()
  })
  it('espera a TV contar quem foi pego, e se ela cair mostra na hora', async () => {
    function Phone({ on, guess = true }: { on: boolean; guess?: boolean }) {
      return <p>{useTvTelling(on, guess, caughtMs()) ? 'esperando' : 'liberado'}</p>
    }
    const { rerender } = render(<Phone on />)
    expect(screen.getByText('esperando')).toBeInTheDocument()
    rerender(<Phone on={false} />)
    expect(screen.getByText('liberado')).toBeInTheDocument()
    rerender(<Phone on />)
    await wait(caughtMs())
    expect(screen.getByText('liberado')).toBeInTheDocument()
    // Outra partida: espera de novo.
    rerender(<Phone on guess={false} />)
    rerender(<Phone on />)
    expect(screen.getByText('esperando')).toBeInTheDocument()
  })
})
