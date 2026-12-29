import { describe, it, expect } from 'vitest'
import type { ModeRuntimeHelpers } from '../types'
import { pistasCards } from '../content/library/pistas'
import { PAWN_IDS } from '../content/pistas-pawns'
import { EMPTY_MEMORY } from '../content/draw'
import { dealPawns, pistasMode, type PistasResult, type PistasState } from './pistas'
import type { Power } from './pistas-rules'

type Snap = Record<string, unknown>
const ALL = ['a', 'b', 'c', 'd']

/** Mesa em memória. O host é 'a'; sem mediador, 'a' abre a primeira pista. */
function table(config: Snap = {}, { ids = ALL, sessionMode = 'online', host = 'a' } = {}) {
  const made = pistasMode.setup({
    players: ids.map((id) => ({ id, isHost: id === host })), config, contentSource: 'library',
    sessionMode, roomConfig: {}, memory: EMPTY_MEMORY,
  })
  if (Array.isArray(made)) throw new Error('setup')
  const t = {
    snap: structuredClone(made.meta) as Snap, phase: made.firstPhase as string, host,
    result: null as ReturnType<typeof pistasMode.resolveOutcome> | null,
    get card() { return pistasCards.find((c) => c.id === t.snap.pisCardId)! },
    get pub() { return pistasMode.publicState!({ snap: t.snap, phase: t.phase, hostPlayerId: t.host }).pistas as PistasState },
    helpers(): ModeRuntimeHelpers {
      return {
        db: { game: { findUnique: async () => ({ room: { hostPlayerId: t.host } }) } },
        snap: structuredClone(t.snap),
        updateSnap: async (p: Snap) => { t.snap = JSON.parse(JSON.stringify({ ...t.snap, ...p })) },
        updateRoomConfig: async () => {}, drawMemory: async () => EMPTY_MEMORY,
        updatePhase: async (p: string) => { t.phase = p },
        finalizeReveal: async () => {
          t.phase = 'reveal'
          t.result = pistasMode.resolveOutcome({ assignments: [], votes: [], winRuleId: 'IMPOSTOR_VOTED_LOSES', config: t.snap })
          return t.result
        },
      } as unknown as ModeRuntimeHelpers
    },
    act: (playerId: string, move: string, args: Snap = {}) => pistasMode.actions!.playPistas({
      gameId: 'g', playerId, phase: t.phase, args: { move, moment: t.pub.moment, ...args }, ...t.helpers(),
    }) as Promise<PistasResult>,
    mine: (playerId: string) => pistasMode.actions!.getMyPistas({
      gameId: 'g', playerId, phase: t.phase, args: {}, ...t.helpers(),
    }) as Promise<{ answer: string | null; hand: Power[]; peeked: { spot: number; text: string }[] }>,
    /** Abre a próxima pista fechada, por quem está na vez. */
    open: () => t.act(t.pub.pickerId, 'pick', { spot: [...Array(10).keys()].find((n) => !t.pub.clues.some((c) => c.spot === n)) }),
    guess: (id: string, text: string | null) => t.act(id, 'guess', { text, nth: t.pub.guesses.filter((g) => g.playerId === id).length }),
    right: (id: string) => t.guess(id, t.card.answer),
    async expire() {
      delete t.snap.turnExpiresAt
      await pistasMode.actions!.skipPendingAnswers({ gameId: 'g', playerId: '', phase: t.phase, args: {}, ...t.helpers() })
    },
    leave: (id: string) => pistasMode.onPlayerLeft!({ gameId: 'g', departedPlayerId: id, phase: t.phase, ...t.helpers() }),
    give(id: string, ...hand: Power[]) { (t.snap.pisHands as Record<string, Power[]>)[id] = hand },
    /** Gasta pistas até faltar abrir `n`, sem ninguém acertar. */
    async waste(n: number) {
      for (let i = 0; i < n; i++) { await t.open(); await t.act(t.host, 'skip', { targetId: 'x' }) }
    },
  }
  return t
}

describe('opções', () => {
  it('sem escolha do host, quem confere depende da sala; escolha manual vale nas duas', () => {
    expect(table({}, { sessionMode: 'local' }).pub).toMatchObject({ judge: 'mediador', typing: false, guessRule: 'vez', goal: 50, powersOn: true })
    expect(table({}, { sessionMode: 'online' }).pub).toMatchObject({ judge: 'app', typing: true })
    expect(table({ pistasJudge: 'app' }, { sessionMode: 'local' }).pub).toMatchObject({ judge: 'app', typing: true })
    expect(table({ pistasJudge: 'mediador' }, { sessionMode: 'online' }).pub).toMatchObject({ judge: 'mediador', typing: true })
  })
  it('sorteia 10 das 13 pistas, sem repetir, em ordem que muda', () => {
    const seen = new Set<string>()
    for (let i = 0; i < 20; i++) {
      const clues = table().snap.pisClues as number[]
      expect(new Set(clues).size).toBe(10)
      seen.add(clues.join())
    }
    expect(seen.size).toBeGreaterThan(15)
  })
})

describe.each(['local', 'online'])('as quatro combinações, sala %s', (sessionMode) => {
  it.each([['vez', 'app'], ['livre', 'app'], ['vez', 'mediador'], ['livre', 'mediador']])('%s + %s vai até o placar', async (pistasGuess, pistasJudge) => {
    const t = table({ pistasGuess, pistasJudge }, { sessionMode })
    const picker = t.pub.pickerId
    await t.open()
    if (pistasJudge === 'app') await t.right(picker)
    else {
      await t.act('a', 'mark', { targetId: picker })
      expect(t.phase).toBe('clueMarked')
      await t.expire()
    }
    expect(t.phase).toBe('clueBoard')
    expect(t.pub.scores[picker]).toBe(9)
    expect(t.pub.outcome).toMatchObject({ winnerId: picker, points: 9, answer: t.card.answer, mediatorPoints: pistasJudge === 'mediador' ? 1 : 0 })
    await t.act('a', 'next')
    expect(t.phase).toBe('cluePicking')
    expect(t.pub.cardNumber).toBe(2)
  })
})

describe('na vez', () => {
  it('só quem abriu chuta, uma vez; errou, a vez roda', async () => {
    const t = table()
    await expect(t.act('b', 'pick', { spot: 0 })).rejects.toThrow('Não é a sua vez')
    await t.open()
    await expect(t.guess('b', 'xis')).rejects.toThrow('Você não chuta nesta pista')
    expect(await t.guess('a', 'xis')).toMatchObject({ correct: false })
    expect(t.phase).toBe('cluePicking')
    expect(t.pub.pickerId).toBe('b')
    await expect(t.act('b', 'pick', { spot: t.pub.clues[0].spot })).rejects.toThrow('já abriu')
  })
  it('a próxima carta começa pela pessoa seguinte da roda', async () => {
    const t = table()
    await t.open(); await t.guess('a', null)
    await t.open(); await t.right('b')
    await t.act('a', 'next')
    expect(t.pub.pickerId).toBe('b')
  })
})

describe('livre', () => {
  it('cada um chuta uma vez, e a pista só fecha quando todos chutaram ou passaram', async () => {
    const t = table({ pistasGuess: 'livre' })
    await t.open()
    await t.guess('c', 'xis')
    await expect(t.guess('c', 'outra')).rejects.toThrow('Você não chuta')
    await t.guess('a', null); await t.guess('b', null)
    expect(t.phase).toBe('clueGuessing')
    await t.guess('d', 'ypsilon')
    expect(t.phase).toBe('cluePicking')
    expect(t.pub.pickerId).toBe('b')
  })
  it('dois acertos quase juntos: só o primeiro pontua', async () => {
    const t = table({ pistasGuess: 'livre' })
    await t.open()
    const { moment } = t.pub
    const { answer } = t.card
    await t.act('c', 'guess', { text: answer, nth: 0, moment })
    await expect(t.act('b', 'guess', { text: answer, nth: 0, moment })).rejects.toThrow()
    await expect(t.act('c', 'guess', { text: answer, nth: 0, moment })).rejects.toThrow()
    expect(t.pub.scores).toEqual({ a: 0, b: 0, c: 9, d: 0 })
  })
  it('toque duplo com Chute extra não gasta os dois chutes', async () => {
    const t = table({ pistasGuess: 'livre' })
    t.give('b', 'extra')
    await t.open()
    await t.act('b', 'power', { power: 'extra' })
    await t.act('b', 'guess', { text: 'xis', nth: 0 })
    await expect(t.act('b', 'guess', { text: 'xis', nth: 0 })).rejects.toThrow('já foi')
    expect(t.pub.guessesLeft.b).toBe(1)
  })
})

describe('mediador', () => {
  const med = (extra: Snap = {}, sessionMode = 'local') => table({ pistasJudge: 'mediador', ...extra }, { sessionMode })

  it('fica fora da carta, só ele vê a resposta, e o papel roda', async () => {
    const t = med({ pistasGuess: 'livre' })
    expect(t.pub).toMatchObject({ mediatorId: 'a', pickerId: 'b' })
    expect((await t.mine('a')).answer).toBe(t.card.answer)
    for (const id of ['b', 'c', 'd']) expect((await t.mine(id)).answer).toBeNull()
    t.give('a', 'dobro')
    await expect(t.act('a', 'power', { power: 'dobro' })).rejects.toThrow('fora desta carta')
    await t.open()
    await expect(t.act('a', 'mark', { targetId: 'a' })).rejects.toThrow('não chuta')
    await expect(t.act('b', 'mark', { targetId: 'c' })).rejects.toThrow('Só o mediador')
    await t.act('a', 'mark', { targetId: 'c' }); await t.expire()
    await t.act('a', 'next')
    expect(t.pub).toMatchObject({ mediatorId: 'b', pickerId: 'c' })
  })
  it('dá pra desfazer um toque errado antes de a resposta aparecer', async () => {
    const t = med()
    await t.open()
    await t.act('a', 'mark', { targetId: 'b' })
    expect(t.pub.answer).toBeNull()
    await t.act('a', 'undo')
    expect(t.phase).toBe('clueGuessing')
    await t.act('a', 'mark', { targetId: null })
    expect(t.phase).toBe('cluePicking')
    expect(t.pub.scores).toEqual({ a: 0, b: 0, c: 0, d: 0 })
  })
  it('presencial não digita; online mostra os chutes na ordem, sem dizer se está certo', async () => {
    const local = med()
    await local.open()
    await expect(local.guess('b', 'xis')).rejects.toThrow('voz alta')
    const t = med({ pistasGuess: 'livre' }, 'online')
    await t.open()
    await t.guess('d', 'xis')
    expect(await t.right('b')).toEqual({ phaseChanged: null })
    expect(t.pub.guesses.map((g) => g.playerId)).toEqual(['d', 'b'])
    expect(t.phase).toBe('clueGuessing')
  })
  it('ninguém acertou nas 10: 10 casas pro mediador', async () => {
    const t = med()
    for (let i = 0; i < 10; i++) { await t.open(); await t.act('a', 'mark', { targetId: null }) }
    expect(t.phase).toBe('clueBoard')
    expect(t.pub.scores).toEqual({ a: 10, b: 0, c: 0, d: 0 })
  })
})

describe('app e galera', () => {
  it('ninguém acertou nas 10: a resposta espera um toque e ninguém pontua', async () => {
    const t = table()
    await t.waste(10)
    expect(t.phase).toBe('cluePicking')
    expect(t.pub.answer).toBeNull()
    await t.act('a', 'giveUp')
    expect(t.pub.outcome).toMatchObject({ winnerId: null, mediatorPoints: 0 })
    expect(Object.values(t.pub.scores).every((n) => n === 0)).toBe(true)
  })
  it('acertar na 10ª pista ainda vale 1', async () => {
    const t = table()
    await t.waste(9); await t.open()
    await t.right(t.pub.pickerId)
    expect(t.pub.outcome!.points).toBe(1)
  })

  async function contested(host = 'a', by = 'a') {
    const t = table({ pistasGuess: 'livre' }, { host })
    await t.open()
    await t.guess(by, 'aquela treta')
    await t.act(by, 'contest')
    expect(t.phase).toBe('clueContest')
    expect(t.pub.answer).toBe(t.card.answer)
    return t
  }
  it('maioria aceita: pontua normalmente', async () => {
    const t = await contested()
    await expect(t.act('a', 'vote', { ok: true })).rejects.toThrow('Quem contestou')
    await expect(t.right('b')).rejects.toThrow()
    await t.act('b', 'vote', { ok: true }); await t.act('c', 'vote', { ok: true })
    await t.expire()
    expect(t.pub.scores.a).toBe(9)
  })
  it('maioria recusa: ninguém pontua e quem contestou não ganha carta', async () => {
    const t = await contested()
    const before = { ...t.pub.handCounts }
    for (const id of ['b', 'c', 'd']) await t.act(id, 'vote', { ok: id === 'b' })
    expect(t.phase).toBe('clueBoard')
    expect(t.pub.outcome).toMatchObject({ winnerId: null, contestLostBy: 'a' })
    expect(t.pub.handCounts).toEqual({ a: before.a, b: before.b + 1, c: before.c + 1, d: before.d + 1 })
  })
  it('empate ou ninguém votou: o host decide', async () => {
    const t = await contested('b')
    await t.expire()
    expect(t.pub.contest!.hostDecides).toBe(true)
    await expect(t.act('c', 'vote', { ok: true })).rejects.toThrow('host')
    await t.act('b', 'vote', { ok: true })
    expect(t.pub.scores.a).toBe(9)
  })
  it('empate com o próprio host contestando não vale', async () => {
    const t = await contested('a', 'a')
    await t.act('b', 'vote', { ok: true }); await t.act('c', 'vote', { ok: false })
    await t.expire()
    expect(t.pub.outcome).toMatchObject({ winnerId: null, contestLostBy: 'a' })
  })
  it('dá pra contestar depois que a pista fechou, mas não quem passou', async () => {
    const t = table()
    await t.open(); await t.guess('a', 'xis')
    await expect(t.act('b', 'contest')).rejects.toThrow('não chutou')
    await t.act('a', 'contest')
    expect(t.phase).toBe('clueContest')
  })
})

describe('cartas de poder', () => {
  it('começa com 2; quem não pontuou ganha 1, até 3', async () => {
    const t = table()
    expect(t.pub.handCounts).toEqual({ a: 2, b: 2, c: 2, d: 2 })
    await t.open(); await t.right('a')
    expect(t.pub.handCounts).toEqual({ a: 2, b: 3, c: 3, d: 3 })
    await t.act('a', 'next'); await t.open(); await t.right('b')
    expect(t.pub.handCounts).toEqual({ a: 3, b: 3, c: 3, d: 3 })
    expect(table({ pistasPowers: false }).pub.handCounts).toEqual({ a: 0, b: 0, c: 0, d: 0 })
  })
  it('uma por pista, e só o que tem na mão', async () => {
    const t = table()
    t.give('b', 'secreta', 'secreta')
    await expect(t.act('b', 'power', { power: 'dobro' })).rejects.toThrow('não tem essa carta')
    await t.act('b', 'power', { power: 'secreta' })
    await expect(t.act('b', 'power', { power: 'secreta' })).rejects.toThrow('Só uma carta por pista')
    await t.open()
    await t.act('b', 'power', { power: 'secreta' })
    expect(t.pub.handCounts.b).toBe(0)
  })
  it('Trocar carta: outra carta, ninguém pontua nem ganha, uma vez só', async () => {
    const t = table()
    t.give('c', 'trocar'); t.give('d', 'trocar')
    await t.open()
    const old = t.card.id
    await t.act('c', 'power', { power: 'trocar' })
    expect(t.card.id).not.toBe(old)
    expect(t.pub).toMatchObject({ cardNumber: 1, clues: [], pickerId: 'a' })
    expect(t.pub.handCounts).toEqual({ a: 2, b: 2, c: 0, d: 1 })
    await expect(t.act('d', 'power', { power: 'trocar' })).rejects.toThrow('já foi trocada')
  })
  it('Chute extra: na pista aberta, ou reabrindo a que acabou de fechar', async () => {
    const t = table()
    t.give('a', 'extra'); t.give('b', 'extra')
    await t.open(); await t.guess('a', 'xis')
    await expect(t.act('b', 'power', { power: 'extra' })).rejects.toThrow('não chuta')
    await t.act('a', 'power', { power: 'extra' })
    expect(t.phase).toBe('clueGuessing')
    await t.guess('a', 'xis de novo')
    expect(t.pub.pickerId).toBe('b')
  })
  it('Pista secreta: só quem usou vê, e não conta nos pontos', async () => {
    const t = table()
    t.give('a', 'secreta')
    await t.open()
    await t.act('a', 'power', { power: 'secreta' })
    const { peeked } = await t.mine('a')
    expect(peeked).toHaveLength(1)
    expect((await t.mine('b')).peeked).toEqual([])
    expect(JSON.stringify(t.pub)).not.toContain(JSON.stringify(peeked[0].text).slice(1, -1))
    await t.right('a')
    expect(t.pub.scores.a).toBe(9)
  })
  it('Congela: não chuta na próxima, ainda escolhe, e não pega duas seguidas', async () => {
    const t = table({ pistasGuess: 'livre' })
    t.give('b', 'congela', 'congela'); t.give('c', 'congela')
    await t.act('b', 'power', { power: 'congela', targetId: 'a' })
    await expect(t.act('c', 'power', { power: 'congela', targetId: 'a' })).rejects.toThrow('já vai')
    await expect(t.act('c', 'power', { power: 'congela', targetId: 'c' })).rejects.toThrow('Escolha')
    await t.open()
    expect(t.pub.frozenIds).toEqual(['a'])
    await expect(t.right('a')).rejects.toThrow('congelado')
    await expect(t.act('b', 'power', { power: 'congela', targetId: 'a' })).rejects.toThrow('seguidas')
  })
  it('congelado na própria vez: a pista abre e a vez passa', async () => {
    const t = table()
    t.give('b', 'congela')
    await t.act('b', 'power', { power: 'congela', targetId: 'a' })
    await t.open()
    expect(t.phase).toBe('cluePicking')
    expect(t.pub).toMatchObject({ pickerId: 'b' })
    expect(t.pub.clues).toHaveLength(1)
  })
  it('Dobro: antes do chute, dobra só quem usou, nunca o mediador', async () => {
    const t = table({ pistasJudge: 'mediador' })
    t.give('b', 'dobro')
    await t.act('b', 'power', { power: 'dobro' })
    await t.open(); await t.act('a', 'mark', { targetId: 'b' }); await t.expire()
    expect(t.pub.scores).toMatchObject({ b: 18, a: 1 })
    const late = table({ pistasGuess: 'livre' })
    late.give('b', 'dobro')
    await late.open(); await late.guess('b', 'xis')
    await expect(late.act('b', 'power', { power: 'dobro' })).rejects.toThrow('antes do chute')
  })
  it('nada durante a contestação nem depois do acerto', async () => {
    const t = table({ pistasGuess: 'livre' })
    t.give('b', 'secreta')
    await t.open(); await t.guess('a', 'xis'); await t.act('a', 'contest')
    await expect(t.act('b', 'power', { power: 'secreta' })).rejects.toThrow('Agora não')
    await t.expire()
    await t.act('a', 'vote', { ok: false }).catch(() => null)
    expect(t.phase).toBe('clueBoard')
    await expect(t.act('b', 'power', { power: 'secreta' })).rejects.toThrow('Agora não')
  })
})

describe('pular e toques atrasados', () => {
  it('o host pula quem sumiu, e o toque duplo não pula dois', async () => {
    const t = table()
    await expect(t.act('b', 'skip', { targetId: 'a' })).rejects.toThrow('host')
    await t.act('a', 'skip', { targetId: 'a' })
    await expect(t.act('a', 'skip', { targetId: 'a' })).rejects.toThrow('já passou')
    expect(t.pub.pickerId).toBe('b')
  })
  it('jogada de uma pista que já passou é recusada', async () => {
    const t = table()
    const old = t.pub.moment
    await t.open()
    await expect(t.act('a', 'pick', { spot: 5, moment: old })).rejects.toThrow('A mesa já andou')
  })
  it('próxima carta com toque duplo pula só uma', async () => {
    const t = table()
    await t.open(); await t.right('a')
    const { moment } = t.pub
    await t.act('a', 'next')
    await expect(t.act('a', 'next', { moment })).rejects.toThrow()
    expect(t.pub.cardNumber).toBe(2)
  })
})

describe('fim', () => {
  async function win(scores: Record<string, number>, config: Snap = { pistasGoal: 30 }) {
    const t = table({ pistasJudge: 'mediador', ...config })
    t.snap.pisScores = scores
    await t.open(); await t.act('a', 'mark', { targetId: 'b' }); await t.expire()
    return t
  }
  it('chegar exato ou passar da última casa encerra', async () => {
    for (const b of [21, 28]) {
      const t = await win({ a: 0, b, c: 0, d: 0 })
      expect(t.pub.hasWinner).toBe(true)
      await t.act('a', 'next')
      expect(t.result).toMatchObject({ winner: 'players', winnerPlayerIds: ['b'] })
    }
  })
  it('falta uma casa: segue', async () => {
    const t = await win({ a: 0, b: 20, c: 0, d: 0 })
    expect(t.pub.hasWinner).toBe(false)
  })
  it('dois na mesma carta: ganha quem fez mais; igual, dividem', async () => {
    const more = await win({ a: 29, b: 27, c: 0, d: 0 })
    await more.act('a', 'next')
    expect(more.result!.winnerPlayerIds).toEqual(['b'])
    const tie = await win({ a: 35, b: 27, c: 0, d: 0 })
    await tie.act('a', 'next')
    expect(tie.result!.winnerPlayerIds).toEqual(['a', 'b'])
  })
})

describe('quem sai no meio', () => {
  it('era a vez: passa pra próxima', async () => {
    const t = table()
    await t.leave('a')
    expect(t.pub.pickerId).toBe('b')
    await t.open(); await t.leave('b')
    expect(t.phase).toBe('cluePicking')
    expect(t.pub.pickerId).toBe('c')
  })
  it('era o mediador: carta anulada, outro mediador', async () => {
    const t = table({ pistasJudge: 'mediador' })
    await t.open()
    await t.leave('a')
    expect(t.pub).toMatchObject({ voided: 'mediador', cardNumber: 2, mediatorId: 'b', clues: [] })
    expect(Object.values(t.pub.scores).every((n) => n === 0)).toBe(true)
  })
  it('tinha contestado: carta anulada; um votante saindo só fecha a conta', async () => {
    const t = table({ pistasGuess: 'livre' })
    await t.open(); await t.guess('b', 'xis'); await t.act('b', 'contest')
    await t.act('a', 'vote', { ok: true }); await t.act('c', 'vote', { ok: true })
    const other = table({ pistasGuess: 'livre' })
    await other.open(); await other.guess('b', 'xis'); await other.act('b', 'contest')
    await other.leave('b')
    expect(other.pub).toMatchObject({ voided: 'contestacao', cardNumber: 2, contest: null, answer: null })
    await t.leave('d')
    expect(t.pub.scores.b).toBe(9)
  })
  it('faltava só o chute dela: a pista fecha', async () => {
    const t = table({ pistasGuess: 'livre' })
    await t.open()
    for (const id of ['a', 'b', 'c']) await t.guess(id, null)
    await t.leave('d')
    expect(t.phase).toBe('cluePicking')
  })
  it('foi marcada pelo mediador e saiu antes de valer', async () => {
    const t = table({ pistasJudge: 'mediador', pistasGuess: 'livre' })
    await t.open(); await t.act('a', 'mark', { targetId: 'c' })
    await t.leave('c')
    expect(t.phase).toBe('clueGuessing')
    expect(t.pub.markedId).toBeNull()
  })
  it('ficou pouca gente: ganha quem está na frente', async () => {
    const t = table({ pistasJudge: 'mediador' }, { ids: ['a', 'b', 'c'] })
    t.snap.pisScores = { a: 3, b: 8, c: 12 }
    await t.leave('c')
    expect(t.result!.winnerPlayerIds).toEqual(['b'])
    const app = table({}, { ids: ['a', 'b', 'c'] })
    await app.leave('c')
    expect(app.phase).toBe('cluePicking')
    await app.leave('b')
    expect(app.phase).toBe('reveal')
  })
})

it('a resposta, as pistas fechadas e as mãos nunca saem no estado público', async () => {
  const t = table({ pistasJudge: 'mediador' })
  t.give('b', 'secreta'); t.give('c', 'congela')
  await t.act('b', 'power', { power: 'secreta' })
  await t.open()
  const open = new Set(t.pub.clues.map((c) => c.text))
  const out = JSON.stringify(t.pub)
  expect(t.pub.answer).toBeNull()
  // Com aspas: o id "frozen" é também o começo de "frozenIds".
  expect(out).not.toContain(JSON.stringify(t.card.id))
  for (const { text } of t.card.clues) if (!open.has(text)) expect(out).not.toContain(JSON.stringify(text).slice(1, -1))
  expect(out).not.toContain('congela')
})

describe('bonecos', () => {
  it('saem sorteados sem repetir, trocam a qualquer hora e cada um é de uma pessoa só', async () => {
    const t = table()
    expect(new Set(Object.values(t.pub.pawns)).size).toBe(4)
    const free = PAWN_IDS.find((id) => !Object.values(t.pub.pawns).includes(id))!
    await t.act('b', 'pawn', { pawn: free, moment: 'de outra carta' })
    expect(t.pub.pawns.b).toBe(free)
    await expect(t.act('c', 'pawn', { pawn: free })).rejects.toThrow('Alguém já pegou')
    await expect(t.act('c', 'pawn', { pawn: 'homem-aranha' })).rejects.toThrow('desconhecido')
    await t.leave('b')
    await t.act('c', 'pawn', { pawn: free })
    expect(t.pub.pawns.c).toBe(free)
  })
})

describe('boneco de cada um', () => {
  const people = (...faces: string[]) => faces.map((face, i) => ({ id: `p${i}`, isHost: i === 0, face }))

  it('começa com o personagem do avatar, e repetido ganha um livre', () => {
    const dealt = dealPawns(people('saci', 'iara', 'saci'))
    expect(dealt).toMatchObject({ p0: 'saci', p1: 'iara' })
    expect(PAWN_IDS).toContain(dealt.p2)
    expect(['saci', 'iara']).not.toContain(dealt.p2)
  })

  it('com mais gente que personagem, todo mundo tem um', () => {
    const dealt = dealPawns(people(...Array.from({ length: 36 }, (_, i) => PAWN_IDS[i % PAWN_IDS.length])))
    expect(Object.values(dealt).filter((id) => PAWN_IDS.includes(id))).toHaveLength(36)
  })
})
