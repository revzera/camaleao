'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { PencilLine, ListChecks, EyeOff, Eye, NotebookPen, Check, Clock, Flag, Sparkles, Trophy, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Avatar } from '@/components/ui/avatar'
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

// ── plum accent (o design do modo usa uma cor que ainda não tinha tone própria no Badge) ──
const PLUM_BADGE: React.CSSProperties = { background: 'var(--color-plum)', color: 'var(--color-paper)' }

// Retrato retangular — usado na grade de votação e na tela principal. Sem
// foto (ex.: personagem escrito por outro jogador na fonte "hostCustom"),
// cai num bloco com a inicial, mesmo vocabulário do resto do app.
function PhotoRect({ src, label, aspectRatio = '3 / 4' }: { src?: string | null; label: string; aspectRatio?: string }) {
  // Se a imagem falhar ao carregar (URL quebrada), cai pro mesmo bloco com a
  // inicial — nunca mostra o ícone de imagem quebrada do navegador.
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return (
      <span style={{
        width: '100%', aspectRatio, borderRadius: 12, border: '2.5px solid var(--color-ink)',
        background: 'var(--color-paper-3)', display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 34, color: 'var(--color-ink)',
      }}>
        {(label || '?').slice(0, 1)}
      </span>
    )
  }
  return (
    <span style={{ width: '100%', aspectRatio, borderRadius: 12, border: '2.5px solid var(--color-ink)', overflow: 'hidden', display: 'block' }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={label} onError={() => setFailed(true)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center', display: 'block' }} />
    </span>
  )
}

// Retrato circular — usado na revelação final, ao lado do avatar do jogador.
function PhotoCircle({ src, label, size = 56 }: { src?: string | null; label: string; size?: number }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return (
      <span style={{
        width: size, height: size, borderRadius: '50%', border: '2.5px solid var(--color-ink)',
        background: 'var(--color-paper-3)', display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: Math.round(size * 0.4), color: 'var(--color-ink)',
      }}>
        {(label || '?').slice(0, 1)}
      </span>
    )
  }
  return (
    <span style={{ width: size, height: size, borderRadius: '50%', border: '2.5px solid var(--color-ink)', overflow: 'hidden', flexShrink: 0, display: 'inline-block' }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={label} onError={() => setFailed(true)} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
    </span>
  )
}

function WaitCard({ icon: Icon, title, body }: { icon: typeof PencilLine; title: string; body: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '28px 16px' }}>
      <div style={{
        display: 'inline-flex', width: 72, height: 72, borderRadius: 20, border: '2.5px solid var(--color-ink)',
        background: 'var(--color-plum)', alignItems: 'center', justifyContent: 'center',
        boxShadow: 'var(--shadow-hard)', transform: 'rotate(-4deg)',
      }}>
        <Icon size={32} color="var(--color-paper)" />
      </div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 24, letterSpacing: '-0.03em', color: 'var(--color-ink)', margin: '18px 0 6px' }}>
        {title}
      </h2>
      <p style={{ fontSize: 14, color: 'var(--color-ink-soft)', fontWeight: 500, margin: 0, maxWidth: 270, lineHeight: 1.4 }}>
        {body}
      </p>
      <div style={{ display: 'flex', gap: 6, marginTop: 20 }}>
        {[0, 1, 2].map((i) => (
          <span key={i} style={{ width: 9, height: 9, borderRadius: 99, background: 'var(--color-plum)', opacity: 0.3 + i * 0.25 }} />
        ))}
      </div>
    </div>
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
      <Button variant="ghost" size="sm" fullWidth onClick={onSkipPending} disabled={loading} style={{ marginTop: 4 }}>
        Pular quem não respondeu ({pendingCount})
      </Button>
    ) : null

  if (state.assignMethod === 'write') {
    if (!state.myWriteTarget) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Card variant="sunken" padding={0}>
            <WaitCard
              icon={PencilLine}
              title="Alguém está escolhendo seu personagem…"
              body="Você não vê nada até a revelação. Nem quem, nem o que escreveram."
            />
          </Card>
          {hostSkipButton}
        </div>
      )
    }
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <ActionError message={error} onClose={() => setError(null)} />
        <Badge style={PLUM_BADGE}>Distribuindo personagens</Badge>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: 13, color: 'var(--color-ink-soft)', fontWeight: 600, margin: '0 0 14px' }}>
            {state.totalToAssign - state.pendingWriterCount} de {state.totalToAssign} já escritos
          </p>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 24, letterSpacing: '-0.03em', color: 'var(--color-ink)', margin: '0 0 16px' }}>
            Escreva um personagem pra {state.myWriteTarget.nick}
          </h2>
        </div>
        <Input
          value={writeInput}
          onChange={(e) => setWriteInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submitWrite()}
          placeholder="Ex: Sherlock Holmes"
          maxLength={60}
          autoFocus
        />
        <Button variant="primary" size="lg" fullWidth onClick={submitWrite} disabled={loading || !writeInput.trim()}>
          Enviar
        </Button>
        {hostSkipButton}
      </div>
    )
  }

  // assignMethod === 'vote'
  if (state.isCurrentTarget) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Card variant="sunken" padding={0}>
          <WaitCard
            icon={ListChecks}
            title="O grupo está votando no seu personagem…"
            body="Você não vê nada até a revelação. Nem quem, nem as opções."
          />
        </Card>
        {hostSkipButton}
      </div>
    )
  }

  if (state.alreadyVoted) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Card variant="sunken" padding={0}>
          <WaitCard
            icon={Clock}
            title={`Aguardando o resto votar pra ${state.currentTargetNick}…`}
            body={`${state.votedCount} de ${state.totalVoters} já votaram.`}
          />
        </Card>
        {hostSkipButton}
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <ActionError message={error} onClose={() => setError(null)} />
      <Badge style={PLUM_BADGE}>Distribuindo personagens</Badge>
      <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 24, letterSpacing: '-0.03em', color: 'var(--color-ink)', margin: 0, textAlign: 'center' }}>
        Vote pra {state.currentTargetNick}
      </h2>
      <p style={{ fontSize: 13, color: 'var(--color-ink-soft)', fontWeight: 500, textAlign: 'center', margin: 0 }}>
        {state.currentTargetNick} não vê essas opções. Escolham juntos qual combina mais.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 11 }}>
        {(state.candidateOptions ?? []).map((c, i) => {
          const on = selectedIndex === i
          return (
            <button
              key={c.name}
              type="button"
              disabled={loading}
              onClick={() => setSelectedIndex(i)}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 9, textAlign: 'center',
                flex: '0 1 calc(50% - 6px)', minWidth: 130,
                cursor: loading ? 'default' : 'pointer',
                background: on ? 'var(--color-plum)' : 'var(--color-paper)', color: on ? 'var(--color-paper)' : 'var(--color-ink)',
                border: '2.5px solid var(--color-ink)', borderRadius: 16,
                boxShadow: on ? '4px 4px 0 var(--color-shadow-ink)' : '2px 2px 0 var(--color-shadow-ink)',
                transform: on ? 'translate(-1px,-1px)' : 'translate(2px,2px)',
                padding: '14px 10px', transition: 'all .12s',
              }}
            >
              <PhotoRect src={c.image} label={c.name} />
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 15, lineHeight: 1.1 }}>
                {c.name}
              </span>
              {on && <Check size={16} />}
            </button>
          )
        })}
      </div>
      <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--color-ink-faint)', fontWeight: 600, margin: 0 }}>
        {state.votedCount} de {state.totalVoters} votaram · empate resolvido por sorteio
      </p>
      <Button variant="primary" size="lg" fullWidth onClick={submitVote} disabled={loading || selectedIndex === null}>
        Confirmar voto
      </Button>
      {hostSkipButton}
    </div>
  )
}

// ── Fase discussion (tela principal, com grade de personagens + anotações) ──
interface OtherCharacter { playerId: string; nick: string; color: string; character: string; image: string | null; solved: boolean }

// Toast de tentativa de palpite — fica visível um bom tempo (leitura
// tranquila) e sai com fade, em vez de sumir seco quando o array é filtrado.
function GuessToastItem({ nick, color, correct, onDone }: { nick: string; color: string; correct: boolean; onDone: () => void }) {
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
        background: correct ? color : 'var(--color-paper)',
        border: '2.5px solid var(--color-ink)', borderRadius: 14, boxShadow: 'var(--shadow-hard)',
        animation: leaving
          ? 'impostor-flash-out 0.5s ease forwards'
          : 'impostor-flash-in 0.4s cubic-bezier(0.2,0,0.1,1) forwards',
      }}
    >
      <Avatar nick={nick} color={color} size={30} shadow={false} />
      <span style={{
        fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13.5, lineHeight: 1.25,
        color: correct ? 'var(--color-paper)' : 'var(--color-ink)',
      }}>
        {correct ? `${nick} descobriu quem é! 🎉` : `${nick} chutou e errou`}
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
  myColor,
}: {
  gameId: string
  roomCode: string
  sessionMode?: 'local' | 'online'
  isHost: boolean
  onAdvance: () => void
  loading: boolean
  myColor: string
}) {
  const [others, setOthers] = useState<OtherCharacter[]>([])
  const [note, setNote] = useState('')
  const noteLoaded = useRef(false)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  // Local (presencial): personagens começam ocultos, pra ninguém do lado ver
  // sua tela sem querer. Online (cada um na sua casa): já vem aberto.
  const [revealed, setRevealed] = useState(sessionMode === 'online')
  const [confirmEnd, setConfirmEnd] = useState(false)

  const [guessStatus, setGuessStatus] = useState<{ attempts: number; solved: boolean; solvedOrder: number | null; solvedCount: number } | null>(null)
  const [guessOpen, setGuessOpen] = useState(false)
  const [guessInput, setGuessInput] = useState('')
  const [guessLoading, setGuessLoading] = useState(false)
  const [guessWrong, setGuessWrong] = useState(false)
  const [lastAttempts, setLastAttempts] = useState(0)
  const [guessError, setGuessError] = useState<string | null>(null)

  // Toasts de tentativa de palpite (certo ou errado) — visíveis pra sala
  // inteira, pra desencorajar ficar chutando às escondidas até acertar.
  const [guessToasts, setGuessToasts] = useState<{ id: string; nick: string; color: string; correct: boolean }[]>([])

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
    setGuessToasts((prev) => [...prev, { id: toastId, nick: d.nick!, color: d.color ?? 'var(--color-ink)', correct: !!d.correct }])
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
      } else {
        setLastAttempts(data.attempts ?? 0)
        setGuessWrong(true)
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {guessToasts.length > 0 && (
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
              onDone={() => setGuessToasts((prev) => prev.filter((x) => x.id !== t.id))}
            />
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => setRevealed((v) => !v)}
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
          width: '100%', padding: '9px 0', borderRadius: 11, cursor: 'pointer',
          border: '2px dashed var(--color-ink-faint)', background: 'transparent', color: 'var(--color-ink-soft)',
          fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12.5,
        }}
      >
        {revealed ? <EyeOff size={14} /> : <Eye size={14} />}
        {revealed ? 'Ocultar personagens' : 'Mostrar personagens'}
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {others.map((o) => (
          <div key={o.playerId} style={{
            position: 'relative', background: o.solved && revealed ? o.color : 'var(--color-paper)', border: '2.5px solid var(--color-ink)',
            borderRadius: 16, boxShadow: 'var(--shadow-hard-sm)', padding: 10,
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, textAlign: 'center',
          }}>
            {o.solved && revealed && (
              <span style={{
                position: 'absolute', top: -8, left: -8, width: 26, height: 26, borderRadius: '50%',
                background: 'var(--color-paper)', border: '2.5px solid var(--color-ink)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1,
              }}>
                <Check size={14} color={o.color} strokeWidth={3} />
              </span>
            )}
            {revealed ? (
              <>
                <PhotoRect src={o.image} label={o.character} />
                <span style={{
                  fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 15.5,
                  color: o.solved ? 'var(--color-paper)' : 'var(--color-ink)', lineHeight: 1.15,
                }}>
                  {o.character}
                </span>
              </>
            ) : (
              <div style={{
                width: '100%', aspectRatio: '3 / 4', borderRadius: 12, border: '2.5px dashed var(--color-paper-3)',
                background: 'var(--color-paper-2)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <EyeOff size={22} color="var(--color-ink-faint)" />
              </div>
            )}
            <span style={{
              position: 'absolute', top: 7, right: 7, display: 'flex', alignItems: 'center', gap: 5,
              background: 'var(--color-paper)', border: '2px solid var(--color-ink)', borderRadius: 99,
              padding: '2px 8px 2px 2px', maxWidth: 'calc(100% - 14px)',
            }}>
              <Avatar nick={o.nick} color={o.color} size={22} shadow={false} />
              <span style={{
                fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 11, color: 'var(--color-ink)',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>
                {o.nick}
              </span>
            </span>
          </div>
        ))}
      </div>

      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 7 }}>
          <NotebookPen size={15} color="var(--color-ink-soft)" />
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12.5, color: 'var(--color-ink-soft)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Minhas anotações (só pra você)
          </span>
        </div>
        <textarea
          value={note}
          onChange={(e) => handleNoteChange(e.target.value)}
          placeholder="O que você já descobriu sobre o seu próprio personagem…"
          rows={2}
          maxLength={500}
          className="cml-input"
          style={{ width: '100%', resize: 'none', lineHeight: 1.4 }}
        />
      </div>

      {/* Acho que sei! — palpite privado, validado no servidor sem revelar nada pros outros */}
      {guessStatus?.solved ? (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px',
          background: myColor, border: '2.5px solid var(--color-ink)', borderRadius: 14, boxShadow: 'var(--shadow-hard-sm)',
        }}>
          <Trophy size={20} color="var(--color-paper)" />
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14.5, color: 'var(--color-paper)' }}>
            Você descobriu quem é! {guessStatus.solvedOrder ? `(${guessStatus.solvedOrder}º lugar)` : ''}
          </span>
        </div>
      ) : guessOpen ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 12, background: 'var(--color-paper-2)', border: '2px solid var(--color-paper-3)', borderRadius: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, color: 'var(--color-ink)' }}>Quem você acha que é?</span>
            <button type="button" onClick={() => { setGuessOpen(false); setGuessWrong(false) }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-ink-faint)', padding: 4 }}>
              <X size={16} />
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
          {guessWrong && (
            <span style={{ fontSize: 12, color: 'var(--color-tomato)', fontWeight: 700 }}>
              Não é isso. Tenta de novo! ({lastAttempts} tentativa{lastAttempts === 1 ? '' : 's'})
            </span>
          )}
          {guessError && (
            <span style={{ fontSize: 12, color: 'var(--color-tomato)', fontWeight: 700 }}>
              {guessError} — espera um instante e tenta de novo.
            </span>
          )}
          <Button variant="primary" fullWidth onClick={submitGuess} disabled={guessLoading || !guessInput.trim()}>
            Confirmar palpite
          </Button>
        </div>
      ) : (
        <Button variant="secondary" fullWidth onClick={() => setGuessOpen(true)}>
          <Sparkles size={16} /> Acho que sei quem eu sou!
        </Button>
      )}

      {isHost && (
        confirmEnd ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 12, background: 'var(--color-paper-2)', border: '2px dashed var(--color-tomato)', borderRadius: 14 }}>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: 'var(--color-ink-soft)', lineHeight: 1.4 }}>
              Isso revela os personagens de todo mundo agora, pra sempre. Tem certeza que a brincadeira acabou?
            </p>
            <Button variant="accent" size="lg" fullWidth onClick={onAdvance} disabled={loading}>
              <Flag size={17} /> Sim, encerrar e revelar
            </Button>
            <Button variant="ghost" size="sm" fullWidth onClick={() => setConfirmEnd(false)}>
              Cancelar
            </Button>
          </div>
        ) : (
          <Button variant="secondary" size="lg" fullWidth onClick={() => setConfirmEnd(true)}>
            <Flag size={17} /> Encerrar e revelar
          </Button>
        )
      )}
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
}: {
  characters: WhoAmICharacterReveal[]
  currentPlayerId: string
  isHost: boolean
  onReset: () => void
  loading: boolean
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ textAlign: 'center' }}>
        <Badge style={PLUM_BADGE}>Fim de jogo</Badge>
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 28, letterSpacing: '-0.03em', color: 'var(--color-ink)', margin: '10px 0 0' }}>
          Quem era quem
        </h2>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {[...characters].sort((a, b) => (a.solvedOrder ?? 99) - (b.solvedOrder ?? 99)).map((c) => {
          const isMe = c.playerId === currentPlayerId
          return (
            <div key={c.playerId} style={{ background: 'var(--color-paper)', border: '2.5px solid var(--color-ink)', borderRadius: 18, boxShadow: 'var(--shadow-hard)', overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, background: isMe ? 'var(--color-plum)' : 'var(--color-paper-2)' }}>
                <PhotoCircle src={c.image} label={c.character ?? c.nick} size={52} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 11.5, letterSpacing: '0.04em', textTransform: 'uppercase', color: isMe ? 'var(--color-paper)' : 'var(--color-ink-soft)', opacity: isMe ? 0.85 : 1 }}>
                    {c.nick}{isMe ? ' · você' : ''}
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 19, color: isMe ? 'var(--color-paper)' : 'var(--color-ink)' }}>
                    {c.character ?? '—'}
                  </div>
                </div>
                {c.solved && (
                  <span style={{
                    fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: c.points ? 21 : 13,
                    color: isMe ? 'var(--color-paper)' : 'var(--color-ink-soft)', whiteSpace: 'nowrap',
                  }}>
                    {c.points && c.solvedOrder ? `${MEDAL[c.solvedOrder - 1]} +${c.points}` : '✓ descobriu'}
                  </span>
                )}
              </div>
              <div style={{ padding: '11px 14px', display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <NotebookPen size={15} color="var(--color-ink-faint)" style={{ marginTop: 2, flexShrink: 0 }} />
                <span style={{ fontSize: 12.5, color: 'var(--color-ink-soft)', fontWeight: 500, fontStyle: 'italic', lineHeight: 1.4 }}>
                  {c.note.trim() || 'Não anotou nada dessa vez.'}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {isHost && (
        <Button variant="secondary" size="lg" fullWidth onClick={onReset} disabled={loading}>
          <Check size={17} /> Jogar de novo
        </Button>
      )}
    </div>
  )
}
