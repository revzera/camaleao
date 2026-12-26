'use client'

import './bronexao-scene.css'
import { useEffect, useState, type CSSProperties } from 'react'
import { Check, Target } from 'lucide-react'
import confetti from 'canvas-confetti'
import type { GameState } from '@/components/game/game-types'
import { useSteps } from '@/components/game/modes/amigo-da-onca/parts'
import { teamLabel } from '@/components/game/modes/who-knows-you/phase-team-answering'
import { TEAMS_END_STEPS, teamRevealSteps } from './equipes-timing'
import { cardSpots, fitPeople, fitText, teamGrid } from './fit'
import { roundOf } from './round-of'
import type { TvSceneProps } from './scenes'
import { TvCrowd, TvMedal, whoStyle, type TvPerson } from './tv-person'

interface Team { id: string; name: string; score: number; people: TvPerson[] }

/** Quem saiu da sala continua na lista do time, sem nome. */
function teamsOf(game: GameState, scores = game.teamScores): Team[] {
  return Object.entries(game.teams ?? {}).map(([id, members]) => ({
    id,
    name: teamLabel(id, game.teamNames),
    score: scores?.[id] ?? 0,
    people: members
      .filter((m) => m.nick && !game.departedPlayerIds.includes(m.playerId))
      .map((m) => ({ id: m.playerId, nick: m.nick, color: m.color, connected: game.players.find((p) => p.id === m.playerId)?.connected })),
  }))
}

export function TvBronexao(props: TvSceneProps) {
  const { game } = props
  if (game.phase === 'reveal' && game.result) return <End {...props} />
  if (game.phase === 'teamAssign') return <Assign {...props} />
  if (game.phase === 'roundReveal' && game.currentRoundResult) {
    const teamId = game.revealOrder?.[game.revealStep - 1]
    const team = game.currentRoundResult.teamResults.find((t) => t.teamId === teamId)
    if (team?.playerAnswers) return <TeamReveal key={game.revealKey ?? game.revealStep} {...props} team={{ ...team, playerAnswers: team.playerAnswers }} />
  }
  return <Answering key={`${game.phase}:${game.currentRound}`} {...props} />
}

/** Todo mundo de um time, no maior tamanho que couber. */
function People({ people, target, w, h, done, isNew }: {
  people: TvPerson[]
  /** Nome do alvo da pergunta, pra marcar na lista. */
  target?: string
  w: number
  h: number
  done?: (id: string) => boolean
  isNew?: (id: string) => boolean
}) {
  const fit = fitPeople(people.length, w, h)
  const cls = (id: string) => `${isNew?.(id) ? 'is-joining' : ''} ${done && !done(id) ? 'is-waiting' : ''}`
  if (fit.kind === 'faces') {
    return (
      <TvCrowd
        people={people} width={w} height={h} max={150} className={(p) => cls(p.id)}
        badge={(p) => done?.(p.id) && <span className="tv-crown" title="Já respondeu"><Check strokeWidth={4} /></span>}
      />
    )
  }
  const size = Math.floor(fit.row - 5)
  return (
    <ul className={`brx-people is-${fit.kind}`} style={{ width: w, height: h, gridTemplateColumns: `repeat(${fit.cols}, minmax(0, max-content))`, gridAutoRows: fit.row, fontSize: Math.min(28, fit.row * 0.68) }}>
      {people.map((p) => (
        <li key={p.id} className={cls(p.id)} style={{ ...whoStyle(p.color), height: size }}>
          <TvMedal person={p} size={fit.kind === 'medals' ? size : size - 4} />
          {fit.kind === 'pills' && <span>{p.nick}</span>}
          {p.nick === target && <Target strokeWidth={3} aria-label="Alvo" />}
          {done?.(p.id) && <b title="Já respondeu"><Check strokeWidth={4.5} /></b>}
        </li>
      ))}
    </ul>
  )
}

/** Os lados da mesa: nome, placar e quem é de cada time. */
function Sides({ teams, top, targets, scored = true, ...people }: {
  teams: Team[]
  top: number
  targets?: Record<string, string> | null
  scored?: boolean
  done?: (id: string) => boolean
  isNew?: (id: string) => boolean
}) {
  const { cols, rows } = teamGrid(teams.length)
  const gap = 14
  const w = (1184 - gap * (cols - 1)) / cols
  const h = (636 - top - gap * (rows - 1)) / rows
  const head = rows === 1 ? 84 : rows === 2 ? 58 : 42
  return (
    <div className="brx-sides" style={{ top, gap }}>
      {teams.map((t) => (
        <section key={t.id} style={{ width: w, height: h }}>
          <header style={{ height: head, fontSize: rows === 1 ? 36 : rows === 2 ? 28 : 23 }}>
            <h2>{t.name}</h2>
            {rows < 3 && targets?.[t.id] && <small><Target strokeWidth={3} aria-label="Alvo" /> {targets[t.id]}</small>}
            {scored && <b style={{ fontSize: head * 0.82 }}>{t.score}</b>}
          </header>
          {t.people.length > 0
            ? <People people={t.people} target={rows < 3 ? undefined : targets?.[t.id]} w={w - 28} h={h - head - 12} {...people} />
            : <p className="brx-empty">Ninguém aqui ainda</p>}
        </section>
      ))}
    </div>
  )
}

function Assign({ game, resumed, onSound }: TvSceneProps) {
  const teams = teamsOf(game)
  const [start] = useState(() => (resumed ? game.teams : null))
  const isNew = (id: string) => !Object.entries(start ?? {}).some(([team, members]) =>
    members.some((m) => m.playerId === id) && game.teams?.[team]?.some((m) => m.playerId === id))
  useEffect(() => { if (!resumed) onSound('votacao') }, [resumed, onSound])
  return (
    <>
      <div className="brx-top"><p>Os times foram sorteados</p><p>Dá pra trocar no celular</p></div>
      <h1 className="brx-question" style={{ height: 88, fontSize: 66 }}>Quem pensa igual?</h1>
      <Sides teams={teams} top={180} scored={false} isNew={isNew} />
    </>
  )
}

/** "{target}" é uma pessoa diferente em cada time: na pergunta entra a etiqueta
 *  e cada time mostra o seu. */
function Question({ text }: { text: string }) {
  const [before, after] = text.split('{target}')
  return after === undefined ? text : <>{before}<mark>alvo do time</mark>{after}</>
}

function Answering({ game, resumed, onSound }: TvSceneProps) {
  const teams = teamsOf(game)
  const closed = game.phase === 'roundReveal'
  const text = game.currentQuestion?.text ?? game.currentRoundResult?.text ?? ''
  const targets = game.currentQuestion?.targetByTeam
  useEffect(() => { if (!resumed) onSound(closed ? 'votacao' : 'carta') }, [closed, resumed, onSound])
  const everyone = teams.flatMap((t) => t.people)
  const answered = (id: string) => closed || game.answeredPlayerIds.includes(id)
  const count = everyone.filter((p) => answered(p.id)).length
  const first = game.revealOrder?.[0]
  const { rows } = teamGrid(teams.length)
  const height = [184, 136, 90][rows - 1]
  return (
    <>
      <div className="brx-top">
        <p>{roundOf(game)}</p>
        <p aria-live="polite">{closed ? (first ? `${teamLabel(first, game.teamNames)} abre primeiro` : 'Todo mundo respondeu') : `${count} de ${everyone.length} responderam`}</p>
      </div>
      <h1 className={`brx-question ${resumed || closed ? '' : 'is-new'}`} style={{ height, fontSize: fitText(text.replace('{target}', 'alvo do time'), 1184, height, [76, 60, 44][rows - 1]) }}>
        <Question text={text} />
      </h1>
      <Sides
        teams={teams} top={84 + height + 12} done={answered}
        targets={targets}
      />
    </>
  )
}

const CARDS = { w: 1184, h: 316 }

type TeamResult = NonNullable<GameState['currentRoundResult']>['teamResults'][number]

function TeamReveal({ game, resumed, onSound, team }: TvSceneProps & {
  team: TeamResult & { playerAnswers: NonNullable<TeamResult['playerAnswers']> }
}) {
  const answers = team.playerAnswers
  const total = answers.length
  const steps = teamRevealSteps(total)
  const [now] = useSteps(steps)
  const step = resumed ? steps.length : now
  const clashed = step > total
  const paid = step > total + 1
  const points = team.pointsAwarded ?? 0
  const matched = team.matchedIds ?? []
  useEffect(() => {
    if (resumed || step === 0) return
    if (step <= total) onSound('aberto')
    else if (step === total + 1) onSound(points > 0 ? 'leva' : 'rasgou')
    else if (points > 0) onSound('premio')
  }, [step, total, points, resumed, onSound])

  // O placar da sala só soma no fim da rodada: aqui ele sobe a cada time aberto.
  const scores = { ...game.teamScores }
  for (const r of game.currentRoundResult?.teamResults ?? []) {
    if (r.teamId !== team.teamId || paid) scores[r.teamId] = (scores[r.teamId] ?? 0) + (r.pointsAwarded ?? 0)
  }
  const teams = teamsOf(game, scores)
  const rows = teams.length > 6 ? 2 : 1
  const people = new Map(teams.flatMap((t) => t.people).map((p) => [p.id, p]))
  const spots = cardSpots(total, CARDS.w, CARDS.h)
  // Na batida, as respostas iguais se juntam na frente.
  const order = clashed ? [...answers].sort((a, b) => Number(matched.includes(b.playerId)) - Number(matched.includes(a.playerId))) : answers

  const verdict = matched.length > 1 ? (matched.length === total ? 'Todo mundo bateu!' : `${matched.length} de ${total} bateram`)
    : total === 1 ? 'Só uma pessoa no time' : total === 0 ? 'Ninguém respondeu' : 'Ninguém bateu'
  return (
    <>
      <ol className={`brx-board ${rows === 2 ? 'is-many' : ''}`} aria-label="Placar" style={{ gridTemplateColumns: `repeat(${rows === 2 ? Math.ceil(teams.length / 2) : teams.length}, minmax(0, 1fr))` }}>
        {teams.map((t) => (
          <li key={t.id} className={t.id === team.teamId ? 'is-lit' : undefined}>
            <span>{t.name}</span>
            <b key={t.score} className={t.id === team.teamId && paid && points > 0 && !resumed ? 'is-up' : undefined}>{t.score}</b>
          </li>
        ))}
      </ol>
      <h1 className="brx-question is-team" style={{ fontSize: fitText(team.questionText, 1184, 100, 52) }}>{team.questionText}</h1>
      <div className="brx-cards" style={{ width: CARDS.w, height: CARDS.h }}>
        {answers.map((a, i) => {
          const { x, y, w, h } = spots[order.indexOf(a)]
          const p = people.get(a.playerId) ?? { id: a.playerId, nick: a.nick || 'Quem saiu', color: '#141414' }
          const open = i < step
          const hit = clashed && matched.includes(a.playerId)
          const text = a.value || 'em branco'
          const small = h < 170
          return (
            <article
              key={a.playerId}
              className={`brx-card ${open ? 'is-open' : ''} ${hit ? 'is-hit' : clashed && matched.length > 0 ? 'is-miss' : ''} ${resumed ? 'is-still' : ''}`}
              style={{ ...whoStyle(p.color), left: x, top: y, width: w, height: h, '--dir': order.indexOf(a) % 2 ? -1 : 1 } as CSSProperties}
            >
              <div>
                <div className="brx-back"><TvMedal person={p} size={Math.min(130, h * 0.52)} /><b>{p.nick}</b></div>
                <div className="brx-front">
                  <div><TvMedal person={p} size={small ? 26 : 40} /><b>{p.nick}</b></div>
                  {open && <strong className={a.value ? undefined : 'is-blank'}><span style={{ fontSize: fitText(text, w - 28, h - (small ? 46 : 72), 52), WebkitLineClamp: Math.max(1, Math.floor((h - (small ? 40 : 64)) / 23)) }}>{text}</span></strong>}
                </div>
              </div>
            </article>
          )
        })}
      </div>
      {clashed && (
        <p className={`brx-verdict ${points > 0 ? 'is-scored' : ''} ${resumed ? 'is-still' : ''}`} role="status">
          {verdict} <b>+{points}</b>
        </p>
      )}
    </>
  )
}

function End({ game, resumed, onSound }: TvSceneProps) {
  const result = game.result!
  const teams = teamsOf(game, result.teamScores ?? game.teamScores).sort((a, b) => b.score - a.score)
  const top = teams[0]?.score ?? 0
  const winners = result.winnerTeamId ? teams.filter((t) => t.id === result.winnerTeamId) : teams.filter((t) => t.score === top)
  const [now] = useSteps(TEAMS_END_STEPS)
  const crowned = resumed || now > 0
  const draw = !result.winnerTeamId
  useEffect(() => {
    if (resumed) return
    if (!crowned) { onSound('suspense'); return }
    onSound(draw ? 'fim' : 'coroa')
    if (!draw) confetti({ disableForReducedMotion: true, particleCount: 160, spread: 100, origin: { y: 0.45 }, colors: ['#FF9145', '#F4B53F', '#FFFFFF', '#141414'] })
  }, [crowned, draw, resumed, onSound])

  if (!crowned) {
    return (
      <div className="tv-center">
        <p>Acabaram as perguntas</p>
        <h1>E o time que mais pensa igual é...</h1>
      </div>
    )
  }
  const name = draw ? 'Empate!' : winners[0]?.name ?? ''
  const showFaces = teams.length <= 6 && teams.every((t) => t.people.length <= 6)
  return (
    <>
      <div className="tv-hero brx-hero" aria-live="polite">
        <p>{draw ? `${winners.length} times com ${top} pontos` : `O time que mais pensa igual, com ${top} pontos`}</p>
        <h1 style={{ fontSize: fitText(name, 760, 170, 112) }}>{name}</h1>
        <People people={winners.flatMap((t) => t.people)} w={740} h={370} />
      </div>
      <ol className={`brx-final ${showFaces ? '' : 'is-many'}`} aria-label="Classificação">
        {teams.map((t) => (
          <li key={t.id} className={winners.includes(t) ? 'is-lit' : undefined}>
            <i>{teams.findIndex((o) => o.score === t.score) + 1}º</i>
            <div>
              <h2>{t.name}</h2>
              {showFaces && <div className="brx-faces">{t.people.map((p) => <TvMedal key={p.id} person={p} size={Math.min(34, 210 / Math.max(1, t.people.length) - 3)} />)}</div>}
            </div>
            <b>{t.score}</b>
          </li>
        ))}
      </ol>
    </>
  )
}
