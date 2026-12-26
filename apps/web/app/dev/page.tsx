'use client'

import { PAWN_IDS } from '@/lib/game/content/pistas-pawns'
import { Suspense, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { GameScreen } from '@/components/game/game-screen'
import type { PistasPrivate, PistasState } from '@/lib/game/modes/pistas'
import { PLAYER_COLORS } from '@/lib/game/content/player-colors'

// Guard de produção fica em app/dev/layout.tsx (server-side, roda antes
// desta página renderizar).

// ─── Dados mockados ───────────────────────────────────────────────────────────

// ?n=20 enche a mesa
const CROWD = ['Maria Eduarda', 'Fê', 'Gil', 'Hugo', 'Iara', 'João', 'Kaká', 'Lu', 'Nando', 'Otávio', 'Pri', 'Sofia', 'Tati', 'Vitor']
  .map((nick, i) => ({ id: `p${i + 7}`, nick, color: PLAYER_COLORS[(i + 3) % PLAYER_COLORS.length], isHost: false, connected: true }))

const PLAYERS = [
  { id: 'p1', nick: 'Você', color: '#3b82f6', isHost: true, connected: true },
  { id: 'p2', nick: 'Bob', color: '#22c55e', isHost: false, connected: true },
  { id: 'p3', nick: 'Carlos', color: '#ef4444', isHost: false, connected: true },
  { id: 'p4', nick: 'Diana', color: '#a855f7', isHost: false, connected: true },
  { id: 'p5', nick: 'Ellen', color: '#f59e0b', isHost: false, connected: true },
  { id: 'p6', nick: 'Rafa', color: '#14b8a6', isHost: false, connected: true },
]

type Phase = 'cluePicking' | 'clueGuessing' | 'clueMarked' | 'clueContest' | 'clueBoard' | 'cardVoting' | 'characterAssign' | 'clueGiving' | 'discussion' | 'voting' | 'impostorGuess' | 'answering' | 'teamAssign' | 'teamAnswering' | 'roundReveal' | 'betting' | 'reveal'
type ModeId = 'pistas' | 'amigo-da-onca' | 'who-am-i' | 'word-hint' | 'hidden-name' | 'top10-duvido' | 'who-knows-you' | 'quem-sabe-mais'
type Role = 'civilian' | 'impostor'
type WkQuestionType = 'player' | 'free' | 'freeAboutMember'

const PHASES_WORD_HINT: Phase[] = ['clueGiving', 'discussion', 'voting', 'impostorGuess', 'reveal']
const PHASES_HIDDEN_NAME: Phase[] = ['clueGiving', 'discussion', 'voting', 'reveal']
const PHASES_TOP10: Phase[] = ['answering', 'reveal']
const PHASES_WHO_KNOWS: Phase[] = ['teamAssign', 'teamAnswering', 'roundReveal', 'reveal']
const PHASES_ONCA: Phase[] = ['cardVoting', 'roundReveal', 'reveal']
const PHASES_PISTAS: Phase[] = ['cluePicking', 'clueGuessing', 'clueMarked', 'clueContest', 'clueBoard', 'reveal']
const PHASES_WHO_AM_I: Phase[] = ['characterAssign', 'discussion', 'reveal']
const PHASES_QSM: Phase[] = ['answering', 'betting', 'roundReveal', 'reveal']

const PHASE_LABELS: Record<Phase, string> = {
  characterAssign: 'Personagens',
  cardVoting: 'Votação',
  cluePicking: 'Escolha da pista',
  clueGuessing: 'Chute',
  clueMarked: 'Acertou',
  clueContest: 'Contestação',
  clueBoard: 'Tabuleiro',
  clueGiving: 'Dicas',
  discussion: 'Discussão',
  voting: 'Votação',
  impostorGuess: 'Palpite',
  answering: 'Respostas',
  teamAssign: 'Montar times',
  teamAnswering: 'Respostas',
  roundReveal: 'Revelação',
  betting: 'Aposta',
  reveal: 'Resultado',
}

// amigo-da-onca: rodada 2 é a revota; passo 1 ou mais, a carta rasgada
const ONCA_TEXT = 'Quem ajudaria a esconder o corpo e contaria no mesmo dia?'
function buildOnca(phase: Phase, answered: boolean, round: number, step: number, extraPlayers: number) {
  const revote = phase === 'cardVoting' && round === 2
  const shares: Record<string, number> = step > 0 ? { p2: 1, p3: 1 } : { p3: 2 }
  return {
    goal: 5, scores: { p1: 2, p2: 3, p3: 10, p4: 0, p5: 1, p6: 4 }, activePlayerIds: [...PLAYERS, ...CROWD.slice(0, extraPlayers)].map((p) => p.id),
    roundNumber: round, ballot: String(round), readerId: null,
    card: { text: ONCA_TEXT, theme: 'caos' },
    votedPlayerIds: answered ? ['p1', 'p2', 'p4'] : ['p2'],
    revoteCandidates: revote ? ['p2', 'p3'] : null,
    lastRound: phase === 'roundReveal'
      ? { cardId: 'x', text: ONCA_TEXT, theme: 'caos', shares, votes: { p1: 'p3', p2: 'p3', p3: 'p2', p4: 'p3', p5: 'p6', p6: step > 0 ? 'p2' : 'p3' } as Record<string, string> }
      : null,
    hasWinner: false,
  }
}

// pistas: ?m=pistas&f=clueGuessing&judge=app&open=5&turn=1&goal=50&n=20
const PISTAS_CLUES = [
  'Uma canetinha ajudou meu pessoal a voltar pra casa.', 'Aconteci em julho de 1969.', 'Tem gente que jura que fui gravada em estúdio.',
  'A concorrência soviética tentou chegar junto e se espatifou.', 'Uns 600 milhões de pessoas me viram pela TV.', 'Meus heróis voltaram direto pra quarentena.',
  'Terminei com um mergulho no Pacífico.', 'Deixei uma placa dizendo que a visita era de paz.', 'Foram três na viagem, mas um não desceu.', 'Fiquei famosa por um pequeno passo.',
]
const PISTAS_HAND: PistasPrivate = { answer: null, hand: ['congela', 'dobro', 'extra'], peeked: [] }
function buildPistas(phase: Phase, ids: string[], q: URLSearchParams): PistasState {
  const judge = q.get('judge') === 'app' ? 'app' : 'mediador'
  const contest = phase === 'clueContest'
  const mediatorId = judge === 'app' ? null : q.has('med') ? 'p1' : 'p2'
  const playing = ids.filter((id) => id !== mediatorId)
  const pickerId = q.has('turn') ? 'p1' : playing.find((id) => id !== 'p1')!
  const guessRule = q.has('livre') ? 'livre' : 'vez'
  const done = q.has('done')
  const spots = [6, 1, 9, 3, 0, 7, 4, 2, 8, 5].slice(0, Number(q.get('open') ?? 4))
  const guessers = guessRule === 'livre' ? playing : [pickerId]
  const scores = Object.fromEntries(ids.map((id, i) => [id, [14, 23, 9, 31, 0, 14, 14, 2, 23, 14, 5, 0, 38, 14, 23, 7, 0, 19, 14, 27][i]]))
  const goal = (Number(q.get('goal')) || 50) as PistasState['goal']
  if (phase === 'reveal') scores.p4 = goal + 2
  const closed = phase === 'clueBoard' || phase === 'reveal'
  const winnerId = playing.at(-1)!
  return {
    guessRule, judge, powersOn: !q.has('sem'), typing: judge === 'app' || q.has('online'), goal, moment: '3.0.4', cardNumber: 3, theme: 'historia',
    clues: spots.map((spot, i) => ({ spot, text: PISTAS_CLUES[i] })),
    answer: contest || closed ? 'Chegada do homem à Lua' : null,
    activePlayerIds: ids, mediatorId, pickerId,
    guessesLeft: phase === 'clueGuessing' || phase === 'clueMarked' ? Object.fromEntries(guessers.map((id, i) => [id, done && id === 'p1' ? 0 : i === 1 ? 2 : 1])) : {},
    guesses: phase === 'cluePicking' || contest ? [] : (judge === 'app' || q.has('online')) && guessRule === 'livre' ? [{ playerId: playing[1], text: 'Segunda Guerra' }, { playerId: playing[2] ?? playing[1], text: null }, ...(done ? [{ playerId: 'p1', text: 'O primeiro foguete' }] : [])] : [],
    frozenIds: q.has('gelo') ? [playing[1]] : [], freezeNextIds: [], doubledIds: ['p1'], usedPowerIds: [], swapped: false,
    powerLog: q.has('gelo') ? [{ playerId: pickerId, power: 'congela', targetId: playing[1] }] : [],
    handCounts: Object.fromEntries(ids.map((id, i) => [id, i % 4])),
    markedId: phase === 'clueMarked' ? pickerId : null,
    contest: contest ? { playerId: q.has('turn') ? 'p1' : playing[1], text: 'Quando pisaram na Lua', votes: { [ids[2]]: true }, hostDecides: q.has('host') && q.get('host') === 'decide' } : null,
    outcome: closed ? {
      cardNumber: 3, theme: 'historia', answer: 'Chegada do homem à Lua', opened: 4, winnerId, points: 6, doubled: false, mediatorId,
      mediatorPoints: mediatorId ? 4 : 0, contestLostBy: null,
      before: Object.fromEntries(ids.map((id) => [id, scores[id] - (id === winnerId ? Math.min(6, scores[id]) : id === mediatorId ? Math.min(4, scores[id]) : 0)])),
    } : null,
    voided: null, scores, hasWinner: phase === 'reveal', pawns: Object.fromEntries(ids.map((id, i) => [id, PAWN_IDS[i % PAWN_IDS.length]])),
  }
}

// quem-sabe-mais: mock com 3 jogadores ativos (p1 Você, p2 Bob, p3 Carlos)
const QSM_ROUND = 2
const QSM_TOTAL_ROUNDS = 3
const QSM_COINS = { p1: 8, p2: 5, p3: 3, p4: 0, p5: 0, p6: 0 }
const QSM_ANSWER = 187
const QSM_PLAYER_RESULTS = [
  { playerId: 'p1', guess: 180, qualified: true, place: 2, coins: 3 },
  { playerId: 'p2', guess: 185, qualified: true, place: 1, coins: 5 },
  { playerId: 'p3', guess: 200, qualified: false, place: null, coins: 0 },
]
const QSM_BETS = [
  { bettorId: 'p1', targetPlayerId: 'p2', amount: 4, correct: true },
  { bettorId: 'p2', targetPlayerId: 'p2', amount: 3, correct: true },
  { bettorId: 'p3', targetPlayerId: 'p1', amount: 2, correct: false },
]

function buildQsmFields(phase: Phase, answered: boolean, revealStep: number, isLastRound: boolean) {
  const round = isLastRound ? QSM_TOTAL_ROUNDS : QSM_ROUND
  const revealOrder = ['p1', 'p2', 'p3']
  const qsmAnsweredPlayerIds = phase === 'answering'
    ? (answered ? ['p1', 'p2'] : ['p2'])
    : []
  const qsmBettedPlayerIds = phase === 'betting'
    ? (answered ? ['p1', 'p2'] : ['p2'])
    : []
  const fullyRevealed = revealStep >= revealOrder.length
  const roundResult = phase === 'roundReveal'
    ? {
        questionId: 'q-altura',
        questionText: 'Qual a altura do Cristiano Ronaldo, em cm?',
        unit: 'cm',
        playerResults: QSM_PLAYER_RESULTS.map((pr, i) =>
          i < revealStep ? pr : { playerId: pr.playerId, guess: null, qualified: null, place: null, coins: null },
        ),
        answer: fullyRevealed ? QSM_ANSWER : null,
        bets: fullyRevealed && isLastRound ? QSM_BETS : null,
      }
    : null

  return {
    currentQuestionText: isLastRound ? 'Quantos ossos tem o corpo humano adulto?' : 'Qual a altura do Cristiano Ronaldo, em cm?',
    currentQuestionUnit: isLastRound ? null : 'cm',
    qsmRoundCount: QSM_TOTAL_ROUNDS,
    qsmCurrentRoundIndex: round - 1,
    qsmPlayerCoins: QSM_COINS,
    qsmAnsweredPlayerIds,
    qsmBettedPlayerIds,
    qsmRevealOrder: phase === 'roundReveal' ? revealOrder : null,
    qsmRevealStep: phase === 'roundReveal' ? revealStep : 0,
    qsmCurrentRoundResult: roundResult,
    qsmRoundHistory: phase === 'reveal'
      ? [{ questionId: 'q-altura', questionText: 'Qual a altura do Cristiano Ronaldo, em cm?', unit: 'cm', answer: QSM_ANSWER, playerResults: QSM_PLAYER_RESULTS }]
      : [],
  }
}

// who-knows-you: times fixos de 3 — p1 (Você) no time 1
const WK_TEAM_1 = ['p1', 'p2', 'p3']
const WK_TEAM_2 = ['p4', 'p5', 'p6']
const WK_QUESTIONS: Record<WkQuestionType, { id: string; text: string }> = {
  player: { id: 'mais-inteligente', text: 'Quem do time é o mais inteligente?' },
  free: { id: 'filme-assistir', text: 'Se o time fosse escolher um filme pra assistir juntos agora, qual seria?' },
  freeAboutMember: { id: 'lugar-sumiu', text: 'Se {target} sumisse agora, qual o lugar mais provável dele(a) estar?' },
}

const MOCK_CLUES_DONE = [
  { playerId: 'p2', nick: 'Bob', text: 'música', order: 0 },
  { playerId: 'p3', nick: 'Carlos', text: 'jovem', order: 1 },
  { playerId: 'p4', nick: 'Diana', text: 'internacional', order: 2 },
]

const playerById = new Map(PLAYERS.map((p) => [p.id, p]))

function buildWhoKnowsFields(phase: Phase, questionType: WkQuestionType, answered: boolean, revealStep: number, round: number) {
  const teams = {
    'team-1': WK_TEAM_1.map((id) => ({ playerId: id, nick: playerById.get(id)!.nick, color: playerById.get(id)!.color })),
    'team-2': WK_TEAM_2.map((id) => ({ playerId: id, nick: playerById.get(id)!.nick, color: playerById.get(id)!.color })),
  }
  const teamScores = { 'team-1': 10, 'team-2': 5 }
  const q = WK_QUESTIONS[questionType]
  const targetByTeam = questionType === 'freeAboutMember' ? { 'team-1': 'Carlos', 'team-2': 'Ellen' } : null

  const answeredPlayerIds = answered
    ? phase === 'teamAnswering'
      ? ['p1', 'p2', 'p4', 'p5', 'p6'] // "você" já respondeu, esperando o resto do time
      : ['p1', 'p2', 'p3', 'p4', 'p5', 'p6']
    : ['p2', 'p4', 'p5', 'p6']

  const revealOrder = ['team-1', 'team-2']
  const questionTextFor = (teamId: string) =>
    targetByTeam ? q.text.replace('{target}', targetByTeam[teamId as keyof typeof targetByTeam]) : q.text
  const teamResultsFull = [
    {
      teamId: 'team-1',
      questionText: questionTextFor('team-1'),
      matchCount: 3,
      pointsAwarded: 10,
      playerAnswers: [
        { playerId: 'p1', nick: 'Você', value: questionType === 'player' ? 'Carlos' : 'Livraria' },
        { playerId: 'p2', nick: 'Bob', value: questionType === 'player' ? 'Carlos' : 'Livraria' },
        { playerId: 'p3', nick: 'Carlos', value: questionType === 'player' ? 'Bob' : 'Uma livraria' },
      ],
    },
    {
      teamId: 'team-2',
      questionText: questionTextFor('team-2'),
      // De propósito diferente do time 1: mostra o caso "ninguém combinou
      // nada" (matchCount 1 = 0 pontos) lado a lado com um match de verdade.
      matchCount: 1,
      pointsAwarded: 0,
      playerAnswers: [
        { playerId: 'p4', nick: 'Diana', value: questionType === 'player' ? 'Ellen' : 'Academia' },
        { playerId: 'p5', nick: 'Ellen', value: questionType === 'player' ? 'Rafa' : 'Praia' },
        { playerId: 'p6', nick: 'Rafa', value: questionType === 'player' ? 'Bob' : 'Cinema' },
      ],
    },
  ]
  const currentRoundResult = {
    questionId: q.id,
    type: questionType,
    text: q.text,
    teamResults: teamResultsFull.map((tr, i) => (i < revealStep ? tr : { teamId: tr.teamId, questionText: tr.questionText, matchCount: null, pointsAwarded: null, playerAnswers: null })),
  }

  return {
    teams,
    teamNames: null,
    teamScores,
    currentRound: round,
    roundCount: 5,
    currentQuestion: { id: q.id, type: questionType, text: q.text, targetByTeam },
    answeredPlayerIds,
    revealOrder: phase === 'roundReveal' ? revealOrder : null,
    revealStep: phase === 'roundReveal' ? revealStep : 0,
    currentRoundResult: phase === 'roundReveal' ? currentRoundResult : null,
    roundHistory: [],
    departedPlayerIds: [],
  }
}

function buildGameState(
  phase: Phase,
  modeId: ModeId,
  isMyTurn: boolean,
  myTurnDone: boolean,
  wkQuestionType: WkQuestionType = 'player',
  wkAnswered = false,
  wkRevealStep = 0,
  wkRound = 2,
  qsmAnswered = false,
  qsmRevealStep = 0,
  qsmIsLastRound = false,
  extraPlayers = 0,
) {
  const turnOrder = ['p2', 'p3', 'p4', 'p1']

  let clues = MOCK_CLUES_DONE
  let currentTurnPlayerId: string | null = null

  if (phase === 'clueGiving') {
    if (isMyTurn) {
      clues = MOCK_CLUES_DONE
      currentTurnPlayerId = 'p1'
    } else if (myTurnDone) {
      clues = [
        ...MOCK_CLUES_DONE,
        { playerId: 'p1', nick: 'Você', text: 'pop', order: 3 },
      ]
      currentTurnPlayerId = null
    } else {
      clues = MOCK_CLUES_DONE.slice(0, 1)
      currentTurnPlayerId = 'p3'
    }
  }

  const revealSecrets =
    modeId === 'word-hint'
      ? {
          civilian: { word: 'Sabrina Carpenter', label: 'palavra' },
          impostor: { hint: 'cantora pop', label: 'dica' },
        }
      : {
          civilian: { name: 'Messi', commonTerm: 'Messi', outlierTerm: 'LeBron James', theme: 'atletas mais famosos do mundo' },
          impostor: { name: 'LeBron James', commonTerm: 'Messi', outlierTerm: 'LeBron James', theme: 'atletas mais famosos do mundo' },
        }

  // top10-duvido: preview usa os toggles de turno (isMyTurn/myTurnDone) pra
  // simular "minha vez" / "aguardando resposta pendente" / "log de respostas".
  const livesByPlayer = modeId === 'top10-duvido' ? { p1: 2, p2: 1, p3: 0, p4: 2 } : null
  let answeringCurrentTurn: string | null = null
  let pendingAnswer: { playerId: string; text: string } | null = null
  const mockAnswers = [
    { playerId: 'p4', nick: 'Diana', text: 'Tóquio', order: 0, challenged: true, valid: true as boolean | null },
    { playerId: 'p2', nick: 'Bob', text: 'Paris', order: 1, challenged: false, valid: null as boolean | null },
  ]

  if (phase === 'answering') {
    if (isMyTurn) {
      // Sem prazo: dá pra ter uma pendente de outro jogador E ser minha vez ao mesmo tempo
      answeringCurrentTurn = 'p1'
      pendingAnswer = { playerId: 'p4', text: 'Cidade do México' }
    } else if (myTurnDone) {
      answeringCurrentTurn = 'p2'
    } else {
      answeringCurrentTurn = 'p4'
      pendingAnswer = { playerId: 'p4', text: 'Cidade do México' }
    }
  }

  const top10Reveal = {
    title: 'cidades mais populosas do mundo',
    valueLabel: 'população',
    targets: [
      { rank: 1, id: 'Tóquio', names: ['Tóquio'], value: '37,4 milhões' },
      { rank: 2, id: 'Deli', names: ['Deli'], value: '32,9 milhões' },
      { rank: 3, id: 'Xangai', names: ['Xangai'], value: '29,2 milhões' },
    ],
    log: [
      { playerId: 'p4', nick: 'Diana', text: 'Tóquio', matchedItem: 'Tóquio', valid: true, challengedBy: 'p2', order: 0 },
      { playerId: 'p2', nick: 'Bob', text: 'Paris', matchedItem: null, valid: false, challengedBy: null, order: 1 },
    ],
  }

  return {
    id: 'dev-game',
    phase,
    modeId,
    turnOrder,
    currentTurnPlayerId: phase === 'answering' ? answeringCurrentTurn : currentTurnPlayerId,
    top10Title: modeId === 'top10-duvido' ? 'cidades mais populosas do mundo' : null,
    currentClueQuestion: modeId === 'word-hint' ? 'O que você levaria no seu bolso?' : null,
    clueRoundQuestions: modeId === 'word-hint' ? ['O que você levaria no seu bolso?', 'Que animal você encontraria nesse lugar?', 'O que te daria mais medo nesse lugar?'] : null,
    clues,
    voteCount: phase === 'voting' ? 2 : 0,
    votedPlayerIds: phase === 'voting' ? ['p2', 'p4'] : [],
    eligibleVoters: 4,
    votingExpiresAt: phase === 'voting' ? Date.now() + 30_000 : null,
    turnExpiresAt: modeId === 'word-hint' && phase === 'clueGiving' ? Date.now() + 45_000 : null,
    answerTimeSec: modeId === 'word-hint' ? 45 : null,
    livesByPlayer,
    pendingAnswer,
    answers: modeId === 'top10-duvido' ? mockAnswers : [],
    result:
      phase === 'reveal'
        ? modeId === 'top10-duvido'
          ? {
              winner: 'players' as const,
              impostorIds: [],
              eliminatedId: null,
              winnerPlayerIds: ['p1'],
              reason: 'Último jogador de pé venceu',
              top10Reveal,
            }
          : modeId === 'quem-sabe-mais'
          ? {
              winner: 'players' as const,
              impostorIds: [],
              eliminatedId: null,
              reason: 'p1 venceu com 8 moedas',
              winnerPlayerIds: ['p1'],
            }
          : modeId === 'pistas'
          ? { winner: 'players' as const, impostorIds: [], eliminatedId: null, reason: 'Chegou primeiro no fim do tabuleiro', winnerPlayerIds: ['p4'] }
          : modeId === 'amigo-da-onca'
          ? {
              winner: 'players' as const,
              impostorIds: [],
              eliminatedId: null,
              reason: 'Amigo da Onça oficial',
              winnerPlayerIds: ['p3'],
              oncaAwards: [
                { id: 'narcisista' as const, playerIds: ['p1'], count: 2 },
                { id: 'perseguidor' as const, playerIds: ['p2'], count: 4, targetId: 'p3' },
              ],
              oncaCards: ['falsidade', 'dinheiro', 'amor', 'caos', 'ego'].map((theme) => ({ text: ONCA_TEXT, theme, shares: { p3: 2 } })),
            }
          : modeId === 'who-am-i'
          ? {
              winner: 'players' as const,
              impostorIds: [],
              eliminatedId: null,
              reason: '',
              characters: PLAYERS.map((p, i) => ({
                playerId: p.id, nick: p.nick, color: p.color, image: null, note: i % 2 ? '' : 'Canta, brasileira, famosa',
                character: ['Anitta', 'Batman', 'Pelé', 'Rainha Elizabeth II', 'Xuxa', 'Napoleão Bonaparte'][i] ?? 'Shrek',
                solved: i < 4, solvedOrder: i < 4 ? i + 1 : null, points: i < 3 ? 3 - i : 0,
              })),
            }
          : modeId === 'who-knows-you'
          ? {
              winner: 'team' as const,
              impostorIds: [],
              eliminatedId: null,
              reason: 'team-1 venceu com 35 pontos',
              winnerTeamId: 'team-1',
              teamScores: { 'team-1': 35, 'team-2': 20 },
            }
          : {
              winner: 'civilian' as const,
              impostorIds: ['p3'],
              eliminatedId: 'p3',
              reason: 'Carlos foi o mais votado e era o impostor.',
              revealSecrets,
              voteLog: [
                { voterId: 'p1', targetId: 'p3' },
                { voterId: 'p2', targetId: 'p3' },
                { voterId: 'p4', targetId: 'p3' },
                { voterId: 'p3', targetId: 'p1' },
              ],
            }
        : null,
    players: [...PLAYERS, ...CROWD.slice(0, extraPlayers)],
    ...(modeId === 'amigo-da-onca' ? { onca: buildOnca(phase, wkAnswered, wkRound, wkRevealStep, extraPlayers) } : {}),
    ...(modeId === 'who-knows-you'
      ? buildWhoKnowsFields(phase, wkQuestionType, wkAnswered, wkRevealStep, wkRound)
      : {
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
        }),
    ...(modeId === 'quem-sabe-mais'
      ? buildQsmFields(phase, qsmAnswered, qsmRevealStep, qsmIsLastRound)
      : {
          currentQuestionText: null,
          currentQuestionUnit: null,
          qsmRoundCount: null,
          qsmCurrentRoundIndex: null,
          qsmPlayerCoins: null,
          qsmAnsweredPlayerIds: null,
          qsmBettedPlayerIds: null,
          qsmRevealOrder: null,
          qsmRevealStep: null,
          qsmCurrentRoundResult: null,
          qsmRoundHistory: null,
        }),
  }
}

function buildAssignment(modeId: ModeId, role: Role) {
  if (modeId === 'word-hint') {
    return role === 'civilian'
      ? { role: 'civilian' as const, isDealer: false, secret: { word: 'Sabrina Carpenter', label: 'palavra' } }
      : { role: 'impostor' as const, isDealer: false, secret: { hint: 'cantora pop', label: 'dica' } }
  }
  if (modeId === 'pistas' || modeId === 'top10-duvido' || modeId === 'who-knows-you' || modeId === 'quem-sabe-mais') {
    return { role: 'civilian' as const, isDealer: false, secret: {} }
  }
  // hidden-name
  return role === 'civilian'
    ? { role: 'civilian' as const, isDealer: false, secret: { name: 'Messi', commonTerm: 'Messi', outlierTerm: 'LeBron James', theme: 'atletas mais famosos do mundo' } }
    : { role: 'impostor' as const, isDealer: false, secret: { name: 'LeBron James', commonTerm: 'Messi', outlierTerm: 'LeBron James', theme: 'atletas mais famosos do mundo' } }
}

// ─── Página ───────────────────────────────────────────────────────────────────

export default function DevPreviewPage() {
  return <Suspense><DevPreview /></Suspense>
}

/** Dá pra abrir direto numa tela: /dev?m=word-hint&f=voting&bare=1&turn=1 */
function DevPreview() {
  const q = useSearchParams()
  const num = (key: string, fallback: number) => Number(q.get(key) ?? fallback)
  const [modeId, setModeId] = useState<ModeId>((q.get('m') ?? 'word-hint') as ModeId)
  const [phase, setPhase] = useState<Phase>((q.get('f') ?? 'discussion') as Phase)
  const [role, setRole] = useState<Role>((q.get('role') ?? 'civilian') as Role)
  const [isHost, setIsHost] = useState(q.get('host') !== '0')
  const [isMyTurn, setIsMyTurn] = useState(q.has('turn'))
  const [myTurnDone, setMyTurnDone] = useState(q.has('done'))
  const [wkQuestionType, setWkQuestionType] = useState<WkQuestionType>((q.get('type') ?? 'player') as WkQuestionType)
  const [wkAnswered, setWkAnswered] = useState(q.has('done'))
  const [wkRevealStep, setWkRevealStep] = useState(num('step', 0))
  const [wkRound, setWkRound] = useState(num('round', 2))
  const [sessionMode, setSessionMode] = useState<'local' | 'online'>(q.has('online') ? 'online' : 'local')
  const [qsmAnswered, setQsmAnswered] = useState(q.has('done'))
  const [qsmRevealStep, setQsmRevealStep] = useState(num('step', 0))
  const [qsmIsLastRound, setQsmIsLastRound] = useState(q.has('last'))

  const availablePhases =
    modeId === 'word-hint' ? PHASES_WORD_HINT
    : modeId === 'hidden-name' ? PHASES_HIDDEN_NAME
    : modeId === 'who-knows-you' ? PHASES_WHO_KNOWS
    : modeId === 'quem-sabe-mais' ? PHASES_QSM
    : modeId === 'who-am-i' ? PHASES_WHO_AM_I
    : modeId === 'amigo-da-onca' ? PHASES_ONCA
    : modeId === 'pistas' ? PHASES_PISTAS
    : PHASES_TOP10
  const safePhase = availablePhases.includes(phase) ? phase : availablePhases[0]

  const gameState = buildGameState(safePhase, modeId, isMyTurn, myTurnDone, wkQuestionType, wkAnswered, wkRevealStep, wkRound, qsmAnswered, qsmRevealStep, qsmIsLastRound, Math.max(0, num('n', 6) - 6))
  const [turnExpiresAt] = useState(() => Date.now() + 5000)
  if (modeId === 'pistas') {
    gameState.players = gameState.players.slice(0, num('n', 6))
    const pistas = buildPistas(safePhase, gameState.players.map((p) => p.id), new URLSearchParams(q.toString()))
    Object.assign(gameState, { pistas, turnExpiresAt: safePhase === 'clueMarked' || (safePhase === 'clueContest' && !pistas.contest?.hostDecides) ? turnExpiresAt : null })
  }
  const assignment = buildAssignment(modeId, role)

  const key = `${safePhase}-${modeId}-${role}-${isHost}-${isMyTurn}-${myTurnDone}-${wkQuestionType}-${wkAnswered}-${wkRevealStep}-${wkRound}-${sessionMode}-${qsmAnswered}-${qsmRevealStep}-${qsmIsLastRound}`

  return (
    <div style={{ display: 'flex', height: '100dvh', background: '#090909', fontFamily: 'system-ui, sans-serif' }}>

      {/* Painel de controles */}
      {!q.has('bare') && <aside style={{
        width: 220,
        borderRight: '1px solid #1a1a1a',
        padding: '16px 14px',
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
        overflowY: 'auto',
        flexShrink: 0,
      }}>
        <div>
          <p style={{ fontSize: '10px', color: '#555', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 2 }}>
            DEV PREVIEW
          </p>
          <p style={{ fontSize: '11px', color: '#444', lineHeight: 1.4 }}>
            Simule qualquer tela sem criar sala.
          </p>
        </div>

        {/* Modo */}
        <ControlGroup label="Modo">
          {(['word-hint', 'hidden-name', 'top10-duvido', 'who-knows-you', 'quem-sabe-mais', 'pistas'] as ModeId[]).map((m) => (
            <ControlBtn
              key={m}
              active={modeId === m}
              onClick={() => {
                setModeId(m)
                setPhase(m === 'word-hint' ? phase : m === 'hidden-name' ? 'discussion' : m === 'who-knows-you' ? 'teamAnswering' : m === 'pistas' ? 'cluePicking' : m === 'quem-sabe-mais' ? 'answering' : 'answering')
              }}
            >
              {m === 'word-hint' ? '🦎 Camaleão' : m === 'hidden-name' ? '🎭 Impostor Disfarçado' : m === 'top10-duvido' ? '🔟 Top 10 & Duvido' : m === 'who-knows-you' ? '🧠 Bronexão' : m === 'pistas' ? '🔎 Pistas' : '🪙 Quem Sabe Mais?'}
            </ControlBtn>
          ))}
        </ControlGroup>

        {/* Fase */}
        <ControlGroup label="Fase">
          {availablePhases.map((p) => (
            <ControlBtn key={p} active={safePhase === p} onClick={() => setPhase(p)}>
              {PHASE_LABELS[p]}
            </ControlBtn>
          ))}
        </ControlGroup>

        {/* Sessão — local/online (afeta reveal do card e animações) */}
        <ControlGroup label="Sessão">
          <ControlBtn active={sessionMode === 'local'} onClick={() => setSessionMode('local')}>
            📍 Presencial
          </ControlBtn>
          <ControlBtn active={sessionMode === 'online'} onClick={() => setSessionMode('online')}>
            💻 Online
          </ControlBtn>
        </ControlGroup>

        {/* Papel */}
        {modeId !== 'who-knows-you' && modeId !== 'quem-sabe-mais' && (
          <ControlGroup label="Seu papel">
            <ControlBtn active={role === 'civilian'} onClick={() => setRole('civilian')}>
              👤 Civil
            </ControlBtn>
            <ControlBtn active={role === 'impostor'} onClick={() => setRole('impostor')}>
              🎭 Impostor
            </ControlBtn>
          </ControlGroup>
        )}

        {/* Host */}
        <ControlGroup label="Permissão">
          <ControlBtn active={isHost} onClick={() => setIsHost(true)}>Host</ControlBtn>
          <ControlBtn active={!isHost} onClick={() => setIsHost(false)}>Jogador</ControlBtn>
        </ControlGroup>

        {/* Opções de fase clueGiving / answering */}
        {(safePhase === 'clueGiving' || safePhase === 'answering') && (
          <ControlGroup label={safePhase === 'answering' ? 'Turno (respostas)' : 'Turno (dicas)'}>
            <ControlBtn active={!isMyTurn && !myTurnDone} onClick={() => { setIsMyTurn(false); setMyTurnDone(false) }}>
              {safePhase === 'answering' ? 'Resposta pendente' : 'Vez do outro'}
            </ControlBtn>
            <ControlBtn active={isMyTurn} onClick={() => { setIsMyTurn(true); setMyTurnDone(false) }}>
              Minha vez
            </ControlBtn>
            <ControlBtn active={myTurnDone && !isMyTurn} onClick={() => { setIsMyTurn(false); setMyTurnDone(true) }}>
              {safePhase === 'answering' ? 'Aguardando outro' : 'Já joguei'}
            </ControlBtn>
          </ControlGroup>
        )}

        {/* Opções específicas do who-knows-you */}
        {modeId === 'who-knows-you' && safePhase === 'teamAnswering' && (
          <>
            <ControlGroup label="Rodada">
              <ControlBtn active={wkRound === 1} onClick={() => setWkRound(1)}>
                1ª rodada (mostra &ldquo;seu time&rdquo;)
              </ControlBtn>
              <ControlBtn active={wkRound !== 1} onClick={() => setWkRound(2)}>
                Rodada seguinte
              </ControlBtn>
            </ControlGroup>
            <ControlGroup label="Tipo de pergunta">
              <ControlBtn active={wkQuestionType === 'player'} onClick={() => setWkQuestionType('player')}>
                Sobre um colega
              </ControlBtn>
              <ControlBtn active={wkQuestionType === 'free'} onClick={() => setWkQuestionType('free')}>
                Sobre o time
              </ControlBtn>
              <ControlBtn active={wkQuestionType === 'freeAboutMember'} onClick={() => setWkQuestionType('freeAboutMember')}>
                Sobre um alvo
              </ControlBtn>
            </ControlGroup>
            <ControlGroup label="Seu status na rodada">
              <ControlBtn active={!wkAnswered} onClick={() => setWkAnswered(false)}>
                Ainda não respondi
              </ControlBtn>
              <ControlBtn active={wkAnswered} onClick={() => setWkAnswered(true)}>
                Já respondi, esperando (host vê &ldquo;pular AFK&rdquo;)
              </ControlBtn>
            </ControlGroup>
          </>
        )}
        {modeId === 'who-knows-you' && safePhase === 'roundReveal' && (
          <ControlGroup label="Passo da revelação">
            <ControlBtn active={wkRevealStep === 0} onClick={() => setWkRevealStep(0)}>
              Nada revelado
            </ControlBtn>
            <ControlBtn active={wkRevealStep === 1} onClick={() => setWkRevealStep(1)}>
              Time 1 revelado
            </ControlBtn>
            <ControlBtn active={wkRevealStep === 2} onClick={() => setWkRevealStep(2)}>
              Ambos revelados
            </ControlBtn>
          </ControlGroup>
        )}

        {/* Opções específicas do quem-sabe-mais */}
        {modeId === 'quem-sabe-mais' && (safePhase === 'answering' || safePhase === 'betting') && (
          <ControlGroup label="Seu status na rodada">
            <ControlBtn active={!qsmAnswered} onClick={() => setQsmAnswered(false)}>
              Ainda não enviei
            </ControlBtn>
            <ControlBtn active={qsmAnswered} onClick={() => setQsmAnswered(true)}>
              Já enviei, esperando (host vê &ldquo;pular AFK&rdquo;)
            </ControlBtn>
          </ControlGroup>
        )}
        {modeId === 'quem-sabe-mais' && (
          <ControlGroup label="Rodada final?">
            <ControlBtn active={!qsmIsLastRound} onClick={() => setQsmIsLastRound(false)}>
              Rodada normal
            </ControlBtn>
            <ControlBtn active={qsmIsLastRound} onClick={() => setQsmIsLastRound(true)}>
              Última rodada (aposta)
            </ControlBtn>
          </ControlGroup>
        )}
        {modeId === 'quem-sabe-mais' && safePhase === 'roundReveal' && (
          <ControlGroup label="Passo da revelação">
            <ControlBtn active={qsmRevealStep === 0} onClick={() => setQsmRevealStep(0)}>
              Nada revelado
            </ControlBtn>
            <ControlBtn active={qsmRevealStep === 1} onClick={() => setQsmRevealStep(1)}>
              1 jogador revelado
            </ControlBtn>
            <ControlBtn active={qsmRevealStep === 3} onClick={() => setQsmRevealStep(3)}>
              Todos revelados
            </ControlBtn>
          </ControlGroup>
        )}

        <div style={{ marginTop: 'auto', padding: '10px 0', borderTop: '1px solid #1a1a1a' }}>
          <p style={{ fontSize: '10px', color: '#333', lineHeight: 1.5 }}>
            Jogador fixo: <span style={{ color: '#555' }}>Você (p1)</span><br />
            Impostor mockado: <span style={{ color: '#555' }}>Carlos</span>
          </p>
        </div>
      </aside>}

      {/* Preview */}
      <main style={{ flex: 1, overflow: 'auto', position: 'relative' }}>
        {/* Badge DEV */}
        <div hidden={q.has('bare')} style={{
          position: 'absolute', top: 12, right: 12, zIndex: 10,
          fontSize: '10px', color: '#555', background: '#111',
          border: '1px solid #222', borderRadius: 100,
          padding: '3px 10px', fontFamily: 'monospace', letterSpacing: '0.06em',
        }}>
          DEV · {modeId} · {safePhase}
        </div>

        <GameScreen
          key={key}
          roomCode="DEV"
          gameId="dev-game"
          initialState={gameState}
          currentPlayerId="p1"
          isHost={isHost}
          sessionMode={sessionMode}
          _devAssignment={assignment}
          _devPistas={{ ...PISTAS_HAND, answer: q.has('med') ? 'Chegada do homem à Lua' : null, peeked: q.has('peek') ? [{ spot: 5, text: 'Foram três na viagem, mas um não desceu.' }] : [] }}
        />
      </main>
    </div>
  )
}

// ─── Componentes de controle ─────────────────────────────────────────────────

function ControlGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p style={{ fontSize: '10px', color: '#555', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>
        {label}
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {children}
      </div>
    </div>
  )
}

function ControlBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: active ? '#fff' : '#141414',
        color: active ? '#000' : '#666',
        border: active ? 'none' : '1px solid #222',
        borderRadius: 8,
        padding: '7px 10px',
        fontSize: '12px',
        fontWeight: active ? 600 : 400,
        cursor: 'pointer',
        textAlign: 'left',
        transition: 'all 0.1s',
      }}
    >
      {children}
    </button>
  )
}
