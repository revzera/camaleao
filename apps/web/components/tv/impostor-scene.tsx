'use client'

import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Check } from 'lucide-react'
import confetti from 'canvas-confetti'
import type { GameState, Player } from '@/components/game/game-types'
import { reducedMotion, useSteps } from '@/components/game/modes/amigo-da-onca/parts'
import { GameCard, GameCardBack } from '@/components/table/game-card'
import { listNames } from '@/lib/game/modes/amigo-da-onca-awards'
import { useSecondsLeft } from '@/lib/hooks/use-seconds-left'
import type { TvSceneProps } from './scenes'
import { crowdSpots } from './crowd'
import { BEAT_MS, CAUGHT_BEATS, HOP_MS, hopAt, revealBeats, type Beat } from './impostor-timing'
import { SEAT_MEDAL, fitText, seatGrid, seatText, talkPages } from './impostor-layout'
import { Unmask, unmaskSound, type UnmaskState } from '@/components/game/shared/unmask'
import { TvCrowd, TvFace, TvMedal, whoStyle } from './tv-person'
import { fitGroups, voteGroups } from './vote-groups'
import './impostor-scene.css'

type Common = TvSceneProps & { people: Player[] }

/** Camaleão e Impostor Disfarçado. A TV fica à vista do impostor também: antes
 *  da revelação só entra aqui o que todo mundo já disse em voz alta. */
export function TvImpostor(props: TvSceneProps) {
  const { game } = props
  const people = [...new Set(game.turnOrder)].map((id) => game.players.find((p) => p.id === id)).filter((p): p is Player => !!p)
  // Saiu todo mundo: não há cena pra montar.
  if (!people.length) return null
  const shared = { ...props, people }
  if (game.phase === 'clueGiving') return <Clues {...shared} />
  if (game.phase === 'discussion') return <Discussion {...shared} />
  if (game.phase === 'voting') return <Voting {...shared} />
  if (game.phase === 'impostorGuess') return <LastChance {...shared} />
  if (game.phase === 'reveal' && game.result) return <Reveal {...shared} />
  return null
}

/** Quem pulou a vez fica gravado com um traço. */
const saidOf = (text: string) => (text === '—' ? '' : text)
const byId = (people: Player[], id: string | null | undefined) => people.find((p) => p.id === id)

// ─── Dicas ────────────────────────────────────────────────────────────────────

const SEATS_H = 452

function Clues({ game, people, resumed, onSound }: Common) {
  const { clues, currentClueQuestion: question } = game
  const seconds = useSecondsLeft(game.turnExpiresAt)
  const heard = useRef(resumed ? clues.length : 0)
  useEffect(() => {
    if (clues.length > heard.current) onSound('aberto')
    heard.current = clues.length
  }, [clues.length, onSound])

  const round = game.clueRound ?? 0
  const rounds = Math.max(1, Math.round(game.turnOrder.length / Math.max(1, people.length)))
  const turn = byId(people, game.currentTurnPlayerId)
  const title = question ?? 'Uma dica por vez, sem entregar o que tá na sua carta'

  return (
    <>
      <header className="imp-ask">
        {rounds > 1 && <p>Rodada {Math.min(round + 1, rounds)} de {rounds}</p>}
        <h1 style={{ fontSize: fitText(title, 730, 104, 52, 22).font }}>{title}</h1>
      </header>
      {turn && (
        <div className="imp-turn" aria-live="polite">
          <TvMedal key={turn.id} person={turn} size={104} />
          <p>Vez de<strong style={{ fontSize: fitText(turn.nick, 150, 78, 38, 18).font }}>{turn.nick}</strong></p>
          {seconds !== null && <b className={seconds <= 10 ? 'is-urgent' : undefined}>{seconds}</b>}
        </div>
      )}
      <Seats people={people} turnId={turn?.id} textOf={(id) => clues.find((c) => c.playerId === id && (c.round ?? 0) === round)?.text} />
    </>
  )
}

/** A mesa: cada rosto com o balão do que a pessoa disse. */
function Seats({ people, textOf, turnId }: { people: Player[]; textOf: (id: string) => string | undefined; turnId?: string }) {
  const seat = seatGrid(people.length, SEATS_H)
  const room = seatText(seat)
  return (
    <ul className="imp-seats" style={{ height: SEATS_H }}>
      {people.map((p, i) => {
        const raw = textOf(p.id)
        const isTurn = p.id === turnId
        const text = raw === undefined ? '' : saidOf(raw) || 'pulou'
        const { font, lines } = fitText(text, room.width, room.height, people.length <= 4 ? 54 : 40)
        return (
          <li key={p.id} className={isTurn ? 'is-turn' : text ? (saidOf(raw!) ? 'is-said' : 'is-skip') : undefined} style={{ width: seat.width, height: seat.height, '--i': i } as CSSProperties}>
            <TvMedal person={p} size={SEAT_MEDAL(seat.height)} />
            <div>
              <b style={{ ...whoStyle(p.color), fontSize: Math.min(20, (seat.width - 190) / (p.nick.length * 0.58)) }}>{p.nick}</b>
              {text ? <p key={text} style={{ fontSize: font, WebkitLineClamp: lines }}>{text}</p> : isTurn && <span className="imp-dots" aria-label="pensando"><i /><i /><i /></span>}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

// ─── Discussão ────────────────────────────────────────────────────────────────

const PAGE_MS = 10_000

function Discussion({ game, people, resumed, onSound }: Common) {
  useEffect(() => { if (!resumed) onSound('premio') }, [resumed, onSound])
  const [turn, setTurn] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setTurn((t) => t + 1), PAGE_MS)
    return () => clearInterval(id)
  }, [])

  const said = new Map(game.clues.map((c) => [`${c.playerId}:${c.round ?? 0}`, c.text]))
  const rounds = [...new Set(game.clues.map((c) => c.round ?? 0))].sort((a, b) => a - b)
  const pages = talkPages(people.map((p) => p.id), rounds, (id, r) => said.get(`${id}:${r}`) ?? '', SEATS_H)
  const at = pages.length ? turn % pages.length : 0
  const page = pages[at]
  const lead = page && (game.clueRoundQuestions?.[page.round] ?? (rounds.length > 1 ? `Dicas da rodada ${page.round + 1}` : 'Olhem as dicas de novo'))

  return (
    <>
      <header className="imp-talk">
        <h1>Quem tá fingindo?</h1>
        {lead && <p key={page.round} style={{ fontSize: fitText(lead, 1040, 40, 34, 20).font }}>{lead}</p>}
      </header>
      {rounds.length > 1 && page && (
        <div className="imp-rounds" role="img" aria-label={`Rodada ${rounds.indexOf(page.round) + 1} de ${rounds.length}`}>
          {rounds.map((r) => <i key={r} className={r === page.round ? 'is-now' : undefined} />)}
        </div>
      )}
      {page && <Seats key={at} people={page.ids.map((id) => byId(people, id)!)} textOf={(id) => said.get(`${id}:${page.round}`)} />}
    </>
  )
}

// ─── Votação ──────────────────────────────────────────────────────────────────

function Voting({ game, people, resumed, onSound }: Common) {
  const { votedPlayerIds: voted, votingRound: again = 0 } = game
  const seconds = useSecondsLeft(game.votingExpiresAt)
  const quiet = useRef(resumed ? again : -1)
  useEffect(() => { if (again !== quiet.current) onSound(again ? 'revota' : 'votacao') }, [again, onSound])
  const all = voted.length >= game.eligibleVoters
  useEffect(() => { if (!all && seconds && seconds <= 10) onSound('tique') }, [all, seconds, onSound])

  return (
    <div className="imp-stage">
      <h1>{again ? 'Empatou! Votem de novo' : 'Quem é o impostor?'}</h1>
      <p className="imp-lead">{all ? 'Todo mundo votou!' : <>Votem no celular {seconds !== null && <b role="timer" className={seconds <= 10 ? 'is-urgent' : undefined}>{seconds}</b>}</>}</p>
      <TvCrowd
        people={people} width={1184} height={390} max={170}
        badge={(p) => voted.includes(p.id) && <span className="tv-crown" title="Já votou"><Check strokeWidth={4} /></span>}
      />
      <p className="tv-status">{game.voteCount} de {game.eligibleVoters} votaram</p>
    </div>
  )
}

// ─── Holofote e disfarce ───────────────────────────────────────────────────────

const FACES = { w: 1184, h: 440 }
const BIG = 270
/** O capuz do camaleão é mais alto que o rosto: menor e mais embaixo. */
const HOODED = 230
const HOOD_DROP = 34
const CARD_W = 250
const CARD_GAP = 56

/** A luz corre pelos rostos e para em quem levou mais votos. */
function Spotlight({ game, people, chosen, beat, resumed, onSound, unmask, card, children }: Common & { chosen: string[]; beat: Beat; unmask?: UnmaskState; card?: ReactNode; children: ReactNode }) {
  const [hop] = useSteps(HOP_MS)
  const running = beat === 'spot'
  const target = Math.max(0, people.findIndex((p) => p.id === chosen[0]))
  const lit = running ? hopAt(hop, target, people.length) : -1
  useEffect(() => { if (!resumed && running && hop > 0) onSound('tique') }, [hop, running, resumed, onSound])
  const spots = crowdSpots(people.length, FACES.w, FACES.h, 160)
  const zoom = beat === 'ask' || beat === 'verdict'
  // Com a carta do lado, os dois juntos é que ficam no meio.
  const x = FACES.w / 2 - (card ? (CARD_W + CARD_GAP) / 2 : 0)
  const hooded = game.modeId === 'word-hint'
  return (
    <div className="imp-stage">
      <div className="imp-say" aria-live="polite">{children}</div>
      <div className="tv-crowd" style={{ width: FACES.w, height: FACES.h }}>
        {people.map((p, i) => {
          const on = running ? i === lit : chosen.includes(p.id)
          if (zoom && on) {
            return (
              <TvFace
                key={p.id} person={p} className="is-winner"
                spot={{ x, y: FACES.h / 2 + (hooded ? HOOD_DROP : -6), size: spots[i].size }} grow={(hooded ? HOODED : BIG) / spots[i].size}
              >
                {unmask && <Unmask modeId={game.modeId} state={unmask} person={p} />}
              </TvFace>
            )
          }
          return <TvFace key={p.id} person={p} spot={spots[i]} className={zoom ? 'is-gone' : on ? 'is-spot' : 'is-dark'} />
        })}
        {card}
      </div>
    </div>
  )
}

/** A carta que entregou o disfarce. `x` é o meio dela, medido no palco dos rostos. */
function OtherCard({ text, modeId, x, width }: { text: string; modeId: string; x: number; width: number }) {
  return <span className="imp-other" style={{ left: x - width / 2, top: FACES.h / 2 - 6 - width * 0.7 }}><SecretCard label="A carta dizia" text={text} modeId={modeId} width={width} dark /></span>
}

/** Quem escapou. No Impostor Disfarçado cada um vem com a sua carta: todo
 *  impostor recebe o mesmo nome, que já é público no resultado. */
function Escaped({ people, modeId, name }: { people: Player[]; modeId: string; name: string }) {
  const hooded = modeId === 'word-hint'
  // Com gente demais a carta não cabe do lado; o final mostra ela de qualquer jeito.
  const cards = !hooded && !!name && people.length <= 3
  const n = people.length
  const cols = n <= 4 ? n : Math.ceil(n / 2)
  const step = Math.min(FACES.w / cols, hooded ? 380 : cards ? 560 : 330)
  const big = Math.min(hooded ? HOODED : BIG, step / (hooded ? 1.62 : cards ? 2.25 : 1.4), n > 4 ? 120 : 999)
  const card = big * 0.92
  return (
    <div className="tv-crowd" style={{ width: FACES.w, height: FACES.h }}>
      {people.map((p, i) => {
        const row = Math.floor(i / cols)
        const inRow = Math.min(cols, n - row * cols)
        const middle = FACES.w / 2 + ((i % cols) - (inRow - 1) / 2) * step
        const x = middle - (cards ? (card + big * 0.13) / 2 : 0)
        const y = n > 4 ? FACES.h * (row ? 0.78 : 0.28) : FACES.h / 2 + (hooded ? HOOD_DROP : -6)
        return (
          <Fragment key={p.id}>
            <TvFace person={p} spot={{ x, y, size: 160 }} grow={big / 160} className="imp-big"><Unmask modeId={modeId} state="truth" person={p} /></TvFace>
            {cards && <OtherCard text={name} modeId={modeId} x={x + big * 0.63 + card / 2} width={card} />}
          </Fragment>
        )
      })}
    </div>
  )
}

const verdictOf = (guilty: boolean) => (guilty ? 'Era impostor!' : 'Não era impostor!')

function Suspect({ beat, guilty, chosen, ...rest }: Common & { beat: Beat; guilty: boolean; chosen: Player | undefined }) {
  const { game, onSound, resumed } = rest
  // O nome diferente só existe no resultado. Na última chance ele ainda não veio.
  const other = game.modeId === 'hidden-name' && beat === 'verdict' && guilty && game.phase === 'reveal' && game.result ? secretsOf(game.result, game.modeId).other.text : ''
  const otherCard = other && <OtherCard text={other} modeId={game.modeId} x={FACES.w / 2 + (BIG + CARD_GAP) / 2} width={CARD_W} />
  useEffect(() => {
    if (resumed) return
    if (beat === 'spot') { if (!reducedMotion()) onSound('suspense') }
    else if (beat === 'ask') onSound('votacao')
    else if (beat === 'verdict') return unmaskSound(game.modeId, guilty ? 'guilty' : 'clear', onSound)
  }, [beat, guilty, game.modeId, resumed, onSound])
  return (
    <div className={beat !== 'verdict' ? undefined : guilty ? 'imp-guilty-now' : 'imp-clear-now'}>
      {beat === 'verdict' && <div className="imp-flood" aria-hidden>{guilty && <i />}</div>}
      <Spotlight {...rest} beat={beat} chosen={chosen ? [chosen.id] : []} unmask={beat === 'spot' ? undefined : beat === 'ask' ? 'ask' : guilty ? 'guilty' : 'clear'} card={otherCard}>
        {beat === 'spot' ? <h1>Quem levou mais votos foi...</h1> : (
          <>
            <p>Mais votos: {chosen?.nick ?? 'quem saiu'}</p>
            <h1 key={beat} className="imp-pop">{beat === 'verdict' ? verdictOf(guilty) : 'Era impostor?'}</h1>
          </>
        )}
      </Spotlight>
    </div>
  )
}

// ─── Última chance ────────────────────────────────────────────────────────────

const CAUGHT_STEPS = CAUGHT_BEATS.map((b) => BEAT_MS[b])

function LastChance(props: Common) {
  const { game, people, resumed, onSound } = props
  const [now] = useSteps(CAUGHT_STEPS)
  const beat = resumed ? undefined : CAUGHT_BEATS[now]
  const seconds = useSecondsLeft(game.guessExpiresAt ?? null)
  const waiting = !beat
  useEffect(() => { if (waiting && seconds && seconds <= 10) onSound('tique') }, [waiting, seconds, onSound])
  const guesser = byId(people, game.guesserId)
  if (beat) return <Suspect {...props} beat={beat} guilty chosen={guesser} />
  return (
    <Guessing guesser={guesser} title="Última chance" lead={`Se ${guesser?.nick ?? 'o impostor'} acertar a palavra, vira o jogo`} card={<GameCardBack modeId={game.modeId} />} shaking={!!seconds && seconds <= 10}>
      {seconds !== null && <b role="timer" className={seconds <= 10 ? 'is-urgent' : undefined}>{seconds}</b>}
    </Guessing>
  )
}

function Guessing({ guesser, title, lead, card, shaking, children }: { guesser: Player | undefined; title: string; lead: string; card: ReactNode; shaking: boolean; children?: ReactNode }) {
  return (
    <div className="imp-stage">
      <div className="imp-say" aria-live="polite"><h1 key={title} className="imp-pop">{title}</h1><p>{lead}</p></div>
      <div className="imp-duel">
        {guesser && <TvCrowd people={[guesser]} width={330} height={400} max={270} className={() => (shaking ? 'is-nervous' : '')} />}
        <div className="imp-clock">{children}</div>
        <div className={`imp-word ${shaking ? 'onca-shaking' : ''}`}>{card}</div>
      </div>
    </div>
  )
}

// ─── Revelação ────────────────────────────────────────────────────────────────

/** Os mais votados, quando empatou. */
function tiedIds(votes: { targetId: string }[]): string[] {
  const count = new Map<string, number>()
  for (const { targetId } of votes) count.set(targetId, (count.get(targetId) ?? 0) + 1)
  const most = Math.max(0, ...count.values())
  return [...count].filter(([, n]) => n === most).map(([id]) => id)
}

function Reveal(props: Common) {
  const { game, people, resumed, onSound } = props
  const result = game.result!
  const beats = revealBeats(game)
  const [now] = useSteps(beats.map((b) => BEAT_MS[b]))
  const beat = resumed ? undefined : beats[now]
  const votes = result.voteLog ?? []
  const guessedRight = result.winner === 'impostor'
  // Sem palpite, a apuração sai igual à de quem foi pego e pronto.
  const guessed = guessedRight || /palpite/.test(result.reason)
  useEffect(() => {
    if (resumed || !beat) return
    if (beat === 'guess') { if (!reducedMotion()) onSound('suspense') }
    else if (beat === 'answer') onSound(guessedRight ? 'leva' : 'rasgou')
    else if (beat === 'tie') onSound('rasgou')
    else if (beat === 'truth') return unmaskSound(game.modeId, 'truth', onSound)
  }, [beat, guessedRight, game.modeId, resumed, onSound])

  if (!beat) return <Finish {...props} />

  if (beat === 'truth') {
    const shown = game.guesserId ?? result.eliminatedId
    const caught = !!shown && result.impostorIds.includes(shown)
    const rest = people.filter((p) => result.impostorIds.includes(p.id) && p.id !== shown)
    const names = listNames(rest.map((p) => p.nick))
    const many = rest.length > 1
    const title = caught ? `${names} também ${many ? 'eram' : 'era'}!` : `${many ? 'Os impostores eram' : 'O impostor era'} ${names}`
    return (
      <div className="imp-guilty-now">
        <div className="imp-flood" aria-hidden><i /></div>
        <div className="imp-stage">
        <div className="imp-say" aria-live="polite">
          <h1 className="imp-pop" style={{ fontSize: fitText(title, 1100, 150, 104, 44).font }}>{title}</h1>
        </div>
        <Escaped people={rest} modeId={game.modeId} name={game.modeId === 'hidden-name' ? secretsOf(result, game.modeId).other.text : ''} />
        </div>
      </div>
    )
  }
  if (beat === 'guess' || beat === 'answer') {
    const guesser = byId(people, game.guesserId)
    const nick = guesser?.nick ?? 'Quem saiu'
    const open = beat === 'answer'
    return (
      <Guessing
        guesser={guesser} shaking={!open}
        title={!open ? 'E o palpite...' : guessedRight ? 'Acertou!' : guessed ? 'Errou!' : 'Sem palpite!'}
        lead={!open ? `${nick} sabia a palavra?` : guessedRight ? `${nick} virou o jogo` : 'A palavra era essa aí'}
        card={open ? <SecretCard {...secretsOf(result, game.modeId).word} modeId={game.modeId} width={270} /> : <GameCardBack modeId={game.modeId} />}
      />
    )
  }
  if (beat === 'tie' || (beat === 'spot' && !result.eliminatedId)) {
    const tied = tiedIds(votes)
    return (
      <TieLight {...props} beat={beat} chosen={tied}>
        <h1 key={beat} className={beat === 'tie' ? 'imp-pop' : undefined}>{beat === 'spot' ? 'Quem levou mais votos foi...' : tied.length ? 'Empatou!' : 'Ninguém votou!'}</h1>
        {beat === 'tie' && <p>Ninguém foi pego</p>}
      </TieLight>
    )
  }
  return <Suspect {...props} beat={beat} chosen={byId(people, result.eliminatedId)} guilty={result.impostorIds.includes(result.eliminatedId!)} />
}

function TieLight(props: Common & { chosen: string[]; beat: Beat; children: ReactNode }) {
  const { beat, resumed, onSound } = props
  useEffect(() => { if (!resumed && beat === 'spot' && !reducedMotion()) onSound('suspense') }, [beat, resumed, onSound])
  return <Spotlight {...props} />
}

type Result = NonNullable<GameState['result']>

/** O que estava na carta de cada lado. */
function secretsOf({ revealSecrets }: Result, modeId: string) {
  const { civilian, impostor } = revealSecrets ?? {}
  const [mine, theirs] = modeId === 'word-hint'
    ? [['A palavra era', civilian?.word], ['A dica era', impostor?.hint]]
    : [['Todo mundo tinha', civilian?.name], ['Impostor tinha', impostor?.name]]
  return { word: { label: String(mine[0]), text: String(mine[1] ?? '') }, other: { label: String(theirs[0]), text: String(theirs[1] ?? '') } }
}

/** Carta com o texto no maior tamanho em que cabe. `width` em pixels do palco. */
function SecretCard({ label, text, modeId, width, dark }: { label: string; text: string; modeId: string; width: number; dark?: boolean }) {
  if (!text) return null
  const longest = Math.max(...text.split(/\s+/).map((w) => w.length))
  // A letra da carta é mais larga que a do resto da cena.
  const font = Math.min(fitText(text, width * 0.76, width * 0.84, Math.round(width * 0.27), 16).font, (width * 0.82) / (longest * 0.6))
  return <GameCard modeId={modeId} dark={dark} label={label} style={{ width }}><span className="imp-secret" style={{ fontSize: font }}>{text}</span></GameCard>
}

const VOTES = { w: 500, h: 452 }

function Finish({ game, people, resumed, onSound }: Common) {
  const result = game.result!
  const { winner, impostorIds } = result
  const voided = winner === 'none'
  const civ = winner === 'civilian'
  // Atrás das cartas e dos nomes, pra festa não tapar nada.
  const party = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (resumed) return
    onSound(civ ? 'coroa' : 'fim')
    if (voided || !party.current) return
    const burst = confetti.create(party.current, { resize: true })
    const colors = civ ? ['#BDF04B', '#F4B53F', '#FFFFFF', '#141414'] : ['#E14B33', '#C0418A', '#FFFFFF', '#141414']
    for (const x of [0, 1]) burst({ disableForReducedMotion: true, particleCount: 80, angle: x ? 120 : 60, spread: 60, startVelocity: 55, origin: { x, y: 0.7 }, colors })
    return () => burst.reset()
  }, [civ, voided, resumed, onSound])

  const all = new Map(game.players.map((p) => [p.id, p]))
  const nick = (id: string) => all.get(id)?.nick ?? 'Quem saiu'
  const impostors = people.filter((p) => impostorIds.includes(p.id))
  const names = impostors.length ? listNames(impostors.map((p) => p.nick)) : 'Quem saiu da sala'
  const guess = !game.guesserId ? '' : winner === 'impostor' ? ' e o palpite acertou a palavra' : /palpite/.test(result.reason) ? ' e o palpite errou a palavra' : ''
  const groups = voteGroups(Object.fromEntries((result.voteLog ?? []).map((v) => [v.voterId, v.targetId])), result.eliminatedId ? [result.eliminatedId] : [])
  const fit = fitGroups(groups.map((g) => g.voterIds.map(nick)), VOTES.w, VOTES.h)
  // Letra menor que 20 não se lê do sofá: aí vai uma linha por pessoa votada.
  const tight = fit.font < 20
  const { word, other } = secretsOf(result, game.modeId)

  return (
    <>
      <canvas ref={party} className="imp-party" aria-hidden />
      <header className="imp-end" aria-live="polite">
        <h1>{voided ? 'Partida anulada' : civ ? 'Civis venceram!' : impostorIds.length > 1 ? 'Impostores venceram!' : 'Impostor venceu!'}</h1>
        <p>{voided ? result.reason.split(' — ')[0] : `${names} ${impostors.length > 1 ? 'eram os impostores' : 'era o impostor'}${guess}`}</p>
      </header>
      <section className={`imp-truth ${groups.length ? '' : 'is-alone'}`}>
        <SecretCard {...word} modeId={game.modeId} width={304} />
        <div className="imp-culprit">
          <TvCrowd people={impostors} width={impostors.length > 1 ? 340 : 276} height={impostors.length > 1 ? 176 : 270} max={226} />
          <SecretCard {...other} modeId={game.modeId} width={186} dark />
        </div>
      </section>
      {groups.length > 0 && (
        <ul className={`tv-votes imp-votes ${tight ? 'is-tight' : ''}`} aria-label="Quem votou em quem" style={{ '--votes': `${VOTES.w}px`, fontSize: tight ? 20 : fit.font, gridTemplateColumns: `repeat(${tight ? 1 : fit.cols}, minmax(0, 1fr))` } as CSSProperties}>
          {groups.map(({ targetId, voterIds }) => (
            <li key={targetId}>
              <h2>{voterIds.length === 1 ? '1 voto' : `${voterIds.length} votos`} em {nick(targetId)}</h2>
              <div>
                {voterIds.map((id) => {
                  const person = all.get(id) ?? { nick: nick(id), color: '#141414' }
                  return <span key={id} style={whoStyle(person.color)}><TvMedal person={person} size={tight ? 30 : Math.round(fit.font * 1.85)} /><b>{person.nick}</b></span>
                })}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
