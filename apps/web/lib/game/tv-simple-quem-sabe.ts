import type { GameState, Player } from '@/components/game/game-types'
import { passesOf, qsmRoundSteps, QSM_END_STEPS } from '@/components/tv/quem-sabe-timing'
import { formatNumber } from '@/lib/format-number'
import { chip, crowd, face, html, type Html } from './tv-simple'

/** Quem Sabe Mais?: pergunta, palpites abrindo e a resposta depois do suspense. */
export function qsmScreen(game: GameState): Html {
  const { players, phase, result, qsmCurrentRoundResult: round } = game
  const coins = game.qsmPlayerCoins ?? {}
  const byId = new Map(players.map((p) => [p.id, p]))
  if (phase === 'reveal') {
    const wait = QSM_END_STEPS.reduce((a, b) => a + b, 0)
    const winner = result?.winner === 'draw' ? undefined : byId.get(result?.winnerPlayerIds?.[0] ?? '')
    const people = players.filter((p) => p.id in coins).sort((a, b) => coins[b.id] - coins[a.id])
    return html`<div class="meio" data-ate="${wait}"><h1 class="g">E quem sabe mais é...</h1></div>
<div class="meio" data-depois="${wait}">${winner && face(winner, 18)}<h1 class="g">${winner ? winner.nick : 'Empate!'}</h1>${people.map((p) => chip(p, 4, ` ${coins[p.id]}`))}</div>`
  }
  const text = round?.questionText ?? game.currentQuestionText ?? ''
  const unit = round?.unit ?? game.currentQuestionUnit
  const question = html`<h1>${text}</h1>${unit && html`<p>Em ${unit}</p>`}`
  if (phase === 'roundReveal' && round) {
    const open = new Set((game.qsmRevealOrder ?? []).slice(0, game.qsmRevealStep ?? 0))
    const rows = round.playerResults.filter((r) => open.has(r.playerId) && byId.has(r.playerId)).sort((a, b) => (a.guess ?? Infinity) - (b.guess ?? Infinity))
    const size = rows.length > 10 ? 3.6 : 5
    const list = (paid: boolean) => rows.map((r) => {
      const won = paid && r.coins ? ` (${r.coins > 0 ? '+' : ''}${r.coins})` : ''
      return chip(byId.get(r.playerId) as Player, size, ` ${r.guess === null ? 'sem palpite' : formatNumber(r.guess)}${won}`)
    })
    if (round.answer === null) return html`<div class="meio">${question}<h2>${rows.length ? 'Palpites abertos' : 'Palpites travados. Vamos abrir!'}</h2>${list(false)}</div>`
    // A resposta sai junto com a contagem que o celular espera.
    const wait = qsmRoundSteps(round).slice(0, passesOf(round) + 3).reduce((a, b) => a + b, 0)
    const bets = (round.bets ?? []).filter((b) => b.amount > 0 && byId.has(b.bettorId))
    return html`<div class="meio" data-ate="${wait}">${question}<h1 class="g">E a resposta é...</h1></div>
<div class="meio" data-depois="${wait}"><p>${text}</p><h1 class="g">${formatNumber(round.answer)} ${unit ?? ''}</h1>${list(true)}
${bets.length > 0 && html`<h2>Apostas</h2>${bets.map((b) => chip(byId.get(b.bettorId) as Player, size, ` ${b.correct ? '+' : '-'}${b.amount}`))}`}</div>`
  }
  const betting = phase === 'betting'
  const done = (betting ? game.qsmBettedPlayerIds : game.qsmAnsweredPlayerIds) ?? []
  const guesses = game.qsmCurrentRoundGuesses ?? {}
  return html`<div class="meio">${question}<h2>${betting ? 'Quem vence a final? Apostem no celular' : 'Mandem o palpite no celular'} <b id="seg"></b></h2>
${betting && players.filter((p) => guesses[p.id] != null).map((p) => chip(p, 4, ` ${formatNumber(guesses[p.id])}`))}
${crowd(players, (p) => done.includes(p.id) && html`<i>ok</i>`)}</div>`
}
