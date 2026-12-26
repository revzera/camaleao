'use client'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Check } from 'lucide-react'
import confetti from 'canvas-confetti'
import type { GameState, Player } from '@/components/game/game-types'
import { reducedMotion, useSteps } from '@/components/game/modes/amigo-da-onca/parts'
import { CardText } from '@/components/table/card-text'
import { GameCard, GameCardBack } from '@/components/table/game-card'
import { listNames } from '@/lib/game/modes/amigo-da-onca-awards'
import { useSecondsLeft } from '@/lib/hooks/use-seconds-left'
import type { TvSceneProps } from './scenes'
import { crowdSpots } from './crowd'
import { BEAT_MS, CAUGHT_BEATS, HOP_MS, hopAt, revealBeats, type Beat } from './impostor-timing'
import { TALK, cluePages, fitText, seatGrid } from './impostor-layout'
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
  const seat = seatGrid(people.length, SEATS_H)
  const medal = Math.min(116, seat.height - 22)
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
          <p>Vez de<strong style={{ fontSize: turn.nick.length > 6 ? 27 : 36 }}>{turn.nick}</strong></p>
          {seconds !== null && <b className={seconds <= 10 ? 'is-urgent' : undefined}>{seconds}</b>}
        </div>
      )}
      <ul className="imp-seats" style={{ height: SEATS_H }}>
        {people.map((p) => {
          const clue = clues.find((c) => c.playerId === p.id && (c.round ?? 0) === round)
          const isTurn = p.id === turn?.id
          const text = clue ? saidOf(clue.text) || 'pulou' : ''
          const { font, lines } = fitText(text, seat.width - medal - 58, seat.height - 32, people.length <= 4 ? 54 : 40)
          return (
            <li key={p.id} className={isTurn ? 'is-turn' : clue ? (saidOf(clue.text) ? 'is-said' : 'is-skip') : undefined} style={{ width: seat.width, height: seat.height }}>
              <TvMedal person={p} size={medal} />
              <div>
                <b style={whoStyle(p.color)}>{p.nick}</b>
                {clue ? <p key={clue.order} style={{ fontSize: font, WebkitLineClamp: lines }}>{text}</p> : isTurn && <span className="imp-dots" aria-label="pensando"><i /><i /><i /></span>}
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}

// ─── Discussão ────────────────────────────────────────────────────────────────

const PAGE_MS = 10_000

function Discussion({ game, people, resumed, onSound }: Common) {
  useEffect(() => { if (!resumed) onSound('premio') }, [resumed, onSound])
  // Não há prazo aqui: é o tempo de conversa. Quem reabriu a TV no meio não
  // sabe quando começou, então fica sem relógio.
  const [spent, setSpent] = useState(0)
  const [turn, setTurn] = useState(0)
  useEffect(() => {
    const start = Date.now()
    const id = setInterval(() => {
      const ms = Date.now() - start
      setSpent(Math.floor(ms / 1000))
      setTurn(Math.floor(ms / PAGE_MS))
    }, 500)
    return () => clearInterval(id)
  }, [])

  const said = new Map(game.clues.map((c) => [`${c.playerId}:${c.round ?? 0}`, saidOf(c.text) || 'pulou']))
  const rounds = [...new Set(game.clues.map((c) => c.round ?? 0))].sort((a, b) => a - b)
  const questions = game.clueRoundQuestions
  const headOf = (r: number) => questions?.[r] ?? (rounds.length > 1 ? `Rodada ${r + 1}` : 'As dicas')
  const textOf = (id: string, r: number) => said.get(`${id}:${r}`) ?? ''
  const pages = cluePages(people.map((p) => p.id), rounds, textOf, headOf)
  const at = pages.length ? turn % pages.length : 0
  const page = pages[at]

  return (
    <>
      <header className="imp-talk">
        <div>
          <h1>Falem alto!</h1>
          <p>Quem tá fingindo? O host abre a votação{pages.length > 1 && <span> · Tela {at + 1} de {pages.length}</span>}</p>
        </div>
        {!resumed && <b role="timer" aria-label="Tempo de conversa">{Math.floor(spent / 60)}:{String(spent % 60).padStart(2, '0')}</b>}
      </header>
      {page && (
        <div key={at} className="imp-table" style={{ fontSize: page.font, '--name': `${TALK.nameWidth(page.font)}px` } as CSSProperties}>
          {page.rounds.length === 1 && <h2>{headOf(page.rounds[0])}</h2>}
          {page.columns.map((ids, i) => (
            <table key={i}>
              <colgroup><col />{page.rounds.map((r) => <col key={r} />)}</colgroup>
              <thead hidden={page.rounds.length === 1}><tr><td />{page.rounds.map((r) => <th key={r} scope="col">{headOf(r)}</th>)}</tr></thead>
              <tbody>
                {ids.map((id) => {
                  const p = byId(people, id)!
                  return (
                    <tr key={id}>
                      <th scope="row" style={whoStyle(p.color)}><div><TvMedal person={p} size={Math.max(30, Math.round(page.font * 1.45))} /><b>{p.nick}</b></div></th>
                      {page.rounds.map((r) => <td key={r} className={textOf(id, r) === 'pulou' ? 'is-skip' : undefined}>{textOf(id, r)}</td>)}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          ))}
        </div>
      )}
    </>
  )
}

// ─── Votação ──────────────────────────────────────────────────────────────────

function Voting({ game, people, resumed, onSound }: Common) {
  const { votingExpiresAt: until, votedPlayerIds: voted } = game
  const seconds = useSecondsLeft(until)
  // Empate reabre a votação sem mudar de fase: só o prazo dá um salto. O acerto
  // de relógio mexe nele por milissegundos, por isso a folga.
  const [deadline, setDeadline] = useState(until)
  const [again, setAgain] = useState(false)
  if (until && until !== deadline) {
    setDeadline(until)
    if (deadline && until - deadline > 3000) setAgain(true)
  }
  useEffect(() => { if (again || !resumed) onSound(again ? 'revota' : 'votacao') }, [again, resumed, onSound])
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

// ─── Holofote e máscara ───────────────────────────────────────────────────────

type MaskState = 'on' | 'falls' | 'stays'

function Mask({ state }: { state: MaskState }) {
  return (
    <svg className={`imp-mask is-${state}`} viewBox="0 0 100 50" aria-hidden>
      <path fillRule="evenodd" d="M4 8C18 1 36 7 50 14 64 7 82 1 96 8 99 30 87 47 70 47 60 47 55 39 50 34 45 39 40 47 30 47 13 47 1 30 4 8ZM17 23a12 8 0 1 0 24 0 12 8 0 1 0-24 0ZM59 23a12 8 0 1 0 24 0 12 8 0 1 0-24 0Z" />
    </svg>
  )
}

const FACES = { w: 1184, h: 440 }
const BIG = 270

/** A luz corre pelos rostos e para em quem levou mais votos. */
function Spotlight({ people, chosen, beat, resumed, onSound, children }: Common & { chosen: string[]; beat: Beat; children: ReactNode }) {
  const [hop] = useSteps(HOP_MS)
  const running = beat === 'spot'
  const target = Math.max(0, people.findIndex((p) => p.id === chosen[0]))
  const lit = running ? hopAt(hop, target, people.length) : -1
  useEffect(() => { if (!resumed && running && hop > 0) onSound('tique') }, [hop, running, resumed, onSound])
  const spots = crowdSpots(people.length, FACES.w, FACES.h, 160)
  const zoom = beat === 'ask' || beat === 'verdict'
  return (
    <div className="imp-stage">
      <div className="imp-say" aria-live="polite">{children}</div>
      <div className="tv-crowd" style={{ width: FACES.w, height: FACES.h }}>
        {people.map((p, i) => {
          const on = running ? i === lit : chosen.includes(p.id)
          if (zoom && on) {
            return <TvFace key={p.id} person={p} spot={{ x: FACES.w / 2, y: FACES.h / 2 - 6, size: spots[i].size }} grow={BIG / spots[i].size} className="is-winner" />
          }
          return <TvFace key={p.id} person={p} spot={spots[i]} className={zoom ? 'is-gone' : on ? 'is-spot' : 'is-dark'} />
        })}
      </div>
    </div>
  )
}

const verdictOf = (guilty: boolean) => (guilty ? 'Era impostor!' : 'Não era impostor!')

function Suspect({ beat, guilty, chosen, ...rest }: Common & { beat: Beat; guilty: boolean; chosen: Player | undefined }) {
  const { onSound, resumed } = rest
  useEffect(() => {
    if (resumed) return
    if (beat === 'spot') { if (!reducedMotion()) onSound('suspense') }
    else if (beat === 'ask') onSound('votacao')
    else if (beat === 'verdict') onSound(guilty ? 'leva' : 'rasgou')
  }, [beat, guilty, resumed, onSound])
  return (
    <>
      <Spotlight {...rest} beat={beat} chosen={chosen ? [chosen.id] : []}>
        {beat === 'spot' ? <h1>Quem levou mais votos foi...</h1> : (
          <>
            <p>Mais votos: {chosen?.nick ?? 'quem saiu'}</p>
            <h1 key={beat} className="imp-pop">{beat === 'verdict' ? verdictOf(guilty) : 'Era impostor?'}</h1>
          </>
        )}
      </Spotlight>
      {beat !== 'spot' && <span className="imp-mask-spot"><Mask state={beat === 'ask' ? 'on' : guilty ? 'falls' : 'stays'} /></span>}
    </>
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
    else if (beat === 'truth') onSound('leva')
  }, [beat, guessedRight, resumed, onSound])

  if (!beat) return <Finish {...props} />

  if (beat === 'truth') {
    const shown = game.guesserId ?? result.eliminatedId
    const caught = !!shown && result.impostorIds.includes(shown)
    const rest = people.filter((p) => result.impostorIds.includes(p.id) && p.id !== shown)
    const names = listNames(rest.map((p) => p.nick))
    const many = rest.length > 1
    return (
      <div className="imp-stage">
        <div className="imp-say" aria-live="polite">
          <h1 className="imp-pop">{caught ? `${names} também ${many ? 'eram' : 'era'}!` : `${many ? 'Os impostores eram' : 'O impostor era'} ${names}`}</h1>
        </div>
        <TvCrowd people={rest} width={FACES.w} height={FACES.h} max={BIG} className={() => 'imp-unmask'} badge={() => <Mask state="falls" />} />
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
        card={open ? <SecretCards result={result} modeId={game.modeId} only /> : <GameCardBack modeId={game.modeId} />}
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

/** `only`: só a palavra, sem o que o impostor recebeu. */
function SecretCards({ result, modeId, only = false }: { result: NonNullable<GameState['result']>; modeId: string; only?: boolean }) {
  const { civilian, impostor } = result.revealSecrets ?? {}
  const cards = modeId === 'word-hint'
    ? [['Palavra', civilian?.word], ['Dica do impostor', impostor?.hint]]
    : [['Todo mundo tinha', civilian?.name], ['Impostor tinha', impostor?.name]]
  return cards.slice(0, only ? 1 : 2).map(([label, value], i) => value ? (
    <GameCard key={String(label)} modeId={modeId} dark={i === 1} label={String(label)}><CardText>{String(value)}</CardText></GameCard>
  ) : null)
}

const VOTES = { w: 700, h: 452 }

function Finish({ game, people, resumed, onSound }: Common) {
  const result = game.result!
  const { winner, impostorIds } = result
  const voided = winner === 'none'
  const civ = winner === 'civilian'
  useEffect(() => {
    if (resumed) return
    onSound(civ ? 'coroa' : 'fim')
    if (!voided) confetti({ disableForReducedMotion: true, particleCount: 160, spread: 100, origin: { y: 0.45 }, colors: civ ? ['#BDF04B', '#F4B53F', '#FFFFFF', '#141414'] : ['#E14B33', '#C0418A', '#FFFFFF', '#141414'] })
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

  return (
    <>
      <header className="imp-end" aria-live="polite">
        <h1>{voided ? 'Partida anulada' : civ ? 'Civis venceram!' : impostorIds.length > 1 ? 'Impostores venceram!' : 'Impostor venceu!'}</h1>
        <p>{voided ? result.reason.split(' — ')[0] : `${names} ${impostors.length > 1 ? 'eram os impostores' : 'era o impostor'}${guess}`}</p>
      </header>
      <section className={`imp-truth ${groups.length ? '' : 'is-alone'}`}>
        <div className="imp-cards"><SecretCards result={result} modeId={game.modeId} /></div>
        <TvCrowd people={impostors} width={436} height={172} max={124} badge={() => <Mask state="on" />} className={() => 'imp-guilty'} />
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
