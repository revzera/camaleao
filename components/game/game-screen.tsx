'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  Clock,
  MessageCircle,
  RotateCcw,
  Vote,
  Play,
  VenetianMask,
  CircleCheckBig,
  TriangleAlert,
  LogOut,
  Heart,
  HelpCircle,
  Settings,
} from 'lucide-react'
import confetti from 'canvas-confetti'
import { useAblyEvent, useAblyPresenceSync } from '@/lib/realtime/client'
import { GameHeader } from '@/components/ui/game-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Avatar } from '@/components/ui/avatar'
import { SecretCard } from '@/components/ui/secret-card'
import { VoteOption } from '@/components/ui/vote-option'
import { Sheet } from '@/components/ui/sheet'
import { CopyButton } from '@/components/lobby/copy-button'

interface Player {
  id: string
  nick: string
  color: string
  isHost: boolean
  connected: boolean
}

interface Clue {
  playerId: string
  nick: string
  text: string
  order: number
}

interface Top10Answer {
  playerId: string
  nick: string
  text: string
  order: number
  challenged: boolean
  valid: boolean | null
}

interface GameState {
  id: string
  phase: string
  modeId: string
  turnOrder: string[]
  currentTurnPlayerId: string | null
  top10Title: string | null
  clues: Clue[]
  voteCount: number
  votedPlayerIds: string[]
  eligibleVoters: number
  votingExpiresAt: number | null
  livesByPlayer: Record<string, number> | null
  pendingAnswer: { playerId: string; text: string } | null
  answers: Top10Answer[]
  result: {
    winner: string
    impostorIds: string[]
    eliminatedId: string | null
    reason: string
    winnerPlayerIds?: string[]
    revealSecrets?: {
      civilian?: Record<string, unknown>
      impostor?: Record<string, unknown>
    }
    top10Reveal?: {
      title: string
      valueLabel: string | null
      targets: { rank: number; id: string; names: string[]; value: string | null }[]
      log: {
        playerId: string
        nick: string
        text: string
        matchedItem: string | null
        valid: boolean
        challengedBy: string | null
        order: number
      }[]
    }
  } | null
  players: Player[]
}

interface MyAssignment {
  role: 'civilian' | 'impostor'
  isDealer: boolean
  secret: Record<string, unknown>
}

interface Props {
  roomCode: string
  gameId: string
  initialState: GameState
  currentPlayerId: string
  isHost: boolean
  inviteUrl?: string
  _devAssignment?: MyAssignment
}

export function GameScreen({ roomCode, gameId, initialState, currentPlayerId, isHost, inviteUrl, _devAssignment }: Props) {
  const router = useRouter()
  const [game, setGame] = useState<GameState>(initialState)
  const [myAssignment, setMyAssignment] = useState<MyAssignment | null>(_devAssignment ?? null)
  const [clueInput, setClueInput] = useState('')
  const [guessInput, setGuessInput] = useState('')
  const [answerInput, setAnswerInput] = useState('')
  const [votedFor, setVotedFor] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [confirmEndMatch, setConfirmEndMatch] = useState(false)

  const refetch = useCallback(async () => {
    if (_devAssignment) return
    const res = await fetch(`/api/games/${gameId}`)
    if (res.ok) setGame(await res.json())
  }, [gameId, _devAssignment])

  useEffect(() => {
    if (_devAssignment) return
    let cancelled = false
    async function tryFetch(attempt = 1) {
      const r = await fetch(`/api/games/${gameId}/me`).catch(() => null)
      if (cancelled) return
      if (r?.ok) {
        const data = await r.json()
        if (data?.role) { setMyAssignment(data); return }
      }
      if (attempt < 5) setTimeout(() => tryFetch(attempt + 1), attempt * 600)
    }
    tryFetch()
    return () => { cancelled = true }
  }, [gameId, _devAssignment])

  useEffect(() => {
    if (_devAssignment) return
    if (game.phase !== 'voting') return
    fetch(`/api/games/${gameId}/my-vote`)
      .then((r) => r.json())
      .then((d) => d.targetId && setVotedFor(d.targetId))
      .catch(() => null)
  }, [gameId, game.phase, _devAssignment])

  useAblyEvent(`room:${roomCode}`, 'phase:changed', refetch)
  useAblyEvent(`room:${roomCode}`, 'turn:changed', refetch)
  useAblyEvent(`room:${roomCode}`, 'vote:cast', refetch)
  useAblyEvent(`room:${roomCode}`, 'answer:submitted', refetch)
  useAblyEvent(`room:${roomCode}`, 'answer:resolved', refetch)
  useAblyEvent(`room:${roomCode}`, 'player:left', refetch)
  useAblyEvent(`room:${roomCode}`, 'player:joined', refetch)
  useAblyEvent(`room:${roomCode}`, 'player:kicked', (msg) => {
    if (msg.data?.playerId === currentPlayerId) router.push('/')
  })
  useAblyEvent(`room:${roomCode}`, 'host:transferred', () => router.refresh())
  useAblyEvent(`room:${roomCode}`, 'game:reset-to-lobby', () => router.refresh())

  const myNick = game.players.find((p) => p.id === currentPlayerId)?.nick ?? ''

  const handleReconnect = useCallback(async () => {
    refetch()
    // Re-busca o próprio card caso o estado local tenha ficado stale
    if (!_devAssignment) {
      const r = await fetch(`/api/games/${gameId}/me`).catch(() => null)
      if (r?.ok) setMyAssignment(await r.json())
    }
  }, [gameId, refetch, _devAssignment])

  useAblyPresenceSync(
    `room:${roomCode}`,
    roomCode,
    currentPlayerId,
    myNick,
    !!_devAssignment,
    handleReconnect,
  )

  async function sendClue() {
    if (_devAssignment || !clueInput.trim()) return
    setLoading(true)
    await fetch(`/api/games/${gameId}/clue`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: clueInput.trim() }),
    })
    setClueInput('')
    setLoading(false)
    refetch()
  }

  async function sendVote(targetId: string) {
    if (_devAssignment) return
    setLoading(true)
    const res = await fetch(`/api/games/${gameId}/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetId }),
    })
    if (res.ok) setVotedFor(targetId)
    setLoading(false)
    refetch()
  }

  async function sendAnswer() {
    if (_devAssignment || !answerInput.trim()) return
    setLoading(true)
    await fetch(`/api/games/${gameId}/answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: answerInput.trim() }),
    })
    setAnswerInput('')
    setLoading(false)
    refetch()
  }

  async function sendChallenge() {
    if (_devAssignment) return
    setLoading(true)
    await fetch(`/api/games/${gameId}/challenge`, { method: 'POST' })
    setLoading(false)
    refetch()
  }

  async function sendGuess() {
    if (_devAssignment || !guessInput.trim()) return
    setLoading(true)
    await fetch(`/api/games/${gameId}/guess`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guess: guessInput.trim() }),
    })
    setLoading(false)
    refetch()
  }

  async function nextPhase() {
    if (_devAssignment) return
    setLoading(true)
    await fetch(`/api/games/${gameId}/next-phase`, { method: 'POST' })
    setLoading(false)
    refetch()
  }

  async function resetGame() {
    if (_devAssignment) return
    setLoading(true)
    await fetch(`/api/games/${gameId}/reset`, { method: 'POST' })
    setLoading(false)
    router.refresh()
  }

  async function skipTurn() {
    if (_devAssignment) return
    setLoading(true)
    await fetch(`/api/games/${gameId}/skip-turn`, { method: 'POST' })
    setLoading(false)
    refetch()
  }

  async function claimHost() {
    setLoading(true)
    await fetch(`/api/rooms/${roomCode}/transfer-host`, { method: 'POST' })
    setLoading(false)
    router.refresh()
  }

  async function leaveGame() {
    await fetch(`/api/rooms/${roomCode}/leave`, { method: 'POST' })
    router.push('/')
  }

  const isMyTurn = game.currentTurnPlayerId === currentPlayerId

  // alreadyClued verifica só a rodada atual (não o histórico total)
  const uniquePlayerCount = new Set(game.turnOrder).size || game.players.length
  const currentRoundStart = Math.floor(game.clues.length / uniquePlayerCount) * uniquePlayerCount
  const alreadyClued = game.clues.some(
    (c) => c.playerId === currentPlayerId && c.order >= currentRoundStart,
  )

  // Tab title + vibração quando é a vez do jogador
  useEffect(() => {
    if (isMyTurn && game.phase === 'clueGiving' && !alreadyClued) {
      document.title = '⚡ Sua vez! — Camaleão'
      try { navigator.vibrate([100, 50, 100]) } catch { /* sem suporte */ }
    } else {
      document.title = 'Camaleão'
    }
    return () => { document.title = 'Camaleão' }
  }, [isMyTurn, game.phase, alreadyClued])

  const hostPlayer = game.players.find((p) => p.isHost)
  const hostIsGoneRaw = !!(hostPlayer && !hostPlayer.connected && !isHost)

  // Debounce de 3s para evitar falso "Host desconectado" durante transições de fase.
  // O gate com hostIsGoneRaw abaixo já esconde o banner na hora quando o host
  // reconecta; o cleanup do efeito reresta o flag debounced pra próxima queda
  // voltar a esperar os 3s (em vez de disparar na hora por causa de um valor
  // "true" antigo que sobrou de uma desconexão anterior).
  const [hostGoneDebounced, setHostGoneDebounced] = useState(false)
  useEffect(() => {
    if (!hostIsGoneRaw) return
    const t = setTimeout(() => setHostGoneDebounced(true), 3000)
    return () => {
      clearTimeout(t)
      setHostGoneDebounced(false)
    }
  }, [hostIsGoneRaw])
  const hostIsGone = hostIsGoneRaw && hostGoneDebounced

  const phaseColors: Record<string, string> = {
    clueGiving:    'var(--color-marigold)',
    discussion:    'var(--color-indigo)',
    voting:        'var(--color-tomato)',
    impostorGuess: 'var(--color-tomato)',
    answering:     'var(--color-marigold)',
    reveal:
      game.result?.winner === 'civilian' || game.result?.winner === 'players'
        ? 'var(--color-teal)'
        : 'var(--color-tomato)',
  }

  const headerColor = phaseColors[game.phase] ?? 'var(--color-marigold)'

  return (
    <div
      style={{
        minHeight: '100dvh',
        background: 'var(--color-paper)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <GameHeader
        eyebrow={`${roomCode} · ${phaseLabel(game.phase)}`}
        title={phaseTitleShort(game.phase)}
        color={headerColor}
        action={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {inviteUrl && <CopyButton value={inviteUrl} label="Link" />}
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Opções"
              style={{
                width: 36, height: 36, borderRadius: 11, flexShrink: 0,
                border: '2.5px solid var(--color-ink)', background: 'var(--color-paper)',
                boxShadow: '2px 2px 0 var(--color-ink)',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <Settings size={17} />
            </button>
          </div>
        }
      />

      <div
        style={{
          flex: 1,
          padding: '16px var(--spacing-gutter) 28px',
          maxWidth: 440,
          width: '100%',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >

        {/* Host desconectado */}
        {hostIsGone && (
          <Card variant="gold" padding={12}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <TriangleAlert size={16} />
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-ink)' }}>
                  Host desconectado
                </span>
              </div>
              <Button variant="primary" size="sm" onClick={claimHost} disabled={loading}>
                Assumir
              </Button>
            </div>
          </Card>
        )}

        {/* top10-duvido: tema é público, não é segredo — mostra direto, sem "toque para ver" */}
        {game.modeId === 'top10-duvido' && game.top10Title && (
          <Card variant="gold" padding={14} style={{ textAlign: 'center' }}>
            <p style={{ margin: 0, fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-ink-soft)' }}>
              A lista é
            </p>
            <p style={{ margin: '4px 0 0', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 20, letterSpacing: '-0.02em', color: 'var(--color-ink)' }}>
              {game.top10Title}
            </p>
          </Card>
        )}

        {/* Card secreto — anel pulsante quando é minha vez */}
        {game.modeId !== 'top10-duvido' && myAssignment && (
          <div
            style={{
              borderRadius: 'var(--radius-card)',
              animation: isMyTurn && game.phase === 'clueGiving' && !alreadyClued
                ? 'turn-glow 1.2s ease-in-out infinite'
                : undefined,
            }}
          >
            <SecretCard
              role={myAssignment.role}
              modeId={game.modeId}
              secret={myAssignment.secret}
              compact={game.phase === 'clueGiving'}
              defaultRevealed={false}
            />
          </div>
        )}

        {/* ── Fase: clueGiving ── */}
        {game.phase === 'clueGiving' && (
          <PhaseClue
            game={game}
            currentPlayerId={currentPlayerId}
            isMyTurn={isMyTurn}
            alreadyClued={alreadyClued}
            clueInput={clueInput}
            setClueInput={setClueInput}
            onSend={sendClue}
            onSkip={skipTurn}
            loading={loading}
            isHost={isHost}
          />
        )}

        {/* ── Fase: discussion ── */}
        {game.phase === 'discussion' && (
          <PhaseDiscussion
            clues={game.clues}
            players={game.players}
            isHost={isHost}
            loading={loading}
            onNext={nextPhase}
          />
        )}

        {/* ── Fase: answering (top10-duvido) ── */}
        {game.phase === 'answering' && (
          <PhaseAnswering
            game={game}
            currentPlayerId={currentPlayerId}
            answerInput={answerInput}
            setAnswerInput={setAnswerInput}
            onSend={sendAnswer}
            onChallenge={sendChallenge}
            loading={loading}
          />
        )}

        {/* ── Fase: voting ── */}
        {game.phase === 'voting' && (
          <PhaseVoting
            game={game}
            currentPlayerId={currentPlayerId}
            votedFor={votedFor}
            loading={loading}
            onVote={sendVote}
            isHost={isHost}
            onForce={nextPhase}
          />
        )}

        {/* ── Fase: impostorGuess ── */}
        {game.phase === 'impostorGuess' && (
          <PhaseGuess
            isImpostor={myAssignment?.role === 'impostor'}
            guessInput={guessInput}
            setGuessInput={setGuessInput}
            onGuess={sendGuess}
            loading={loading}
          />
        )}

        {/* ── Fase: reveal ── */}
        {game.phase === 'reveal' && game.result && (
          <PhaseReveal
            result={game.result}
            players={game.players}
            clues={game.clues}
            modeId={game.modeId}
            isHost={isHost}
            onReset={resetGame}
            loading={loading}
          />
        )}

        {/* Sair da partida — sempre visível */}
        <div style={{ marginTop: 8 }}>
          <Button variant="ghost" size="sm" fullWidth onClick={leaveGame}>
            <LogOut size={15} /> Sair da partida
          </Button>
        </div>
      </div>

      {/* Opções — engrenagem no header */}
      <Sheet
        open={settingsOpen}
        onClose={() => { setSettingsOpen(false); setConfirmEndMatch(false) }}
        title="Opções"
        maxHeight="44%"
      >
        {isHost ? (
          confirmEndMatch ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: 'var(--color-ink-soft)', lineHeight: 1.4 }}>
                Isso encerra a partida pra todo mundo agora e volta a sala pro lobby. Tem certeza?
              </p>
              <Button variant="accent" size="lg" fullWidth onClick={resetGame} disabled={loading}>
                Sim, encerrar partida
              </Button>
              <Button variant="ghost" size="sm" fullWidth onClick={() => setConfirmEndMatch(false)}>
                Cancelar
              </Button>
            </div>
          ) : (
            <Button variant="secondary" size="lg" fullWidth onClick={() => setConfirmEndMatch(true)}>
              <RotateCcw size={17} /> Encerrar partida e voltar pro lobby
            </Button>
          )
        ) : (
          <p style={{ margin: 0, fontSize: 13.5, fontWeight: 600, color: 'var(--color-ink-faint)', textAlign: 'center' }}>
            Só o host pode encerrar a partida.
          </p>
        )}
      </Sheet>
    </div>
  )
}

// ── Sub-componentes de fase ────────────────────────────────────

function ClueRow({ clue, players }: { clue: Clue; players: Player[] }) {
  const player = players.find((p) => p.id === clue.playerId)
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 11,
        padding: '9px 0',
        borderBottom: '2px dashed var(--color-paper-3)',
      }}
    >
      {player && (
        <Avatar nick={player.nick} color={player.color} size={30} shadow={false} />
      )}
      <span
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 700,
          fontSize: 13,
          color: 'var(--color-ink-soft)',
          width: 56,
          flexShrink: 0,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {clue.nick}
      </span>
      <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-ink)' }}>
        {clue.text || <em style={{ color: 'var(--color-ink-faint)' }}>pulou</em>}
      </span>
    </div>
  )
}

function ClueList({ clues, players }: { clues: Clue[]; players: Player[] }) {
  if (clues.length === 0) return null
  return (
    <div>
      <div style={{ marginBottom: 6 }}>
        <Badge tone="neutral">Dicas até agora</Badge>
      </div>
      {clues.map((c) => (
        <ClueRow key={`${c.playerId}-${c.order}`} clue={c} players={players} />
      ))}
    </div>
  )
}

function TurnReel({ game }: { game: GameState }) {
  // Jogadores únicos na ordem da primeira rodada (sem duplicatas)
  const seen = new Set<string>()
  const uniqueOrdered = game.turnOrder
    .map((id) => game.players.find((p) => p.id === id))
    .filter((p): p is Player => !!p && !seen.has(p.id) && !!(seen.add(p.id)))

  const uniqueCount = uniqueOrdered.length || game.players.length
  const totalRounds = game.turnOrder.length / uniqueCount
  const currentRound = Math.floor(game.clues.length / uniqueCount) + 1
  const currentRoundStart = (currentRound - 1) * uniqueCount

  // IDs que já deram dica nesta rodada
  const cluedThisRound = new Set(
    game.clues.filter((c) => c.order >= currentRoundStart).map((c) => c.playerId),
  )

  const currentPlayer = game.players.find((p) => p.id === game.currentTurnPlayerId)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      {totalRounds > 1 && (
        <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: 'var(--color-ink-soft)', fontFamily: 'var(--font-display)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
          Rodada {currentRound} de {totalRounds}
        </p>
      )}
      <div
        style={{
          display: 'flex',
          gap: 8,
          overflowX: 'auto',
          padding: '4px 0 2px',
          width: '100%',
          justifyContent: uniqueOrdered.length <= 6 ? 'center' : 'flex-start',
        }}
      >
        {uniqueOrdered.map((p) => {
          const isCurrent = p.id === game.currentTurnPlayerId
          const hasClued = cluedThisRound.has(p.id)
          return (
            <div
              key={p.id}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
                flexShrink: 0,
                opacity: hasClued && !isCurrent ? 0.4 : 1,
                transition: 'opacity 0.2s',
              }}
            >
              <div
                style={{
                  borderRadius: '50%',
                  border: isCurrent ? '3px solid var(--color-ink)' : '2px solid transparent',
                  boxShadow: isCurrent ? '0 0 0 2px var(--color-marigold)' : 'none',
                  transform: isCurrent ? 'scale(1.15)' : 'none',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                }}
              >
                <Avatar nick={p.nick} color={p.color} size={38} shadow={false} />
              </div>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: isCurrent ? 700 : 600,
                  color: isCurrent ? 'var(--color-ink)' : 'var(--color-ink-soft)',
                  maxWidth: 44,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  fontFamily: 'var(--font-display)',
                }}
              >
                {p.nick}
              </span>
            </div>
          )
        })}
      </div>
      {currentPlayer && (
        <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-ink-soft)', margin: 0, fontFamily: 'var(--font-display)' }}>
          Vez de <span style={{ color: 'var(--color-ink)' }}>{currentPlayer.nick}</span>
        </p>
      )}
    </div>
  )
}

function PhaseClue({
  game,
  currentPlayerId,
  isMyTurn,
  alreadyClued,
  clueInput,
  setClueInput,
  onSend,
  onSkip,
  loading,
  isHost,
}: {
  game: GameState
  currentPlayerId: string
  isMyTurn: boolean
  alreadyClued: boolean
  clueInput: string
  setClueInput: (v: string) => void
  onSend: () => void
  onSkip: () => void
  loading: boolean
  isHost: boolean
}) {
  const turnNick = game.players.find((p) => p.id === game.currentTurnPlayerId)?.nick ?? ''

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Badge tone="gold">Fase · Dicas</Badge>
      </div>

      <TurnReel game={game} />

      {isMyTurn && !alreadyClued ? (
        <div>
          <div style={{ marginBottom: 10 }}>
            <Badge tone="success">Sua vez!</Badge>
          </div>
          <div style={{ display: 'flex', gap: 9 }}>
            <Input
              value={clueInput}
              onChange={(e) => setClueInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onSend()}
              placeholder="Sua dica..."
              maxLength={50}
              style={{ flex: 1 }}
              autoFocus
            />
            <Button variant="primary" size="md" onClick={onSend} disabled={loading || !clueInput.trim()}>
              Enviar
            </Button>
          </div>
        </div>
      ) : (
        <Card variant="sunken" padding={13}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, justifyContent: 'center' }}>
            <Clock size={16} color="var(--color-ink-soft)" />
            <span style={{ fontWeight: 600, color: 'var(--color-ink-soft)', fontSize: 14 }}>
              {alreadyClued ? 'Dica enviada!' : `Esperando ${turnNick} dar a dica`}
            </span>
          </div>
        </Card>
      )}

      <ClueList clues={game.clues} players={game.players} />

      {isHost && game.currentTurnPlayerId && !isMyTurn && (
        <Button variant="ghost" size="sm" fullWidth onClick={onSkip} disabled={loading}>
          Pular quem está AFK
        </Button>
      )}
    </div>
  )
}

function PhaseDiscussion({
  clues,
  players,
  isHost,
  loading,
  onNext,
}: {
  clues: Clue[]
  players: Player[]
  isHost: boolean
  loading: boolean
  onNext: () => void
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <Badge tone="gold">Fase · Discussão</Badge>
      </div>
      <div style={{ textAlign: 'center', padding: '12px 0' }}>
        <div
          style={{
            display: 'inline-flex',
            width: 64,
            height: 64,
            borderRadius: 18,
            border: '2.5px solid var(--color-ink)',
            background: 'var(--color-indigo)',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-hard)',
            transform: 'rotate(-5deg)',
          }}
        >
          <MessageCircle size={30} color="var(--color-paper)" />
        </div>
        <h2
          style={{
            margin: '18px 0 0',
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: 32,
            letterSpacing: '-0.03em',
            color: 'var(--color-ink)',
            lineHeight: 1,
          }}
        >
          Falem alto!
        </h2>
        <p
          style={{
            margin: '12px auto 0',
            maxWidth: 290,
            fontSize: 15.5,
            fontWeight: 500,
            lineHeight: 1.42,
            color: 'var(--color-ink-soft)',
          }}
        >
          Debatam as dicas em voz alta e tentem farejar o impostor. Quando der, o host abre a votação.
        </p>
      </div>

      {clues.length > 0 && (
        <Card variant="sunken" padding={16}>
          <div style={{ marginBottom: 6 }}>
            <Badge tone="gold">As dicas</Badge>
          </div>
          {clues.map((c) => (
            <ClueRow key={`${c.playerId}-${c.order}`} clue={c} players={players} />
          ))}
        </Card>
      )}

      {isHost && (
        <Button variant="accent" size="lg" fullWidth onClick={onNext} disabled={loading}>
          Abrir votação <Vote size={19} />
        </Button>
      )}
    </div>
  )
}

function PhaseVoting({
  game,
  currentPlayerId,
  votedFor,
  loading,
  onVote,
  isHost,
  onForce,
}: {
  game: GameState
  currentPlayerId: string
  votedFor: string | null
  loading: boolean
  onVote: (id: string) => void
  isHost: boolean
  onForce: () => void
}) {
  const TOTAL_SECS = 30
  const CLOSE_SECS = 5

  const getSecsLeft = useCallback(() => {
    if (!game.votingExpiresAt) return TOTAL_SECS
    return Math.max(0, Math.ceil((game.votingExpiresAt - Date.now()) / 1000))
  }, [game.votingExpiresAt])

  const [timeLeft, setTimeLeft] = useState(getSecsLeft)
  const [closeCountdown, setCloseCountdown] = useState(CLOSE_SECS)
  const closeStarted = useRef(false)
  const closeCalledRef = useRef(false)
  const closeIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const onForceRef = useRef(onForce)
  useEffect(() => { onForceRef.current = onForce }, [onForce])

  const total = game.eligibleVoters
  const count = game.voteCount
  const votedSet = new Set(game.votedPlayerIds)
  const allVoted = count >= total
  const timerDone = timeLeft <= 0
  const shouldClose = allVoted || timerDone
  const urgent = !shouldClose && timeLeft <= 10

  // Main countdown
  useEffect(() => {
    if (shouldClose) return
    const id = setInterval(() => setTimeLeft(getSecsLeft()), 500)
    return () => clearInterval(id)
  }, [shouldClose, getSecsLeft])

  // Close countdown — starts once
  useEffect(() => {
    if (!shouldClose || closeStarted.current) return
    closeStarted.current = true
    let count = CLOSE_SECS
    setCloseCountdown(count)
    closeIntervalRef.current = setInterval(() => {
      count -= 1
      setCloseCountdown(count)
      if (count <= 0) {
        if (closeIntervalRef.current) clearInterval(closeIntervalRef.current)
        if (isHost && !closeCalledRef.current) {
          closeCalledRef.current = true
          onForceRef.current()
        }
      }
    }, 1000)
  }, [shouldClose, isHost])

  useEffect(() => () => {
    if (closeIntervalRef.current) clearInterval(closeIntervalRef.current)
  }, [])

  const timerPct = shouldClose
    ? (closeCountdown / CLOSE_SECS) * 100
    : (timeLeft / TOTAL_SECS) * 100

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* Header */}
      <div style={{ textAlign: 'center' }}>
        <Badge tone="impostor">Votação</Badge>
        <h2
          style={{
            margin: '12px 0 0',
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: 32,
            letterSpacing: '-0.03em',
            color: 'var(--color-ink)',
          }}
        >
          Quem é o impostor?
        </h2>
      </div>

      {/* Timer bar */}
      <div>
        <div style={{ height: 6, background: 'var(--color-paper-3)', borderRadius: 99, overflow: 'hidden', border: '1.5px solid var(--color-ink)' }}>
          <div style={{
            height: '100%',
            width: `${timerPct}%`,
            background: shouldClose ? 'var(--color-tomato)' : urgent ? 'var(--color-tomato)' : 'var(--color-marigold)',
            transition: 'width 0.5s linear, background 0.3s',
            borderRadius: 99,
          }} />
        </div>
        <p style={{
          margin: '6px 0 0',
          textAlign: 'center',
          fontSize: 13,
          fontWeight: 700,
          color: shouldClose ? 'var(--color-tomato)' : urgent ? 'var(--color-tomato)' : 'var(--color-ink-soft)',
          fontFamily: 'var(--font-display)',
        }}>
          {shouldClose
            ? `Encerrando em ${closeCountdown}s…`
            : `${timeLeft}s restantes`}
        </p>
      </div>

      {/* Vote progress dots */}
      <div style={{ display: 'flex', gap: 5, justifyContent: 'center', flexWrap: 'wrap' }}>
        {game.players.slice(0, total).map((p) => {
          const hasVoted = votedSet.has(p.id)
          return (
            <span
              key={p.id}
              title={hasVoted ? p.nick : undefined}
              style={{
                width: 26, height: 12, borderRadius: 4,
                border: '2px solid var(--color-ink)',
                background: hasVoted ? p.color : 'var(--color-paper)',
                display: 'inline-block',
                transition: 'background 0.25s',
              }}
            />
          )
        })}
      </div>
      <p style={{ margin: '-8px 0 0', textAlign: 'center', fontSize: 12, fontWeight: 600, color: 'var(--color-ink-soft)' }}>
        {count} de {total} votaram
      </p>

      {/* Vote grid — always visible */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {game.players
          .filter((p) => p.id !== currentPlayerId)
          .map((p, i) => (
            <VoteOption
              key={p.id}
              nick={p.nick}
              color={p.color}
              selected={votedFor === p.id}
              dimmed={!!votedFor && votedFor !== p.id}
              onSelect={() => !shouldClose && onVote(p.id)}
              tilt={i % 2 ? 4 : -4}
              disabled={loading || shouldClose}
            />
          ))}
      </div>

      {shouldClose && (
        <p style={{ textAlign: 'center', fontSize: 13, fontWeight: 600, color: 'var(--color-ink-soft)', margin: 0 }}>
          {allVoted ? 'Todos votaram!' : 'Tempo esgotado!'} Mudanças encerradas.
        </p>
      )}
    </div>
  )
}

function LivesRow({ game, currentPlayerId }: { game: GameState; currentPlayerId: string }) {
  const lives = game.livesByPlayer ?? {}
  const ids = Object.keys(lives)
  return (
    <div style={{ display: 'flex', gap: 10, overflowX: 'auto', padding: '2px 0', justifyContent: ids.length <= 6 ? 'center' : 'flex-start' }}>
      {ids.map((id) => {
        const p = game.players.find((pl) => pl.id === id)
        if (!p) return null
        const isCurrent = id === game.currentTurnPlayerId
        const eliminated = (lives[id] ?? 0) <= 0
        return (
          <div
            key={id}
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flexShrink: 0,
              opacity: eliminated ? 0.35 : 1,
            }}
          >
            <div
              style={{
                borderRadius: '50%',
                border: isCurrent ? '3px solid var(--color-ink)' : '2px solid transparent',
                boxShadow: isCurrent ? '0 0 0 2px var(--color-marigold)' : 'none',
                transform: isCurrent ? 'scale(1.12)' : 'none',
                transition: 'transform 0.2s, box-shadow 0.2s',
              }}
            >
              <Avatar nick={p.nick} color={p.color} size={38} shadow={false} />
            </div>
            <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--color-ink-soft)', fontFamily: 'var(--font-display)', maxWidth: 46, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {p.nick}{id === currentPlayerId ? '*' : ''}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              {Array.from({ length: Math.max(0, lives[id] ?? 0) }).map((_, i) => (
                <Heart key={i} size={10} fill="var(--color-tomato)" color="var(--color-tomato)" />
              ))}
              {eliminated && <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--color-ink-faint)' }}>fora</span>}
            </span>
          </div>
        )
      })}
    </div>
  )
}

function PhaseAnswering({
  game,
  currentPlayerId,
  answerInput,
  setAnswerInput,
  onSend,
  onChallenge,
  loading,
}: {
  game: GameState
  currentPlayerId: string
  answerInput: string
  setAnswerInput: (v: string) => void
  onSend: () => void
  onChallenge: () => void
  loading: boolean
}) {
  const pending = game.pendingAnswer
  const isMyTurn = game.currentTurnPlayerId === currentPlayerId
  const answererNick = game.players.find((p) => p.id === game.currentTurnPlayerId)?.nick ?? ''

  // Sem prazo: o botão de duvidar fica sempre ativo enquanto houver uma
  // resposta pendente — some só quando o próximo jogador responder.
  const canChallenge = !!pending && pending.playerId !== currentPlayerId && (game.livesByPlayer?.[currentPlayerId] ?? 0) > 0

  const recentAnswers = [...game.answers].reverse().slice(0, 6)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ textAlign: 'center' }}>
        <Badge tone="gold">Fase · Respostas</Badge>
      </div>

      <LivesRow game={game} currentPlayerId={currentPlayerId} />

      {/* Resposta pendente — sempre duvidável, sem prazo, até a próxima resposta */}
      {pending && (
        <Card variant="sunken" padding={16}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Avatar
              nick={game.players.find((p) => p.id === pending.playerId)?.nick ?? ''}
              color={game.players.find((p) => p.id === pending.playerId)?.color ?? '#999'}
              size={44}
              shadow={false}
            />
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: 'var(--color-ink-soft)' }}>
                {game.players.find((p) => p.id === pending.playerId)?.nick} disse
              </p>
              <p style={{ margin: '2px 0 0', fontSize: 19, fontWeight: 800, color: 'var(--color-ink)', fontFamily: 'var(--font-display)' }}>
                {pending.text}
              </p>
            </div>
          </div>

          <Button
            variant="accent"
            size="lg"
            fullWidth
            style={{ marginTop: 14 }}
            onClick={onChallenge}
            disabled={loading || !canChallenge}
          >
            <HelpCircle size={18} /> Duvido!
          </Button>
        </Card>
      )}

      {/* Vez de responder — independente de haver ou não uma pendente acima */}
      {isMyTurn ? (
        <div>
          <div style={{ marginBottom: 10, textAlign: 'center' }}>
            <Badge tone="success">Sua vez!</Badge>
          </div>
          <div style={{ display: 'flex', gap: 9 }}>
            <Input
              value={answerInput}
              onChange={(e) => setAnswerInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onSend()}
              placeholder="Diga um item da lista..."
              maxLength={60}
              style={{ flex: 1 }}
              autoFocus
            />
            <Button variant="primary" size="md" onClick={onSend} disabled={loading || !answerInput.trim()}>
              Enviar
            </Button>
          </div>
        </div>
      ) : (
        <Card variant="sunken" padding={13}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, justifyContent: 'center' }}>
            <Clock size={16} color="var(--color-ink-soft)" />
            <span style={{ fontWeight: 600, color: 'var(--color-ink-soft)', fontSize: 14 }}>
              Esperando {answererNick}
            </span>
          </div>
        </Card>
      )}

      {recentAnswers.length > 0 && (
        <div>
          <div style={{ marginBottom: 6 }}>
            <Badge tone="neutral">Respostas recentes</Badge>
          </div>
          {recentAnswers.map((a) => (
            <div
              key={`${a.playerId}-${a.order}`}
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 0', borderBottom: '2px dashed var(--color-paper-3)' }}
            >
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12.5, color: 'var(--color-ink-soft)', width: 64, flexShrink: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {a.nick}
              </span>
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-ink)', flex: 1 }}>{a.text}</span>
              {a.challenged ? (
                <Badge tone={a.valid ? 'success' : 'impostor'}>{a.valid ? 'verdade' : 'blefe'}</Badge>
              ) : (
                <Badge tone="neutral">aceito</Badge>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function PhaseGuess({
  isImpostor,
  guessInput,
  setGuessInput,
  onGuess,
  loading,
}: {
  isImpostor: boolean
  guessInput: string
  setGuessInput: (v: string) => void
  onGuess: () => void
  loading: boolean
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 0 }}>
      <div
        style={{
          display: 'inline-flex',
          width: 68,
          height: 68,
          borderRadius: 20,
          border: '2.5px solid var(--color-ink)',
          background: 'var(--color-tomato)',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: 'var(--shadow-hard)',
          transform: 'rotate(-6deg)',
          marginBottom: 18,
        }}
      >
        <VenetianMask size={32} color="var(--color-paper)" />
      </div>
      <Badge tone="impostor">Última chance</Badge>
      {isImpostor ? (
        <>
          <h2
            style={{
              margin: '12px 0 0',
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: 30,
              letterSpacing: '-0.03em',
              color: 'var(--color-ink)',
            }}
          >
            Você foi pego.
          </h2>
          <p
            style={{
              margin: '10px auto 22px',
              maxWidth: 280,
              fontSize: 15.5,
              fontWeight: 500,
              lineHeight: 1.42,
              color: 'var(--color-ink-soft)',
            }}
          >
            Mas dá pra virar: adivinhe a palavra secreta e você ganha.
          </p>
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Input
              value={guessInput}
              onChange={(e) => setGuessInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onGuess()}
              placeholder="Qual era a palavra?"
              maxLength={100}
              align="center"
              autoFocus
            />
            <Button
              variant="accent"
              size="lg"
              fullWidth
              onClick={onGuess}
              disabled={loading || !guessInput.trim()}
            >
              Palpitar
            </Button>
          </div>
        </>
      ) : (
        <>
          <h2
            style={{
              margin: '12px 0 0',
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: 28,
              letterSpacing: '-0.03em',
              color: 'var(--color-ink)',
            }}
          >
            O impostor foi pego
          </h2>
          <p
            style={{
              margin: '10px auto 0',
              maxWidth: 280,
              fontSize: 15.5,
              fontWeight: 500,
              lineHeight: 1.42,
              color: 'var(--color-ink-soft)',
            }}
          >
            Ele está tentando adivinhar a palavra. Se acertar, vira o jogo...
          </p>
          <div
            style={{
              marginTop: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              color: 'var(--color-ink-soft)',
              fontWeight: 600,
              fontSize: 14,
            }}
          >
            <Clock size={15} /> Aguardando o palpite
          </div>
        </>
      )}
    </div>
  )
}

function PhaseReveal(props: {
  result: NonNullable<GameState['result']>
  players: Player[]
  clues: Clue[]
  modeId: string
  isHost: boolean
  onReset: () => void
  loading: boolean
}) {
  if (props.modeId === 'top10-duvido') {
    return (
      <Top10RevealView
        result={props.result}
        players={props.players}
        isHost={props.isHost}
        onReset={props.onReset}
        loading={props.loading}
      />
    )
  }
  return <ImpostorRevealView {...props} />
}

function ImpostorRevealView({
  result,
  players,
  clues,
  modeId,
  isHost,
  onReset,
  loading,
}: {
  result: NonNullable<GameState['result']>
  players: Player[]
  clues: Clue[]
  modeId: string
  isHost: boolean
  onReset: () => void
  loading: boolean
}) {
  const civ = result.winner === 'civilian'
  const impostorPlayer = result.impostorIds.length > 0
    ? players.find((p) => p.id === result.impostorIds[0])
    : null
  const impostorNicks = result.impostorIds
    .map((id) => players.find((p) => p.id === id)?.nick ?? id)
    .join(', ')

  const civilianSecret = result.revealSecrets?.civilian as Record<string, unknown> | undefined
  const impostorSecret = result.revealSecrets?.impostor as Record<string, unknown> | undefined

  // Confetti on reveal
  useEffect(() => {
    const burst = (opts: Parameters<typeof confetti>[0]) =>
      confetti({ disableForReducedMotion: true, ...opts })

    if (civ) {
      burst({ particleCount: 90, spread: 65, origin: { y: 0.55 }, colors: ['#1E8F76', '#F4B53F', '#F6EDDC', '#3A47A6'] })
      setTimeout(() => {
        burst({ particleCount: 45, angle: 60,  spread: 52, origin: { x: 0 }, colors: ['#1E8F76', '#F4B53F'] })
        burst({ particleCount: 45, angle: 120, spread: 52, origin: { x: 1 }, colors: ['#1E8F76', '#F4B53F'] })
      }, 280)
    } else {
      burst({ particleCount: 60, spread: 55, origin: { y: 0.55 }, colors: ['#E14B33', '#7A4FB5', '#C0418A', '#211B14'] })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Verdict card */}
      <Card
        variant={civ ? 'teal' : 'accent'}
        shadow="lg"
        padding={24}
        style={{ textAlign: 'center', animation: 'reveal-pop 0.44s cubic-bezier(0.2,0,0.1,1) both' }}
      >
        <div
          style={{
            display: 'inline-flex',
            width: 54,
            height: 54,
            borderRadius: 16,
            border: '2.5px solid var(--color-ink)',
            background: 'var(--color-paper)',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-hard-sm)',
          }}
        >
          {civ
            ? <CircleCheckBig size={26} color="var(--color-ink)" />
            : <VenetianMask size={26} color="var(--color-ink)" />}
        </div>
        <h1
          style={{
            margin: '14px 0 0',
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: 36,
            letterSpacing: '-0.035em',
            lineHeight: 0.98,
            color: 'var(--color-paper)',
          }}
        >
          {civ ? 'Civis venceram!' : 'Impostor venceu!'}
        </h1>
        <p
          style={{
            margin: '10px auto 0',
            maxWidth: 280,
            fontSize: 14.5,
            fontWeight: 600,
            lineHeight: 1.4,
            color: 'var(--color-paper)',
            opacity: 0.9,
          }}
        >
          {result.reason}
        </p>
      </Card>

      {/* Impostor reveal */}
      <Card padding={14} style={{ display: 'flex', alignItems: 'center', gap: 14, animation: 'reveal-pop 0.44s 0.13s cubic-bezier(0.2,0,0.1,1) both' }}>
        {impostorPlayer && (
          <Avatar nick={impostorPlayer.nick} color={impostorPlayer.color} size={52} tilt={-5} />
        )}
        <div>
          <Badge tone="impostor">O impostor era</Badge>
          <p
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: 22,
              letterSpacing: '-0.02em',
              color: 'var(--color-ink)',
              margin: '4px 0 0',
            }}
          >
            {impostorNicks}
          </p>
        </div>
      </Card>

      {/* Secrets */}
      {modeId === 'word-hint' && civilianSecret && (
        <div>
          <div style={{ marginBottom: 10 }}>
            <Badge tone="neutral">Os segredos</Badge>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <Card variant="gold" padding={14} style={{ flex: 1, textAlign: 'center' }}>
              <p
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: 'var(--color-ink)',
                  opacity: 0.7,
                  margin: 0,
                }}
              >
                Palavra (civis)
              </p>
              <p
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: 18,
                  letterSpacing: '-0.02em',
                  color: 'var(--color-ink)',
                  margin: '6px 0 0',
                  lineHeight: 1.1,
                }}
              >
                {String(civilianSecret.word ?? '')}
              </p>
            </Card>
            {impostorSecret && (
              <Card variant="accent" padding={14} style={{ flex: 1, textAlign: 'center' }}>
                <p
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 10.5,
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: 'var(--color-paper)',
                    opacity: 0.85,
                    margin: 0,
                  }}
                >
                  Dica (impostor)
                </p>
                <p
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 800,
                    fontSize: 18,
                    letterSpacing: '-0.02em',
                    color: 'var(--color-paper)',
                    margin: '6px 0 0',
                    lineHeight: 1.1,
                  }}
                >
                  {String(impostorSecret.hint ?? '')}
                </p>
              </Card>
            )}
          </div>
        </div>
      )}

      {modeId === 'hidden-name' && civilianSecret && impostorSecret && (
        <div>
          <div style={{ marginBottom: 10 }}>
            <Badge tone="neutral">Os segredos</Badge>
          </div>
          {!!civilianSecret.theme && (
            <p style={{ fontSize: 12, color: 'var(--color-ink-soft)', margin: '0 0 8px', fontWeight: 600 }}>
              Tema: {String(civilianSecret.theme)}
            </p>
          )}
          <div style={{ display: 'flex', gap: 12 }}>
            <Card variant="gold" padding={14} style={{ flex: 1, textAlign: 'center' }}>
              <p
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: 'var(--color-ink)',
                  opacity: 0.7,
                  margin: 0,
                }}
              >
                Civis tinham
              </p>
              <p
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: 18,
                  letterSpacing: '-0.02em',
                  color: 'var(--color-ink)',
                  margin: '6px 0 0',
                  lineHeight: 1.1,
                }}
              >
                {String(civilianSecret.name ?? '')}
              </p>
            </Card>
            <Card variant="accent" padding={14} style={{ flex: 1, textAlign: 'center' }}>
              <p
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: 'var(--color-paper)',
                  opacity: 0.85,
                  margin: 0,
                }}
              >
                Impostor tinha
              </p>
              <p
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: 18,
                  letterSpacing: '-0.02em',
                  color: 'var(--color-paper)',
                  margin: '6px 0 0',
                  lineHeight: 1.1,
                }}
              >
                {String(impostorSecret.name ?? '')}
              </p>
            </Card>
          </div>
        </div>
      )}

      {/* Clue recap */}
      {clues.length > 0 && (
        <ClueList clues={clues} players={players} />
      )}

      {isHost && (
        <Button variant="primary" size="lg" fullWidth onClick={onReset} disabled={loading}>
          <RotateCcw size={18} /> Jogar de novo
        </Button>
      )}
    </div>
  )
}

function Top10RevealView({
  result,
  players,
  isHost,
  onReset,
  loading,
}: {
  result: NonNullable<GameState['result']>
  players: Player[]
  isHost: boolean
  onReset: () => void
  loading: boolean
}) {
  const winnerId = result.winnerPlayerIds?.[0]
  const winner = winnerId ? players.find((p) => p.id === winnerId) : null
  const reveal = result.top10Reveal

  useEffect(() => {
    confetti({
      disableForReducedMotion: true,
      particleCount: 90, spread: 65, origin: { y: 0.55 },
      colors: ['#1E8F76', '#F4B53F', '#F6EDDC', '#3A47A6'],
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Verdict card */}
      <Card
        variant="teal"
        shadow="lg"
        padding={24}
        style={{ textAlign: 'center', animation: 'reveal-pop 0.44s cubic-bezier(0.2,0,0.1,1) both' }}
      >
        {winner && (
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
            <Avatar nick={winner.nick} color={winner.color} size={56} tilt={-4} />
          </div>
        )}
        <h1
          style={{
            margin: 0,
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: 32,
            letterSpacing: '-0.035em',
            lineHeight: 1.02,
            color: 'var(--color-paper)',
          }}
        >
          {winner ? `${winner.nick} venceu!` : 'Empate!'}
        </h1>
        <p style={{ margin: '10px auto 0', maxWidth: 280, fontSize: 14.5, fontWeight: 600, lineHeight: 1.4, color: 'var(--color-paper)', opacity: 0.9 }}>
          {result.reason}
        </p>
      </Card>

      {/* Lista secreta revelada — em ordem, do top 1 ao top 10, com o valor de cada item */}
      {reveal && (
        <Card padding={16} style={{ animation: 'reveal-pop 0.44s 0.13s cubic-bezier(0.2,0,0.1,1) both' }}>
          <Badge tone="neutral">A lista era: {reveal.title}</Badge>
          <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
            {[...reveal.targets].sort((a, b) => a.rank - b.rank).map((t) => {
              const foundBy = reveal.log.find((a) => a.matchedItem === t.id && a.valid)
              const foundNick = foundBy ? players.find((p) => p.id === foundBy.playerId)?.nick : null
              return (
                <div
                  key={t.id}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '8px 10px', borderRadius: 12,
                    border: '2px solid var(--color-ink)',
                    background: foundNick ? 'var(--color-teal)' : 'var(--color-paper-2)',
                    color: foundNick ? 'var(--color-paper)' : 'var(--color-ink)',
                  }}
                >
                  <span style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    width: 24, height: 24, borderRadius: '50%', flexShrink: 0,
                    fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 12,
                    background: 'var(--color-paper)', color: 'var(--color-ink)',
                    border: '2px solid var(--color-ink)',
                  }}>
                    {t.rank}
                  </span>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14.5, flex: 1 }}>
                    {t.names[0]}
                  </span>
                  {t.value && (
                    <span style={{ fontSize: 12.5, fontWeight: 700, opacity: 0.85, whiteSpace: 'nowrap' }}>
                      {t.value}
                    </span>
                  )}
                  {foundNick && (
                    <span style={{ fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap' }}>
                      — {foundNick}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
          {reveal.valueLabel && (
            <p style={{ margin: '8px 2px 0', fontSize: 11, fontWeight: 600, color: 'var(--color-ink-faint)' }}>
              Valor: {reveal.valueLabel}
            </p>
          )}
        </Card>
      )}

      {/* Log completo */}
      {reveal && reveal.log.length > 0 && (
        <Card variant="sunken" padding={14}>
          <Badge tone="neutral">Quem disse o quê</Badge>
          <div style={{ marginTop: 8 }}>
            {reveal.log.map((a) => {
              const nick = players.find((p) => p.id === a.playerId)?.nick ?? ''
              const challenger = a.challengedBy ? players.find((p) => p.id === a.challengedBy)?.nick : null
              return (
                <div key={`${a.playerId}-${a.order}`} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 0', borderBottom: '2px dashed var(--color-paper-3)' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12.5, color: 'var(--color-ink-soft)', width: 64, flexShrink: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {nick}
                  </span>
                  <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-ink)', flex: 1 }}>{a.text}</span>
                  <Badge tone={a.valid ? 'success' : 'impostor'}>{a.valid ? 'verdade' : 'blefe'}</Badge>
                  {challenger && (
                    <span style={{ fontSize: 11, color: 'var(--color-ink-faint)', fontWeight: 600 }}>duvidado por {challenger}</span>
                  )}
                </div>
              )
            })}
          </div>
        </Card>
      )}

      {isHost && (
        <Button variant="primary" size="lg" fullWidth onClick={onReset} disabled={loading}>
          <RotateCcw size={18} /> Jogar de novo
        </Button>
      )}
    </div>
  )
}

// ── Helpers ───────────────────────────────────────────────────

function phaseLabel(phase: string): string {
  const labels: Record<string, string> = {
    clueGiving:    'Dicas',
    discussion:    'Discussão',
    voting:        'Votação',
    impostorGuess: 'Palpite',
    answering:     'Respostas',
    reveal:        'Resultado',
  }
  return labels[phase] ?? phase
}

function phaseTitleShort(phase: string): string {
  const labels: Record<string, string> = {
    clueGiving:    'Fase de dicas',
    discussion:    'Discussão',
    voting:        'Votação',
    impostorGuess: 'Última chance',
    answering:     'Top 10 & Duvido',
    reveal:        'Resultado',
  }
  return labels[phase] ?? phase
}
