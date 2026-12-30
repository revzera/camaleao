import qrcode from 'qrcode-generator'
import { AWARDS, formatCards } from '@/components/game/modes/amigo-da-onca/awards'
import type { GameState, OncaState, Player } from '@/components/game/game-types'
import { bandsOf, DIAL, isCrowded, middle, needlePath, needlesOf, slice, spot } from '@/components/game/modes/na-medida/dial-geometry'
import { bullseyeLine, medidorLine, standings, verdictOf } from '@/components/game/modes/na-medida/standings'
import { endLines, ownerLine, skippedLine, verdictOf as rankVerdict } from '@/components/game/modes/ranking-maluco/lines'
import { boardArt, tokenSpot, BOARD_H, BOARD_W, UNIT } from '@/components/game/modes/pistas/board-layout'
import { frozenNow } from '@/components/game/modes/pistas/ice'
import { POWER_NAMES } from '@/components/game/modes/pistas/power-names'
import { phaseLabel } from '@/components/game/phase-copy'
import { decidingVotes, tieNote } from '@/lib/game/modes/amigo-da-onca-awards'
import { ANSWER_MS, oncaEndSteps, oncaRoundSteps } from '@/components/game/tv-timing'
import { BEAT_MS, revealBeats } from '@/components/tv/impostor-timing'
import { ACT_STEPS, actMs, endingOf, listSteps } from '@/components/tv/top10-timing'
import { fiadaEndSteps, fiadaRoundSteps, revealScenes } from '@/components/tv/fiada-timing'
import { medidaRoundMs } from '@/components/tv/na-medida-timing'
import { RANK_ROUND_MS } from '@/components/tv/ranking-maluco-timing'
import { roundOf } from '@/components/tv/round-of'
import { voteGroups } from '@/components/tv/vote-groups'
import { textOn } from '@/components/ui/text-on'
import { faceOf, faceUrl } from './content/player-faces'
import { PISTAS_THEMES } from './content/library/pistas/card'
import { lookOf } from './modes/look'
import { top10Reason } from './modes/top10-reason'
import { modesMeta } from './modes/meta'
import type { FiadaState } from './modes/conversa-fiada'
import { gainsOf } from './modes/conversa-fiada-rules'
import type { MedidaRound, MedidaState } from './modes/na-medida'
import type { PistasState } from './modes/pistas'
import type { RankState } from './modes/ranking-maluco'
import { askAbout } from './modes/ranking-maluco-rules'
import type { StopState } from './modes/stop'
import type { LeilaoState } from './modes/quem-da-menos'
import { LEILAO_TEAMS, LEILAO_WORDS } from './modes/quem-da-menos-rules'
import { bidLine, endLines as leilaoEndLines, howLine, pointLine, shoutLine } from '@/components/game/modes/quem-da-menos/lines'
import { strikesNeeded } from './modes/stop-rules'
import { endLines as stopEndLines, stoppedLine } from '@/components/game/modes/stop/lines'
import { CLUES_PER_CARD } from './modes/pistas-rules'
import type { TvState } from './tv'
import { qsmScreen } from './tv-simple-quem-sabe'
import { charactersScreen, teamsScreen } from './tv-simple-equipes'

// A TV simples: o servidor monta o HTML pronto e a TV só troca o conteúdo.
// Feita pra navegador de 2015: sem grid, sem gap, sem variável de CSS, sem webp.
// As medidas são em rem; a página faz 128 x 72 rem caber na tela.

/** Pedaço de HTML já seguro. Tudo que entra no meio é escapado. */
export class Html { constructor(readonly raw: string) {} }
type Part = Html | string | number | false | null | undefined | Part[]

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
function toRaw(part: Part): string {
  if (Array.isArray(part)) return part.map(toRaw).join('')
  if (part instanceof Html) return part.raw
  if (part === false || part === null || part === undefined) return ''
  return String(part).replace(/[&<>"']/g, (c) => ESC[c])
}
export function html(strings: TemplateStringsArray, ...parts: Part[]): Html {
  return new Html(strings.reduce((out, s, i) => out + s + (i < parts.length ? toRaw(parts[i]) : ''), ''))
}

export interface SimpleScreen {
  /** Muda quando a tela é outra: aí as esperas (`data-depois`) recomeçam. */
  key: string
  html: string
  color: string
  /** Contagem na tela, em ms a partir de agora. */
  endsIn: number | null
}

export type Person = Pick<Player, 'id' | 'nick' | 'color'> & { face?: string | null }
const safeColor = (color: string) => (/^#[0-9a-f]{3,8}$/i.test(color) ? color : '#141414')

export function face(p: Person, size: number): Html {
  const color = safeColor(p.color)
  return html`<img class="rosto" src="${faceUrl(faceOf(p))}" alt="" style="width:${size}rem;height:${size}rem;background:${color}">`
}
export const chip = (p: Person, size: number, extra?: Part) => {
  const color = safeColor(p.color)
  return html`<span class="gente" style="font-size:${size * 0.5}rem;background:${color};color:${textOn(color)}">${face(p, size)}<b>${p.nick}</b>${extra}</span>`
}
/** Rosto e nome num tamanho que cabe até 20 pessoas. */
export const crowdSize = (n: number) => (n <= 6 ? 8 : n <= 12 ? 6 : 4.6)
export const crowd = (people: Person[], extra?: (p: Person) => Part, size = crowdSize(people.length)) =>
  html`<div class="roda">${people.map((p) => chip(p, size, extra?.(p)))}</div>`

function names(list: string[]) {
  return list.length > 1 ? `${list.slice(0, -1).join(', ')} e ${list[list.length - 1]}` : list[0] ?? ''
}

/** Apelido comprido: a letra encolhe antes de cortar. */
const rankNick = (nick: string, fits: number) =>
  html`<span${nick.length > fits && new Html(` style="font-size:${Math.max(0.72, fits / nick.length).toFixed(2)}em"`)}>${nick}</span>`

function ranking(people: Person[], value: (id: string) => Part, lit: string[] = [], many = people.length > 10, iced: string[] = []): Html {
  return html`<ol class="placar${many ? ' muitos' : ''}">${people.map((p) => html`<li${iced.includes(p.id) ? new Html(' class="gelo"') : lit.includes(p.id) ? new Html(' class="aceso"') : ''}>${face(p, many ? 2.8 : 4)}${rankNick(p.nick, many ? 8 : 13)}<b>${value(p.id)}</b></li>`)}</ol>`
}

export function qrDataUrl(value: string): string {
  const qr = qrcode(0, 'M')
  qr.addData(value)
  qr.make()
  // GIF: qualquer navegador abre.
  return qr.createDataURL(8, 24)
}

function start(address: string): Html {
  return html`<div class="meio"><p>${address}/tv</p><h1 class="g">Camaleão</h1><p>A mesa fica aqui. Cada um joga no seu celular.</p>
<p><button type="button" id="abrir">Usar como TV</button></p><p id="erro"></p></div>`
}

function lobby(room: TvState['room'], siteUrl: string): Html {
  const { players } = room
  const host = players.find((p) => p.isHost)
  const mode = host ? modesMeta.find((m) => m.id === room.modeId) : undefined
  const missing = mode ? mode.minPlayers - players.length : 0
  const summary = typeof room.config?.summary === 'string' ? room.config.summary : ''
  return html`<div class="lado convite"><img class="qr" alt="QR code" src="${qrDataUrl(`${siteUrl}/room/${room.code}`)}">
<p>Aponte a câmera ou entre em<br><b>${siteUrl.replace(/^https?:\/\//, '')}</b></p><strong class="codigo">${room.code}</strong></div>
<div class="corpo"><h1>${players.length === 0 ? 'Quem entrar primeiro é o host'
    : !mode ? `${host?.nick ?? 'O host'} escolhe o jogo no celular`
      : missing > 0 ? (missing === 1 ? 'Falta 1 pessoa' : `Faltam ${missing} pessoas`)
        : `${players.length} na mesa`}</h1>
${crowd(players, (p) => p.id === host?.id && html`<i>host</i>`, players.length > 12 ? 4 : 5.6)}
${mode && html`<div class="carta"><h2>${mode.name}</h2><p>${mode.hook}</p>${summary && html`<p class="p">${summary}</p>`}</div>`}</div>`
}

function onca(game: GameState, state: OncaState): Html {
  const { players } = game
  const byId = new Map(players.map((p) => [p.id, p]))
  const nick = (id: string) => byId.get(id)?.nick ?? 'Quem saiu'
  const round = game.phase === 'roundReveal' ? state.lastRound : null
  if (round) {
    const winners = Object.keys(round.shares)
    const [suspense] = oncaRoundSteps(round)
    const votes = decidingVotes(round)
    const note = tieNote(round, nick)
    const groups = voteGroups(votes, winners)
    const voters = Object.keys(votes).length
    const size = voters + groups.length * 2 <= 12 ? 4.6 : voters + groups.length * 2 <= 20 ? 3.8 : 3
    return html`<div data-ate="${suspense}" class="meio"><h1>${round.text}</h1><p class="g">E a carta vai pra...</p></div>
<div data-depois="${suspense}"><div class="lado"><div class="carta alta"><h2>${round.text}</h2></div></div>
<div class="corpo"><h1>${winners.length > 1 ? `${names(winners.map(nick))}: meia pra cada` : `${nick(winners[0])} levou a carta`}</h1>
<div class="dono">${winners.map((id) => byId.get(id)).map((p) => p && face(p, 13))}</div>
${winners.length === 1 && html`<p>${formatCards(state.scores[winners[0]] ?? 0)} de ${state.goal} cartas</p>`}
${note && html`<p><b>${note}</b></p>`}
${groups.map((g) => html`<div class="votos"><h3 style="font-size:${size * 0.55}rem">${g.voterIds.length === 1 ? '1 voto' : `${g.voterIds.length} votos`} em ${nick(g.targetId)}</h3>${g.voterIds.map((id) => {
    const p = byId.get(id)
    return p ? chip(p, size, id === g.targetId && html`<i>em si</i>`) : html`<span class="gente">Quem saiu</span>`
  })}</div>`)}</div></div>`
  }
  const people = players.filter((p) => state.activePlayerIds.includes(p.id))
  const { card, revoteCandidates: tied, readerId, votedPlayerIds: voted } = state
  return html`<div class="lado"><div class="carta alta"><small>Carta ${state.roundNumber}</small><h2>${card ? card.text : `${readerId ? nick(readerId) : 'O host'} lê a carta em voz alta`}</h2></div></div>
<div class="corpo"><h1>${tied ? html`Empatou! Votem de novo <b id="seg"></b>` : 'Votem no celular'}</h1>
${tied && html`<p>Entre ${names(tied.map(nick))}</p>`}
${crowd(people, (p) => voted.includes(p.id) && html`<i>votou</i>`)}
<p>${voted.length} de ${people.length} votaram</p></div>`
}

function oncaEnd(game: GameState): Html {
  const { players, result, onca: state } = game
  const byId = new Map(players.map((p) => [p.id, p]))
  const awards = (result?.oncaAwards ?? []).filter((a) => a.playerIds.some((id) => byId.has(id)))
  const crown = oncaEndSteps(awards.length).reduce((a, b) => a + b, 0)
  const winners = (result?.winnerPlayerIds ?? []).map((id) => byId.get(id)).filter((p): p is Player => !!p)
  const decks = winners.map((p) => ({ p, cards: (result?.oncaCards ?? []).filter((c) => c.shares[p.id]) }))
  const total = decks.reduce((n, d) => n + d.cards.length + 1, 0)
  const font = total <= 6 ? 2.7 : total <= 10 ? 2.2 : 1.7
  const rows = players.filter((p) => state && p.id in state.scores).sort((a, b) => (state!.scores[b.id] ?? 0) - (state!.scores[a.id] ?? 0))
  return html`${awards.length > 0 && html`<div class="meio" data-ate="${crown}"><h2>Antes da coroa, os prêmios</h2>${awards.map((a, i) => html`<p class="premio" data-depois="${700 + i * 2400}"><b>${AWARDS[a.id].name}: ${names(a.playerIds.map((id) => byId.get(id)?.nick).filter((n): n is string => !!n))}</b><br>${AWARDS[a.id].why(a, a.targetId ? byId.get(a.targetId)?.nick : undefined)}</p>`)}</div>`}
<div data-depois="${crown}"><div class="lado"><p>${winners.length > 1 ? 'Amigos da Onça oficiais' : 'Amigo da Onça oficial'}</p>
<h1>${winners.length ? names(winners.map((p) => p.nick)) : 'Ninguém levou carta'}</h1>
<div class="dono">${winners.map((p) => face(p, winners.length > 1 || rows.length > 8 ? 9 : 16))}</div>${ranking(rows, (id) => formatCards(state?.scores[id] ?? 0), winners.map((w) => w.id))}</div>
<div class="corpo" style="font-size:${font}rem">${decks.map(({ p, cards }) => html`<h3>As cartas de ${p.nick}</h3>${cards.map((c) => html`<div class="frase">${c.text}${c.shares[p.id] === 1 && html` <i>meia</i>`}</div>`)}`)}</div></div>`
}

function board(pistas: PistasState, people: Person[]): Html {
  const { goal, scores } = pistas
  const { houses, image } = boardArt(goal)
  const at = (id: string) => Math.max(0, Math.min(goal, scores[id] ?? 0))
  const H = 70
  const W = (H * BOARD_W) / BOARD_H
  const k = W / BOARD_W
  const pawns = people.map((p) => {
    const same = people.filter((o) => at(o.id) === at(p.id))
    const s = tokenSpot(houses, at(p.id), same.indexOf(p), same.length)
    return { p, y: s.y, x: s.x, size: UNIT * k * 1.35 * s.scale }
  }).sort((a, b) => a.y - b.y)
  return html`<div class="casa" style="width:${W.toFixed(2)}rem;height:${H}rem"><img alt="" src="${image.replace('.webp', '.jpg')}">${pawns.map(({ p, x, y, size }) =>
    html`<img class="rosto peao" alt="${p.nick}" src="${faceUrl(faceOf(p))}" style="width:${size.toFixed(2)}rem;height:${size.toFixed(2)}rem;left:${(x * k - size / 2).toFixed(2)}rem;top:${(y * k - size).toFixed(2)}rem;background:${safeColor(p.color)}">`)}</div>`
}

const houses = (n: number) => `${n} ${n === 1 ? 'casa' : 'casas'}`

function pistasScreen(game: GameState, pistas: PistasState): Html {
  const { players, phase, result } = game
  const byId = new Map(players.map((p) => [p.id, p]))
  const nick = (id: string | null) => (id && byId.get(id)?.nick) || 'Alguém'
  const people = players.filter((p) => pistas.activePlayerIds.includes(p.id)).sort((a, b) => (pistas.scores[b.id] ?? 0) - (pistas.scores[a.id] ?? 0))
  const score = (id: string) => pistas.scores[id] ?? 0

  if (phase === 'reveal') {
    const ids = result?.winnerPlayerIds ?? []
    const winners = people.filter((p) => ids.includes(p.id))
    return html`${board(pistas, people)}<div class="corpo tab"><p>${winners.length ? 'Chegou ao baú' : 'Fim de jogo'}</p><h1>${winners.length ? names(winners.map((p) => p.nick)) : 'Ninguém ganhou'}</h1>
<div class="dono">${winners.slice(0, 3).map((p) => face(p, 13))}</div>${result?.reason && html`<p>${result.reason}</p>`}${ranking(people, score, ids)}</div>`
  }

  const { outcome } = pistas
  if (phase === 'clueBoard' && outcome) {
    const winner = outcome.winnerId ? byId.get(outcome.winnerId) : undefined
    const text = outcome.winnerId ? `${nick(outcome.winnerId)} anda ${houses(outcome.points)}${outcome.doubled ? ', em dobro' : ''}`
      : outcome.contestLostBy ? `O chute de ${nick(outcome.contestLostBy)} não valeu. Ninguém anda` : 'Ninguém acertou'
    return html`<div class="meio" data-ate="${ANSWER_MS}"><p>${PISTAS_THEMES[outcome.theme]}. A resposta era</p><h1 class="g">${outcome.answer}</h1>${winner && face(winner, 18)}<p><b>${text}</b></p></div>
<div data-depois="${ANSWER_MS}">${board(pistas, people)}<div class="corpo tab"><h1>${outcome.answer}</h1><p>${text}.</p>
${outcome.mediatorId && html`<p>${nick(outcome.mediatorId)}, na mediação, anda ${houses(outcome.mediatorPoints)}.</p>`}${ranking(people, score, outcome.winnerId ? [outcome.winnerId] : [])}</div></div>`
  }

  const { clues, contest } = pistas
  const opened = clues.length
  const card = html`<div class="corpo cheio"><p><b>${PISTAS_THEMES[pistas.theme]}</b> ${opened ? `${opened} de ${CLUES_PER_CARD} pistas` : `Carta ${pistas.cardNumber}`}</p>
${pistas.answer && html`<h1>${pistas.answer}</h1>`}
${opened === 0 ? html`<h1>Nenhuma pista aberta ainda</h1>` : clues.slice().reverse().map((c, i) =>
    html`<div class="pista${i === 0 ? ' nova' : opened > 5 ? ' meia' : ''}" style="font-size:${i === 0 ? 3.8 : opened > 5 ? 2.3 : 2.7}rem"><b>${c.spot + 1}</b> ${c.text}</div>`)}
${!contest && opened < CLUES_PER_CARD && html`<div class="numeros">${Array.from({ length: CLUES_PER_CARD }, (_, i) => html`<span${clues.some((c) => c.spot === i) ? new Html(' class="usado"') : ''}>${i + 1}</span>`)}</div>`}</div>`

  if (phase === 'clueContest' && contest) {
    const votes = Object.values(contest.votes)
    const who = byId.get(contest.playerId)
    return html`${card}<div class="lado dir">${who && face(who, 12)}<p>${nick(contest.playerId)} chutou</p><h1>${contest.text}</h1>
<p>${contest.hostDecides ? 'Empatou: o host decide' : html`Valeu? Votem no celular <b id="seg"></b>`}</p><p><b>${votes.filter(Boolean).length}</b> valeu, <b>${votes.filter((v) => !v).length}</b> não valeu</p></div>`
  }
  const waiting = Object.keys(pistas.guessesLeft).filter((id) => pistas.guessesLeft[id] > 0)
  const turn = phase === 'clueMarked' ? pistas.markedId : phase === 'cluePicking' ? pistas.pickerId : waiting.length === 1 ? waiting[0] : null
  const who = turn ? byId.get(turn) : undefined
  const status = phase === 'clueMarked' ? `${nick(pistas.markedId)} acertou!`
    : phase === 'cluePicking' ? (opened >= CLUES_PER_CARD ? 'Acabaram as pistas' : `${nick(pistas.pickerId)} escolhe a pista`)
      : waiting.length === 1 ? `${nick(waiting[0])} chuta` : waiting.length ? 'Todo mundo pode chutar' : 'Conferindo o chute'
  const power = pistas.powerLog[pistas.powerLog.length - 1]
  const tight = people.length > 6
  return html`${card}<div class="lado dir">${who && !tight && face(who, 9)}<h2>${status}</h2>
${pistas.mediatorId && html`<p class="p">${nick(pistas.mediatorId)} está na mediação</p>`}
${power && html`<p class="p">${nick(power.playerId)} usou <b>${POWER_NAMES[power.power]}</b>${power.targetId && ` em ${nick(power.targetId)}`}</p>`}
${pistas.guesses.slice(-3).map((g) => html`<p class="p"><b>${nick(g.playerId)}:</b> ${g.text ?? 'passou'}</p>`)}
${ranking(people, score, turn ? [turn] : [], undefined, frozenNow(pistas, phase))}</div>`
}

const IMPOSTOR_MODES = ['word-hint', 'hidden-name']

/** Camaleão e Impostor Disfarçado: com TV, os celulares param de listar as
 *  dicas e esperam a revelação, então a TV simples também precisa mostrar. */
function impostor(game: GameState): Html {
  const { players, phase, result, clues } = game
  const byId = new Map(players.map((p) => [p.id, p]))
  const people = Array.from(new Set(game.turnOrder)).map((id) => byId.get(id)).filter((p): p is Player => !!p)
  const nick = (id: string | null | undefined) => (id && byId.get(id)?.nick) || 'Quem saiu'
  const suspense = (after: Html) => html`<div class="meio" data-ate="${BEAT_MS.spot}"><h1 class="g">Quem levou mais votos foi...</h1></div><div data-depois="${BEAT_MS.spot}">${after}</div>`

  if (phase === 'clueGiving' || phase === 'discussion') {
    const talking = phase === 'discussion'
    const turn = byId.get(game.currentTurnPlayerId ?? '')
    // Na conversa, uma linha por pessoa com tudo que ela disse, na ordem das rodadas.
    const said = (id: string) => clues.filter((c) => c.playerId === id && (talking || (c.round ?? 0) === game.clueRound)).map((c) => (c.text === '—' || !c.text ? 'pulou' : c.text))
    const size = people.length <= 8 ? 4.6 : 3.8
    return html`<div class="lado">${turn ? html`${face(turn, 14)}<p>Vez de</p><h1>${turn.nick}</h1><p class="g" id="seg"></p>` : html`<h1>Falem alto!</h1><p>Quem tá fingindo? O host abre a votação</p>`}</div>
<div class="corpo">${!talking && html`<h1>${game.currentClueQuestion ?? 'Uma dica por vez'}</h1>`}${people.filter((p) => said(p.id).length).map((p) => html`<p style="margin-bottom:.2em;font-size:${size * 0.56}rem">${chip(p, size)} ${said(p.id).join(' / ')}</p>`)}</div>`
  }
  if (phase === 'voting') {
    return html`<div class="meio"><h1 class="g">Quem é o impostor?</h1><p>Votem no celular <b id="seg"></b></p>${crowd(people, (p) => game.votedPlayerIds.includes(p.id) && html`<i>votou</i>`)}<p>${game.voteCount} de ${game.eligibleVoters} votaram</p></div>`
  }
  const guesser = byId.get(game.guesserId ?? '')
  if (phase === 'impostorGuess' || !result) {
    return suspense(html`<div class="meio">${guesser && face(guesser, 18)}<h1>${nick(game.guesserId)} era impostor!</h1><p>Última chance: se acertar a palavra, vira o jogo <b id="seg"></b></p></div>`)
  }
  const { civilian, impostor: other } = result.revealSecrets ?? {}
  const cards = game.modeId === 'word-hint' ? [['Palavra', civilian?.word], ['Dica do impostor', other?.hint]] : [['Todo mundo tinha', civilian?.name], ['Impostor tinha', other?.name]]
  const guilty = people.filter((p) => result.impostorIds.includes(p.id))
  const log = result.voteLog ?? []
  const groups = voteGroups(Object.fromEntries(log.map((v) => [v.voterId, v.targetId])), result.eliminatedId ? [result.eliminatedId] : [])
  const size = log.length + groups.length * 2 <= 16 ? 4.2 : 3
  const end = html`<div class="lado"><div class="dono">${guilty.map((p) => face(p, guilty.length > 1 ? 9 : 13))}</div><h2>${guilty.length ? names(guilty.map((p) => p.nick)) : 'Quem saiu'} ${guilty.length > 1 ? 'eram os impostores' : 'era o impostor'}</h2>
${cards.map(([label, value]) => !!value && html`<div class="carta"><small>${String(label)}</small><h2>${String(value)}</h2></div>`)}</div>
<div class="corpo"><h1>${result.winner === 'none' ? 'Partida anulada' : result.winner === 'civilian' ? 'Civis venceram!' : 'Impostor venceu!'}</h1>
${groups.map((g) => html`<div class="votos"><h3 style="font-size:${size * 0.55}rem">${g.voterIds.length === 1 ? '1 voto' : `${g.voterIds.length} votos`} em ${nick(g.targetId)}</h3>${g.voterIds.map((id) => {
    const p = byId.get(id)
    return p ? chip(p, size) : html`<span class="gente">Quem saiu</span>`
  })}</div>`)}</div>`
  const [first] = revealBeats(game)
  if (first === 'guess') return html`<div class="meio" data-ate="${BEAT_MS.guess}"><h1 class="g">E o palpite...</h1></div><div data-depois="${BEAT_MS.guess}">${end}</div>`
  return first ? suspense(end) : end
}

const DOUBT_MS = ACT_STEPS.doubt[0] + ACT_STEPS.doubt[1]
const lastDoubt = (game: GameState) => game.answers.filter((a) => a.challenged).pop()

function top10(game: GameState): Html {
  const { players, pendingAnswer: pending, result } = game
  const byId = new Map(players.map((p) => [p.id, p]))
  const nick = (id: string | null) => (id && byId.get(id)?.nick) || 'Quem saiu'
  const lives = game.livesByPlayer ?? {}
  const people = players.filter((p) => p.id in lives)
  const left = (id: string) => (lives[id] > 0 ? lives[id] : 'fora')
  const shout = (id: string, text: string, by: string | null = null) => html`<div class="meio" data-ate="${DOUBT_MS}"><h1 class="g">DUVIDO!</h1><p>${by && html`<b>${nick(by)}</b> duvida de `}<b>${nick(id)}</b>${!by && ' disse'}</p><h1>${text}</h1><p>Será que tá na lista?</p></div>`

  const reveal = result?.top10Reveal
  if (game.phase === 'reveal' && reveal) {
    const targets = reveal.targets.slice().sort((a, b) => b.rank - a.rank)
    const ending = endingOf(reveal)
    const last = reveal.log[reveal.log.length - 1]
    const opened = [actMs(ending)]
    for (const ms of listSteps(targets.length)) opened.push(opened[opened.length - 1] + ms)
    const crown = opened[opened.length - 1]
    const winners = players.filter((p) => result.winnerPlayerIds?.includes(p.id))
    return html`${ending === 'doubt' && shout(last.playerId, last.text, last.challengedBy)}
<div data-depois="${ending === 'doubt' ? DOUBT_MS : 0}"><div class="lado"><div data-ate="${crown}">${ending === 'doubt' && html`<h2>${last.text}: ${last.valid ? 'tá na lista!' : 'não valeu!'}</h2>`}</div>
<div data-depois="${crown}"><h1>${winners.length ? `${names(winners.map((p) => p.nick))} ${winners.length > 1 ? 'venceram' : 'venceu'}!` : 'Empate!'}</h1><div class="dono">${winners.map((p) => face(p, winners.length > 2 ? 7 : winners.length > 1 ? 11 : 18))}</div><p>${top10Reason(result.reason, winners)}</p></div></div>
<div class="corpo"><h2>A lista era: ${reveal.title}</h2>${targets.map((t, i) => {
    const hit = reveal.log.find((a) => a.matchedItem === t.id && a.valid)
    const who = hit && byId.get(hit.playerId)
    return html`<p class="p" data-depois="${opened[i + 1]}"><b>${t.rank}. ${t.names[0]}</b> ${who && chip(who, 3.6)}</p>`
  })}</div></div>`
  }

  const doubt = lastDoubt(game)
  const said = game.answers.filter((a) => !(a.challenged && !a.valid)).slice(0, pending ? -1 : undefined).slice(-12)
  return html`${doubt && shout(doubt.playerId, doubt.text, doubt.challengedBy)}
<div data-depois="${doubt ? DOUBT_MS : 0}"><div class="corpo cheio" style="width:76rem"><p>Top 10</p><h1>${game.top10Title}</h1>
${pending ? html`<div class="pista nova" style="font-size:5rem">${pending.text}</div><p><b>${nick(pending.playerId)}</b> disse. Alguém duvida?</p>`
    : doubt && html`<h2>${doubt.text}: ${doubt.valid ? 'tá na lista!' : 'não valeu!'}</h2>`}
${said.length > 0 && html`<p class="p">Já disseram: ${said.map((a) => a.text).join(', ')}</p>`}</div>
<div class="lado dir"><h2>Vez de ${nick(game.currentTurnPlayerId)} <b id="seg"></b></h2><p class="p">Vidas de cada um</p>${ranking(people, left, game.currentTurnPlayerId ? [game.currentTurnPlayerId] : [])}</div></div>`
}

function fiadaScreen(game: GameState, fiada: FiadaState): Html {
  const { players, phase, result } = game
  const { scores, lastRound: round, bestLie: lie } = fiada
  const byId = new Map(players.map((p) => [p.id, p]))
  const people = players.filter((p) => fiada.activePlayerIds.includes(p.id)).sort((a, b) => scores[b.id] - scores[a.id])
  const chips = (ids: string[], size: number) => ids.map((id) => {
    const p = byId.get(id)
    return p ? chip(p, size) : html`<span class="gente">Quem saiu</span>`
  })
  const sum = (list: number[]) => list.reduce((a, b) => a + b, 0)

  if (phase === 'reveal') {
    const wait = lie ? fiadaEndSteps(true)[0] : 0
    const ids = result?.winnerPlayerIds ?? []
    const winners = people.filter((p) => ids.includes(p.id))
    return html`${lie && html`<div class="meio" data-ate="${wait}"><p>A mentira da noite</p><h1>${lie.text}</h1><div>${chips(lie.authorIds, 9)}</div><p>Enganou ${lie.fooledIds.length} ${lie.fooledIds.length === 1 ? 'pessoa' : 'pessoas'} na palavra ${lie.word}</p>${chips(lie.fooledIds, 6)}</div>`}
<div data-depois="${wait}"><div class="lado"><p>${result?.reason}</p><h1>${winners.length ? names(winners.map((p) => p.nick)) : 'Ninguém ganhou'}</h1><div class="dono">${winners.slice(0, 4).map((p) => face(p, winners.length > 1 ? 10 : 18))}</div></div>
<div class="corpo">${ranking(people, (id) => scores[id], ids)}</div></div>`
  }

  if (phase === 'roundReveal' && round) {
    const steps = fiadaRoundSteps(round)
    const scenes = revealScenes(round)
    const truth = round.options.find((o) => o.truth)
    const end = sum(steps)
    const why = (id: string) => gainsOf(round, id).map((gain) => `+${gain.points} ${gain.why}`).join(', ')
    return html`<div class="meio" data-ate="${steps[0]}"><h1 class="g">${round.word}</h1><p>Quem caiu em quê?</p></div>
${scenes.map((scene, i) => {
    const look = sum(steps.slice(0, 1 + i * 2))
    const open = look + steps[1 + i * 2]
    const next = open + steps[2 + i * 2]
    const [o] = scene
    // Uma cena por vez: aparece em look, abre em open e sai em next.
    if (scene.length > 1) {
      return html`<div data-ate="${next}"><div class="meio" data-depois="${look}"><h1><span data-ate="${open}">E estas aqui?</span><span data-depois="${open}">Essas não enganaram ninguém</span></h1>
${scene.map((dud) => html`<div class="frase">${dud.number}. ${dud.text} <span data-depois="${open}">${chips(dud.authorIds, 4)}</span></div>`)}</div></div>`
    }
    return html`<div data-ate="${next}"><div class="meio" data-depois="${look}"><p>${round.word}</p><h1>${o.number}. ${o.text}</h1>
<div data-depois="${open}"><p class="g">${o.truth ? 'Verdadeira!' : 'Mentira!'}</p>
${o.authorIds.length > 0 && html`<p>${o.truth ? 'Sabia e escreveu' : 'Quem inventou'}</p>${chips(o.authorIds, 9)}`}
<p>${o.voterIds.length ? (o.truth ? 'Achou' : 'Caiu nessa') : o.truth ? 'Ninguém achou' : 'Ninguém caiu'}</p>${chips(o.voterIds, 6)}</div></div></div>`
  })}
<div data-depois="${end}"><div class="lado"><p>${round.word}</p><h2>${truth?.text}</h2></div>
<div class="corpo">${ranking(people, (id) => html`<small>${why(id)}</small> ${scores[id]}`, Object.keys(round.gains), false)}</div></div>`
  }

  const done = (p: Person) => fiada.doneIds.includes(p.id) && html`<i>ok</i>`
  if (phase === 'cardVoting') {
    const options = fiada.options ?? []
    // Muita definição: duas colunas, senão a letra some.
    const two = options.length > 7
    const font = options.length <= 5 ? 3.6 : two ? 2.5 : 2.9
    return html`<div class="lado"><h1>${fiada.word}</h1><p>Qual é a verdadeira? <b id="seg"></b></p>
${crowd(players.filter((p) => fiada.expectedIds.includes(p.id)), done, 4)}</div>
<div class="corpo" style="font-size:${font}rem">${options.map((o) => html`<div class="frase"${two && html` style="display:inline-block;width:48%;margin-right:1%;vertical-align:top;box-sizing:border-box"`}>${o.number}. ${o.text}</div>`)}</div>`
  }
  return html`<div class="meio"><p>Palavra ${fiada.roundNumber} de ${fiada.roundCount}</p><h1 class="g">${fiada.word}</h1><p>${fiada.kind}</p>
<h2>Inventem a definição no celular <b id="seg"></b></h2>${crowd(people, done)}</div>`
}

const DIAL_REM = 62
const BAND_FILL: Record<number, string> = { 1: '#E8C3DA', 2: '#D27FB4', 3: '#A81C78', 4: '#141414' }

/** O mostrador do Na Medida. Fechado, ou aberto com o alvo e os ponteiros de todo mundo. */
function dial(sides: { left: string; right: string }, open?: { round: MedidaRound; people: Person[]; target: boolean }): Html {
  const k = DIAL_REM / DIAL.w
  const { round, people, target } = open ?? { round: null, people: [], target: false }
  const values = people.map((p) => round!.guesses[p.id])
  const size = isCrowded(values, 40) ? 31 : 40
  const needles = round ? needlesOf(values, round.target, size, target) : []
  const bands = target ? bandsOf(round!.target).map((b) => ({ ...b, lit: values.some((v) => v >= b.from && v <= b.to) })) : []
  const at = (x: number, y: number, s: number) => `width:${(s * k).toFixed(2)}rem;height:${(s * k).toFixed(2)}rem;left:${((x - s / 2) * k).toFixed(2)}rem;top:${((y - s / 2) * k).toFixed(2)}rem`
  return html`<div style="position:absolute;left:12rem;top:23rem;width:${DIAL_REM}rem;height:${DIAL.h * k}rem">
<svg viewBox="0 0 ${DIAL.w} ${DIAL.h}" style="position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible"><path d="${slice(0, 100, DIAL.r + 9)}" fill="#141414"/><path d="${slice(0, 100)}" fill="${target ? '#F6F2EA' : '#45E3D3'}"/>
${bands.map((b) => {
    const p = spot(middle(b), DIAL.r + 25)
    return html`<path d="${slice(b.from, b.to)}" fill="${BAND_FILL[b.points]}" opacity="${b.lit ? 1 : 0.35}"/>${(b.to - b.from > 4 || b.points === 4) && html`<text x="${p.x}" y="${p.y + 10}" font-size="${b.lit ? 32 : 26}" font-weight="bold" text-anchor="middle" fill="${b.lit ? '#45E3D3' : '#D79CC1'}">${b.points}</text>`}`
  })}
${!open && html`<text x="200" y="150" font-size="96" font-weight="bold" text-anchor="middle" fill="#141414">?</text>`}
${needles.map((n) => {
    const path = needlePath(n.value)
    return html`<path d="${path}" stroke="#fff" stroke-width="9"/><path d="${path}" stroke="${n.faces.length === 1 ? safeColor(people[n.faces[0].index].color) : '#141414'}" stroke-width="5"/>`
  })}<circle cx="${DIAL.cx}" cy="${DIAL.cy}" r="22" fill="#141414"/></svg>
${needles.map((n) => {
    // Quem não coube na linha: rostinhos em pilha, do pé dela pra cima.
    const one = (f: { index: number; radius: number }, big: number) => {
      const p = people[f.index]
      const s = spot(n.value, f.radius)
      return html`<img class="rosto peao" alt="${p.nick}" src="${faceUrl(faceOf(p))}" style="${at(s.x, s.y, big)};background:${safeColor(p.color)}">`
    }
    return html`${n.pile.map((f) => one(f, size * 0.64))}${n.faces.map((f) => one(f, size))}`
  })}
${target && needles.filter((n) => n.points > 0).map((n) => {
    const s = spot(n.value, n.faces[0].radius)
    return html`<b style="position:absolute;left:${(s.x * k - 1.7).toFixed(2)}rem;top:${(s.y * k + 0.8).toFixed(2)}rem;width:3.4rem;text-align:center;border-radius:1.4rem;background:#fff;color:#141414;font-size:2.1rem;line-height:2.5rem">+${n.points}</b>`
  })}</div>
<div style="position:absolute;left:4rem;top:58rem;width:80rem;font-size:3.2rem;line-height:1.1;font-weight:bold"><div style="float:left;width:38rem">${sides.left}</div><div style="float:right;width:38rem;text-align:right">${sides.right}</div></div>`
}

function medidaScreen(game: GameState, medida: MedidaState): Html {
  const { players, phase, result } = game
  const byId = new Map(players.map((p) => [p.id, p]))
  const nick = (id: string) => byId.get(id)?.nick ?? 'Quem saiu'
  const rows = standings(medida, players).map((r) => r.player)
  const score = (id: string) => medida.scores[id] ?? 0

  if (phase === 'reveal') {
    const ids = result?.winnerPlayerIds ?? []
    const winners = rows.filter((p) => ids.includes(p.id))
    const best = medida.highlights?.clearest
    return html`<div class="corpo cheio" style="text-align:center"><p>${winners.length ? 'Na medida' : 'Fim de jogo'}</p>
<h1>${winners.length > 3 ? `${winners.length} pessoas empatadas` : winners.length ? names(winners.map((p) => p.nick)) : 'Ninguém fez ponto'}</h1>
${winners.length > 3 ? crowd(winners) : html`<div class="dono">${winners.map((p) => face(p, 14))}</div>`}
${best && html`<div class="carta"><p>A dica mais clara foi de ${nick(best.playerId)}</p><h2>${best.clue}</h2></div>`}
${bullseyeLine(medida, nick) && html`<p style="margin-top:1.4rem">${bullseyeLine(medida, nick)}</p>`}</div><div class="lado dir">${ranking(rows, score, ids)}</div>`
  }

  const many = rows.length > 8
  const medidor = byId.get(medida.medidorId)
  const head = (title: string, text: string) => html`<div style="position:absolute;left:4rem;top:3rem;width:120rem;height:13rem;overflow:hidden">
${medidor && html`<div style="float:left;margin-right:2.4rem">${face(medidor, 11)}</div>`}<p style="margin:0">${title}</p><h1 style="margin:0;font-size:${text.length <= 36 ? 5.6 : 4}rem">${text}</h1></div>`
  const side = (body: Part) => html`<div class="lado dir" style="top:19rem;width:36rem">${body}</div>`

  const round = phase === 'roundReveal' ? medida.lastRound : null
  if (round) {
    const people = players.filter((p) => p.id in round.guesses)
    // A TV só pergunta a cada 2,5 s: abre com folga, antes de o celular mostrar.
    const wait = medidaRoundMs(people.length) - 2500
    const gain = (id: string) => (id === round.medidorId ? round.medidorPoints ?? 0 : round.points[id] ?? 0)
    const lit = rows.filter((p) => gain(p.id) > 0).map((p) => p.id)
    return html`${head(`${nick(round.medidorId)} disse`, round.clue)}<div data-ate="${wait}">${dial(round, { round, people, target: false })}${side(html`<h1>Cadê o ponto?</h1>`)}</div>
<div data-depois="${wait}">${dial(round, { round, people, target: true })}${side(ranking(rows, (id) => html`${!many && gain(id) > 0 && html`<small>+${gain(id)}</small> `}${score(id)}`, lit, many))}
<p style="position:absolute;left:4rem;top:63.6rem;width:80rem;margin:0;text-align:center;font-size:2.7rem;line-height:1.2"><b>${verdictOf(round, nick)}</b><br>${medidorLine(round, nick)}</p></div>`
  }
  if (phase === 'medidaGuess' && medida.ruler) {
    const people = players.filter((p) => p.id !== medida.medidorId && medida.activePlayerIds.includes(p.id))
    const done = medida.confirmedIds
    return html`${head(`${nick(medida.medidorId)} disse`, medida.ruler.clue ?? '')}${dial(medida.ruler)}
${side(html`<h2>Parem o ponteiro no celular</h2><p>${done.length} de ${people.length} confirmaram</p>${crowd(people, (p) => done.includes(p.id) && html`<i>ok</i>`, people.length > 8 ? 3.4 : 4.6)}`)}`
  }
  const notice = medida.skipped && `${medida.skipped === 'saiu' ? 'O Medidor saiu' : 'A vez passou'}. Aquela rodada não valeu`
  return html`${head(`Rodada ${medida.round} de ${medida.totalRounds}`, `${nick(medida.medidorId)} pensa ${medida.style === 'situacao' ? 'numa situação' : 'num exemplo'}`)}${dial(medida.ruler ?? { left: '', right: '' })}
${side(html`${notice && html`<p>${notice}</p>`}${ranking(rows, score, [medida.medidorId], many)}`)}`
}

function rankScreen(game: GameState, rank: RankState): Html {
  const { players, phase, result } = game
  const byId = new Map(players.map((p) => [p.id, p]))
  const nick = (id: string) => byId.get(id)?.nick ?? 'Quem saiu'
  const rows = standings(rank, players).map((r) => r.player)
  const score = (id: string) => rank.scores[id] ?? 0
  const many = rows.length > 8

  if (phase === 'reveal') {
    const ids = result?.winnerPlayerIds ?? []
    const winners = rows.filter((p) => ids.includes(p.id))
    return html`<div class="corpo cheio" style="text-align:center"><p>${winners.length ? 'Quem mais entende da galera' : 'Fim de jogo'}</p>
<h1>${winners.length > 3 ? `${winners.length} pessoas empatadas` : winners.length ? names(winners.map((p) => p.nick)) : 'Ninguém fez ponto'}</h1>
${winners.length > 3 ? crowd(winners) : html`<div class="dono">${winners.map((p) => face(p, 14))}</div>`}
${endLines(rank, nick).map((line) => html`<p>${line}</p>`)}</div><div class="lado dir">${ranking(rows, score, ids)}</div>`
  }

  const owner = byId.get(rank.ownerId)
  const head = (question: string) => {
    const text = askAbout(question, owner?.nick ?? 'quem saiu')
    return html`<div style="position:absolute;left:4rem;top:3rem;width:120rem;height:13rem;overflow:hidden">
${owner && html`<div style="float:left;margin-right:2.4rem">${face(owner, 11)}</div>`}<p style="margin:0">Rodada ${rank.round} de ${rank.totalRounds}</p><h1 style="margin:0;font-size:${text.length <= 40 ? 5.2 : 4}rem">${text}</h1></div>`
  }
  const side = (body: Part) => html`<div class="lado dir" style="top:19rem;width:36rem">${body}</div>`
  const rowsOf = (list: Html[]) => html`<div style="position:absolute;left:4rem;top:18rem;width:80rem">${list}</div>`
  const line = (color: string, body: Part) => html`<div style="height:7.6rem;margin-bottom:.9rem;padding:0 1.6rem;overflow:hidden;border-radius:2rem;line-height:7.6rem;font-size:3.1rem;font-weight:bold;${color}">${body}</div>`

  const round = phase === 'roundReveal' ? rank.lastRound : null
  if (round) {
    // A TV só pergunta a cada 2,5 s: abre com folga, antes de o celular mostrar.
    const wait = RANK_ROUND_MS - 2500
    const gain = (id: string) => (id === round.ownerId ? round.ownerPoints ?? 0 : round.points[id] ?? 0)
    const lit = rows.filter((p) => gain(p.id) > 0).map((p) => p.id)
    return html`${head(round.question)}<div data-ate="${wait}">${rowsOf(round.right.map((_, i) => line('background:#141414;color:#fff', `${i + 1}º  ?`)))}${side(html`<h1>Qual é a ordem?</h1>`)}</div>
<div data-depois="${wait}">${rowsOf(round.right.map((item, i) => {
    const hitters = players.filter((p) => round.guesses[p.id]?.[i] === item)
    return line('background:#fff;color:#141414', html`<span style="float:right">${hitters.slice(0, 8).map((p) => face(p, hitters.length > 5 ? 3.4 : 5))}</span>${i + 1}º ${round.items[item].text}`)
  }))}${side(ranking(rows, (id) => html`${!many && gain(id) > 0 && html`<small>+${gain(id)}</small> `}${score(id)}`, lit, many))}
<p style="position:absolute;left:4rem;top:61.6rem;width:80rem;margin:0;text-align:center;font-size:2.7rem;line-height:1.2"><b>${rankVerdict(round, nick)}</b><br>${ownerLine(round, nick)}</p></div>`
  }
  if (!rank.question) return plain(game)
  const writing = phase === 'rankWrite'
  const people = players.filter((p) => rank.activePlayerIds.includes(p.id) && (!writing || p.id !== rank.ownerId))
  const notice = skippedLine(rank.skipped)
  return html`${head(rank.question.text)}${writing
    ? html`<div style="position:absolute;left:4rem;top:24rem;width:80rem"><div class="carta"><h2>Escrevam no celular</h2><p>As respostas viram as coisas que ${nick(rank.ownerId)} vai pôr em ordem.</p></div></div>`
    : html`${rowsOf(rank.items.map((text) => line('background:#fff;color:#141414', text)))}<p style="position:absolute;left:4rem;top:61.6rem;width:80rem;margin:0;font-size:2.6rem"><b>1º</b> ${rank.question.top}. <b>5º</b> ${rank.question.bottom}</p>`}
${side(html`${notice && html`<p>${notice}</p>`}<h2>${writing ? 'Quem já escreveu' : 'Ponham em ordem'}</h2><p>${rank.sentIds.length} de ${people.length} mandaram</p>${crowd(people, (p) => rank.sentIds.includes(p.id) && html`<i>ok</i>`, people.length > 8 ? 3.4 : 4.6)}`)}`
}

/** Um time de cada lado. A palavra da vez nunca chega na TV: os pivôs estão olhando. */
function leilaoScreen(game: GameState, leilao: LeilaoState): Html {
  const { players, phase } = game
  const byId = new Map(players.map((p) => [p.id, p]))
  const nick = (id: string) => byId.get(id)?.nick ?? 'Quem saiu'
  const active = leilao.playing?.side ?? leilao.turn
  const team = (side: 0 | 1) => {
    const { pivotId, playerIds } = leilao.teams[side]
    const pivot = byId.get(pivotId)
    const rest = players.filter((p) => p.id !== pivotId && playerIds.includes(p.id))
    return html`<div style="position:absolute;top:3rem;${side ? 'right' : 'left'}:3rem;width:27rem;height:55rem;padding:1.6rem;overflow:hidden;border-radius:3rem;border:.8rem solid ${active === side ? '#FFC145' : LEILAO_TEAMS[side].color};background:${LEILAO_TEAMS[side].color};color:#fff;text-align:center">
<b style="float:right;font-size:7rem;line-height:1">${leilao.scores[side]}</b><h2 style="margin:0;text-align:left">${LEILAO_TEAMS[side].name}</h2><div style="clear:both">${pivot && face(pivot, 13)}<p style="margin:.4rem 0 1rem;font-size:2.6rem">Pivô: <b>${nick(pivotId)}</b></p></div>
${rest.map((p) => html`<p style="margin:0;font-size:${rest.length > 4 ? 2.1 : 2.6}rem;line-height:1.4">${p.nick}</p>`)}</div>`
  }
  const mid = (body: Part) => html`<div style="position:absolute;left:36rem;top:5rem;width:56rem;text-align:center">${body}</div>`
  const now = phase === 'leilaoBid' || phase === 'leilaoClue' ? leilao.history.length : null
  const slots = html`<div style="position:absolute;left:3rem;top:63.6rem;width:120rem;text-align:center">${Array.from({ length: LEILAO_WORDS }, (_, i) => {
    const done = leilao.history[i]
    return html`<span style="display:inline-block;margin:0 .5rem;padding:.6rem 1.5rem;border-radius:1.4rem;font-size:2.4rem;font-weight:bold;background:${done ? LEILAO_TEAMS[done.won].color : now === i ? '#FFC145' : '#141414'};color:${now === i ? '#141414' : '#fff'}">${done?.word ?? '?'}</span>`
  })}</div>`
  if (phase === 'reveal') {
    const [a, b] = leilao.scores
    return html`${team(0)}${team(1)}${mid(html`<p>Fim de jogo</p><h1>${a === b ? 'Ninguém ganhou' : `Time ${LEILAO_TEAMS[a > b ? 0 : 1].name} ganhou!`}</h1><h1 style="font-size:12rem;margin:1rem 0">${Math.max(a, b)} a ${Math.min(a, b)}</h1>${leilaoEndLines(leilao, nick).map((line) => html`<p>${line}</p>`)}`)}${slots}`
  }
  const last = phase === 'roundReveal' ? leilao.history.at(-1) : undefined
  const body = last
    ? html`<h1>${last.hitAt !== null ? shoutLine(last, nick) : pointLine(last)}</h1><div class="carta"><h1 style="margin:0">${last.word}</h1></div><h2>${last.hitAt !== null ? pointLine(last) : shoutLine(last, nick)}</h2><p>${howLine(last)}</p>`
    : phase === 'leilaoTeams' ? html`<h1>Quem vai ser o pivô?</h1><p>O pivô não vê as palavras. É quem escuta as dicas e adivinha.</p><p>Troquem pelo celular.</p>`
      : leilao.playing ? html`<h1>${nick(leilao.playing.pivotId)}, escute e chute!</h1><p>Dica</p><h1 style="font-size:16rem;line-height:1;margin:0">${leilao.playing.clue}</h1><h2>de ${leilao.playing.of}</h2><p>Uma palavra por dica. O time marca no celular se acertou.</p>`
        : html`<p>Palavra ${leilao.wordNo} de ${LEILAO_WORDS}</p><h1>${leilao.top ? `Alguém faz com menos de ${leilao.top}?` : 'Quem dá menos?'}</h1>
${leilao.bids.slice(-3).map((bid) => html`<p style="margin:1rem 0;padding:1rem;border-radius:3rem;background:${LEILAO_TEAMS[bid.side].color};color:#fff;font-weight:bold;font-size:3.4rem">${bidLine(bid)}</p>`)}<h2>Vez do time ${LEILAO_TEAMS[leilao.turn ?? 0].name}</h2>`
  return html`${team(0)}${team(1)}${mid(body)}${phase !== 'leilaoTeams' && slots}`
}

function stopScreen(game: GameState, stop: StopState): Html {
  const { players, phase, result } = game
  const byId = new Map(players.map((p) => [p.id, p]))
  const nick = (id: string) => byId.get(id)?.nick ?? 'Quem saiu'
  const rows = standings(stop, players).map((r) => r.player)
  const score = (id: string) => stop.scores[id] ?? 0
  if (phase === 'reveal') {
    const ids = result?.winnerPlayerIds ?? []
    const winners = rows.filter((p) => ids.includes(p.id))
    return html`<div class="corpo cheio" style="text-align:center"><p>${winners.length ? 'Ganhou o Stop' : 'Fim de jogo'}</p>
<h1>${winners.length > 3 ? `${winners.length} pessoas empatadas` : winners.length ? names(winners.map((p) => p.nick)) : 'Ninguém fez ponto'}</h1>
${winners.length > 3 ? crowd(winners) : html`<div class="dono">${winners.map((p) => face(p, 14))}</div>`}
${stopEndLines(stop, nick).map((line) => html`<p>${line}</p>`)}</div><div class="lado dir">${ranking(rows, score, ids)}</div>`
  }
  const head = (small: string, title: string) => html`<div style="position:absolute;left:4rem;top:3rem;width:120rem;height:12rem;overflow:hidden">
<div style="float:left;width:9rem;height:11.4rem;margin-right:2.4rem;border-radius:2rem;background:#fff;color:#141414;text-align:center;font-size:8rem;line-height:11.4rem;font-weight:bold">${stop.letter ?? '?'}</div><p style="margin:0">${small}</p><h1 style="margin:0">${title}</h1></div>`
  const side = (body: Part) => html`<div class="lado dir" style="top:18rem;width:36rem">${body}</div>`
  const box = (width: number, height: number, style: string, body: Part) => html`<div style="float:left;box-sizing:border-box;width:${width}rem;height:${height}rem;margin:0 1.2rem 1.2rem 0;padding:.8rem 1.6rem;overflow:hidden;border-radius:2rem;${style}">${body}</div>`
  const lap = `Letra ${stop.round} de ${stop.totalRounds}`

  if (phase === 'stopCheck' && stop.check) {
    const { theme, rows: answers } = stop.check
    const cols = answers.length <= 8 ? 2 : 4
    const width = (120 - cols * 1.2) / cols
    const needed = strikesNeeded(answers.length)
    return html`${head(theme === 0 ? stoppedLine(stop, nick) : `Tema ${theme + 1} de ${stop.themes.length}`, stop.themes[theme])}
<div style="position:absolute;left:4rem;top:17rem;width:122rem">${answers.map((row) => {
  const p = byId.get(row.playerId)
  const small = cols === 4
  return box(width, 10.4, row.out ? 'background:#141414;color:#fff' : 'background:#fff;color:#141414', html`<span style="float:right;font-size:3.4rem;font-weight:bold">${row.points}</span>${p && html`<span style="float:left;margin-right:1.2rem">${face(p, small ? 5 : 8)}</span>`}<span style="font-size:${small ? 1.8 : 2.1}rem">${p?.nick ?? 'Quem saiu'}${row.out === 'contestada' ? ', derrubada' : row.against.length > 0 && !row.out ? `, ${row.against.length} de ${needed} contra` : ''}</span><br><b style="font-size:${small ? 2.2 : 3.2}rem;line-height:1.1${row.out && row.text ? ';text-decoration:line-through' : ''}">${row.text || 'Em branco'}</b>`)
})}</div><p style="position:absolute;left:4rem;top:64rem;width:120rem;margin:0;text-align:center;font-size:2.6rem">Achou roubada? Toque na resposta no celular.</p>`
  }
  if (phase === 'roundReveal' && stop.lastRound) {
    const { points } = stop.lastRound
    return html`${head(lap, stop.round >= stop.totalRounds ? 'Placar final' : 'Placar parcial')}<div style="position:absolute;left:30rem;top:18rem;width:68rem">${ranking(rows, (id) => html`<small>+${points[id] ?? 0}</small> ${score(id)}`, rows.slice(0, 1).map((p) => p.id), rows.length > 8)}</div>`
  }
  const people = players.filter((p) => stop.activePlayerIds.includes(p.id))
  const title = phase === 'stopReady' ? 'Preparados?' : phase === 'stopCollect' ? `STOP! ${stoppedLine(stop, nick)}` : `Tudo com ${stop.letter}!`
  const height = stop.themes.length > 8 ? 7.6 : 9.6
  return html`${head(lap, title)}<div style="position:absolute;left:4rem;top:18rem;width:82rem">${stop.themes.map((theme) => box(39, height, `background:#fff;color:#141414;font-size:${theme.length > 16 ? 2.5 : 3.1}rem;font-weight:bold;line-height:${height - 1.6}rem`, theme))}</div>
${side(phase === 'stopReady' ? ranking(rows, score, [], rows.length > 8) : html`<h2>Quem está na frente</h2>${ranking(people, (id) => `${stop.filled?.[id] ?? 0}/${stop.themes.length}`, [], people.length > 8)}`)}`
}

/** Os outros jogos acontecem nos celulares: a TV só acompanha. */
function plain(game: GameState): Html {
  const round = roundOf(game)
  const teams = game.phase !== 'roundReveal' && game.teamScores ? Object.entries(game.teamScores) : []
  return html`<div class="meio"><p>${phaseLabel(game.phase, game.modeId)}${round && `, ${round.toLowerCase()}`}</p><h1>${modesMeta.find((m) => m.id === game.modeId)?.name}</h1>
<h1 class="g">Olhem pro celular</h1>${teams.map(([id, points]) => html`<p>${game.teamNames?.[id] ?? 'Time'}: <b>${points}</b></p>`)}${crowd(game.players)}</div>`
}

/** A tela de agora. Só lê o estado que a sala inteira já recebe. */
export function simpleScreen(state: TvState | null, siteUrl: string): SimpleScreen {
  if (!state) return { key: 'inicio', html: start(siteUrl.replace(/^https?:\/\//, '')).raw, color: lookOf(null).table, endsIn: null }
  const { room, serverNow } = state
  const game = state.game as unknown as GameState | null
  if (!game) return { key: `sala:${room.id}`, html: lobby(room, siteUrl).raw, color: lookOf(room.players.length ? room.modeId : null).table, endsIn: null }

  // O rosto escolhido vem da sala; a partida pode não trazer.
  const faces = new Map(room.players.map((p) => [p.id, p.face]))
  const withFaces = { ...game, players: game.players.map((p) => ({ ...p, face: p.face ?? faces.get(p.id) })) }
  const body = game.modeId === 'amigo-da-onca' && (game.phase === 'reveal' || game.onca)
    ? (game.phase === 'reveal' ? oncaEnd(withFaces) : onca(withFaces, game.onca!))
    : game.modeId === 'pistas' && game.pistas ? pistasScreen(withFaces, game.pistas)
      : IMPOSTOR_MODES.includes(game.modeId) ? impostor(withFaces)
        : game.modeId === 'top10-duvido' ? top10(withFaces)
          : game.modeId === 'quem-sabe-mais' ? qsmScreen(withFaces)
            : game.fiada ? fiadaScreen(withFaces, game.fiada)
              : game.medida ? medidaScreen(withFaces, game.medida)
              : game.rank ? rankScreen(withFaces, game.rank)
                : game.stop ? stopScreen(withFaces, game.stop)
                : game.leilao ? leilaoScreen(withFaces, game.leilao)
                : game.modeId === 'who-knows-you' ? teamsScreen(withFaces)
                  : game.modeId === 'who-am-i' ? charactersScreen(withFaces) : plain(withFaces)
  const endsAt = game.phase === 'voting' ? game.votingExpiresAt : game.phase === 'impostorGuess' ? game.guessExpiresAt : game.turnExpiresAt
  // Muda a cada momento que tem revelação própria: é o que recomeça a contagem na página.
  const moment = game.onca?.ballot ?? game.pistas?.outcome?.cardNumber ?? game.fiada?.moment ?? game.medida?.moment ?? game.rank?.moment ?? game.stop?.moment ?? game.leilao?.moment
    ?? (game.modeId === 'top10-duvido' ? lastDoubt(game)?.order : game.modeId === 'who-knows-you' ? game.revealStep : game.modeId === 'quem-sabe-mais' ? `${game.qsmCurrentRoundIndex}${game.qsmCurrentRoundResult?.answer == null ? '' : 'r'}` : null)
  return {
    key: [game.id, game.phase, moment ?? ''].join(':'),
    html: body.raw,
    color: lookOf(game.modeId).table,
    endsIn: endsAt ? Math.max(0, endsAt - serverNow) : null,
  }
}
