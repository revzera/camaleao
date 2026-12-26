'use client'

import './clash.css'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ActionBar } from '@/components/ui/action-bar'
import { Avatar } from '@/components/ui/avatar'
import type { GameState } from '@/components/game/game-types'
import { LookAtTv } from '@/components/game/tv-watch'
import { reducedMotion, useSteps } from '@/components/game/modes/amigo-da-onca/parts'
import { ruleNote, sideGroups } from '@/components/game/modes/who-knows-you/groups'
import { TeamDot, teamLabel, TeamScoresRow } from '@/components/game/modes/who-knows-you/phase-team-answering'
import { Burst } from '@/components/game/shared/burst'
import type { GameSound } from '@/lib/hooks/use-game-sounds'

type TeamResult = NonNullable<GameState['currentRoundResult']>['teamResults'][number]
type Answer = NonNullable<TeamResult['playerAnswers']>[number]

const DEAL_MS = 180
/** As cartas viajam, tomam distância e batem: este é o instante da batida. */
const HIT_MS = 620
const CLASH_MS = 900
const GAP = 10

export function PhaseRoundReveal({
  game,
  currentPlayerId,
  isHost,
  onAdvance,
  loading,
  onTv = false,
  onSound,
}: {
  game: GameState
  currentPlayerId?: string
  isHost: boolean
  onAdvance: () => void
  loading: boolean
  /** As respostas estão na TV: aqui fica só o botão do host. */
  onTv?: boolean
  onSound?: (sound: GameSound) => void
}) {
  const roundResult = game.currentRoundResult
  const revealOrder = game.revealOrder ?? []
  const revealStep = game.revealStep
  const teamsCount = revealOrder.length
  const isLastRound = (game.currentRound ?? 0) >= (game.roundCount ?? 0)
  const live = revealOrder[revealStep - 1]
  // O time que está abrindo só soma depois da batida, junto com o "+5".
  const [paidId, setPaidId] = useState<string | null>(null)
  const scores = { ...game.teamScores }
  for (const r of roundResult?.teamResults ?? []) {
    if (r.teamId !== live || paidId === live) scores[r.teamId] = (scores[r.teamId] ?? 0) + (r.pointsAwarded ?? 0)
  }
  const livePoints = roundResult?.teamResults.find((r) => r.teamId === live)?.pointsAwarded ?? 0

  const nextLabel =
    revealStep < teamsCount
      ? `Revelar ${teamLabel(revealOrder[revealStep], game.teamNames)}`
      : isLastRound
      ? 'Ver placar final'
      : 'Próxima rodada'

  return (
    <div className="phase">
      {onTv ? <LookAtTv /> : <TeamScoresRow game={game} currentPlayerId={currentPlayerId} scores={scores} up={paidId === live && livePoints > 0 ? live : null} />}

      {!onTv && roundResult?.teamResults.map((tr) => (
        <section key={tr.teamId} className="team">
          <h3><span><TeamDot teamId={tr.teamId} />{teamLabel(tr.teamId, game.teamNames)}</span></h3>
          {/* "freeAboutMember" tem um alvo por time: cada um mostra a sua pergunta. */}
          <p className="team-question">{tr.questionText}</p>
          {tr.playerAnswers === null ? (
            <p className="team-closed">Aguardando revelação...</p>
          ) : (
            <OpenTeam
              team={tr} answers={tr.playerAnswers} type={roundResult.type} members={game.teams?.[tr.teamId] ?? []} meId={currentPlayerId}
              live={tr.teamId === live} onPaid={setPaidId} onSound={onSound}
            />
          )}
        </section>
      ))}

      <ActionBar>
        {isHost ? (
          <button type="button" className="cml-btn cml-btn--accent cml-btn--big" onClick={onAdvance} disabled={loading}>{nextLabel}</button>
        ) : (
          <p className="cml-bar-note">Esperando o host revelar</p>
        )}
      </ActionBar>
    </div>
  )
}

/** As respostas do time entram uma a uma, as iguais batem e viram um bloco só. */
function OpenTeam({ team, answers, type, members, meId, live, onPaid, onSound }: {
  team: TeamResult
  answers: Answer[]
  type: string
  members: { playerId: string; color: string }[]
  meId?: string
  /** Acabou de abrir: conta a cena. Os outros já aparecem prontos. */
  live: boolean
  onPaid: (teamId: string) => void
  onSound?: (sound: GameSound) => void
}) {
  const [wasLive] = useState(live)
  const [now] = useSteps(wasLive ? [answers.length * DEAL_MS + 350, CLASH_MS] : [])
  const step = wasLive ? now : 2
  const clashed = step >= 1
  const paid = step >= 2
  const matched = team.matchedIds ?? []
  const together = matched.length > 1
  const points = team.pointsAwarded ?? 0
  const bro = together && points > 0
  const mine = !!meId && members.some((m) => m.playerId === meId)
  const sides = clashed && together ? sideGroups(answers, matched, type) : []
  const note = paid ? ruleNote(team, sides) : null
  const hits = answers.filter((a) => matched.includes(a.playerId))
  const paired = sides.flat()
  const others = answers.filter((a) => !hits.includes(a) && !paired.includes(a))
  // Sobrou um lugar do lado das que bateram: entra outra carta, pra dupla de baixo ficar na mesma linha.
  const odd = hits.length % 2 === 1 && paired.length > 0
  const filler = odd ? others.slice(0, 1) : []
  const order = clashed && together ? [...hits, ...filler, ...paired, ...others.slice(filler.length)] : answers

  useEffect(() => { if (paid) onPaid(team.teamId) }, [paid, onPaid, team.teamId])
  useEffect(() => {
    if (!wasLive || step !== 1) return
    const t = setTimeout(() => {
      onSound?.(bro ? 'bro' : 'rasgou')
      if (bro && mine) try { navigator.vibrate?.([30, 40, 90]) } catch { /* sem suporte */ }
    }, bro ? HIT_MS : 300)
    return () => clearTimeout(t)
  }, [wasLive, step, bro, mine, onSound])

  // As cartas trocam de lugar na grade: cada uma sai de onde estava.
  const list = useRef<HTMLUListElement>(null)
  const before = useRef(new Map<string, { x: number; y: number }>())
  useLayoutEffect(() => {
    const cards = [...(list.current?.children ?? [])] as HTMLElement[]
    const was = before.current
    before.current = new Map(cards.map((c) => [c.dataset.id ?? '', { x: c.offsetLeft, y: c.offsetTop }]))
    if (!wasLive || step !== 1 || !together || reducedMotion()) return
    cards.forEach((card, i) => {
      const from = was.get(card.dataset.id ?? '')
      if (!from || !card.animate) return
      const [x, y] = [from.x - card.offsetLeft, from.y - card.offsetTop]
      const hit = i < hits.length
      const side = i % 2 ? 1 : -1
      const lone = hit && i % 2 === 0 && i === hits.length - 1
      card.animate(hit ? [
        { transform: `translate(${x}px, ${y}px)`, zIndex: 2 },
        { offset: 0.42, transform: `translate(${lone ? 0 : side * 12}px, ${lone ? 26 : 0}px) rotate(${side * 3}deg)`, zIndex: 2, easing: 'ease-in-out' },
        { offset: 0.56, transform: `translate(${lone ? 0 : side * 15}px, ${lone ? 32 : 0}px) rotate(${side * 4}deg)`, zIndex: 2, easing: 'cubic-bezier(0.8, 0, 1, 1)' },
        { offset: HIT_MS / CLASH_MS, transform: 'scale(1.05)', zIndex: 2 },
        { offset: 0.86, transform: 'scale(0.98)', zIndex: 2 },
        { transform: 'none', zIndex: 2 },
      ] : [
        { transform: `translate(${x}px, ${y}px)` },
        { offset: 0.42, transform: 'none' },
        { offset: HIT_MS / CLASH_MS, transform: 'none' },
        { offset: 0.82, transform: 'translateY(12px) rotate(2deg)' },
        { transform: 'none' },
      ], { duration: CLASH_MS, easing: 'ease-in-out' })
    })
  }, [step, wasLive, together, hits.length])

  const rows = Math.ceil(hits.length / 2)
  const near = new Map(sides.flatMap((g) => g.map((a, k) => [a.playerId, k] as const)))
  const newRow = odd && filler.length === 0 ? paired[0]?.playerId : null
  return (
    <>
      <div className="brx-open">
        <ul ref={list} className={`clue-grid ${wasLive ? 'is-dealt' : ''}`}>
          {order.map((pa, i) => {
            const hit = clashed && together && i < hits.length
            return (
              <li
                key={pa.playerId} data-id={pa.playerId}
                className={`clue clue--short ${!clashed || answers.length < 2 ? '' : hit ? 'brx-bro' : near.has(pa.playerId) ? 'brx-near' : together ? 'brx-shy' : 'brx-apart'}`}
                style={{ animationDelay: `${answers.indexOf(pa) * DEAL_MS}ms`, ...(hit ? joined(i, hits.length) : near.has(pa.playerId) ? { left: near.get(pa.playerId)! % 2 ? -3 : 3 } : {}), ...(pa.playerId === newRow ? { gridColumnStart: 1 } : {}) }}
              >
                <span className="clue-who">
                  <Avatar nick={pa.nick} color={members.find((m) => m.playerId === pa.playerId)?.color ?? '#999999'} size={38} shadow={false} />
                  <span>{pa.playerId === meId ? 'Você' : pa.nick}</span>
                </span>
                <span className="clue-text" style={{ fontSize: pa.value.length > 24 ? 16 : 20 }}>{pa.value || 'em branco'}</span>
              </li>
            )
          })}
        </ul>
        {wasLive && clashed && bro && <Burst size={190} delay={HIT_MS} style={{ top: `${(rows / Math.ceil(answers.length / 2)) * 50}%`, zIndex: 3, fontSize: 50 }}>Bro!</Burst>}
      </div>
      <p className={`team-points ${points > 0 ? 'is-scored' : ''} ${paid ? '' : 'is-waiting'} ${wasLive ? 'is-dealt' : ''}`} aria-hidden={!paid}>
        <span>{(team.matchCount ?? 0) <= 1 ? 'Ninguém combinou nada' : `${team.matchCount} de ${answers.length} bateram`}</span>
        <strong>+{points}</strong>
      </p>
      {note && <p className="brx-rule">{note}</p>}
    </>
  )
}

/** As iguais ficam coladas, num bloco só: some o vão, e só os cantos de fora são redondos. */
function joined(i: number, count: number) {
  const [right, row] = [i % 2 === 1, Math.floor(i / 2)]
  const lastRow = row === Math.ceil(count / 2) - 1
  const lone = !right && i === count - 1
  const r = (on: boolean) => (on ? '18px' : '3px')
  return {
    left: right ? 1 - GAP / 2 : GAP / 2 - 1,
    top: -row * (GAP - 2),
    borderRadius: `${r(!right && row === 0)} ${r((right || lone) && row === 0)} ${r(lastRow || (right && i + 2 >= count))} ${r(!right && lastRow)}`,
  }
}
