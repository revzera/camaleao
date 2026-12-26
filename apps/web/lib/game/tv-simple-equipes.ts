import type { GameState, Player } from '@/components/game/game-types'
import { teamColor } from '@/components/game/modes/who-knows-you/team-color'
import { TEAMS_END_STEPS, characterEndSteps, teamRevealSteps } from '@/components/tv/equipes-timing'
import { roundOf } from '@/components/tv/round-of'
import { chip, crowd, crowdSize, face, html, type Html, type Person } from './tv-simple'

const teamName = (game: GameState, id: string) => game.teamNames?.[id] ?? `Time ${id.match(/\d+/)?.[0] ?? id}`
const tinted = (game: GameState, id: string) => html`<span style="color:${teamColor(id)}">${teamName(game, id)}</span>`
const membersOf = (game: GameState, id: string): Person[] =>
  (game.teams?.[id] ?? []).map((m) => game.players.find((p) => p.id === m.playerId)).filter((p): p is Player => !!p)

/** Com muita coisa, a lista vira colunas em vez de encolher. */
const cols = (n: number) => (n > 12 ? 3 : n > 6 ? 2 : 1)
const cell = (across: number, body: Html, wait?: number) =>
  html`<div style="display:${across > 1 ? 'inline-block' : 'block'};width:${across > 1 ? Math.floor(98 / across) : 100}%;vertical-align:top;margin-bottom:.8rem"><div${wait === undefined ? '' : html` data-depois="${wait}"`}>${body}</div></div>`

/** Bronexão: times, pergunta, um time revelado por vez e o campeão. */
export function teamsScreen(game: GameState): Html {
  const ids = Object.keys(game.teams ?? {})
  const scoreOf = (id: string) => (game.result?.teamScores ?? game.teamScores)?.[id] ?? 0
  if (game.phase === 'reveal') {
    const best = Math.max(0, ...ids.map(scoreOf))
    const winners = game.result?.winnerTeamId ? [game.result.winnerTeamId] : ids.filter((id) => scoreOf(id) === best)
    const wait = TEAMS_END_STEPS.reduce((a, b) => a + b, 0)
    return html`<div class="meio" data-ate="${wait}"><h1 class="g">E o time que mais pensa igual é...</h1></div>
<div class="meio" data-depois="${wait}"><h1 class="g">${winners.length > 1 ? 'Empate!' : teamName(game, winners[0] ?? '')}</h1>${crowd(winners.flatMap((id) => membersOf(game, id)))}
${ids.sort((a, b) => scoreOf(b) - scoreOf(a)).map((id) => cell(cols(ids.length), html`${tinted(game, id)}: <b>${scoreOf(id)}</b>`))}</div>`
  }
  const team = game.phase === 'roundReveal' ? game.currentRoundResult?.teamResults.find((t) => t.teamId === game.revealOrder?.[game.revealStep - 1]) : undefined
  if (team?.playerAnswers) {
    const steps = teamRevealSteps(team.playerAnswers.length, game.currentRoundResult!.teamResults.length)
    const at = (n: number) => steps.slice(0, n).reduce((a, b) => a + b, 0)
    const matched = team.matchedIds ?? []
    const size = team.playerAnswers.length <= 6 ? 5 : 3.4
    return html`<div class="meio"><p><b>${tinted(game, team.teamId)}</b></p><h1>${team.questionText}</h1>
${team.playerAnswers.map((a, i) => {
    const p = game.players.find((o) => o.id === a.playerId)
    return cell(cols(team.playerAnswers!.length), html`${p ? chip(p, size) : a.nick} <b>${a.value || 'em branco'}</b>`, at(i + 1))
  })}
<h1 data-depois="${at(steps.length - 1)}">${matched.length > 1 ? `${matched.length} de ${team.playerAnswers.length} bateram` : 'Ninguém bateu'}: +${team.pointsAwarded ?? 0}</h1></div>`
  }
  const everyone = ids.flatMap((id) => membersOf(game, id))
  const answering = game.phase === 'teamAnswering'
  const targets = game.currentQuestion?.targetByTeam
  return html`<div class="meio"><p>${game.phase === 'teamAssign' ? 'Dá pra trocar de time no celular' : answering ? `${roundOf(game)}. ${game.answeredPlayerIds.length} de ${everyone.length} responderam` : 'Todo mundo respondeu'}</p>
<h1>${game.phase === 'teamAssign' ? 'Quem pensa igual?' : (game.currentQuestion?.text ?? '').replace('{target}', 'o alvo do time')}</h1>
${ids.map((id) => cell(ids.length > 6 ? 3 : ids.length > 1 ? 2 : 1, html`<h3>${tinted(game, id)}: ${scoreOf(id)}${targets?.[id] && `, alvo ${targets[id]}`}</h3>${crowd(membersOf(game, id), (p) => answering && game.answeredPlayerIds.includes(p.id) && html`<i>ok</i>`, everyone.length > 20 ? 2.8 : crowdSize(everyone.length) * 0.75)}`))}</div>`
}

/** Quem Sou Eu?: personagem só de quem já descobriu, e o resto no fim. */
export function charactersScreen(game: GameState): Html {
  const { whoAmI, result } = game
  if (game.phase === 'reveal') {
    const all = result?.characters ?? []
    const hidden = all.filter((c) => !c.solved)
    const steps = characterEndSteps(hidden.length)
    const at = (n: number) => steps.slice(0, n).reduce((a, b) => a + b, 0)
    const first = all.find((c) => c.solvedOrder === 1)
    const size = all.length <= 8 ? 5 : all.length <= 12 ? 4 : 3.2
    const row = (c: (typeof all)[number]) => html`${chip(game.players.find((p) => p.id === c.playerId) ?? { id: c.playerId, nick: c.nick, color: c.color }, size)} era <b>${c.character ?? 'ninguém'}</b>${c.solvedOrder && html` (${c.solvedOrder}º)`}`
    return html`<div class="meio"><h1 data-ate="${at(steps.length)}">Quem era quem?</h1><h1 data-depois="${at(steps.length)}">${first ? `${first.nick} descobriu primeiro!` : 'Ninguém descobriu quem era'}</h1>
${all.filter((c) => c.solved).map((c) => cell(cols(all.length), row(c)))}${hidden.map((c, i) => cell(cols(all.length), row(c), at(i + 1)))}</div>`
  }
  const people = whoAmI?.playerIds ? game.players.filter((p) => whoAmI.playerIds!.includes(p.id)) : game.players
  const assign = whoAmI?.assign
  if (assign) {
    const target = assign.method === 'vote' ? people.find((p) => p.id === assign.targetId) : undefined
    const others = people.filter((p) => p !== target)
    const done = (p: Person) => (assign.method === 'vote' ? assign.votedIds.includes(p.id) : !assign.waitingIds.includes(p.id))
    return html`<div class="meio"><h1>${assign.method === 'vote' ? `Quem ${target?.nick ?? 'essa pessoa'} vai ser?` : 'Escreva um personagem pra pessoa que caiu pra você'}</h1>
${target && html`${face(target, 13)}<p>${target.nick}, não vale espiar!</p>`}${crowd(others, (p) => done(p) && html`<i>pronto</i>`)}<p>${others.filter(done).length} de ${others.length} prontos</p></div>`
  }
  const solved = whoAmI?.solved ?? []
  const trying = people.filter((p) => !solved.some((s) => s.playerId === p.id))
  return html`<div class="meio"><h1>Quem sou eu?</h1><p>Façam perguntas de sim ou não. Acha que sabe? Chute no celular.</p>
${crowd(trying, (p) => !!whoAmI?.attempts[p.id] && html`<i>${whoAmI.attempts[p.id]} ${whoAmI.attempts[p.id] === 1 ? 'chute' : 'chutes'}</i>`)}
${solved.length > 0 && html`<h2>Já descobriram</h2>`}${solved.map((s) => {
    const p = people.find((o) => o.id === s.playerId)
    return p && cell(cols(solved.length), html`${s.place}º ${chip(p, 4)} ${s.character && html`era <b>${s.character}</b>`}`)
  })}</div>`
}
