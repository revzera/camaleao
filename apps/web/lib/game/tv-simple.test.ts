import { describe, expect, it } from 'vitest'
import { oncaRoundMs, pistasBoardMs } from '@/components/game/tv-timing'
import { impostorRevealMs } from '@/components/tv/impostor-timing'
import { qsmRoundMs } from '@/components/tv/quem-sabe-timing'
import { top10EndMs } from '@/components/tv/top10-timing'
import { SIMPLE_PAGE, SIMPLE_SCRIPT } from '@/app/tv/simples/page-html'
import { simpleScreen } from './tv-simple'
import type { TvState } from './tv'

const players = ['Ana', 'Bia', '<img src=x onerror=alert(1)>'].map((nick, i) => ({ id: `p${i}`, nick, color: '#3A47A6', face: null, isHost: i === 0, connected: true }))
const ids = players.map((p) => p.id)
const round = { cardId: 'x', text: 'Quem some?', theme: 'caos', votes: { p0: 'p1', p1: 'p1', p2: 'p0' }, shares: { p1: 2 } }
const onca = {
  goal: 5, scores: { p0: 0, p1: 2, p2: 0 }, activePlayerIds: ids, roundNumber: 1, ballot: '0', readerId: null,
  card: { text: 'Quem some?', theme: 'caos' }, votedPlayerIds: ['p0'], revoteCandidates: null, lastRound: null, hasWinner: false,
}
const pistas = {
  goal: 30, cardNumber: 1, theme: 'comida', clues: [{ spot: 6, text: 'Visto casaco amarelo.' }], answer: null, activePlayerIds: ids,
  mediatorId: 'p0', pickerId: 'p1', guessesLeft: { p1: 1 }, guesses: [], powerLog: [], frozenIds: [], freezeNextIds: [] as string[], markedId: null, contest: null, outcome: null,
  scores: { p0: 0, p1: 4, p2: 0 },
}
const outcome = {
  cardNumber: 1, theme: 'comida', answer: 'Banana', opened: 1, winnerId: 'p1', points: 4, doubled: false,
  mediatorId: null, mediatorPoints: 0, contestLostBy: null, before: { p0: 0, p1: 0, p2: 0 },
}

function screen(game: Record<string, unknown> | null, room: Record<string, unknown> = {}) {
  return simpleScreen({
    room: { id: 'r', code: 'ABC234', modeId: 'pistas', config: {}, players, ...room },
    game: game && { id: 'g', players, turnExpiresAt: null, result: null, ...game }, serverNow: 1000,
  } as unknown as TvState, 'https://camaleaotv.vercel.app')
}
const waits = (html: string) => [...html.matchAll(/data-(?:ate|depois)="(\d+)"/g)].map((m) => Number(m[1]))

describe('TV simples', () => {
  it('a página só usa o que um navegador de 2015 entende', () => {
    expect(() => new Function(SIMPLE_SCRIPT)).not.toThrow()
    expect(SIMPLE_SCRIPT).not.toMatch(/=>|`|\b(let|const|class|async|await)\b/)
    expect(SIMPLE_SCRIPT).not.toMatch(/fetch\(|Promise|\.closest|\.remove\(|NodeList|classList/)
    expect(SIMPLE_PAGE).not.toMatch(/var\(--|grid|[;{]gap:|inset:|clamp\(|color-mix|\.webp/)
  })
  it('sem sala, mostra o botão de abrir', () => {
    expect(simpleScreen(null, 'https://camaleaotv.vercel.app').html).toContain('id="abrir"')
  })
  it('no lobby, QR em GIF, código e quem entrou, sem deixar um apelido virar HTML', () => {
    const { html } = screen(null)
    expect(html).toContain('src="data:image/gif;base64,')
    expect(html).toContain('ABC234')
    expect(html).toContain('3 na mesa')
    expect(html).not.toContain('<img src=x')
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;')
  })
  it('na votação, diz quem já votou e nunca em quem', () => {
    const { html } = screen({ modeId: 'amigo-da-onca', phase: 'cardVoting', onca })
    expect(html).toContain('1 de 3 votaram')
    expect(html.match(/votou<\/i>/g)).toHaveLength(1)
  })
  it('a revota tem contagem', () => {
    const s = screen({ modeId: 'amigo-da-onca', phase: 'cardVoting', turnExpiresAt: 11_000, onca: { ...onca, revoteCandidates: ['p0', 'p1'] } })
    expect(s.endsIn).toBe(10_000)
    expect(s.html).toContain('Entre Ana e Bia')
  })
  it('revela a carta e os votos antes de o celular mostrar', () => {
    const { html } = screen({ modeId: 'amigo-da-onca', phase: 'roundReveal', onca: { ...onca, lastRound: round } })
    expect(html).toContain('Bia levou a carta')
    expect(html).toContain('2 votos em Bia')
    expect(Math.max(...waits(html)) + 2500).toBeLessThan(oncaRoundMs(round as never))
  })
  it('com revota, mostra os votos dela', () => {
    const tied = { ...round, votes: { p0: 'p0', p1: 'p1' }, revote: { p0: 'p1', p1: 'p1' }, shares: { p1: 2 } }
    const { html } = screen({ modeId: 'amigo-da-onca', phase: 'roundReveal', onca: { ...onca, lastRound: tied } })
    expect(html).toContain('Na revota, Ana ficou de fora.')
    expect(html).toContain('2 votos em Bia')
    expect(html).not.toContain('em Ana')
  })
  it('no fim, as cartas de quem ganhou com as frases', () => {
    const { html } = screen({
      modeId: 'amigo-da-onca', phase: 'reveal', onca,
      result: { winnerPlayerIds: ['p1'], oncaAwards: [], oncaCards: [{ text: 'Quem some?', theme: 'caos', shares: { p1: 2 } }, { text: 'Quem chora?', theme: 'amor', shares: { p0: 2 } }] },
    })
    expect(html).toContain('As cartas de Bia')
    expect(html).toContain('Quem some?')
    expect(html).not.toContain('Quem chora?')
  })
  it('Pistas: a carta, o tabuleiro em JPG com todo mundo e a chegada', () => {
    expect(screen({ modeId: 'pistas', phase: 'cluePicking', pistas }).html).toContain('Visto casaco amarelo.')
    expect(screen({ modeId: 'pistas', phase: 'cluePicking', pistas: { ...pistas, freezeNextIds: [pistas.activePlayerIds[0]] } }).html).toContain('class="gelo"')
    const board = screen({ modeId: 'pistas', phase: 'clueBoard', pistas: { ...pistas, answer: 'Banana', outcome } }).html
    expect(board).toContain('/boards/casarao-30.jpg')
    expect(board.match(/peao/g)).toHaveLength(3)
    expect(board).toContain('Bia anda 4 casas')
    expect(Math.max(...waits(board)) + 2500).toBeLessThanOrEqual(pistasBoardMs({ ...pistas, outcome } as never) + 2500)
    expect(screen({ modeId: 'pistas', phase: 'reveal', pistas, result: { winnerPlayerIds: ['p1'], reason: 'Chegou' } }).html).toContain('Chegou ao baú')
  })
  it('modos de impostor: dicas, voto sem dizer em quem, e o segredo só no fim', () => {
    const game = {
      modeId: 'word-hint', turnOrder: ids, clueRound: 0, currentTurnPlayerId: 'p1', currentClueQuestion: 'Que barulho se ouve?', clueRoundQuestions: ['Que barulho se ouve?'],
      clues: [{ playerId: 'p0', nick: 'Ana', text: 'Ondas', order: 0, round: 0 }], votedPlayerIds: ['p0'], voteCount: 1, eligibleVoters: 3, votingExpiresAt: 21_000,
    }
    expect(screen({ ...game, phase: 'clueGiving' }).html).toContain('Ondas')
    expect(screen({ ...game, phase: 'discussion' }).html).toContain('Ondas')
    const voting = screen({ ...game, phase: 'voting' })
    expect(voting.html).toContain('1 de 3 votaram')
    expect(voting.endsIn).toBe(20_000)
    const result = {
      winner: 'civilian', impostorIds: ['p1'], eliminatedId: 'p1', reason: 'Impostor foi eliminado', voteLog: [{ voterId: 'p0', targetId: 'p1' }],
      revealSecrets: { civilian: { word: 'Praia' }, impostor: { hint: 'Lugar de sol' } },
    }
    for (const phase of ['clueGiving', 'discussion', 'voting', 'impostorGuess']) {
      expect(screen({ ...game, phase, guesserId: 'p1', result }).html).not.toMatch(/Praia|Lugar de sol/)
    }
    const end = screen({ ...game, phase: 'reveal', result }).html
    expect(end).toContain('Praia')
    expect(end).toContain('1 voto em Bia')
    expect(Math.max(...waits(end)) + 2500).toBeLessThan(impostorRevealMs({ result } as never))
  })
  describe('Top 10', () => {
    const top10 = {
      modeId: 'top10-duvido', phase: 'answering', top10Title: 'filmes', currentTurnPlayerId: 'p1', livesByPlayer: { p0: 2, p1: 1, p2: 0 },
      pendingAnswer: { playerId: 'p0', text: 'Avatar' },
      answers: [{ playerId: 'p0', nick: 'Ana', text: 'Avatar', order: 0, challenged: false, valid: null }],
    }
    it('mostra o tema, a resposta da vez e as vidas', () => {
      const { html } = screen(top10)
      expect(html).toContain('filmes')
      expect(html).toContain('Avatar')
      expect(html).toContain('<span>Ana</span><b>2</b>')
      expect(html).toContain('fora')
      expect(html).not.toMatch(/DUVIDO|Olhem pro celular/)
    })
    it('duvidaram: suspense antes do veredito, e a contagem recomeça', () => {
      const s = screen({ ...top10, pendingAnswer: null, answers: [{ ...top10.answers[0], challenged: true, valid: true, challengedBy: 'p1' }] })
      expect(s.html).toContain('<b>Bia</b> duvida de <b>Ana</b>')
      expect(s.key).not.toBe(screen(top10).key)
      expect(s.html).toMatch(/data-ate="3400".*DUVIDO!/)
      expect(s.html).toMatch(/data-depois="3400"[\s\S]*tá na lista!/)
    })
    it('no fim a lista abre antes de o celular mostrar', () => {
      const top10Reveal = {
        title: 'filmes', valueLabel: null, targets: [{ rank: 1, id: 'a', names: ['Avatar'], value: null }, { rank: 2, id: 'b', names: ['Titanic'], value: null }],
        log: [{ playerId: 'p0', nick: 'Ana', text: 'Avatar', matchedItem: 'a', valid: true, challengedBy: 'p1', order: 0 }],
      }
      const { html } = screen({ ...top10, phase: 'reveal', pendingAnswer: null, result: { winnerPlayerIds: ['p0'], reason: 'Fim', top10Reveal } })
      expect(html).toContain('Ana venceu!')
      expect(html.indexOf('2. Titanic')).toBeLessThan(html.indexOf('1. Avatar'))
      expect(Math.max(...waits(html))).toBeLessThanOrEqual(top10EndMs(top10Reveal))
    })
  })
  describe('Quem Sabe Mais?', () => {
    const qsm = { modeId: 'quem-sabe-mais', currentQuestionText: 'Quantos ossos?', currentQuestionUnit: 'ossos', qsmAnsweredPlayerIds: ['p0'], qsmPlayerCoins: { p0: 5, p1: 0, p2: 3 } }
    it('pergunta e quem já mandou, sem o palpite de ninguém', () => {
      const { html } = screen({ ...qsm, phase: 'answering' })
      expect(html).toContain('Quantos ossos?')
      expect(html).not.toContain('Olhem pro celular')
    })
    it('a resposta só sai depois do suspense, e antes de o celular mostrar', () => {
      const result = {
        questionId: 'q', questionText: 'Quantos ossos?', unit: 'ossos', answer: 206, bets: null,
        playerResults: [{ playerId: 'p0', guess: 200, qualified: true, place: 1, coins: 5 }, { playerId: 'p1', guess: 300, qualified: false, place: null, coins: 0 }],
      }
      const game = { ...qsm, phase: 'roundReveal', qsmRevealOrder: ['p0', 'p1'], qsmRevealStep: 2, qsmCurrentRoundResult: result }
      const { html, key } = screen(game)
      expect(html).toMatch(/data-depois="\d+"[\s\S]*206/)
      expect(Math.max(...waits(html))).toBeLessThan(qsmRoundMs(result))
      expect(screen({ ...game, qsmRevealStep: 1, qsmCurrentRoundResult: { ...result, answer: null } }).key).not.toBe(key)
    })
  })
})
