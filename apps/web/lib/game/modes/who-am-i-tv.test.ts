import { describe, it, expect } from 'vitest'
import type { ModeActionContext, ModePlayerLeftContext } from '../types'
import { EMPTY_MEMORY } from '../content/draw'
import { whoAmIMode, type WhoAmIPublic } from './who-am-i'

type Snap = Record<string, unknown>
type Secret = { character: string | null; image: string | null }

/** Partida em memória: segredo de cada um separado do snap, como no banco. */
function table(contentSource: 'library' | 'hostCustom', ids = ['a', 'b', 'c', 'd']) {
  const made = whoAmIMode.setup({ players: ids.map((id) => ({ id, isHost: id === 'a' })), config: {}, contentSource, roomConfig: {}, memory: EMPTY_MEMORY })
  if (Array.isArray(made)) throw new Error('setup')
  const secrets = new Map(ids.map((id) => [id, { character: null, image: null } as Secret]))
  const t = {
    snap: made.meta as Snap, phase: 'characterAssign', secrets,
    get pub() { return whoAmIMode.publicState!({ snap: t.snap, phase: t.phase, hostPlayerId: 'a' }).whoAmI as WhoAmIPublic },
    /** O que sai pra sala inteira, em texto, pra procurar vazamento. */
    get wire() { return JSON.stringify(t.pub) },
    ctx: (playerId: string, args: Snap = {}) => {
      const row = (id: string) => ({ playerId: id, role: 'player', isDealer: false, secret: secrets.get(id)!, player: { nick: id, color: '#111' } })
      return {
        gameId: 'g', playerId, phase: t.phase, args, snap: t.snap,
        db: {
          assignment: {
            findUnique: async ({ where }: { where: { gameId_playerId: { playerId: string } } }) => row(where.gameId_playerId.playerId),
            findMany: async () => [...secrets.keys()].map(row),
            count: async () => secrets.size,
          },
          playerNote: { findMany: async () => [] },
        },
        updateSnap: async (patch: Snap) => { t.snap = { ...t.snap, ...patch } },
        updateRoomConfig: async () => {}, drawMemory: async () => EMPTY_MEMORY,
        updatePhase: async (phase: string) => { t.phase = phase },
        findAssignment: async (id: string) => (secrets.has(id) ? row(id) : null),
        listAssignments: async () => [...secrets.keys()].map(row),
        updateAssignmentSecret: async (id: string, secret: Secret) => { secrets.set(id, secret) },
        finalizeReveal: async () => { t.phase = 'reveal' },
      } as unknown as ModeActionContext
    },
    act: (name: string, playerId: string, args?: Snap) => whoAmIMode.actions![name](t.ctx(playerId, args)),
    leave: (id: string) => whoAmIMode.onPlayerLeft!({ ...t.ctx(''), departedPlayerId: id } as unknown as ModePlayerLeftContext),
    write: async () => {
      for (const [target, writer] of Object.entries(t.snap.writerOf as Record<string, string>)) await t.act('submitCharacterWrite', writer, { character: `Segredo de ${target}` })
    },
  }
  return t
}

describe('who-am-i: o estado que vai pra TV', () => {
  it('na votação diz pra quem é e quem votou, nunca as opções nem o voto', async () => {
    const t = table('library')
    const options = () => (t.snap.candidateOptions as { name: string; image: string }[]).flatMap((c) => [c.name, c.image])
    const queue = [...(t.snap.assignQueue as string[])]
    await t.act('submitCharacterVote', queue[1], { candidateIndex: 2 })
    expect(t.pub.assign).toEqual({ method: 'vote', targetId: queue[0], left: 4, votedIds: [queue[1]] })
    for (const secret of options()) expect(t.wire).not.toContain(secret)
    await t.act('submitCharacterVote', queue[2], { candidateIndex: 2 })
    await t.act('submitCharacterVote', queue[3], { candidateIndex: 2 })
    expect(t.pub.assign).toMatchObject({ targetId: queue[1], left: 3, votedIds: [] })
    for (const secret of [t.secrets.get(queue[0])!.character!, ...options()]) expect(t.wire).not.toContain(secret)
  })

  it('escrevendo, diz quem falta e nunca o texto nem pra quem', async () => {
    const t = table('hostCustom')
    const [[target, writer]] = Object.entries(t.snap.writerOf as Record<string, string>)
    await t.act('submitCharacterWrite', writer, { character: 'Tia do pavê' })
    expect(t.secrets.get(target)!.character).toBe('Tia do pavê')
    expect(t.pub.assign).toEqual({ method: 'write', waitingIds: ['a', 'b', 'c', 'd'].filter((id) => id !== writer) })
    expect(t.wire).not.toContain('Tia do pavê')
  })

  it('quem sai enquanto escreviam não fica como pendente, e o reserva não vaza', async () => {
    const t = table('hostCustom')
    const [target, gone] = Object.entries(t.snap.writerOf as Record<string, string>)[0]
    await t.leave(gone)
    expect((t.pub.assign as { waitingIds: string[] }).waitingIds).not.toContain(gone)
    expect(t.wire).not.toContain(t.secrets.get(target)!.character)
  })

  it('nos palpites só sai o personagem de quem acertou, na ordem, com os chutes de cada um', async () => {
    const t = table('hostCustom')
    await t.write()
    expect(t.phase).toBe('discussion')
    await t.act('submitCharacterGuess', 'b', { guess: 'Zorro' })
    expect(t.pub.solved).toEqual([])
    expect(t.wire).not.toContain('Segredo')
    expect(t.wire).not.toContain('Zorro')
    await t.act('submitCharacterGuess', 'c', { guess: 'Segredo de c' })
    await t.act('submitCharacterGuess', 'b', { guess: 'Segredo de b' })
    expect(t.pub.solved.map((s) => [s.playerId, s.place, s.character])).toEqual([['c', 1, 'Segredo de c'], ['b', 2, 'Segredo de b']])
    expect(t.pub.attempts).toEqual({ b: 2, c: 1 })
    expect(t.wire).not.toContain('Segredo de a')
    expect(t.wire).not.toContain('Segredo de d')
    // Toque repetido de quem já acertou não conta.
    await t.act('submitCharacterGuess', 'c', { guess: 'Segredo de c' })
    expect(t.pub.attempts.c).toBe(1)
  })
})
