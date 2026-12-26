'use client'

import { useEffect, useState } from 'react'
import { Check, Volume2 } from 'lucide-react'
import type { OncaRound, OncaState, Player } from '@/components/game/game-types'
import { soundAt } from '@/lib/hooks/use-game-sounds'
import { CLAW_HIT_MS } from '@/components/game/modes/amigo-da-onca/costume'
import { OncaCardBack, OncaCardDeal, OncaCardFace, OncaCardTorn, reducedMotion, useSteps } from '@/components/game/modes/amigo-da-onca/parts'
import { OncaBandage, OncaCostume, OncaCrown, OncaPapers, OncaSwipe } from '@/components/game/modes/amigo-da-onca/costume'
import { AWARDS, formatCards } from '@/components/game/modes/amigo-da-onca/awards'
import { decidingVotes, isUnanimous, listNames, tieNote } from '@/lib/game/modes/amigo-da-onca-awards'
import { oncaEndSteps, oncaRoundSteps } from '@/components/game/tv-timing'
import { useSecondsLeft } from '@/lib/hooks/use-seconds-left'
import type { TvSceneProps } from './scenes'
import { crowdSpots } from './crowd'
import { fitGroups, voteGroups } from './vote-groups'
import { TvCrowd, TvFace, TvMedal, whoStyle } from './tv-person'
import { TvRanking } from './tv-ranking'

export function TvOnca({ game, resumed, onSound }: TvSceneProps) {
  const { onca, players, result } = game
  if (game.phase === 'reveal' && result) return <End result={result} onca={onca ?? null} players={players} resumed={resumed} onSound={onSound} />
  if (!onca) return null
  // Carta nova, revota e revelação remontam: cada uma tem a própria animação.
  if (game.phase === 'roundReveal' && onca.lastRound) return <Reveal key={onca.ballot} onca={onca} round={onca.lastRound} players={players} resumed={resumed} onSound={onSound} />
  return <Voting key={onca.ballot} onca={onca} players={players} expiresAt={game.turnExpiresAt} resumed={resumed} onSound={onSound} />
}

type Common = Pick<TvSceneProps, 'resumed' | 'onSound'> & { players: Player[] }

function Voting({ onca, players, expiresAt, resumed, onSound }: Common & { onca: OncaState; expiresAt: number | null }) {
  const { card, revoteCandidates } = onca
  const seconds = useSecondsLeft(expiresAt)
  const isRevote = !!revoteCandidates
  useEffect(() => { if (!resumed) onSound(isRevote ? 'revota' : 'carta') }, [isRevote, resumed, onSound])
  useEffect(() => { if (isRevote && seconds && seconds < 10) onSound('tique') }, [isRevote, seconds, onSound])
  const people = players.filter((p) => onca.activePlayerIds.includes(p.id))
  const reader = players.find((p) => p.id === onca.readerId)

  return (
    <>
      <div className="tv-card-spot">
        {card ? <OncaCardFace {...card} text={undefined} number={onca.roundNumber} /> : <OncaCardBack size="md" />}
      </div>
      <section className="tv-beside">
        <h1 className="tv-question">{card ? card.text : `${reader?.nick ?? 'O host'} lê a carta em voz alta`}</h1>
        {isRevote && <p className="tv-count" role="timer"><b>{seconds ?? 10}</b> Empatou! Votem de novo</p>}
        <TvCrowd
          people={people} width={800} height={isRevote ? 330 : 400} max={150}
          className={(p) => (revoteCandidates && !revoteCandidates.includes(p.id) ? 'is-out' : '')}
          badge={(p) => onca.votedPlayerIds.includes(p.id)
            ? <span className="tv-crown" title="Já votou"><Check strokeWidth={4} /></span>
            : p.id === onca.readerId ? <span className="tv-crown" title="Lê a carta"><Volume2 strokeWidth={3} /></span> : null}
        />
        <p className="tv-status">{onca.votedPlayerIds.length} de {people.length} votaram</p>
      </section>
      {card && !isRevote && !resumed && <OncaCardDeal {...card} number={onca.roundNumber} />}
    </>
  )
}

/** Medidas da votação: o rosto sai da grade e pousa na carta, à esquerda. */
const CROWD = { w: 800, h: 400 }
const CARD = { x: -219, y: 153, w: 330 }
const LIST = { w: 800, h: 440 }

/** A fantasia assenta na cabeça (`onca-duck`). */
const DRESS_MS = 1140

function Reveal({ onca, round, players, resumed, onSound }: Common & { onca: OncaState; round: OncaRound }) {
  const winners = Object.keys(round.shares)
  const split = winners.length > 1
  const groups = voteGroups(decidingVotes(round), winners)
  const steps = oncaRoundSteps(round)
  const [now] = useSteps(steps)
  const step = resumed ? steps.length : now
  const landed = step > 0
  const open = Math.max(0, step - 1)
  const groupCount = groups.length
  /** Todo mundo na mesma pessoa: depois da lista, a patada. */
  const clawed = isUnanimous(round) && step > 2
  useEffect(() => {
    if (resumed) return
    if (step === 0) { if (!reducedMotion()) onSound('suspense') }
    else if (step === 1) {
      onSound(split ? 'rasgou' : 'leva')
      if (!split && !reducedMotion()) return soundAt(onSound, 'fantasia', DRESS_MS)
    }
    else if (open <= groupCount) onSound('aberto')
    else if (clawed && step === 3 && !reducedMotion()) return soundAt(onSound, 'patada', CLAW_HIT_MS)
  }, [step, open, groupCount, split, clawed, resumed, onSound])

  const byId = new Map(players.map((p) => [p.id, p]))
  const nick = (id: string) => byId.get(id)?.nick ?? 'Quem saiu'
  const people = players.filter((p) => onca.activePlayerIds.includes(p.id) || winners.includes(p.id))
  const grid = crowdSpots(people.length, CROWD.w, CROWD.h, 150)
  const onCard = crowdSpots(winners.length, split ? 380 : CARD.w, 400, split ? 170 : 220)
  const names = people.filter((p) => winners.includes(p.id)).map((p) => p.nick)
  const title = names.length ? listNames(names) : 'Quem saiu'
  const note = tieNote(round, nick)
  const card = { theme: round.theme, number: onca.roundNumber }
  const { font, cols, inline } = fitGroups(groups.map((g) => g.voterIds.map((id) => nick(id) + (id === g.targetId ? ' (em si)' : ''))), LIST.w, LIST.h - (note ? 66 : 0))

  return (
    <>
      <div className={`tv-card-spot ${landed ? '' : 'onca-shaking'} ${clawed && !resumed ? 'is-clawed' : ''}`}>
        {split && landed ? <OncaCardTorn {...card} text={undefined} /> : <OncaCardFace {...card} />}
      </div>
      <section className="tv-beside">
        <div className={`tv-verdict ${landed ? 'is-landed' : ''}`} aria-live="polite">
          <h1>{!landed ? round.text : split ? `${title}: meia pra cada` : `${title} levou a carta`}</h1>
          {landed && <p>{round.text}</p>}
          {landed && note && <p className="tv-tie">{note}</p>}
        </div>
        <div className="tv-crowd" style={{ width: CROWD.w, height: CROWD.h }}>
          {people.map((p, i) => {
            const k = winners.indexOf(p.id)
            if (!landed || k < 0) return <TvFace key={p.id} person={p} spot={grid[i]} className={landed ? 'is-gone' : 'is-nervous'} />
            const { x, y, size } = onCard[k]
            const spot = { x: CARD.x - (split ? 380 : CARD.w) / 2 + x, y: CARD.y - 200 + y, size: grid[i].size }
            return (
              <TvFace key={p.id} person={p} spot={spot} grow={size / grid[i].size} className={`is-winner ${clawed && !resumed ? 'is-clawed' : ''}`}>
                <OncaCostume theme={round.theme} person={p} still={resumed} />
                {clawed && <OncaBandage still={resumed} />}
              </TvFace>
            )
          })}
        </div>
        {!landed && <p className="tv-status">E a carta vai pra...</p>}
        {landed && !split && winners[0] && <p className="tv-pile">{formatCards(onca.scores[winners[0]] ?? 0)} de {onca.goal} cartas</p>}
        {landed && (
          <ul className={`tv-votes ${inline ? 'is-inline' : ''}`} style={{ fontSize: font, gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {groups.slice(0, open).map(({ targetId, voterIds }) => (
              <li key={targetId}>
                <h2>{voterIds.length === 1 ? '1 voto' : `${voterIds.length} votos`} em {nick(targetId)}</h2>
                <div>
                  {voterIds.map((id) => (
                    <span key={id} style={whoStyle(byId.get(id)?.color ?? '#141414')}>
                      <TvMedal person={{ nick: nick(id), color: byId.get(id)?.color ?? '#141414' }} size={Math.round(font * 1.85)} />
                      <b>{nick(id)}</b>{id === targetId && ' (em si)'}
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      {clawed && <OncaSwipe still={resumed} />}
    </>
  )
}

const CROWN_MS = 5500
const DECK_TURN_MS = 9000

function End({ result, onca, players, resumed, onSound }: Common & { result: NonNullable<TvSceneProps['game']['result']>; onca: OncaState | null }) {
  const byId = new Map(players.map((p) => [p.id, p]))
  const awards = (result.oncaAwards ?? []).filter((a) => a.playerIds.some((id) => byId.has(id)))
  const steps = oncaEndSteps(awards.length)
  const [now] = useSteps(steps)
  const step = resumed ? steps.length : now
  const crowned = step >= steps.length
  const winners = (result.winnerPlayerIds ?? []).map((id) => byId.get(id)).filter((p): p is Player => !!p)
  const hasWinner = winners.length > 0
  useEffect(() => { if (!resumed && step > 0 && !crowned) onSound('premio') }, [step, crowned, resumed, onSound])
  useEffect(() => {
    if (resumed || !crowned || !hasWinner) return
    onSound('coroa')
  }, [crowned, hasWinner, resumed, onSound])

  // Depois da coroa, o baralho de quem ganhou, com as frases. Com mais de um
  // ganhador, um de cada vez.
  const [deck, setDeck] = useState(resumed ? 0 : -1)
  const winnerCount = winners.length
  useEffect(() => {
    if (!crowned || winnerCount === 0 || (deck >= 0 && winnerCount === 1)) return
    const t = setTimeout(() => setDeck((d) => (d + 1) % winnerCount), deck < 0 ? CROWN_MS : DECK_TURN_MS)
    return () => clearTimeout(t)
  }, [crowned, deck, winnerCount])
  useEffect(() => { if (!resumed && deck === 0) onSound('carta') }, [deck, resumed, onSound])

  if (!crowned) {
    const award = awards[step - 1]
    const owners = (award?.playerIds ?? []).map((id) => byId.get(id)).filter((p): p is Player => !!p)
    return (
      <div className="tv-center" aria-live="polite">
        <p>Antes da coroa, os prêmios</p>
        {award && (
          <div key={award.id} className="tv-award">
            <TvCrowd people={owners} width={1100} height={270} max={200} />
            <h1>{AWARDS[award.id].name}</h1>
            <p>{AWARDS[award.id].why(award, award.targetId ? byId.get(award.targetId)?.nick : undefined)}</p>
          </div>
        )}
      </div>
    )
  }

  const owner = winners[deck]
  const cards = owner ? (result.oncaCards ?? []).filter((c) => c.shares[owner.id]) : []
  if (owner && cards.length > 0) {
    const rowsOf = cards.length > 5 ? 2 : 1
    const cols = Math.ceil(cards.length / rowsOf)
    const width = Math.min(rowsOf === 1 ? 292 : 172, (1184 - (cols - 1) * 18) / cols)
    return (
      <div className="tv-deck" key={owner.id}>
        <header>
          <TvCrowd people={[owner]} width={130} height={130} max={96} className={() => 'is-crowned'} badge={() => <OncaCrown still />} />
          <div>
            <h1>As cartas de {owner.nick}</h1>
            <p>{winners.length > 1 ? 'Um dos Amigos da Onça oficiais' : 'Amigo da Onça oficial'}, com {formatCards(onca?.scores[owner.id] ?? 0)} cartas</p>
          </div>
        </header>
        <ul style={{ gridTemplateColumns: `repeat(${cols}, ${width}px)` }}>
          {cards.map((c, i) => (
            <li key={i} style={{ animationDelay: resumed ? '0s' : `${i * 0.25}s` }}>
              <OncaCardFace text={c.text} theme={c.theme} number={i + 1} />
              {c.shares[owner.id] === 1 && <small>Meia</small>}
            </li>
          ))}
        </ul>
      </div>
    )
  }
  const title = hasWinner ? listNames(winners.map((p) => p.nick)) : 'Ninguém levou carta'
  const rows = players.filter((p) => onca && p.id in onca.scores).sort((a, b) => (onca!.scores[b.id] ?? 0) - (onca!.scores[a.id] ?? 0))
  return (
    <>
      <div className={`tv-hero ${resumed ? '' : 'is-crowning'}`}>
        {hasWinner && !resumed && <OncaPapers />}
        <p>{winners.length > 1 ? 'Amigos da Onça oficiais' : 'Amigo da Onça oficial'}</p>
        <h1>{title}</h1>
        <TvCrowd people={winners} width={740} height={title.length > 18 ? 380 : 460} max={320} className={() => 'is-crowned'} badge={() => <OncaCrown still={resumed} />} />
      </div>
      <div className="tv-side"><TvRanking label="Cartas de cada um" people={rows} value={(id) => formatCards(onca?.scores[id] ?? 0)} lit={winners.map((w) => w.id)} /></div>
    </>
  )
}
