'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, Eye, EyeOff, Flag, RotateCcw, Sparkles, Trophy, X } from 'lucide-react'
import { ActionBar, ReplayBar } from '@/components/ui/action-bar'
import { Input } from '@/components/ui/input'
import { Avatar } from '@/components/ui/avatar'
import { textOn } from '@/components/ui/text-on'
import { GameCard, GameCardBack } from '@/components/table/game-card'
import { fitText } from '@/components/tv/fit'
import { Forehead, ForeheadShow } from '@/components/game/who-am-i-forehead'
import { useCharacterImage } from '@/components/game/use-character-image'
import { useAblyEvent } from '@/lib/realtime/client'
import { postAction } from '@/lib/hooks/use-game-action'
import { ActionError } from '@/components/ui/action-error'

interface Candidate { name: string; image: string }

type WhoAmIState =
  | { assignMethod: 'write'; myWriteTarget: { playerId: string; nick: string } | null; pendingWriterCount: number; totalToAssign: number }
  | {
      assignMethod: 'vote'
      isCurrentTarget: boolean
      currentTargetNick: string | null
      candidateOptions: Candidate[] | null
      alreadyVoted: boolean
      votedCount: number
      totalVoters: number
    }

/** Carta do personagem: foto e nome. Sem foto (ou se ela falhar), o nome toma a
 *  carta inteira. */
function CharacterCard({ image, name, children }: { image?: string | null; name: string; children?: React.ReactNode }) {
  const photo = useCharacterImage(image)
  return (
    <span className="who-card">
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      {photo && <span className="who-photo"><img {...photo} /></span>}
      <span className={`who-name ${photo ? '' : 'is-alone'}`} style={{ fontSize: photo ? (name.length > 16 ? 16 : 19) : fitText(name, 118, 128, 46, 15) }}>{name}</span>
      {children}
    </span>
  )
}

function WaitCard({ title, body }: { title: string; body: string }) {
  return (
    <>
      <GameCardBack modeId="who-am-i" className="phase-hero-card" />
      <div>
        <h2 className="phase-title">{title}</h2>
        <p className="phase-lead">{body}</p>
      </div>
    </>
  )
}

// ── Fase characterAssign ────────────────────────────────────────────────────
export function PhaseCharacterAssign({
  gameId,
  roomCode,
  isHost = false,
  onSkipPending,
}: {
  gameId: string
  roomCode: string
  isHost?: boolean
  onSkipPending?: () => void
}) {
  const [state, setState] = useState<WhoAmIState | null>(null)
  const [writeInput, setWriteInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)

  const [error, setError] = useState<string | null>(null)

  const refetch = useCallback(async () => {
    const res = await fetch(`/api/games/${gameId}/who-am-i-state`).catch(() => null)
    if (res?.ok) setState(await res.json())
  }, [gameId])

  // Reserva do Ably: sem o intervalo, um evento perdido prendia a pessoa em
  // "aguardando" até recarregar.
  useEffect(() => {
    const first = setTimeout(refetch, 0)
    const id = setInterval(refetch, 6000)
    return () => { clearTimeout(first); clearInterval(id) }
  }, [refetch])
  useAblyEvent(`room:${roomCode}`, 'character:assigned', refetch)
  useAblyEvent(`room:${roomCode}`, 'character:vote-cast', refetch)
  useAblyEvent(`room:${roomCode}`, 'phase:changed', refetch)

  // Zera a seleção sempre que a rodada de votação muda de alvo.
  const currentTargetNick = state?.assignMethod === 'vote' ? state.currentTargetNick : undefined
  useEffect(() => { setTimeout(() => setSelectedIndex(null), 0) }, [currentTargetNick])

  async function submitWrite() {
    if (!writeInput.trim()) return
    setLoading(true)
    setError(null)
    const result = await postAction(`/api/games/${gameId}/character-write`, { character: writeInput.trim() })
    if (result.ok) setWriteInput('')
    else setError(result.error)
    await refetch()
    setLoading(false)
  }

  async function submitVote() {
    if (selectedIndex === null) return
    setLoading(true)
    setError(null)
    const result = await postAction(`/api/games/${gameId}/character-vote`, { candidateIndex: selectedIndex })
    if (result.ok) setSelectedIndex(null)
    else setError(result.error)
    await refetch()
    setLoading(false)
  }

  if (!state) return null

  // Host-only: se o escritor/votante sorteado nunca responde (AFK, caiu a
  // conexão), a distribuição de personagens travava pra sempre sem nenhum
  // recurso — mesma família de botão "pular quem faltou" já usado em
  // quem-sabe-mais/who-knows-you (ver skip-character-write/route.ts).
  const pendingCount =
    state.assignMethod === 'write'
      ? state.pendingWriterCount
      : Math.max(0, state.totalVoters - state.votedCount)
  const hostSkipButton =
    isHost && onSkipPending && pendingCount > 0 ? (
      <button type="button" className="cml-btn cml-btn--ghost cml-btn--big" onClick={onSkipPending} disabled={loading} style={{ marginTop: 10 }}>
        Pular quem não respondeu ({pendingCount})
      </button>
    ) : null
  const waiting = (title: string, body: string) => (
    <div className="phase phase--center">
      <WaitCard title={title} body={body} />
      {hostSkipButton && <ActionBar>{hostSkipButton}</ActionBar>}
    </div>
  )

  if (state.assignMethod === 'write') {
    if (!state.myWriteTarget) {
      return waiting('Alguém está escolhendo seu personagem…', 'Você só descobre no fim: nem quem escreveu, nem o quê.')
    }
    return (
      <div className="phase phase--center">
        <ActionError message={error} onClose={() => setError(null)} />
        <GameCard art modeId="who-am-i" className="phase-hero-card" />
        <div>
          <h2 className="phase-title">Escreva um personagem pra {state.myWriteTarget.nick}</h2>
          <p className="phase-lead">{state.totalToAssign - state.pendingWriterCount} de {state.totalToAssign} já escritos</p>
        </div>
        <ActionBar>
          <Input
            value={writeInput}
            onChange={(e) => setWriteInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submitWrite()}
            placeholder="Ex: Sherlock Holmes"
            maxLength={60}
            autoFocus
          />
          <button type="button" className="cml-btn cml-btn--accent cml-btn--big" style={{ marginTop: 10 }} onClick={submitWrite} disabled={loading || !writeInput.trim()}>
            Enviar
          </button>
          {hostSkipButton}
        </ActionBar>
      </div>
    )
  }

  // assignMethod === 'vote'
  if (state.isCurrentTarget) {
    return waiting('O grupo está votando no seu personagem…', 'Você só descobre no fim: nem quem é, nem as opções.')
  }
  if (state.alreadyVoted) {
    return waiting(`Esperando votarem pra ${state.currentTargetNick}…`, `${state.votedCount} de ${state.totalVoters} já votaram.`)
  }

  return (
    <div className="phase">
      <ActionError message={error} onClose={() => setError(null)} />
      <div>
        <h2 className="phase-title">Vote pra {state.currentTargetNick}</h2>
        <p className="phase-lead">{state.currentTargetNick} não vê as opções. Qual combina mais?</p>
      </div>
      <div className="who-grid">
        {(state.candidateOptions ?? []).map((c, i) => (
          <button key={c.name} type="button" className="who-pick" aria-pressed={selectedIndex === i} disabled={loading} onClick={() => setSelectedIndex(i)}>
            <CharacterCard image={c.image} name={c.name}>
              {selectedIndex === i && <span className="who-check"><Check size={20} strokeWidth={4} /></span>}
            </CharacterCard>
          </button>
        ))}
      </div>
      <p className="phase-note">{state.votedCount} de {state.totalVoters} votaram. Empate vai pra sorteio.</p>
      <ActionBar>
        <button type="button" className="cml-btn cml-btn--accent cml-btn--big" onClick={submitVote} disabled={loading || selectedIndex === null}>
          Confirmar voto
        </button>
        {hostSkipButton}
      </ActionBar>
    </div>
  )
}

// ── Fase discussion (tela principal, com grade de personagens + anotações) ──
interface OtherCharacter { playerId: string; nick: string; color: string; character: string; image: string | null; solved: boolean }

// Toast de tentativa de palpite — fica visível um bom tempo (leitura
// tranquila) e sai com fade, em vez de sumir seco quando o array é filtrado.
function GuessToastItem({ nick, color, correct, card, onDone }: { nick: string; color: string; correct: boolean; card?: { character: string; image: string | null }; onDone: () => void }) {
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setLeaving(true), 4200)
    return () => clearTimeout(t)
  }, [])

  return (
    <div
      onAnimationEnd={() => { if (leaving) onDone() }}
      style={{
        display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
        background: correct ? color : '#141414',
        borderRadius: 20, boxShadow: '0 8px 20px rgb(0 0 0 / 0.3)',
        animation: leaving
          ? 'impostor-flash-out 0.5s ease forwards'
          : 'impostor-flash-in 0.4s cubic-bezier(0.2,0,0.1,1) forwards',
      }}
    >
      {correct && card ? <Forehead who={{ nick, color, ...card }} size={62} delay={300} /> : <Avatar nick={nick} color={color} size={30} shadow={false} />}
      <span style={{
        fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16, lineHeight: 1.25,
        color: correct ? textOn(color) : '#FFFFFF',
      }}>
        {correct ? `${nick} descobriu quem é!` : `${nick} chutou e errou`}
      </span>
    </div>
  )
}

export function WhoAmIMainScreen({
  gameId,
  roomCode,
  sessionMode = 'local',
  isHost,
  onAdvance,
  loading,
  onTv = false,
  me,
}: {
  gameId: string
  roomCode: string
  me?: { nick: string; color: string }
  sessionMode?: 'local' | 'online'
  isHost: boolean
  onAdvance: () => void
  loading: boolean
  /** A TV anuncia os chutes de todo mundo. */
  onTv?: boolean
}) {
  const [others, setOthers] = useState<OtherCharacter[]>([])
  const [note, setNote] = useState('')
  const noteLoaded = useRef(false)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  // Local (presencial): personagens começam ocultos, pra ninguém do lado ver
  // sua tela sem querer. Online (cada um na sua casa): já vem aberto.
  const [revealed, setRevealed] = useState(sessionMode === 'online')
  const [confirmEnd, setConfirmEnd] = useState(false)

  const [guessStatus, setGuessStatus] = useState<{ attempts: number; solved: boolean; solvedOrder: number | null; solvedCount: number; character?: string; image?: string | null } | null>(null)
  const [justSolved, setJustSolved] = useState(false)
  const [guessOpen, setGuessOpen] = useState(false)
  const [guessInput, setGuessInput] = useState('')
  const [guessLoading, setGuessLoading] = useState(false)
  const [guessWrong, setGuessWrong] = useState(false)
  const [lastAttempts, setLastAttempts] = useState(0)
  const [guessError, setGuessError] = useState<string | null>(null)

  // Toasts de tentativa de palpite (certo ou errado) — visíveis pra sala
  // inteira, pra desencorajar ficar chutando às escondidas até acertar.
  const [guessToasts, setGuessToasts] = useState<{ id: string; playerId?: string; nick: string; color: string; correct: boolean }[]>([])

  const refetchOthers = useCallback(async () => {
    const res = await fetch(`/api/games/${gameId}/others`)
    if (res.ok) {
      const data = await res.json()
      setOthers(data.others ?? [])
    }
  }, [gameId])

  const refetchGuessStatus = useCallback(async () => {
    const res = await fetch(`/api/games/${gameId}/guess-status`)
    if (res.ok) setGuessStatus(await res.json())
  }, [gameId])

  useEffect(() => { setTimeout(refetchOthers, 0) }, [refetchOthers])
  useEffect(() => { setTimeout(refetchGuessStatus, 0) }, [refetchGuessStatus])
  useAblyEvent(`room:${roomCode}`, 'player:left', refetchOthers)
  useAblyEvent(`room:${roomCode}`, 'guess:attempt', (msg) => {
    const d = msg.data as { playerId?: string; nick?: string; color?: string; correct?: boolean } | null
    if (!d?.nick) return
    const toastId = msg.id ?? `${d.playerId}-${Date.now()}`
    setGuessToasts((prev) => [...prev, { id: toastId, playerId: d.playerId, nick: d.nick!, color: d.color ?? 'var(--color-ink)', correct: !!d.correct }])
    if (d.correct) {
      refetchGuessStatus()
      refetchOthers()
    }
  })

  async function submitGuess() {
    if (!guessInput.trim()) return
    setGuessLoading(true)
    setGuessWrong(false)
    setGuessError(null)
    try {
      const res = await fetch(`/api/games/${gameId}/character-guess`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guess: guessInput.trim() }),
      })
      const data = await res.json()
      if (!res.ok) {
        // Erro de verdade (ex.: personagem ainda não definido por causa de
        // alguém que saiu no meio da votação) — não é "chutou errado", não
        // mostrar "0 tentativas" como se fosse. Refetch pra ver se um
        // segundo depois o backend já resolveu sozinho (ver who-am-i.ts).
        setGuessError(data.error ?? 'Não deu pra registrar o palpite agora')
        await refetchGuessStatus()
        return
      }
      if (data.correct) {
        setGuessInput('')
        setGuessOpen(false)
        await refetchGuessStatus()
        setJustSolved(true)
        try { navigator.vibrate?.([60, 40, 60, 40, 200]) } catch { /* sem suporte */ }
      } else {
        setLastAttempts(data.attempts ?? 0)
        setGuessWrong(true)
        try { navigator.vibrate?.(180) } catch { /* sem suporte */ }
      }
    } catch {
      setGuessError('Não enviou. Confira a internet e tente de novo.')
    } finally {
      setGuessLoading(false)
    }
  }

  useEffect(() => {
    let cancelled = false
    fetch(`/api/games/${gameId}/note`).then((r) => r.json()).then((d) => {
      if (!cancelled) { setNote(d.text ?? ''); noteLoaded.current = true }
    }).catch(() => { noteLoaded.current = true })
    return () => { cancelled = true }
  }, [gameId])

  function handleNoteChange(text: string) {
    setNote(text)
    if (!noteLoaded.current) return
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      fetch(`/api/games/${gameId}/note`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      }).catch(() => {})
    }, 500)
  }

  return (
    <div className="phase">
      {justSolved && me && guessStatus?.character && (
        <ForeheadShow who={{ ...me, character: guessStatus.character, image: guessStatus.image }} title="Você descobriu!" party />
      )}
      {!onTv && guessToasts.length > 0 && (
        <div style={{
          position: 'fixed', top: 14, left: '50%', transform: 'translateX(-50%)', zIndex: 60,
          display: 'flex', flexDirection: 'column', gap: 8, width: 'min(90vw, 340px)', pointerEvents: 'none',
        }}>
          {guessToasts.map((t) => (
            <GuessToastItem
              key={t.id}
              nick={t.nick}
              color={t.color}
              correct={t.correct}
              card={others.find((o) => o.playerId === t.playerId)}
              onDone={() => setGuessToasts((prev) => prev.filter((x) => x.id !== t.id))}
            />
          ))}
        </div>
      )}

      <button type="button" className="cml-btn cml-btn--ghost" style={{ alignSelf: 'center' }} onClick={() => setRevealed((v) => !v)}>
        {revealed ? <EyeOff size={18} /> : <Eye size={18} />}
        {revealed ? 'Ocultar personagens' : 'Mostrar personagens'}
      </button>

      {/* Cada um com a carta na testa: todo mundo vê, menos o dono. */}
      <div className="who-grid who-grid--heads">
        {others.map((o) => (
          <div key={o.playerId} className={`who ${o.solved && revealed ? 'is-solved' : ''}`}>
            {revealed ? (
              <CharacterCard image={o.image} name={o.character}>
                {o.solved && <span className="who-check"><Check size={20} strokeWidth={4} /></span>}
              </CharacterCard>
            ) : (
              <GameCardBack modeId="who-am-i" />
            )}
            <span className="who-owner">
              <Avatar nick={o.nick} color={o.color} size={78} />
              <span className="seat-name" style={{ background: o.color, color: textOn(o.color) }}>{o.nick}</span>
            </span>
          </div>
        ))}
      </div>

      <label className="who-note">
        <span className="cml-label">Minhas anotações (só pra você)</span>
        <textarea
          value={note}
          onChange={(e) => handleNoteChange(e.target.value)}
          placeholder="O que você já descobriu sobre si…"
          rows={2}
          maxLength={500}
          className="cml-input"
          style={{ width: '100%', resize: 'none', lineHeight: 1.4 }}
        />
      </label>

      {isHost && (
        confirmEnd ? (
          <div className="team" style={{ textAlign: 'center' }}>
            <p className="phase-lead">Isso mostra os personagens de todo mundo e acaba a partida.</p>
            <button type="button" className="cml-btn cml-btn--accent cml-btn--big" onClick={onAdvance} disabled={loading}>Sim, encerrar e revelar</button>
            <button type="button" className="cml-btn cml-btn--ghost cml-btn--big" onClick={() => setConfirmEnd(false)}>Cancelar</button>
          </div>
        ) : (
          <button type="button" className="cml-btn cml-btn--ghost" style={{ alignSelf: 'center' }} onClick={() => setConfirmEnd(true)}>
            <Flag size={18} /> Encerrar e revelar
          </button>
        )
      )}

      {/* Palpite privado, validado no servidor sem revelar nada pros outros. */}
      <ActionBar>
        {guessStatus?.solved ? (
          <p className="who-solved">
            <Trophy size={22} /> Você descobriu quem é! {guessStatus.solvedOrder ? `(${guessStatus.solvedOrder}º lugar)` : ''}
          </p>
        ) : guessOpen ? (
          <div className={`who-guess ${guessWrong ? `is-no-${lastAttempts % 2}` : ''}`}>
            <div>
              <strong>Quem você acha que é?</strong>
              <button type="button" className="cml-icon-btn" aria-label="Fechar palpite" onClick={() => { setGuessOpen(false); setGuessWrong(false) }}>
                <X size={20} />
              </button>
            </div>
            <Input
              value={guessInput}
              onChange={(e) => { setGuessInput(e.target.value); setGuessWrong(false) }}
              onKeyDown={(e) => e.key === 'Enter' && submitGuess()}
              placeholder="Ex: Sherlock Holmes"
              maxLength={60}
              autoFocus
            />
            {guessWrong && <p role="alert">Não é isso. Tenta de novo! ({lastAttempts} tentativa{lastAttempts === 1 ? '' : 's'})</p>}
            {guessError && <p role="alert">{guessError}. Espera um instante e tenta de novo.</p>}
            <button type="button" className="cml-btn cml-btn--accent cml-btn--big" onClick={submitGuess} disabled={guessLoading || !guessInput.trim()}>
              Confirmar palpite
            </button>
          </div>
        ) : (
          <button type="button" className="cml-btn cml-btn--accent cml-btn--big" onClick={() => setGuessOpen(true)}>
            <Sparkles size={20} /> Acho que sei quem eu sou!
          </button>
        )}
      </ActionBar>
    </div>
  )
}

// ── Fase reveal ──────────────────────────────────────────────────────────────
interface WhoAmICharacterReveal {
  playerId: string
  nick: string
  color: string
  character: string | null
  image: string | null
  note: string
  solved?: boolean
  solvedOrder?: number | null
  points?: number
}

const MEDAL = ['🥇', '🥈', '🥉']

export function WhoAmIRevealView({
  characters,
  currentPlayerId,
  isHost,
  onReset,
  loading,
  fresh = false,
}: {
  characters: WhoAmICharacterReveal[]
  currentPlayerId: string
  isHost: boolean
  onReset: () => void
  loading: boolean
  /** A partida acabou agora, e sem TV contando. */
  fresh?: boolean
}) {
  const me = characters.find((c) => c.playerId === currentPlayerId)
  // Quem já tinha descoberto viu a própria carta virar. O último a acertar não:
  // o acerto dele encerra a partida.
  const [news] = useState(() => fresh && !!me?.character && (!me.solved || me.solvedOrder === characters.length))
  return (
    <div className="phase phase--center">
      {news && me && <ForeheadShow who={me} title={me.solved ? 'Você descobriu!' : 'Você era...'} party={me.solved} />}
      <h1 className="phase-title phase-title--big">Quem era quem</h1>
      <ul className="tally">
        {[...characters].sort((a, b) => (a.solvedOrder ?? 99) - (b.solvedOrder ?? 99)).map((c) => (
          <li key={c.playerId} className={c.playerId === currentPlayerId ? 'is-culprit' : undefined}>
            <CharacterPhoto character={c} />
            <span className="tally-name">
              <small>{c.playerId === currentPlayerId ? 'Você era' : `${c.nick} era`}</small>
              <strong>{c.character ?? '—'}</strong>
              <small className="tally-extra">{c.note.trim() || 'Não anotou nada dessa vez.'}</small>
            </span>
            {c.solved && (
              <b className="tally-medal">{c.points && c.solvedOrder ? <>{MEDAL[c.solvedOrder - 1]} +{c.points}</> : 'descobriu'}</b>
            )}
          </li>
        ))}
      </ul>
      <ReplayBar isHost={isHost} onReset={onReset} loading={loading}>
        <RotateCcw size={19} /> Jogar de novo
      </ReplayBar>
    </div>
  )
}

/** Sem foto fica o rosto da pessoa: o nome do personagem já está do lado. */
function CharacterPhoto({ character: c }: { character: WhoAmICharacterReveal }) {
  const photo = useCharacterImage(c.image)
  return (
    <span className="who-mini">
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      {photo ? <img {...photo} /> : <Avatar nick={c.nick} color={c.color} size={52} shadow={false} disc />}
    </span>
  )
}
