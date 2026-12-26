// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { ForeheadShow } from '@/components/game/who-am-i-forehead'
import type { GameState } from '@/components/game/game-types'
import { PhaseRoundReveal } from '@/components/game/modes/who-knows-you/phase-round-reveal'
import { TvHold } from '@/components/game/tv-watch'
import { simpleScreen } from '@/lib/game/tv-simple'
import type { TvState } from '@/lib/game/tv'
import { TEAM_COLORS, teamColor } from '@/components/game/modes/who-knows-you/team-color'
import { PLAYER_COLORS } from '@/lib/game/content/player-colors'
import { TEAMS_END_MS, TEAMS_END_STEPS, characterEndMs, teamRevealMs } from './equipes-timing'
import { cardSpots, fitPeople, flowCards, ringSpots, teamGrid } from './fit'
import { endPlaces, gridPlaces } from './quem-sou-eu-scene'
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
    expect(container.querySelector('.burst')).toHaveTextContent('Bro!')
    expect(screen.getByRole('status')).toHaveTextContent('Todo mundo bateu! +10')
    expect(container.querySelector('.brx-board .is-lit')).toHaveTextContent('Time 220')
    await wait(1200)
    expect(container.querySelector('.brx-board .is-lit')).toHaveTextContent('Time 230')
    expect(sounds()).toEqual(['aberto', 'aberto', 'bro', 'premio'])
    expect(teamRevealMs(revealing as never)).toBe(900 + 1000 + 1100 + 2600)
  })
  it('ninguém igual: as cartas se repelem, sem Bro', async () => {
    const none = { ...opened, matchCount: 0, matchedIds: [], pointsAwarded: 0 }
    const { container } = show({ ...revealing, currentRoundResult: { ...revealing.currentRoundResult, teamResults: [{ teamId: 'team-1', ...closed }, none] } })
    for (const ms of [900, 1000, 1100]) await wait(ms)
    expect(container.querySelectorAll('.is-apart')).toHaveLength(2)
    expect(container.querySelector('.burst, .is-hit, .is-miss')).toBeNull()
  })
  it('TV que voltou no meio mostra o time já revelado, em silêncio', () => {
    const { sounds, container } = show(revealing, true)
    expect(container.querySelector('.burst')).toBeNull()
    expect(container.querySelector('.brx-board .is-lit')).toHaveTextContent('Time 230')
    expect(sounds()).toEqual([])
  })
  it('no fim segura o campeão até o suspense acabar', async () => {
    const { container } = show({ ...wky, phase: 'reveal', result: { winner: 'team', winnerTeamId: 'team-2', teamScores: { 'team-1': 5, 'team-2': 30 } } })
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('E o time que mais pensa igual é...')
    expect(container.querySelectorAll('.podium .is-up')).toHaveLength(0)
    await wait(TEAMS_END_STEPS[0])
    await wait(TEAMS_END_STEPS[1])
    expect([...container.querySelectorAll('.podium .is-up')].map((e) => e.querySelector('h2')?.textContent)).toEqual(['Time 1'])
    await wait(TEAMS_END_STEPS[2])
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Time 2 pensa igual!')
    expect(container.querySelectorAll('.podium .is-up .podium-crown')).toHaveLength(1)
    expect(TEAMS_END_MS).toBeGreaterThan(TEAMS_END_STEPS.reduce((a, b) => a + b))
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
  it('time grande: junta as iguais numa carta com os rostos em volta, sem cortar nem repetir resposta', () => {
    const value = (i: number) => (i < 9 ? 'Praia' : i < 12 ? 'Shopping' : `Uma resposta comprida número ${i}`)
    const big = Array.from({ length: 18 }, (_, i) => ({ playerId: `g${i}`, nick: `Gente${i}`, value: value(i) }))
    const { container, text } = show({
      ...revealing, teams: { ...teams, 'team-2': big.map((a) => ({ ...a, color: '#3A47A6' })) },
      currentRoundResult: { ...revealing.currentRoundResult, teamResults: [{ teamId: 'team-1', ...closed }, { ...opened, playerAnswers: big, matchedIds: big.slice(0, 9).map((a) => a.playerId) }] },
    }, true)
    expect(container.querySelectorAll('.brx-main .tv-person')).toHaveLength(9)
    expect(text().match(/Praia/g)).toHaveLength(1)
    expect(text().match(/Shopping/g)).toHaveLength(1)
    for (const a of big.slice(12)) expect(text()).toContain(a.value)
    expect(container.querySelectorAll('.brx-rest .tv-medal')).toHaveLength(9)
  })
  it('com qualquer divisão de até 36 pessoas, a rodada inteira cabe em um minuto', () => {
    for (let n = 2; n <= 18; n++) {
      const results = Array.from({ length: n }, (_, i) => ({ teamId: `team-${i + 1}`, ...closed, playerAnswers: Array(Math.floor(36 / n)).fill(opened.playerAnswers[0]) }))
      const each = teamRevealMs({ revealOrder: ['team-1'], revealStep: 1, currentRoundResult: { teamResults: results } } as never)
      expect(each * n).toBeLessThanOrEqual(60_000)
    }
  })
  it('cada time tem a sua cor, longe das cores das pessoas e legível na mesa', () => {
    const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
    const light = (hex: string) => rgb(hex).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0)
    const far = (a: string, b: string) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]))
    TEAM_COLORS.forEach((c, i) => {
      expect((light(c) + 0.05) / (light('#0C7488') + 0.05), c).toBeGreaterThan(3)
      for (const p of PLAYER_COLORS) expect(far(c, p), `${c} ${p}`).toBeGreaterThan(60)
      for (const o of TEAM_COLORS.slice(i + 1)) expect(far(c, o), `${c} ${o}`).toBeGreaterThan(30)
    })
    expect(new Set(Array.from({ length: 12 }, (_, i) => teamColor(`team-${i + 1}`))).size).toBe(12)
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
    expect(text()).toContain('3 erros')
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
    expect(container.querySelector('.tst-show')).toBeNull()
    expect(container.querySelector('.tst-slap')).toHaveTextContent(/Caio.*1 erro/)
    expect(container.innerHTML).not.toMatch(/Batman|Pelé|Xuxa|Anitta/)
    await wait(5000)
    expect(screen.getByRole('heading')).toHaveTextContent('Quem sou eu?')
    update({ ...wai, whoAmI: { ...whoAmI, attempts: { p1: 1, p2: 1 }, solved: [solvedBia] } })
    expect(screen.getByRole('heading')).toHaveTextContent('Bia descobriu quem é!')
    expect(container.querySelectorAll('.is-open')).toHaveLength(1)
    expect(container.querySelector('.tst-show')).toHaveTextContent(/Bia descobriu!.*Anitta/)
    expect(text()).toContain('Anitta')
    await wait(1000)
    expect(sounds()).toEqual(['soco', 'testa', 'premio'])
  })
  it('o personagem só pula da carta quando existe o desenho dele de corpo inteiro', () => {
    const pieceOf = (image: string | null) => {
      const { container } = render(<ForeheadShow tv party who={{ nick: 'Bia', color: '#3A47A6', character: 'Saci', image }} title="Bia descobriu!" />)
      const src = container.querySelector('.tst-piece')?.getAttribute('src') ?? null
      expect(container).toHaveTextContent('Saci')
      cleanup()
      return src
    }
    expect(pieceOf('/personagens/saci.svg')).toBe('/personagens/peca/saci.svg')
    for (const image of [null, '/personagens/nao-existe.svg', 'https://upload.wikimedia.org/saci.svg']) expect(pieceOf(image)).toBeNull()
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

describe('carta do personagem', () => {
  it('o rosto fica depois de acertar, e sem foto (ou com foto quebrada) o nome toma a carta', () => {
    const { container, text } = show({ ...wai, whoAmI: { ...whoAmI, solved: [{ ...solvedBia, image: '/quebrada.png' }] } })
    expect(container.querySelectorAll('.qse-face .tv-medal')).toHaveLength(4)
    fireEvent.error(container.querySelector('.qse-photo img')!)
    expect(container.querySelector('.qse-photo')).toBeNull()
    expect(container.querySelector('.is-open strong')).toHaveTextContent('Anitta')
    expect(container.querySelectorAll('.qse-face .tv-medal')).toHaveLength(4)
    expect(text()).toContain('Bia')
  })
  it('a coroa só aparece depois da última carta', async () => {
    show({ ...wai, phase: 'reveal', whoAmI: { ...whoAmI, solved: [solvedBia] }, result: { characters } })
    expect(screen.queryByLabelText('Primeiro lugar')).toBeNull()
    for (const ms of [1700, 1500, 1500, 1800]) await wait(ms)
    expect(screen.getByLabelText('Primeiro lugar')).toBeInTheDocument()
  })
})

describe('cabe todo mundo', () => {
  it('times, respostas e personagens ficam dentro do espaço', () => {
    for (let n = 2; n <= 18; n++) { const { cols, rows } = teamGrid(n); expect(cols * rows).toBeGreaterThanOrEqual(n); expect(rows).toBeLessThanOrEqual(3) }
    for (let n = 1; n <= 36; n++) {
      for (const s of cardSpots(n, 1184, 316)) {
        expect(s.x).toBeGreaterThanOrEqual(-0.01); expect(s.x + s.w).toBeLessThanOrEqual(1184.01)
        expect(s.y).toBeGreaterThanOrEqual(-0.01); expect(s.y + s.h).toBeLessThanOrEqual(316.01)
      }
      const fit = fitPeople(n, 270, 84)
      if (fit.kind !== 'faces') expect(Math.ceil(n / fit.cols) * fit.row).toBeLessThanOrEqual(84.01)
    }
    const inside = (spots: { x: number; y: number; w: number; h: number }[], w: number, h: number) => {
      for (const s of spots) {
        expect(s.x).toBeGreaterThanOrEqual(-0.01); expect(s.x + s.w).toBeLessThanOrEqual(w + 0.01)
        expect(s.y).toBeGreaterThanOrEqual(-0.01); expect(s.y + s.h).toBeLessThanOrEqual(h + 0.01)
      }
    }
    for (let n = 3; n <= 20; n++) {
      inside(gridPlaces(n), 1184, 504)
      for (const solved of [0, 1, 2, 3, n]) {
        inside(endPlaces(Array.from({ length: n }, (_, i) => ({ place: i < solved ? i + 1 : null, nick: 'Maximiliano', character: i % 3 ? 'Napoleão Bonaparte' : 'Batman', image: null }))), 1184, 504)
      }
    }
    for (let n = 1; n <= 18; n++) {
      inside(flowCards(Array.from({ length: n }, (_, i) => ({ text: i % 4 ? 'Pizza de calabresa' : 'a'.repeat(9).concat(' bbbbb ccc').repeat(5), min: 160 })), 1184, 330, { max: 40, head: 42, pad: 26 }).spots, 1184, 330)
      for (const s of ringSpots(n, 590, 320)) { expect(s.x - s.size / 2).toBeGreaterThanOrEqual(0); expect(s.y + s.size / 2).toBeLessThanOrEqual(320) }
    }
  })
})
