// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import type { GameState } from '@/components/game/game-types'
import { PhaseRoundReveal } from '@/components/game/modes/who-knows-you/phase-round-reveal'
import { TvHold } from '@/components/game/tv-watch'
import { simpleScreen } from '@/lib/game/tv-simple'
import type { TvState } from '@/lib/game/tv'
import { TEAMS_END_MS, characterEndMs, teamRevealMs } from './equipes-timing'
import { cardSpots, fitPeople, teamGrid } from './fit'
import { cellSize } from './quem-sou-eu-scene'
import { TV_SCENES } from './scenes'

vi.mock('canvas-confetti', () => ({ default: vi.fn() }))

const players = ['Ana', 'Bia', 'Caio', 'Duda'].map((nick, i) => ({ id: `p${i}`, nick, color: '#3A47A6', isHost: i === 0, connected: true }))
const wait = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms) })

function show(state: Record<string, unknown>, resumed = false) {
  const Scene = TV_SCENES[state.modeId as string]
  const onSound = vi.fn()
  const el = (s: Record<string, unknown>) => <Scene game={{ id: 'g', players, ...s } as unknown as GameState} resumed={resumed} onSound={onSound} />
  const { rerender, container } = render(el(state))
  return { sounds: () => onSound.mock.calls.map((c) => c[0]), update: (s: Record<string, unknown>) => rerender(el(s)), container, text: () => container.textContent ?? '' }
}
const simple = (game: Record<string, unknown>) => simpleScreen({
  room: { id: 'r', code: 'ABC234', modeId: game.modeId, config: {}, players }, game: { id: 'g', players, turnExpiresAt: null, result: null, ...game }, serverNow: 0,
} as unknown as TvState, 'https://x.y').html

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

const member = (i: number) => ({ playerId: `p${i}`, nick: players[i].nick, color: players[i].color })
const teams = { 'team-1': [member(0), member(1)], 'team-2': [member(2), member(3)] }
const closed = { questionText: 'Qual pizza?', playerAnswers: null, matchCount: null, pointsAwarded: null }
const opened = {
  teamId: 'team-2', questionText: 'Qual pizza?', matchCount: 2, matchedIds: ['p2', 'p3'], pointsAwarded: 10,
  playerAnswers: [{ playerId: 'p2', nick: 'Caio', value: 'Calabresa' }, { playerId: 'p3', nick: 'Duda', value: 'calabreza' }],
}
const wky = {
  modeId: 'who-knows-you', phase: 'teamAnswering', teams, teamNames: null, teamScores: { 'team-1': 5, 'team-2': 20 }, currentRound: 1, roundCount: 3,
  currentQuestion: { id: 'q', type: 'free', text: 'Qual pizza?', targetByTeam: null }, answeredPlayerIds: ['p0'], departedPlayerIds: [] as string[],
  revealOrder: null as string[] | null, revealStep: 0, currentRoundResult: null as unknown,
}
const revealing = { ...wky, phase: 'roundReveal', answeredPlayerIds: [], revealOrder: ['team-2', 'team-1'], revealStep: 1, currentRoundResult: { questionId: 'q', type: 'free', text: 'Qual pizza?', teamResults: [{ teamId: 'team-1', ...closed }, opened] } }

describe('Bronexão na TV', () => {
  it('marca quem respondeu, sem contar quem saiu', () => {
    show({ ...wky, departedPlayerIds: ['p3'] })
    expect(screen.getByText('1 de 3 responderam')).toBeInTheDocument()
    expect(screen.getAllByTitle('Já respondeu')).toHaveLength(1)
    expect(screen.queryByText('Duda')).toBeNull()
  })
  it('com alvo, a pergunta não mostra o código e cada time diz o seu', () => {
    const { text } = show({ ...wky, currentQuestion: { id: 'q', type: 'freeAboutMember', text: 'Onde {target} estaria?', targetByTeam: { 'team-1': 'Ana', 'team-2': 'Duda' } } })
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Onde alvo do time estaria?')
    expect(text()).not.toContain('{target}')
    expect(screen.getAllByLabelText('Alvo')).toHaveLength(2)
  })
  it('vira uma resposta por vez, bate as iguais e só depois sobe o placar', async () => {
    const { text, sounds, container } = show(revealing)
    expect(text()).not.toMatch(/calabr/i)
    await wait(900)
    expect(text()).toContain('Calabresa')
    expect(text()).not.toContain('calabreza')
    expect(text()).not.toContain('bateu')
    await wait(1000)
    expect(text()).toContain('calabreza')
    expect(container.querySelector('.is-hit')).toBeNull()
    await wait(1100)
    expect(container.querySelectorAll('.is-hit')).toHaveLength(2)
    expect(screen.getByRole('status')).toHaveTextContent('Todo mundo bateu! +10')
    expect(container.querySelector('.brx-board .is-lit')).toHaveTextContent('Time 220')
    await wait(1200)
    expect(container.querySelector('.brx-board .is-lit')).toHaveTextContent('Time 230')
    expect(sounds()).toEqual(['aberto', 'aberto', 'leva', 'premio'])
    expect(teamRevealMs(revealing as never)).toBe(900 + 1000 + 1100 + 2600)
  })
  it('TV que voltou no meio mostra o time já revelado, em silêncio', () => {
    const { sounds, container } = show(revealing, true)
    expect(container.querySelector('.brx-board .is-lit')).toHaveTextContent('Time 230')
    expect(sounds()).toEqual([])
  })
  it('no fim segura o campeão até o suspense acabar', async () => {
    const { text } = show({ ...wky, phase: 'reveal', result: { winner: 'team', winnerTeamId: 'team-2', teamScores: { 'team-1': 5, 'team-2': 30 } } })
    expect(text()).not.toContain('Time 2')
    await wait(2200)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Time 2')
    expect(TEAMS_END_MS).toBeGreaterThan(2200)
  })
  it('o celular do host só ganha o botão de volta depois da TV, e na hora se ela cair', async () => {
    const phone = (on: boolean) => (
      <TvHold on={on} ms={teamRevealMs(revealing as never)}>
        <PhaseRoundReveal game={revealing as never} isHost onAdvance={vi.fn()} loading={false} onTv={on} />
      </TvHold>
    )
    const { rerender } = render(phone(true))
    expect(screen.queryByRole('button')).toBeNull()
    await wait(teamRevealMs(revealing as never))
    expect(screen.getByRole('button', { name: 'Revelar Time 1' })).toBeInTheDocument()
    expect(screen.queryByText('Calabresa')).toBeNull()
    rerender(phone(false))
    expect(screen.getByText('Calabresa')).toBeInTheDocument()
  })
  it('na TV simples também: quem respondeu, as respostas em ordem e o placar', () => {
    expect(simple(wky)).toContain('1 de 4 responderam')
    const html = simple(revealing)
    expect(html).toContain('2 de 2 bateram: +10')
    const waits = [...html.matchAll(/data-depois="(\d+)"/g)].map((m) => Number(m[1]))
    expect(waits).toEqual([900, 1900, 3000])
    expect(3000 + 2500).toBeLessThan(teamRevealMs(revealing as never))
  })
})

const names = ['Batman', 'Anitta', 'Pelé', 'Xuxa']
const whoAmI = { playerIds: ['p0', 'p1', 'p2', 'p3'], assign: null, solved: [] as unknown[], attempts: {} as Record<string, number> }
const wai = { modeId: 'who-am-i', phase: 'discussion', whoAmI, result: null as unknown }
const solvedBia = { playerId: 'p1', place: 1, character: 'Anitta', image: null }
const characters = names.map((character, i) => ({ playerId: `p${i}`, nick: players[i].nick, color: '#111111', character, image: null, note: '', solved: i === 1, solvedOrder: i === 1 ? 1 : null, points: i === 1 ? 3 : 0 }))

describe('Quem Sou Eu? na TV', () => {
  it('não mostra personagem de quem ainda não descobriu', () => {
    const state = { ...wai, whoAmI: { ...whoAmI, solved: [solvedBia], attempts: { p1: 1, p2: 3 } } }
    const { text } = show(state)
    expect(text()).toContain('Anitta')
    expect(text()).toContain('3 chutes')
    expect(screen.getByText(/de 4 descobriram/)).toHaveTextContent('1 de 4')
    for (const name of ['Batman', 'Pelé', 'Xuxa']) {
      expect(text()).not.toContain(name)
      expect(simple(state)).not.toContain(name)
    }
  })
  it('mesmo que o segredo chegue por engano no estado, a TV não escreve', () => {
    const leaked = { ...wai, whoAmI: { ...whoAmI, solved: [solvedBia] }, result: { characters } }
    const { container } = show(leaked)
    for (const html of [container.innerHTML, simple(leaked)]) for (const name of ['Batman', 'Pelé', 'Xuxa']) expect(html).not.toContain(name)
  })
  it('anuncia chute errado e certo, um som cada', async () => {
    const { update, sounds, text, container } = show(wai, true)
    update({ ...wai, whoAmI: { ...whoAmI, attempts: { p2: 1 } } })
    expect(screen.getByRole('heading')).toHaveTextContent('Caio chutou e errou')
    await wait(5000)
    expect(screen.getByRole('heading')).toHaveTextContent('Quem sou eu?')
    update({ ...wai, whoAmI: { ...whoAmI, attempts: { p1: 1, p2: 1 }, solved: [solvedBia] } })
    expect(screen.getByRole('heading')).toHaveTextContent('Bia descobriu quem é!')
    expect(container.querySelectorAll('.is-open')).toHaveLength(1)
    expect(text()).toContain('Anitta')
    expect(sounds()).toEqual(['rasgou', 'leva'])
  })
  it('na votação do personagem, só diz pra quem é', () => {
    const { text } = show({ ...wai, phase: 'characterAssign', whoAmI: { ...whoAmI, assign: { method: 'vote', targetId: 'p1', left: 2, votedIds: ['p0'] } } })
    expect(screen.getByRole('heading')).toHaveTextContent('Quem Bia vai ser?')
    expect(text()).toContain('1 de 3 votaram')
  })
  it('no fim vira uma carta por vez e depois anuncia quem foi primeiro, no tempo do celular', async () => {
    const { text, container } = show({ ...wai, phase: 'reveal', whoAmI: { ...whoAmI, solved: [solvedBia] }, result: { characters } })
    expect(container.querySelectorAll('.is-open')).toHaveLength(1)
    expect(text()).not.toContain('Batman')
    await wait(1700)
    expect(screen.getByRole('heading')).toHaveTextContent('Ana era Batman')
    expect(text()).not.toContain('Pelé')
    await wait(1500)
    await wait(1500)
    expect(container.querySelectorAll('.is-open')).toHaveLength(4)
    await wait(1800)
    expect(screen.getByRole('heading')).toHaveTextContent('Bia descobriu primeiro!')
    expect(characterEndMs(characters)).toBeGreaterThan(1700 + 1500 * 2 + 1800)
  })
})

describe('cabe todo mundo', () => {
  it('times, respostas e personagens ficam dentro do espaço', () => {
    for (let n = 2; n <= 12; n++) { const { cols, rows } = teamGrid(n); expect(cols * rows).toBeGreaterThanOrEqual(n); expect(rows).toBeLessThanOrEqual(3) }
    for (let n = 1; n <= 36; n++) {
      for (const s of cardSpots(n, 1184, 316)) {
        expect(s.x).toBeGreaterThanOrEqual(-0.01); expect(s.x + s.w).toBeLessThanOrEqual(1184.01)
        expect(s.y).toBeGreaterThanOrEqual(-0.01); expect(s.y + s.h).toBeLessThanOrEqual(316.01)
      }
      const fit = fitPeople(n, 270, 84)
      if (fit.kind !== 'faces') expect(Math.ceil(n / fit.cols) * fit.row).toBeLessThanOrEqual(84.01)
    }
    for (let n = 3; n <= 20; n++) {
      const { w, h } = cellSize(n)
      const cols = Math.floor((1184 + 12.01) / (w + 12))
      expect(Math.ceil(n / cols) * (h + 12) - 12).toBeLessThanOrEqual(500.01)
    }
  })
})
