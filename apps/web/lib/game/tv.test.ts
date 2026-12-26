import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
const { publish, tokenRequest } = vi.hoisted(() => ({ publish: vi.fn(), tokenRequest: vi.fn(async (o: unknown) => o) }))
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))
vi.mock('@/lib/realtime/server', () => ({ getRoomChannel: () => ({ publish }), isPresentInAbly: vi.fn().mockResolvedValue(true) }))
vi.mock('ably', () => ({ default: { Rest: class { auth = { createTokenRequest: tokenRequest } } } }))

import { cookies, headers } from 'next/headers'
import { prisma } from '@/lib/db/prisma'
import { jsonRequest, setSessionPlayer } from '@/lib/game/testing/route-helpers'
import { cleanupTestRoom, createTestRoom } from '@/lib/game/testing/db-helpers'
import { getPlayerId, SESSION_COOKIE_NAME, signValue } from '@/lib/session'
import { startGame } from './engine'
import { pistasCards } from './content/library/pistas'
import { deleteAbandonedTvRooms, loadTvState, TV_COOKIE, type TvState } from './tv'
import { TV_ALIVE_MS, tvStatus } from './tv-status'
import { GET, POST, DELETE } from '@/app/api/tv/route'
import { POST as bye } from '@/app/api/tv/bye/route'
import { GET as token } from '@/app/api/tv/token/route'
import { GET as playerToken } from '@/app/api/ably/token/route'
import { POST as join } from '@/app/api/rooms/[code]/join/route'
import { POST as leave } from '@/app/api/rooms/[code]/leave/route'
import { POST as sessionMode } from '@/app/api/rooms/[code]/session-mode/route'

/** Um navegador: guarda os cookies que as rotas gravam. */
function browser(jar: Record<string, string> = {}) {
  const store = {
    get: (name: string) => (name in jar ? { name, value: jar[name] } : undefined),
    set: (name: string, value: string) => { jar[name] = value },
    delete: (name: string) => { delete jar[name] },
  }
  vi.mocked(cookies).mockResolvedValue(store as never)
  vi.mocked(headers).mockResolvedValue({ get: () => null } as never)
  return jar
}
let ip = 0
const create = () => {
  const req = jsonRequest('http://localhost/api/tv')
  req.headers.set('x-forwarded-for', `10.0.0.${++ip}`)
  return POST(req)
}
const ctx = (code: string) => ({ params: Promise.resolve({ code }) })
const enter = (code: string, nick: string) => join(jsonRequest('http://localhost/x', { nick }), ctx(code))
const events = () => publish.mock.calls.map((c) => c[0])

describe('sala de TV', () => {
  const roomIds: string[] = []
  async function tvRoom() {
    const jar = browser()
    const state = await (await create()).json() as TvState
    roomIds.push(state.room.id)
    return { jar, state, id: state.room.id, code: state.room.code }
  }
  beforeEach(() => { publish.mockClear() })
  afterEach(async () => { for (const id of roomIds.splice(0)) await cleanupTestRoom(id) })

  it('nasce presencial, sem jogador e sem host; tocar de novo não cria outra', async () => {
    const { state, id } = await tvRoom()
    expect(state.room).toMatchObject({ status: 'LOBBY', sessionMode: 'local', hostPlayerId: null, players: [], tv: 'on' })
    const again = await (await create()).json() as TvState
    expect(again.room.id).toBe(id)
  })

  it('dois celulares entrando juntos: um host só, e a TV não conta como jogador', async () => {
    const { id, code } = await tvRoom()
    browser()
    const res = await Promise.all([enter(code, 'Ana'), enter(code, 'Bia'), enter(code, 'Léo')])
    expect(res.map((r) => r.status)).toEqual([201, 201, 201])
    const room = await prisma.room.findUniqueOrThrow({ where: { id }, include: { players: true } })
    expect(room.players).toHaveLength(3)
    const hosts = room.players.filter((p) => p.isHost)
    expect(hosts).toHaveLength(1)
    expect(room.hostPlayerId).toBe(hosts[0].id)
    expect(events().filter((e) => e === 'host:transferred')).toHaveLength(1)
  })

  it('todo mundo saiu do lobby: o próximo que entrar vira host', async () => {
    const { id, code } = await tvRoom()
    const { playerId } = await (await enter(code, 'Ana')).json()
    setSessionPlayer(playerId)
    await leave(jsonRequest('http://localhost/x'), ctx(code))
    browser()
    const next = await (await enter(code, 'Bia')).json()
    expect((await prisma.room.findUniqueOrThrow({ where: { id } })).hostPlayerId).toBe(next.playerId)
  })

  it('a sessão da TV não vale como jogador, e a de jogador não vale como TV', async () => {
    const { jar, id } = await tvRoom()
    browser({ [SESSION_COOKIE_NAME]: jar[TV_COOKIE] })
    expect(await getPlayerId()).toBeNull()
    expect((await playerToken()).status).toBe(401)
    browser({ [TV_COOKIE]: signValue(id) })
    expect((await GET()).status).toBe(404)
    expect((await token()).status).toBe(401)
  })

  it('o token da TV só ouve, e só a própria sala', async () => {
    const { jar, id, code } = await tvRoom()
    vi.stubEnv('ABLY_API_KEY', 'fake.fake:fake')
    browser(jar)
    expect(await (await token()).json()).toEqual({ clientId: `tv:${id}`, capability: { [`room:${code}`]: ['subscribe'] } })
    vi.unstubAllEnvs()
  })

  it('o que o host está escrevendo em segredo não chega na TV', async () => {
    const { jar, id } = await tvRoom()
    await prisma.$executeRaw`UPDATE "Room" SET config = config || '{"summary":"3 rodadas","customFieldValues":{"customWord":"segredo"},"whUsedWordIds":["x"]}'::jsonb WHERE id = ${id}`
    browser(jar)
    const text = await (await GET()).text()
    expect(text).toContain('3 rodadas')
    expect(text).not.toMatch(/segredo|whUsedWordIds/)
  })

  it('fechar avisa os celulares, abrir de novo volta pra mesma sala, e sair larga a sala', async () => {
    const { jar, id } = await tvRoom()
    browser(jar)
    await bye()
    expect(publish).toHaveBeenLastCalledWith('tv:changed', { on: false })
    const back = await (await GET()).json() as TvState
    expect(back.room).toMatchObject({ id, tv: 'on' })
    expect(publish).toHaveBeenLastCalledWith('tv:changed', { on: true })
    publish.mockClear()
    await GET()
    expect(publish).not.toHaveBeenCalled()
    await DELETE()
    expect(jar[TV_COOKIE]).toBeUndefined()
    expect((await GET()).status).toBe(404)
  })

  it('com a TV ligada a sala não vira online', async () => {
    const { code } = await tvRoom()
    const { playerId } = await (await enter(code, 'Ana')).json()
    setSessionPlayer(playerId)
    expect((await sessionMode(jsonRequest('http://localhost/x', { sessionMode: 'online' }), ctx(code))).status).toBe(409)
  })

  it('limpa só sala de TV abandonada', async () => {
    const now = Date.now()
    const day = 24 * 3_600_000
    const make = async (age: number, tvAge: number | null, people: string[]) => {
      const { room } = await createTestRoom(['x'])
      roomIds.push(room.id)
      if (!people.length) await prisma.player.deleteMany({ where: { roomId: room.id } })
      await prisma.room.update({ where: { id: room.id }, data: { createdAt: new Date(now - age), config: tvAge === null ? {} : { tv: true, tvSeenAt: now - tvAge } } })
      return room.id
    }
    const gone = [await make(day, day, []), await make(9 * day, 8 * day, ['x'])]
    const kept = [await make(day, 1000, []), await make(day, day, ['x']), await make(9 * day, null, []), await make(9 * day, 1000, ['x'])]
    await deleteAbandonedTvRooms(now)
    const left = (await prisma.room.findMany({ where: { id: { in: [...gone, ...kept] } }, select: { id: true } })).map((r) => r.id)
    expect(left.sort()).toEqual(kept.sort())
  })
})

describe('segredos nunca chegam na TV', () => {
  const roomIds: string[] = []
  afterEach(async () => { for (const id of roomIds.splice(0)) await cleanupTestRoom(id) })
  async function match(config: Record<string, unknown>) {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Duda'], { sessionMode: 'local' })
    roomIds.push(room.id)
    const game = await startGame(room.code, players[0].id, { contentSource: 'library', ...config } as never)
    const seen = async (phase: string, patch: Record<string, unknown>) => {
      const { configSnap } = await prisma.game.findUniqueOrThrow({ where: { id: game.id } })
      await prisma.game.update({ where: { id: game.id }, data: { phase: phase as never, configSnap: { ...(configSnap as object), ...patch } as never } })
      return JSON.stringify(await loadTvState(room.id))
    }
    return { players: players.map((p) => p.id), seen }
  }

  it('Amigo da Onça: nem o voto, nem a carta que só o leitor vê', async () => {
    const { players: [a, b], seen } = await match({ modeId: 'amigo-da-onca' })
    const card = { id: 'x', text: 'Carta secreta?', theme: 'caos', deck: 'normal' }
    const open = await seen('cardVoting', { oncaCard: card, oncaVotes: { [a]: b } })
    expect(open).toContain('Carta secreta?')
    expect(open).toContain(`"votedPlayerIds":["${a}"]`)
    expect(open).not.toMatch(/oncaVotes|oncaCard/)
    expect(open).not.toContain(`"${a}":"${b}"`)
    expect(await seen('cardVoting', { oncaReader: a })).not.toContain('Carta secreta?')
  })

  it('Pistas: nem resposta, nem pista fechada, nem mão', async () => {
    const { players: [a, b], seen } = await match({ modeId: 'pistas', pistasPowers: true, pistasJudge: 'mediador' })
    const card = pistasCards[0]
    const base = { pisCardId: card.id, pisClues: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], pisOpened: [2], pisHands: { [a]: ['congela', 'dobro'], [b]: [] } }
    for (const phase of ['cluePicking', 'clueGuessing', 'clueMarked']) {
      const text = await seen(phase, { ...base, pisMarkedId: phase === 'clueMarked' ? b : null })
      expect(text).toContain(JSON.stringify(card.clues[2].text))
      for (const [i, clue] of card.clues.entries()) if (i !== 2) expect(text).not.toContain(JSON.stringify(clue.text))
      expect(text).not.toContain(JSON.stringify(card.answer))
      expect(text).not.toMatch(/pisHands|pisCardId|pisClues|congela|dobro"/)
    }
  })

  it('Top 10: nem os itens da lista, nem se a resposta que ninguém duvidou está nela', async () => {
    const { players: [a], seen } = await match({ modeId: 'top10-duvido' })
    const { id: gameId } = await prisma.game.findFirstOrThrow({ where: { roomId: roomIds[0] } })
    const answer = await prisma.answer.create({ data: { gameId, playerId: a, text: 'chute da Ana', matchedItem: 'Item secreto', valid: true, order: 0 } })
    const text = await seen('answering', {
      top10Title: 'tema aberto', top10Targets: [{ id: 'Item secreto', names: ['Item secreto'] }],
      pendingAnswer: { answerId: answer.id, playerId: a, text: 'chute da Ana' },
    })
    expect(text).toContain('tema aberto')
    expect(text).toContain('chute da Ana')
    expect(text).toContain('"challenged":false,"valid":null')
    expect(text).not.toMatch(/Item secreto|top10Targets|matchedItem/)
  })
})

describe('tvStatus', () => {
  it('sala comum, TV ligada e TV que sumiu', () => {
    expect(tvStatus(null)).toBeNull()
    expect(tvStatus({ tvSeenAt: 1000 }, 1000)).toBeNull()
    expect(tvStatus({ tv: true, tvSeenAt: 1000 }, 1000 + TV_ALIVE_MS - 1)).toBe('on')
    expect(tvStatus({ tv: true, tvSeenAt: 1000 }, 1000 + TV_ALIVE_MS)).toBe('off')
    expect(tvStatus({ tv: true })).toBe('off')
  })
})
