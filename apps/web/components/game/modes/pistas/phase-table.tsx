'use client'

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Check, Copy, Hourglass, Layers, SkipForward, Snowflake, Undo2, X } from 'lucide-react'
import { ActionBar } from '@/components/ui/action-bar'
import { Avatar } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { Sheet } from '@/components/ui/sheet'
import type { Player } from '@/components/game/game-types'
import type { GameSound } from '@/lib/hooks/use-game-sounds'
import { useSecondsLeft } from '@/lib/hooks/use-seconds-left'
import { LookAtTv } from '@/components/game/tv-watch'
import type { PistasPrivate, PistasState } from '@/lib/game/modes/pistas'
import { CLUES_PER_CARD, guesserPoints } from '@/lib/game/modes/pistas-rules'
import { PistasCardScene } from './card-scene'
import { FrostEdges, useIce } from './frost'
import { frozenNow } from './ice'
import { doubledNow, extraNow } from './marks'
import { PawnButton } from './pawn-picker'
import { PeekCover } from './peek'
import { PhonePower, affectedId } from './power-scene'
import { PowerTags } from './power-tags'
import { POWER_INFO, PowerHand } from './powers'
import { PHONE_CARD_MS, CARD_MS, tableCard, useCast } from './use-cast'

export type SendMove = (move: Record<string, unknown>) => Promise<boolean>

/** Posições em miniatura, pra não precisar do tabuleiro durante a carta. */
export function Standings({ pistas, phase, players, meId, holdId }: { pistas: PistasState; phase: string; players: Player[]; meId: string; holdId?: string | null }) {
  const extra = extraNow(pistas, phase)
  const doubled = doubledNow(pistas, phase)
  const ice = useIce(frozenNow(pistas, phase))
  const rows = players.filter((p) => pistas.activePlayerIds.includes(p.id))
    .sort((a, b) => (pistas.scores[b.id] ?? 0) - (pistas.scores[a.id] ?? 0))
  return (
    <ul className="pis-standings" aria-label="Posições">
      {rows.map((p) => (
        <li key={p.id} className={[p.id === meId && 'is-me', ice(p.id)].filter(Boolean).join(' ') || undefined} style={{ '--who': p.color } as CSSProperties}>
          <span className="pis-standing-face">
            <Avatar nick={p.nick} color={p.color} size={34} shadow={false} disc />
          </span>
          <span title={p.nick}>
            <strong aria-label={`${p.nick}: casa ${pistas.scores[p.id] ?? 0}`}>{pistas.scores[p.id] ?? 0}</strong>
            {pistas.powersOn && <small aria-label={`${pistas.handCounts[p.id] ?? 0} cartas na mão`}><Layers size={12} /> {pistas.handCounts[p.id] ?? 0}</small>}
          </span>
          {p.id !== holdId && <PowerTags extra={extra.includes(p.id)} doubled={doubled.includes(p.id)} />}
        </li>
      ))}
    </ul>
  )
}

function GuessBox({ pistas, meId, loading, onMove }: { pistas: PistasState; meId: string; loading: boolean; onMove: SendMove }) {
  const [text, setText] = useState('')
  const nth = pistas.guesses.filter((g) => g.playerId === meId).length
  const send = async (value: string | null) => { if (await onMove({ move: 'guess', text: value, nth })) setText('') }
  return (
    <form className="pis-guess" onSubmit={(e) => { e.preventDefault(); if (text.trim()) send(text.trim()) }}>
      <Input value={text} onChange={(e) => setText(e.target.value)} maxLength={80} placeholder="Seu chute" aria-label="Seu chute" autoComplete="off" enterKeyHint="send" />
      <div>
        <button type="button" className="cml-btn cml-btn--ghost" disabled={loading} onClick={() => send(null)}>Passar</button>
        <button type="submit" className="cml-btn cml-btn--gold" disabled={loading || !text.trim()}>Chutar</button>
      </div>
    </form>
  )
}

export function PhasePistasTable({ pistas, phase, players, mine, meId, isHost, loading, expiresAt, onMove, onSound, onTv = false }: {
  pistas: PistasState
  phase: string
  players: Player[]
  mine: PistasPrivate | null
  meId: string
  isHost: boolean
  loading: boolean
  expiresAt: number | null
  onMove: SendMove
  onSound: (sound: GameSound) => void
  onTv?: boolean
}) {
  const [handOpen, setHandOpen] = useState(false)
  const [contestOpen, setContestOpen] = useState(false)
  const seconds = useSecondsLeft(phase === 'clueMarked' ? expiresAt : null)
  const nick = (id: string | null) => (id === meId ? 'Você' : players.find((p) => p.id === id)?.nick ?? 'Alguém')

  const opened = pistas.clues.length
  const lastOpened = useRef(opened)
  useEffect(() => {
    if (opened > lastOpened.current) onSound('carta')
    lastOpened.current = opened
  }, [opened, onSound])

  const picking = phase === 'cluePicking'
  const guessing = phase === 'clueGuessing'
  const isMediator = pistas.mediatorId === meId
  const isPicker = pistas.pickerId === meId
  const playing = pistas.activePlayerIds.includes(meId) && !isMediator
  const myLeft = pistas.guessesLeft[meId] ?? 0
  const allOpen = opened >= CLUES_PER_CARD
  const waitingFor = Object.entries(pistas.guessesLeft).filter(([, n]) => n > 0).map(([id]) => id)
  const canContest = pistas.judge === 'app' && (picking || guessing)
    && pistas.guesses.some((g) => g.playerId === meId && g.text !== null)
  const lastPower = pistas.powerLog.at(-1)

  // Usaram uma carta de poder agora.
  const cast = useCast(pistas, onTv ? CARD_MS : PHONE_CARD_MS, meId)
  /** A marca só gruda no nome quando a cena termina. */
  const holdId = cast && affectedId(cast.used)
  // A pista espiada chega depois do estado. As que já estavam aqui não abrem de novo.
  const peeked = mine ? mine.peeked.map((c) => c.spot) : null
  const [shownSpots, setShownSpots] = useState<number[]>([])
  const showSpot = useCallback((spot: number) => setShownSpots((spots) => (spots.includes(spot) ? spots : [...spots, spot])), [])
  const [knownSpots, setKnownSpots] = useState<number[] | null>(peeked)
  if (peeked && !knownSpots) setKnownSpots(peeked)
  if (peeked?.length === 0 && knownSpots?.length) { setKnownSpots([]); setShownSpots([]) }
  const freshSpots = peeked && knownSpots ? peeked.filter((spot) => !knownSpots.includes(spot)) : []
  // A que a cena já mostrou não precisa abrir de novo no lugar dela.
  const peeking = cast?.used.power === 'secreta' && cast.used.playerId === meId
  const freshClue = peeking ? mine?.peeked.findLast((c) => freshSpots.includes(c.spot)) ?? null : null
  const peekClass = (spot: number) => (spot === freshClue?.spot ? 'is-new is-held' : freshSpots.includes(spot) && !shownSpots.includes(spot) ? 'is-new' : undefined)

  // O que muda quem chuta. Pro mediador é a parte que ele precisa vigiar.
  const notices: { icon: typeof Snowflake; text: string }[] = []
  if (guessing || phase === 'clueMarked') {
    for (const id of pistas.frozenIds) notices.push({ icon: Snowflake, text: id === meId ? 'Congelaram você: sem chute nesta pista.' : `${nick(id)} está sem chute nesta pista` })
    if (pistas.judge === 'mediador') {
      for (const [id, n] of Object.entries(pistas.guessesLeft)) if (n > 1) notices.push({ icon: Copy, text: `${nick(id)} tem ${n} chutes nesta pista` })
    }
  }
  for (const id of pistas.freezeNextIds) notices.push({ icon: Snowflake, text: id === meId ? 'Você não vai poder chutar na próxima pista.' : `${nick(id)} não chuta na próxima pista.` })

  let status: string
  if (phase === 'clueMarked') status = `${nick(pistas.markedId)} acertou!`
  else if (picking) status = allOpen ? 'Acabaram as pistas' : isPicker ? 'Escolha uma pista' : `${nick(pistas.pickerId)} escolhe a pista`
  else if (isMediator) status = pistas.guessRule === 'vez' ? `${nick(pistas.pickerId)} acertou?` : 'Quem acertou?'
  else if (myLeft > 0) status = pistas.typing ? 'Seu chute' : 'Chute em voz alta'
  else status = pistas.judge === 'mediador' ? 'O mediador decide' : waitingFor.length === 1 ? `Esperando ${nick(waitingFor[0])}` : `Esperando ${waitingFor.length} pessoas`

  /** Tem algo pra esta pessoa fazer agora? */
  const acting = isMediator || (picking && isPicker) || (guessing && myLeft > 0)
  const candidates = players.filter((p) => p.id in pistas.guessesLeft)
  const showSkip = isHost && !loading && ((picking && !isPicker && !allOpen) || (guessing && !isMediator && !(waitingFor.length === 1 && waitingFor[0] === meId)))

  // Pro mediador, a resposta, os avisos e a pista vêm antes das posições.
  const standings = !onTv && <Standings pistas={pistas} phase={phase} players={players} meId={meId} holdId={holdId} />
  const noticeList = notices.map(({ icon: Icon, text }) => <p key={text} className={`pis-notice ${isMediator ? 'is-strong' : ''}`}><Icon size={18} strokeWidth={2.6} /> {text}</p>)

  return (
    <div className="phase pis-phase">
      {frozenNow(pistas, phase).includes(meId) && <FrostEdges still />}
      {cast && <PhonePower key={cast.key} cast={cast} pistas={pistas} players={players} meId={meId} onTv={onTv} clue={freshClue} onClueShown={showSpot} onSound={onSound} />}
      {!isMediator && standings}

      {pistas.voided && picking && (
        <p className="pis-notice"><X size={18} /> {pistas.voided === 'mediador' ? 'O mediador saiu. Aquela carta não valeu.' : 'Quem contestou saiu. Aquela carta não valeu.'}</p>
      )}
      {isMediator && (
        <p className="pis-secret">
          <small>Só você vê a resposta</small>
          <strong>{mine?.answer ?? '...'}</strong>
        </p>
      )}

      {isMediator && noticeList}
      {onTv ? !acting && <LookAtTv /> : <PistasCardScene pistas={tableCard(pistas, cast)} />}

      {mine && mine.peeked.length > 0 && (
        <ul className="pis-peeked" aria-label="Só você vê">
          {mine.peeked.map((c) => <li key={c.spot} className={peekClass(c.spot)}><PeekCover /><small>Só você vê</small><b>{c.spot + 1}</b><span>{c.text}</span></li>)}
        </ul>
      )}

      {!isMediator && noticeList}
      {lastPower && !onTv && <p className="pis-log">{nick(lastPower.playerId)} usou {POWER_INFO[lastPower.power].name}{lastPower.targetId ? ` em ${lastPower.targetId === meId ? 'você' : nick(lastPower.targetId)}` : ''}.</p>}

      {pistas.guesses.length > 0 && !onTv && (
        <ol className="pis-guesses" aria-label="Chutes desta pista">
          {pistas.guesses.map((g, i) => (
            <li key={i}><b>{nick(g.playerId)}</b> {g.text === null ? <em>passou</em> : g.text}{g.text !== null && pistas.judge === 'app' && <X size={16} strokeWidth={3.4} aria-label="não valeu" />}</li>
          ))}
        </ol>
      )}

      {isMediator && standings}

      <ActionBar>
        <div className="pis-status-row">
          <p className="phase-status" role="status">
            <span>{status}{onTv && holdId !== meId && <PowerTags extra={extraNow(pistas, phase).includes(meId)} doubled={doubledNow(pistas, phase).includes(meId)} />}</span>
            {!allOpen && picking && isPicker && <small>Acertando agora, anda {guesserPoints(opened + 1, pistas.doubledIds.includes(meId))}.</small>}
            {guessing && myLeft > 1 && <small>Você tem {myLeft} chutes.</small>}
            {guessing && !isMediator && myLeft > 0 && !pistas.typing && <small>O mediador marca se valeu.</small>}
            {guessing && isMediator && candidates.length <= 4 && <small>Leia a pista em voz alta.</small>}
          </p>
          <PawnButton pistas={pistas} players={players} meId={meId} loading={loading} onMove={onMove} />
          {pistas.powersOn && playing && (
            <button type="button" className="cml-btn pis-hand-btn" onClick={() => setHandOpen(true)} aria-label={`Suas cartas: ${mine?.hand.length ?? 0}`}>
              <Layers size={18} /> {mine?.hand.length ?? 0}
            </button>
          )}
        </div>

        {picking && isPicker && !allOpen && (
          <div className="pis-numbers">
            {Array.from({ length: CLUES_PER_CARD }, (_, spot) => {
              const used = pistas.clues.some((c) => c.spot === spot)
              return <button key={spot} type="button" disabled={used || loading} aria-label={`Pista ${spot + 1}${used ? ', já aberta' : ''}`} onClick={() => onMove({ move: 'pick', spot })}>{spot + 1}</button>
            })}
          </div>
        )}
        {picking && allOpen && (isPicker || isHost) && (
          <button type="button" className="cml-btn cml-btn--gold cml-btn--big" disabled={loading} onClick={() => onMove({ move: 'giveUp' })}>Mostrar a resposta</button>
        )}

        {guessing && pistas.typing && myLeft > 0 && <GuessBox key={pistas.moment} pistas={pistas} meId={meId} loading={loading} onMove={onMove} />}

        {guessing && isMediator && (
          <>
            {candidates.length === 1 ? (
              <button type="button" className="cml-btn cml-btn--gold cml-btn--big" disabled={loading} onClick={() => onMove({ move: 'mark', targetId: candidates[0].id })}>
                <Check size={22} strokeWidth={3} /> {candidates[0].nick} acertou
              </button>
            ) : (
              <div className={`pis-faces ${candidates.length > 4 ? 'pis-faces--strip' : ''}`}>
                {candidates.map((p) => (
                  <button key={p.id} type="button" disabled={loading} onClick={() => onMove({ move: 'mark', targetId: p.id })}>
                    <Avatar nick={p.nick} color={p.color} size={candidates.length > 4 ? 36 : 44} shadow={false} /><span>{p.nick}</span>
                  </button>
                ))}
              </div>
            )}
            <button type="button" className="cml-btn cml-btn--big pis-gap" disabled={loading} onClick={() => onMove({ move: 'mark', targetId: null })}>Ninguém acertou</button>
          </>
        )}
        {phase === 'clueMarked' && (isMediator ? (
          <button type="button" className="cml-btn cml-btn--big" disabled={loading} onClick={() => onMove({ move: 'undo' })}>
            <Undo2 size={20} /> Desfazer{seconds !== null ? ` (${seconds})` : ''}
          </button>
        ) : <p className="cml-bar-note"><Hourglass size={18} style={{ display: 'inline-block', verticalAlign: '-0.15em', marginRight: 6 }} />A resposta já vem</p>)}

        {(canContest || showSkip) && (
          <div className="pis-small-row">
            {canContest && <button type="button" className="cml-btn cml-btn--ghost" onClick={() => setContestOpen(true)}>Contestar chute</button>}
            {showSkip && (
              <button type="button" className="cml-btn cml-btn--ghost" onClick={() => onMove({ move: 'skip', targetId: pistas.pickerId })}>
                <SkipForward size={17} /> {picking ? `Pular ${nick(pistas.pickerId)}` : 'Não esperar'}
              </button>
            )}
          </div>
        )}
      </ActionBar>

      <PowerHand
        open={handOpen} onClose={() => setHandOpen(false)} hand={mine?.hand ?? []} pistas={pistas} phase={phase}
        meId={meId} players={players} loading={loading} onUse={(power, targetId) => onMove({ move: 'power', power, targetId })}
      />
      <Sheet open={contestOpen && canContest} onClose={() => setContestOpen(false)} title="Contestar?" footer={(
        <button type="button" className="cml-btn cml-btn--gold cml-btn--big" disabled={loading} onClick={async () => { if (await onMove({ move: 'contest' })) setContestOpen(false) }}>
          Contestar e mostrar a resposta
        </button>
      )}>
        <p className="pis-warning">A resposta aparece pra todo mundo e a galera vota se o seu chute valeu. <b>Esta carta acaba aqui</b>, valendo ou não.</p>
        {pistas.powersOn && <p className="pis-warning">Se não valer, você não ganha carta de poder nesta rodada.</p>}
      </Sheet>
    </div>
  )
}
