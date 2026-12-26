'use client'

import './bronexao-scene.css'
import { useEffect, useState, type CSSProperties } from 'react'
import { Check, Target } from 'lucide-react'
import confetti from 'canvas-confetti'
import type { GameState } from '@/components/game/game-types'
import { useSteps } from '@/components/game/modes/amigo-da-onca/parts'
import { Burst } from '@/components/game/shared/burst'
import { teamLabel } from '@/components/game/modes/who-knows-you/phase-team-answering'
import { ruleNote, sideGroups } from '@/components/game/modes/who-knows-you/groups'
import { teamColor } from '@/components/game/modes/who-knows-you/team-color'
import { soundAt } from '@/lib/hooks/use-game-sounds'
import { TEAMS_END_STEPS, teamRevealSteps } from './equipes-timing'
import { cardSpots, fitPeople, fitText, flowCards, ringSpots, teamGrid, type CardSpot } from './fit'
import { Podium } from './podium'
import { roundOf } from './round-of'
import type { TvSceneProps } from './scenes'
import { TvCrowd, TvFace, TvMedal, whoStyle, type TvPerson } from './tv-person'

interface Team { id: string; name: string; score: number; people: TvPerson[] }

const teamStyle = (id: string) => ({ '--team': teamColor(id) }) as CSSProperties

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
  const letter = Math.min(28, fit.row * 0.68)
  // Nome comprido diminui a letra em vez de ser cortado.
  const room = w / fit.cols - 8 - size - 24 - (done ? letter * 1.2 + 6 : 0) - (target ? letter * 1.1 + 6 : 0)
  return (
    <ul className={`brx-people is-${fit.kind}`} style={{ width: w, height: h, gridTemplateColumns: `repeat(${fit.cols}, minmax(0, max-content))`, gridAutoRows: fit.row }}>
      {people.map((p) => (
        <li key={p.id} className={cls(p.id)} style={{ ...whoStyle(p.color), height: size, fontSize: Math.max(14, Math.min(letter, room / (p.nick.length * 0.55))) }}>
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
  const head = rows === 1 ? 88 : rows === 2 ? 60 : 42
  // Com pouca gente por time o alvo ganha linha própria; senão, é marcado na lista.
  const targetRow = targets && rows < 3 ? 36 : 0
  const scoreW = scored ? head * 1.25 : 0
  return (
    <div className="brx-sides" style={{ top, gap }}>
      {teams.map((t) => (
        <section key={t.id} style={{ ...teamStyle(t.id), width: w, height: h }}>
          <header style={{ height: head }}>
            <h2 style={{ fontSize: fitText(t.name, w - 40 - scoreW, head - 2, rows === 1 ? 42 : rows === 2 ? 32 : 25, 18) }}>{t.name}</h2>
            {scored && <b style={{ fontSize: head * 0.78 }}>{t.score}</b>}
          </header>
          {targetRow > 0 && <p className="brx-target"><Target strokeWidth={3} aria-label="Alvo" /> {targets?.[t.id]}</p>}
          {t.people.length > 0
            ? <People people={t.people} target={targetRow ? undefined : targets?.[t.id]} w={w - 28} h={h - head - targetRow - 12} {...people} />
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

type TeamResult = NonNullable<GameState['currentRoundResult']>['teamResults'][number]
type Answer = NonNullable<TeamResult['playerAnswers']>[number]

/** Daqui pra cima as respostas iguais viram uma carta só, com os rostos em volta. */
const BIG_TEAM = 6
const BLANK = 'em branco'
/** Quando as cartas iguais se batem, contado do passo da batida. O CSS usa o mesmo. */
const CLASH_MS = 780

function TeamReveal({ game, resumed, onSound, team }: TvSceneProps & {
  team: TeamResult & { playerAnswers: Answer[] }
}) {
  const answers = team.playerAnswers
  const total = answers.length
  const steps = teamRevealSteps(total, game.currentRoundResult?.teamResults.length ?? 1)
  const [now] = useSteps(steps)
  const step = resumed ? steps.length : now
  const clashed = step > total
  const paid = step > total + 1
  const points = team.pointsAwarded ?? 0
  const matched = team.matchedIds ?? []
  useEffect(() => {
    if (resumed || step === 0) return
    if (step <= total) onSound('aberto')
    else if (step === total + 1) {
      if (points > 0) return soundAt(onSound, 'bro', CLASH_MS)
      onSound('rasgou')
    }
    else if (points > 0) onSound('premio')
  }, [step, total, points, resumed, onSound])

  // O placar da sala só soma no fim da rodada: aqui ele sobe a cada time aberto.
  const scores = { ...game.teamScores }
  for (const r of game.currentRoundResult?.teamResults ?? []) {
    if (r.teamId !== team.teamId || paid) scores[r.teamId] = (scores[r.teamId] ?? 0) + (r.pointsAwarded ?? 0)
  }
  const teams = teamsOf(game, scores)
  const cols = teams.length <= 6 ? teams.length : teams.length <= 12 ? 4 : 6
  const rows = Math.ceil(teams.length / cols)
  const board = rows === 1 ? 92 : rows * 40 + (rows - 1) * 6
  const nameW = (1184 - 10 * (cols - 1)) / cols - (rows === 1 ? 44 + 84 : 28 + 44)
  const people = new Map(teams.flatMap((t) => t.people).map((p) => [p.id, p]))
  const who = (a: Answer): TvPerson => people.get(a.playerId) ?? { id: a.playerId, nick: a.nick || 'Quem saiu', color: '#141414' }
  const top = 36 + board + 116
  const area = { w: 1184, h: 574 - top }

  const verdict = matched.length > 1 ? (matched.length === total ? 'Todo mundo bateu!' : `${matched.length} de ${total} bateram`)
    : total === 1 ? 'Só uma pessoa no time' : total === 0 ? 'Ninguém respondeu' : 'Ninguém bateu'
  const sides = clashed ? sideGroups(answers, matched, game.currentRoundResult?.type) : []
  const note = clashed ? ruleNote(team, sides) : null
  const shared = { answers, matched, sides, paying: points > 0, step, clashed, resumed, who, area }
  return (
    <div style={teamStyle(team.teamId)}>
      <ol className={`brx-board ${rows > 1 ? 'is-many' : ''}`} aria-label="Placar" style={{ height: board, gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {teams.map((t) => (
          <li key={t.id} style={teamStyle(t.id)} className={t.id === team.teamId ? 'is-lit' : undefined}>
            <span style={{ fontSize: fitText(t.name, nameW, rows === 1 ? 84 : 40, rows === 1 ? 32 : 24, 17) }}>{t.name}</span>
            <b key={t.score} className={t.id === team.teamId && paid && points > 0 && !resumed ? 'is-up' : undefined}>{t.score}</b>
          </li>
        ))}
      </ol>
      <h1 className="brx-question is-team" style={{ top: 36 + board + 10, fontSize: fitText(team.questionText, 1184, 96, 52) }}>{team.questionText}</h1>
      <div className="brx-cards" style={{ top, width: area.w, height: area.h }}>
        {total > BIG_TEAM ? <BigTeam {...shared} /> : <Cards {...shared} />}
      </div>
      {clashed && (
        <p className={`brx-verdict ${points > 0 ? 'is-scored' : ''} ${resumed ? 'is-still' : ''}`} role="status">
          {verdict} <b>+{points}</b>
        </p>
      )}
      {note && <p className={`brx-note ${resumed ? 'is-still' : ''}`}>{note}</p>}
    </div>
  )
}

interface CardsProps {
  answers: Answer[]
  matched: string[]
  /** Quem respondeu igual fora do grupo que valeu. */
  sides: Answer[][]
  paying: boolean
  step: number
  clashed: boolean
  resumed: boolean
  who: (a: Answer) => TvPerson
  area: { w: number; h: number }
}

/** Uma resposta: vira de costas (rosto) pra frente (texto). */
function AnswerCard({ answer, person, spot, size, open, className = '', pull = [0, 0] }: {
  answer: Answer
  person: TvPerson
  spot: CardSpot
  size: number
  open: boolean
  className?: string
  /** Pra que lado fica o meio da batida, de -1 a 1. */
  pull?: [x: number, y: number]
}) {
  const { x, y, w, h } = spot
  const small = h < 170
  return (
    <article className={`brx-card ${open ? 'is-open' : ''} ${className}`} style={{ ...whoStyle(person.color), left: x, top: y, width: w, height: h, '--ux': pull[0], '--uy': pull[1] } as CSSProperties}>
      <div>
        <div className="brx-back"><TvMedal person={person} size={Math.min(130, h * 0.52)} /><b>{person.nick}</b></div>
        <div className={`brx-front ${small ? 'is-small' : ''}`}>
          <div><TvMedal person={person} size={small ? 26 : 40} /><b>{person.nick}</b></div>
          {open && <strong className={answer.value ? undefined : 'is-blank'} style={{ fontSize: size }}>{answer.value || BLANK}</strong>}
        </div>
      </div>
    </article>
  )
}

/** O meio de um grupo de cartas. */
const middleOf = (spots: CardSpot[]) => ({
  x: spots.reduce((sum, s) => sum + s.x + s.w / 2, 0) / spots.length,
  y: spots.reduce((sum, s) => sum + s.y + s.h / 2, 0) / spots.length,
})
function pullOf(spot: CardSpot, middle: { x: number; y: number }): [number, number] {
  const [dx, dy] = [middle.x - spot.x - spot.w / 2, middle.y - spot.y - spot.h / 2]
  const far = Math.hypot(dx, dy)
  return far < 1 ? [0, 0] : [+(dx / far).toFixed(3), +(dy / far).toFixed(3)]
}

function Cards({ answers, matched, sides, paying, step, clashed, resumed, who, area }: CardsProps) {
  const spots = cardSpots(answers.length, area.w, area.h)
  // Na batida, as respostas iguais se juntam na frente.
  const together = matched.length > 1
  const placed = [...answers.filter((a) => matched.includes(a.playerId)), ...sides.flat()]
  const order = clashed && together ? [...placed, ...answers.filter((a) => !placed.includes(a))] : answers
  const middle = middleOf(together ? spots.slice(0, matched.length) : spots)
  // As iguais se atraem e batem. As outras se repelem, como ímã do lado errado.
  const mood = (id: string) => (!clashed || answers.length < 2 ? '' : !together ? 'is-apart' : matched.includes(id) ? 'is-hit' : sideOf(id) ? 'is-near' : 'is-miss')
  // Iguais entre si, mas fora do maior grupo: só se encostam.
  const sideOf = (id: string) => (together ? sides.find((g) => g.some((a) => a.playerId === id)) : undefined)
  const middleFor = (a: Answer) => {
    const side = sideOf(a.playerId)
    return side ? middleOf(side.map((o) => spots[order.indexOf(o)])) : middle
  }
  return <>{answers.map((a, i) => {
    const at = order.indexOf(a)
    const { w, h } = spots[at]
    return (
      <AnswerCard
        key={a.playerId} answer={a} person={who(a)} spot={spots[at]} open={i < step} pull={pullOf(spots[at], middleFor(a))}
        size={fitText(a.value || BLANK, w - 30, h - (h < 170 ? 50 : 72), 52)}
        className={`${mood(a.playerId)} ${resumed ? 'is-still' : ''}`}
      />
    )
  })}
  {clashed && together && paying && !resumed && <Burst size={300} delay={CLASH_MS} style={{ left: middle.x, top: middle.y, zIndex: 3, fontSize: 82 }}>Bro!</Burst>}
  </>
}

/** Time grande: abre uma carta por pessoa e, na batida, junta as iguais. */
function BigTeam({ answers, matched, paying, step, clashed, resumed, who, area }: CardsProps) {
  const open = flowCards(answers.map((a) => ({ text: a.value || BLANK, min: 74 + who(a).nick.length * 13 })), area.w, clashed && matched.length < 2 ? area.h : area.h + 62, { max: 40, head: 42, pad: 26, gap: 12 })
  if (!clashed || matched.length < 2) {
    return answers.map((a, i) => (
      <AnswerCard key={a.playerId} answer={a} person={who(a)} spot={open.spots[i]} size={open.size} open={i < step} className={resumed ? 'is-still' : ''} />
    ))
  }

  const hits = answers.filter((a) => matched.includes(a.playerId))
  const groups = new Map<string, Answer[]>()
  for (const a of answers) {
    if (matched.includes(a.playerId)) continue
    const key = a.value.trim().toLowerCase()
    groups.set(key, [...(groups.get(key) ?? []), a])
  }
  const others = [...groups.values()].sort((a, b) => b.length - a.length)
  const mainW = others.length === 0 ? 900 : others.length > 8 ? 500 : 590
  const mainX = others.length === 0 ? (area.w - mainW) / 2 : 0
  const ring = ringSpots(hits.length, mainW, area.h)
  const inset = 78 * 0.62
  const text = hits[0].value
  const rest = flowCards(others.map((g) => ({ text: g[0].value || BLANK, min: g.length === 1 ? 74 + who(g[0]).nick.length * 13 : 24 + g.length * 36 })), area.w - mainW - 18, area.h, { max: 34, head: 48, pad: 26, gap: 12 })
  return (
    <>
      <div className={`brx-main ${resumed ? 'is-still' : ''}`} style={{ left: mainX, width: mainW, height: area.h }}>
        <strong style={{ inset, fontSize: fitText(text, mainW - inset * 2 - 110, area.h - inset * 2 - 104, 84) }}>{text}</strong>
        {hits.map((a, i) => {
          const from = open.spots[answers.indexOf(a)]
          const { x, y } = ring[i]
          return (
            <div key={a.playerId} className="brx-fly" style={{ '--dx': `${from.x + from.w / 2 - mainX - x}px`, '--dy': `${from.y + from.h / 2 - y}px`, animationDelay: `${i * 0.02}s` } as CSSProperties}>
              <TvFace person={who(a)} spot={ring[i]} />
            </div>
          )
        })}
        {paying && !resumed && <Burst size={400} delay={560} style={{ zIndex: 3, fontSize: 108 }}>Bro!</Burst>}
      </div>
      {others.map((g, i) => {
        const { x, y, w, h } = rest.spots[i]
        return (
          <article key={g[0].playerId} className={`brx-rest ${g.length > 1 && g[0].value.trim() ? 'is-pair' : ''} ${resumed ? 'is-still' : ''}`} style={{ left: mainW + 18 + x, top: y, width: w, height: h }}>
            <div>
              {g.length === 1
                ? <span className="brx-one" style={whoStyle(who(g[0]).color)}><TvMedal person={who(g[0])} size={28} /><b>{who(g[0]).nick}</b></span>
                : g.map((a) => <TvMedal key={a.playerId} person={who(a)} size={Math.min(34, (w - 20) / g.length - 3)} />)}
            </div>
            <strong className={g[0].value ? undefined : 'is-blank'} style={{ fontSize: rest.size }}>{g[0].value || BLANK}</strong>
          </article>
        )
      })}
    </>
  )
}

function End({ game, resumed, onSound }: TvSceneProps) {
  const result = game.result!
  const teams = teamsOf(game, result.teamScores ?? game.teamScores).sort((a, b) => b.score - a.score)
  const rankOf = (t: Team) => teams.findIndex((o) => o.score === t.score) + 1
  const winners = teams.filter((t) => (result.winnerTeamId ? t.id === result.winnerTeamId : rankOf(t) === 1))
  const [now] = useSteps(TEAMS_END_STEPS)
  const open = resumed ? TEAMS_END_STEPS.length : now
  const crowned = open >= TEAMS_END_STEPS.length
  const draw = !result.winnerTeamId
  useEffect(() => {
    if (resumed) return
    if (!crowned) { onSound(open === 0 ? 'suspense' : 'aberto'); return }
    onSound(draw ? 'fim' : 'coroa')
    if (!draw) confetti({ disableForReducedMotion: true, particleCount: 160, spread: 100, origin: { y: 0.45 }, colors: ['#FF9145', '#F4B53F', '#FFFFFF', '#141414'] })
  }, [open, crowned, draw, resumed, onSound])

  // O pódio mostra até cinco times; com mais que isso, a lista do lado completa.
  const onPodium = teams.filter((t) => rankOf(t) <= 3).slice(0, 5)
  const listed = teams.length > onPodium.length
  const width = listed ? 770 : 1184
  const title = !crowned ? 'E o time que mais pensa igual é...' : draw ? 'Empate!' : `${winners[0]?.name ?? ''} pensa igual!`
  const listH = Math.min(44, 586 / teams.length - 6)
  return (
    <>
      <h1 key={title} className="brx-end-title" aria-live="polite" style={{ width, fontSize: fitText(title, width, 124, 84) }}>{title}</h1>
      <div className="brx-podium" style={{ width }}>
        <Podium
          places={onPodium.map((t) => ({ id: t.id, rank: rankOf(t), people: t.people, name: t.name, note: `${t.score} ${t.score === 1 ? 'ponto' : 'pontos'}`, color: teamColor(t.id) }))}
          open={open} width={width} height={470} still={resumed}
          renderPeople={(people, w, h) => <People people={people} w={w} h={h} />}
        />
      </div>
      {listed && crowned && (
        <ol className={`brx-final ${resumed ? 'is-still' : ''}`} aria-label="Classificação">
          {teams.map((t) => (
            <li key={t.id} style={{ ...teamStyle(t.id), height: listH }} className={winners.includes(t) ? 'is-lit' : undefined}>
              <i>{rankOf(t)}º</i>
              <h2 style={{ fontSize: fitText(t.name, 240, listH, 25, 18) }}>{t.name}</h2>
              <b>{t.score}</b>
            </li>
          ))}
        </ol>
      )}
    </>
  )
}
