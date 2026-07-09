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
  Eye,
  EyeOff,
  Crown,
  Info,
  Lightbulb,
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
import { PLAYER_COLORS } from '@/lib/game/content/player-colors'
import { TourSheet, TourHelpButton, MODE_TOURS, hasSeenTour } from '@/components/game/tour-sheet'
import { ImpostorFlash } from '@/components/game/impostor-flash'
import { PhaseCharacterAssign, WhoAmIMainScreen, WhoAmIRevealView } from '@/components/game/who-am-i-panel'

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
  currentClueQuestion: string | null
  clueRoundQuestions: string[] | null
  clues: Clue[]
  voteCount: number
  votedPlayerIds: string[]
  eligibleVoters: number
  votingExpiresAt: number | null
  turnExpiresAt: number | null
  answerTimeSec: number | null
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
    winnerTeamId?: string | null
    teamScores?: Record<string, number>
    // who-am-i
    characters?: { playerId: string; nick: string; color: string; character: string | null; image: string | null; note: string; solved?: boolean; solvedOrder?: number | null }[]
  } | null
  players: Player[]
  // who-knows-you
  teams: Record<string, { playerId: string; nick: string; color: string }[]> | null
  teamScores: Record<string, number> | null
  currentRound: number | null
  roundCount: number | null
  currentQuestion: { id: string; type: string; text: string; targetByTeam: Record<string, string> | null } | null
  answeredPlayerIds: string[]
  revealOrder: string[] | null
  revealStep: number
  currentRoundResult: {
    questionId: string
    type: string
    text: string
    teamResults: { teamId: string; matchCount: number | null; pointsAwarded: number | null; playerAnswers: { playerId: string; nick: string; value: string }[] | null }[]
  } | null
  roundHistory: unknown[] | null
  departedPlayerIds: string[]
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
  sessionMode?: 'local' | 'online'
  _devAssignment?: MyAssignment
}

export function GameScreen({ roomCode, gameId, initialState, currentPlayerId, isHost, inviteUrl, sessionMode = 'local', _devAssignment }: Props) {
  const router = useRouter()
  const [game, setGame] = useState<GameState>(initialState)
  const [myAssignment, setMyAssignment] = useState<MyAssignment | null>(_devAssignment ?? null)
  const [clueInput, setClueInput] = useState('')
  const [guessInput, setGuessInput] = useState('')
  const [answerInput, setAnswerInput] = useState('')
  const [teamAnswerInput, setTeamAnswerInput] = useState('')
  const [votedFor, setVotedFor] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [confirmEndMatch, setConfirmEndMatch] = useState(false)
  const [flagStatus, setFlagStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const [tourOpen, setTourOpen] = useState(false)
  const tour = MODE_TOURS[game.modeId]

  // Abre o tour automaticamente na primeira vez que este jogador encontra este
  // modo. PRECISA ser useEffect (não o padrão de ajuste-durante-o-render usado
  // no resto do arquivo): hasSeenTour lê localStorage, que não existe no
  // servidor — calcular isso durante o render causaria mismatch de hidratação
  // (SSR sempre vê "nunca visto", o navegador pode ver diferente).
  const [tourCheckedForMode, setTourCheckedForMode] = useState<string | null>(null)
  useEffect(() => {
    if (game.modeId === tourCheckedForMode) return
    const t = setTimeout(() => {
      setTourCheckedForMode(game.modeId)
      if (tour && !hasSeenTour(tour.modeId)) setTourOpen(true)
    }, 0)
    return () => clearTimeout(t)
  }, [game.modeId, tour, tourCheckedForMode])

  // Flash "Você é o Impostor" — só modo online + word-hint, uma vez por
  // partida. Espera myAssignment carregar antes de decidir (evita disparar
  // com valor ainda nulo e nunca mais checar de novo pra este jogo).
  const [showImpostorFlash, setShowImpostorFlash] = useState(false)
  const [flashCheckedForGame, setFlashCheckedForGame] = useState<string | null>(null)
  if (myAssignment && gameId !== flashCheckedForGame) {
    setFlashCheckedForGame(gameId)
    if (sessionMode === 'online' && game.modeId === 'word-hint' && myAssignment.role === 'impostor') {
      setShowImpostorFlash(true)
    }
  }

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

  useAblyEvent(`room:${roomCode}`, 'phase:changed', (msg) => {
    // Revota (regra D): a fase pode voltar pra 'voting' vindo de 'voting'
    // (mesmo valor) — o efeito acima não dispara de novo porque a dependência
    // não mudou, então o voto antigo (já apagado no servidor) ficaria preso
    // marcado na tela. Zera na mão sempre que a votação (re)abre.
    if (msg.data?.phase === 'voting') setVotedFor(null)
    refetch()
  })
  useAblyEvent(`room:${roomCode}`, 'turn:changed', refetch)
  useAblyEvent(`room:${roomCode}`, 'vote:cast', refetch)
  useAblyEvent(`room:${roomCode}`, 'answer:submitted', refetch)
  useAblyEvent(`room:${roomCode}`, 'answer:resolved', refetch)
  useAblyEvent(`room:${roomCode}`, 'team-answer:submitted', refetch)
  useAblyEvent(`room:${roomCode}`, 'character:assigned', refetch)
  useAblyEvent(`room:${roomCode}`, 'character:vote-cast', refetch)
  useAblyEvent(`room:${roomCode}`, 'player:left', refetch)
  useAblyEvent(`room:${roomCode}`, 'player:joined', refetch)
  useAblyEvent(`room:${roomCode}`, 'player:kicked', (msg) => {
    if (msg.data?.playerId === currentPlayerId) router.push('/')
  })
  useAblyEvent(`room:${roomCode}`, 'host:transferred', () => router.refresh())
  useAblyEvent(`room:${roomCode}`, 'game:reset-to-lobby', () => router.refresh())

  const myNick = game.players.find((p) => p.id === currentPlayerId)?.nick ?? ''
  const myColor = game.players.find((p) => p.id === currentPlayerId)?.color ?? 'var(--color-indigo)'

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

  async function sendTeamAnswer(value: string) {
    if (_devAssignment || !value.trim()) return
    setLoading(true)
    await fetch(`/api/games/${gameId}/team-answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ value: value.trim() }),
    })
    setTeamAnswerInput('')
    setLoading(false)
    refetch()
  }

  async function sendAdvanceReveal() {
    if (_devAssignment) return
    setLoading(true)
    await fetch(`/api/games/${gameId}/advance-reveal`, { method: 'POST' })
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

  // Marca o conteúdo que este jogador está vendo agora (palavra/dica/pergunta)
  // pra revisão de qualidade depois — não interrompe a partida, só guarda o
  // payload silenciosamente (ver o próprio segredo, sem revelar nada novo).
  async function handleFlagContent() {
    if (_devAssignment || flagStatus !== 'idle') return
    setFlagStatus('sending')
    try {
      const payload = { ...myAssignment?.secret, role: myAssignment?.role, phase: game.phase }
      const res = await fetch(`/api/games/${gameId}/flag-content`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payload }),
      })
      setFlagStatus(res.ok ? 'done' : 'idle')
    } catch {
      setFlagStatus('idle')
    }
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
    teamAnswering: 'var(--color-indigo)',
    roundReveal:   'var(--color-indigo)',
    reveal:
      game.result?.winner === 'civilian' || game.result?.winner === 'players' || game.result?.winner === 'team'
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
        eyebrow={`${roomCode} · ${phaseLabel(game.phase, game.modeId)}`}
        title={phaseTitleShort(game.phase, game.modeId)}
        color={headerColor}
        action={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {inviteUrl && <CopyButton value={inviteUrl} label="Link" />}
            {tour && <TourHelpButton onClick={() => setTourOpen(true)} />}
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

        {/* Flash "Você é o Impostor" — só word-hint + sessão online (§6) */}
        <ImpostorFlash show={showImpostorFlash} onDone={() => setShowImpostorFlash(false)} />

        {/* Card secreto — anel pulsante quando é minha vez. top10-duvido e
            who-knows-you não têm segredo pessoal (tema/pergunta são públicos).
            who-am-i é o oposto: NUNCA mostra o próprio segredo (ver painel dedicado). */}
        {game.modeId !== 'top10-duvido' && game.modeId !== 'who-knows-you' && game.modeId !== 'who-am-i' && myAssignment && (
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
              sessionMode={sessionMode}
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

        {/* ── Fase: characterAssign (who-am-i) ── */}
        {game.phase === 'characterAssign' && game.modeId === 'who-am-i' && (
          <PhaseCharacterAssign gameId={gameId} roomCode={roomCode} />
        )}

        {/* ── Fase: discussion ── */}
        {game.phase === 'discussion' && game.modeId === 'who-am-i' && (
          <WhoAmIMainScreen
            gameId={gameId}
            roomCode={roomCode}
            sessionMode={sessionMode}
            isHost={isHost}
            onAdvance={nextPhase}
            loading={loading}
            myColor={myColor}
          />
        )}
        {game.phase === 'discussion' && game.modeId !== 'who-am-i' && (
          <PhaseDiscussion
            clues={game.clues}
            players={game.players}
            questions={game.modeId === 'word-hint' ? game.clueRoundQuestions : null}
            uniquePlayerCount={new Set(game.turnOrder).size || game.players.length}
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

        {/* ── Fase: teamAnswering (who-knows-you) ── */}
        {game.phase === 'teamAnswering' && (
          <PhaseTeamAnswering
            game={game}
            currentPlayerId={currentPlayerId}
            teamAnswerInput={teamAnswerInput}
            setTeamAnswerInput={setTeamAnswerInput}
            onSend={sendTeamAnswer}
            loading={loading}
            sessionMode={sessionMode}
          />
        )}

        {/* ── Fase: roundReveal (who-knows-you) ── */}
        {game.phase === 'roundReveal' && (
          <PhaseRoundReveal
            game={game}
            isHost={isHost}
            onAdvance={sendAdvanceReveal}
            loading={loading}
          />
        )}

        {/* ── Fase: voting ── */}
        {game.phase === 'voting' && (
          <PhaseVoting
            // Revota (regra D): votingExpiresAt muda a cada rodada de votação
            // nova, mesmo que a fase continue 'voting' — usar como key força
            // o componente a remontar (zera timer, refs de auto-fechamento
            // etc.) em vez de arrastar estado da rodada anterior.
            key={game.votingExpiresAt ?? 'voting'}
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
            teams={game.teams}
            turnOrder={game.turnOrder}
            clueRoundQuestions={game.clueRoundQuestions}
            currentPlayerId={currentPlayerId}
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
        onClose={() => { setSettingsOpen(false); setConfirmEndMatch(false); setFlagStatus('idle') }}
        title="Opções"
        maxHeight="44%"
      >
        {myAssignment && (
          <div style={{ marginBottom: 14, paddingBottom: 14, borderBottom: '2px dashed var(--color-paper-3)' }}>
            <Button
              variant="secondary"
              size="lg"
              fullWidth
              onClick={handleFlagContent}
              disabled={flagStatus !== 'idle'}
            >
              <TriangleAlert size={17} />
              {flagStatus === 'done' ? 'Marcado! Revisamos depois' : 'Marcar conteúdo pra revisão'}
            </Button>
            <p style={{ margin: '8px 0 0', fontSize: 12, color: 'var(--color-ink-faint)', fontWeight: 600, textAlign: 'center' }}>
              Achou a palavra/dica/pergunta confusa ou fácil demais? Marca aqui sem parar o jogo — dá pra revisar depois.
            </p>
          </div>
        )}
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

      {tour && <TourSheet open={tourOpen} onClose={() => setTourOpen(false)} tour={tour} />}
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

function ClueList({
  clues,
  players,
  questions,
  uniquePlayerCount,
}: {
  clues: Clue[]
  players: Player[]
  questions?: string[] | null
  uniquePlayerCount?: number
}) {
  if (clues.length === 0) return null

  // word-hint repaginado: agrupa as respostas por rodada, com a pergunta
  // daquela rodada como cabeçalho — ajuda a reconstituir pistas no reveal.
  // Rodada mais recente primeiro, pra ver as respostas da pergunta atual sem
  // precisar rolar por baixo das rodadas anteriores.
  if (questions && questions.length > 0 && uniquePlayerCount) {
    const rounds: { index: number; clues: Clue[] }[] = []
    for (let i = 0; i < clues.length; i += uniquePlayerCount) {
      rounds.push({ index: rounds.length, clues: clues.slice(i, i + uniquePlayerCount) })
    }
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {[...rounds].reverse().map(({ index, clues: roundClues }) => (
          <div key={index}>
            <div style={{ marginBottom: 6 }}>
              <Badge tone="neutral">{questions[index] ?? `Rodada ${index + 1}`}</Badge>
            </div>
            {roundClues.map((c) => (
              <ClueRow key={`${c.playerId}-${c.order}`} clue={c} players={players} />
            ))}
          </div>
        ))}
      </div>
    )
  }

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

// Anel circular ao redor do avatar do jogador atual, esgotando conforme o
// tempo passa. Client-driven, igual o timer da votação — quando zera, se for
// o host, dispara onTimeout() (pula o turno) uma única vez por deadline.
function TurnTimerRing({
  expiresAt,
  totalSec,
  isHost,
  onTimeout,
}: {
  expiresAt: number
  totalSec: number
  isHost: boolean
  onTimeout: () => void
}) {
  const SIZE = 44
  const STROKE = 3
  const RADIUS = (SIZE - STROKE) / 2
  const CIRC = 2 * Math.PI * RADIUS

  const getSecsLeft = useCallback(
    () => Math.max(0, (expiresAt - Date.now()) / 1000),
    [expiresAt],
  )
  const [secsLeft, setSecsLeft] = useState(getSecsLeft)
  const timedOutRef = useRef(false)
  const onTimeoutRef = useRef(onTimeout)
  useEffect(() => { onTimeoutRef.current = onTimeout }, [onTimeout])

  useEffect(() => {
    timedOutRef.current = false
    setTimeout(() => setSecsLeft(getSecsLeft()), 0)
    const id = setInterval(() => {
      const left = getSecsLeft()
      setSecsLeft(left)
      if (left <= 0 && isHost && !timedOutRef.current) {
        timedOutRef.current = true
        onTimeoutRef.current()
      }
    }, 200)
    return () => clearInterval(id)
  }, [expiresAt, getSecsLeft, isHost])

  const pct = totalSec > 0 ? Math.max(0, Math.min(1, secsLeft / totalSec)) : 0
  const urgent = secsLeft <= 10

  return (
    <svg
      width={SIZE}
      height={SIZE}
      style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%) rotate(-90deg)', pointerEvents: 'none' }}
    >
      <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} fill="none" stroke="var(--color-paper-3)" strokeWidth={STROKE} />
      <circle
        cx={SIZE / 2}
        cy={SIZE / 2}
        r={RADIUS}
        fill="none"
        stroke={urgent ? 'var(--color-tomato)' : 'var(--color-marigold)'}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeDasharray={CIRC}
        strokeDashoffset={CIRC * (1 - pct)}
        style={{ transition: 'stroke-dashoffset 0.2s linear, stroke 0.3s' }}
      />
    </svg>
  )
}

function TurnReel({ game, isHost, onTimeout }: { game: GameState; isHost: boolean; onTimeout: () => void }) {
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
                  position: 'relative',
                  borderRadius: '50%',
                  border: isCurrent ? '3px solid var(--color-ink)' : '2px solid transparent',
                  boxShadow: isCurrent ? '0 0 0 2px var(--color-marigold)' : 'none',
                  transform: isCurrent ? 'scale(1.15)' : 'none',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                }}
              >
                <Avatar nick={p.nick} color={p.color} size={38} shadow={false} />
                {isCurrent && game.turnExpiresAt && game.answerTimeSec && (
                  <TurnTimerRing
                    expiresAt={game.turnExpiresAt}
                    totalSec={game.answerTimeSec}
                    isHost={isHost}
                    onTimeout={onTimeout}
                  />
                )}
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
  const isQuestionMode = game.modeId === 'word-hint'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Badge tone="gold">{isQuestionMode ? 'Fase · Perguntas' : 'Fase · Dicas'}</Badge>
      </div>

      {isQuestionMode && game.currentClueQuestion && (
        <Card variant="sunken" padding={15}>
          <p style={{ margin: 0, fontSize: 12, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--color-ink-faint)' }}>
            Pergunta da rodada
          </p>
          <p style={{ margin: '6px 0 0', fontSize: 17, fontWeight: 700, color: 'var(--color-ink)', lineHeight: 1.3 }}>
            {game.currentClueQuestion}
          </p>
        </Card>
      )}

      <TurnReel game={game} isHost={isHost} onTimeout={onSkip} />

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
              placeholder={isQuestionMode ? 'Sua resposta...' : 'Sua dica...'}
              maxLength={isQuestionMode ? 140 : 50}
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
              {alreadyClued
                ? (isQuestionMode ? 'Resposta enviada!' : 'Dica enviada!')
                : `Esperando ${turnNick} ${isQuestionMode ? 'responder' : 'dar a dica'}`}
            </span>
          </div>
        </Card>
      )}

      <ClueList
        clues={game.clues}
        players={game.players}
        questions={isQuestionMode ? game.clueRoundQuestions : null}
        uniquePlayerCount={new Set(game.turnOrder).size || game.players.length}
      />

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
  questions,
  uniquePlayerCount,
  isHost,
  loading,
  onNext,
}: {
  clues: Clue[]
  players: Player[]
  questions?: string[] | null
  uniquePlayerCount?: number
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
          <ClueList clues={clues} players={players} questions={questions} uniquePlayerCount={uniquePlayerCount} />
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

// who-knows-you: rótulo amigável + cor estável por time (não há "nome de time"
// no modelo de dados, só um id como "team-1" — a cor vem da mesma paleta usada
// pros avatares dos jogadores, indexada pela posição do time).
function teamLabel(teamId: string): string {
  const n = teamId.match(/\d+/)?.[0]
  return n ? `Time ${n}` : teamId
}
function teamColor(teamId: string, teams: NonNullable<GameState['teams']>): string {
  const idx = Object.keys(teams).indexOf(teamId)
  return PLAYER_COLORS[idx % PLAYER_COLORS.length] ?? 'var(--color-indigo)'
}

const QUESTION_TAGS: Record<string, { label: string; tone: 'gold' | 'success' | 'impostor' }> = {
  player: { label: 'Sobre um colega', tone: 'gold' },
  free: { label: 'Sobre o time', tone: 'success' },
  freeAboutMember: { label: 'Sobre um alvo', tone: 'impostor' },
}

function WhoKnowsRoundBadge({ game }: { game: GameState }) {
  const tag = game.currentQuestion ? QUESTION_TAGS[game.currentQuestion.type] : undefined
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <Badge tone="neutral">Rodada {game.currentRound} de {game.roundCount}</Badge>
      {tag && <Badge tone={tag.tone}>{tag.label}</Badge>}
    </div>
  )
}

function TeamScoresRow({ game }: { game: GameState }) {
  const teams = game.teams ?? {}
  const scores = game.teamScores ?? {}
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
      {Object.keys(teams).map((teamId) => (
        <div
          key={teamId}
          style={{
            textAlign: 'center',
            background: 'var(--color-paper)',
            border: '2px solid var(--color-ink)',
            borderRadius: 9,
            padding: '3px 10px',
            minWidth: 64,
          }}
        >
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 17, color: 'var(--color-ink)', lineHeight: 1 }}>
            {scores[teamId] ?? 0}
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 9, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--color-ink-soft)' }}>
            {teamLabel(teamId)}
          </div>
        </div>
      ))}
    </div>
  )
}

function PhaseTeamAnswering({
  game,
  currentPlayerId,
  teamAnswerInput,
  setTeamAnswerInput,
  onSend,
  loading,
  sessionMode,
}: {
  game: GameState
  currentPlayerId: string
  teamAnswerInput: string
  setTeamAnswerInput: (v: string) => void
  onSend: (value: string) => void
  loading: boolean
  sessionMode: 'local' | 'online'
}) {
  const teams = game.teams ?? {}
  const myTeamId = Object.keys(teams).find((tId) => teams[tId].some((p) => p.playerId === currentPlayerId))
  const teammates = (myTeamId ? teams[myTeamId] : [])
    ?.filter((p) => p.playerId !== currentPlayerId && !game.departedPlayerIds.includes(p.playerId)) ?? []
  const alreadyAnswered = game.answeredPlayerIds.includes(currentPlayerId)
  const question = game.currentQuestion
  const targetNick = question?.type === 'freeAboutMember' && myTeamId ? question.targetByTeam?.[myTeamId] : undefined
  const questionText = targetNick ? question!.text.replace('{target}', targetNick) : (question?.text ?? '')

  const everyone = Object.values(teams).flat().filter((p) => !game.departedPlayerIds.includes(p.playerId))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <WhoKnowsRoundBadge game={game} />
      <TeamScoresRow game={game} />

      {alreadyAnswered ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 6, padding: '10px 0' }}>
          <div
            style={{
              display: 'inline-flex', width: 60, height: 60, borderRadius: 16,
              border: '2.5px solid var(--color-ink)', background: 'var(--color-marigold)',
              alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-hard)',
              transform: 'rotate(-5deg)', marginBottom: 6,
            }}
          >
            <CircleCheckBig size={28} color="var(--color-ink)" />
          </div>
          <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22, color: 'var(--color-ink)' }}>
            Resposta enviada!
          </h3>
          <p style={{ margin: '0 0 8px', fontSize: 14, color: 'var(--color-ink-soft)', fontWeight: 500, maxWidth: 260, lineHeight: 1.4 }}>
            Esperando todo mundo responder. A revelação começa quando fechar.
          </p>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12.5, color: 'var(--color-ink)' }}>
            {game.answeredPlayerIds.length} de {everyone.length} responderam
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 4 }}>
            {everyone.map((p) => {
              const done = game.answeredPlayerIds.includes(p.playerId)
              return (
                <span key={p.playerId} style={{ opacity: done ? 1 : 0.4 }}>
                  <Avatar nick={p.nick} color={p.color} size={38} shadow={false} connected={done} />
                </span>
              )
            })}
          </div>
        </div>
      ) : (
        <>
          <Card
            key={question?.id}
            variant="sunken"
            padding={16}
            style={{
              animation: sessionMode === 'online'
                ? 'question-pop-online 0.45s cubic-bezier(0.2,0,0.1,1)'
                : 'question-pop-local 0.2s ease-out',
            }}
          >
            {targetNick && (
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: 'var(--color-paper)', border: '2px solid var(--color-paper-3)', borderRadius: 99, padding: '5px 12px', fontSize: 12.5, fontWeight: 600, color: 'var(--color-ink-soft)' }}>
                  <Info size={14} color="var(--color-ink-soft)" /> {targetNick} também responde sobre si
                </span>
              </div>
            )}
            <p style={{ margin: 0, fontSize: 21, fontWeight: 800, color: 'var(--color-ink)', fontFamily: 'var(--font-display)', textAlign: 'center', lineHeight: 1.15 }}>
              {questionText}
            </p>
          </Card>

          {question?.type === 'player' ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {teammates.map((p) => (
                <button
                  key={p.playerId}
                  type="button"
                  disabled={loading}
                  onClick={() => onSend(p.playerId)}
                  style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 11,
                    padding: '20px 10px', cursor: loading ? 'not-allowed' : 'pointer',
                    background: 'var(--color-paper)', border: '2.5px solid var(--color-ink)',
                    borderRadius: 18, boxShadow: 'var(--shadow-hard-sm)',
                  }}
                >
                  <Avatar nick={p.nick} color={p.color} size={56} />
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 17, color: 'var(--color-ink)' }}>{p.nick}</span>
                </button>
              ))}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Input
                value={teamAnswerInput}
                onChange={(e) => setTeamAnswerInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && onSend(teamAnswerInput)}
                placeholder="Sua resposta..."
                maxLength={100}
                style={{ textAlign: 'center' }}
                autoFocus
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: 9, background: 'var(--color-paper-2)', border: '2px solid var(--color-paper-3)', borderRadius: 12, padding: '11px 13px' }}>
                <Lightbulb size={16} color="var(--color-ink-soft)" />
                <span style={{ fontSize: 12.5, color: 'var(--color-ink-soft)', fontWeight: 500, lineHeight: 1.35 }}>
                  Pensa no que os <strong>outros do time</strong> responderiam — não só na sua opinião.
                </span>
              </div>
              <Button variant="primary" size="lg" fullWidth onClick={() => onSend(teamAnswerInput)} disabled={loading || !teamAnswerInput.trim()}>
                Confirmar resposta
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function PhaseRoundReveal({
  game,
  isHost,
  onAdvance,
  loading,
}: {
  game: GameState
  isHost: boolean
  onAdvance: () => void
  loading: boolean
}) {
  const teams = game.teams ?? {}
  const roundResult = game.currentRoundResult
  const revealOrder = game.revealOrder ?? []
  const revealStep = game.revealStep
  const teamsCount = revealOrder.length
  const isLastRound = (game.currentRound ?? 0) >= (game.roundCount ?? 0)

  const nextLabel =
    revealStep < teamsCount
      ? `Revelar ${teamLabel(revealOrder[revealStep])}`
      : isLastRound
      ? 'Ver placar final'
      : 'Próxima rodada'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
        <Badge tone="neutral">Rodada {game.currentRound} de {game.roundCount}</Badge>
        <Badge tone="info">Revelação</Badge>
      </div>

      <TeamScoresRow game={game} />

      {roundResult && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <p style={{ margin: 0, fontSize: 14.5, fontWeight: 700, color: 'var(--color-ink-soft)', textAlign: 'center' }}>
            {roundResult.text}
          </p>
          {roundResult.teamResults.map((tr, i) => (
            <RevealTeamCard key={tr.teamId} teamResult={tr} teams={teams} order={i + 1} />
          ))}
        </div>
      )}

      {isHost ? (
        <Button variant="accent" size="lg" fullWidth onClick={onAdvance} disabled={loading}>
          {nextLabel} <Eye size={18} />
        </Button>
      ) : (
        <Card variant="sunken" padding={13}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, justifyContent: 'center' }}>
            <Clock size={16} color="var(--color-ink-soft)" />
            <span style={{ fontWeight: 600, color: 'var(--color-ink-soft)', fontSize: 14 }}>
              Esperando o host revelar
            </span>
          </div>
        </Card>
      )}
    </div>
  )
}

function RevealTeamCard({
  teamResult,
  teams,
  order,
}: {
  teamResult: NonNullable<GameState['currentRoundResult']>['teamResults'][number]
  teams: NonNullable<GameState['teams']>
  order: number
}) {
  const members = teams[teamResult.teamId] ?? []
  const revealed = teamResult.playerAnswers !== null
  const color = teamColor(teamResult.teamId, teams)

  return (
    <div style={{ border: '2.5px solid var(--color-ink)', borderRadius: 18, overflow: 'hidden', boxShadow: 'var(--shadow-hard)', background: 'var(--color-paper)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 14px', background: color, borderBottom: revealed ? '2.5px solid var(--color-ink)' : 'none' }}>
        <div style={{ display: 'flex' }}>
          {members.map((m, i) => (
            <span key={m.playerId} style={{ marginLeft: i ? -10 : 0 }}>
              <Avatar nick={m.nick} color={m.color} size={30} shadow={false} />
            </span>
          ))}
        </div>
        <span style={{ flex: 1, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, color: 'var(--color-paper)' }}>
          {teamLabel(teamResult.teamId)}
        </span>
        <Badge tone="paper">{order}º</Badge>
      </div>

      {!revealed ? (
        <div style={{ padding: '20px 14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 9, background: 'var(--color-paper-2)' }}>
          <EyeOff size={17} color="var(--color-ink-soft)" />
          <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--color-ink-soft)' }}>Aguardando revelação...</span>
        </div>
      ) : (
        <div style={{ padding: '12px 14px', animation: 'reveal-pop 0.35s cubic-bezier(0.2,0,0.1,1)' }}>
          {teamResult.playerAnswers!.map((pa, i) => (
            <div key={pa.playerId} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 0', borderBottom: i < teamResult.playerAnswers!.length - 1 ? '2px dashed var(--color-paper-3)' : 'none' }}>
              <Avatar nick={pa.nick} color={members.find((m) => m.playerId === pa.playerId)?.color ?? '#999'} size={30} shadow={false} />
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, color: 'var(--color-ink-soft)', width: 60, flexShrink: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {pa.nick}
              </span>
              <span style={{ flex: 1, fontSize: 15, fontWeight: 600, color: 'var(--color-ink)' }}>{pa.value}</span>
            </div>
          ))}
          <div
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12,
              padding: '10px 12px', borderRadius: 12, border: '2.5px solid var(--color-ink)',
              background: (teamResult.pointsAwarded ?? 0) > 0 ? 'var(--color-marigold)' : 'var(--color-paper-2)',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 7, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13.5, color: 'var(--color-ink)' }}>
              {(teamResult.pointsAwarded ?? 0) > 0 ? <CircleCheckBig size={17} /> : <TriangleAlert size={17} />}
              {teamResult.matchCount} de {members.length} bateram
            </span>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 19, color: 'var(--color-ink)' }}>
              +{teamResult.pointsAwarded}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

function WhoKnowsYouRevealView({
  result,
  teams,
  isHost,
  onReset,
  loading,
}: {
  result: NonNullable<GameState['result']>
  teams: GameState['teams']
  isHost: boolean
  onReset: () => void
  loading: boolean
}) {
  const teamScores = result.teamScores ?? {}
  const isDraw = result.winner === 'draw'
  const ranked = Object.entries(teamScores).sort(([, a], [, b]) => b - a)

  useEffect(() => {
    if (isDraw) return
    const burst = (opts: Parameters<typeof confetti>[0]) => confetti({ disableForReducedMotion: true, ...opts })
    burst({ particleCount: 90, spread: 65, origin: { y: 0.55 }, colors: ['#1E8F76', '#F4B53F', '#F6EDDC', '#3A47A6'] })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ textAlign: 'center' }}>
        <Badge tone={isDraw ? 'neutral' : 'info'}>{isDraw ? 'Empate!' : 'Fim de jogo'}</Badge>
        <h2 style={{ margin: '12px 0 0', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 30, letterSpacing: '-0.03em', color: 'var(--color-ink)' }}>
          {isDraw ? 'Ninguém levou' : `${teamLabel(result.winnerTeamId ?? '')} venceu!`}
        </h2>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {ranked.map(([teamId, score], idx) => {
          const members = teams?.[teamId] ?? []
          const lead = !isDraw && teamId === result.winnerTeamId
          return (
            <div
              key={teamId}
              style={{
                border: '2.5px solid var(--color-ink)', borderRadius: 18,
                boxShadow: lead ? 'var(--shadow-hard-lg)' : 'var(--shadow-hard)',
                background: lead ? 'var(--color-marigold)' : 'var(--color-paper)', padding: 15,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 24, color: 'var(--color-ink)', width: 26 }}>{idx + 1}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, color: 'var(--color-ink)' }}>{teamLabel(teamId)}</span>
                    {lead && <Crown size={17} color="var(--color-ink)" />}
                  </div>
                  <div style={{ display: 'flex', marginTop: 7 }}>
                    {members.map((m, i) => (
                      <span key={m.playerId} style={{ marginLeft: i ? -9 : 0 }}>
                        <Avatar nick={m.nick} color={m.color} size={30} shadow={false} />
                      </span>
                    ))}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 28, color: 'var(--color-ink)', lineHeight: 1 }}>{score}</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-ink-soft)' }}>pontos</div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--color-ink-soft)', fontWeight: 500, margin: 0 }}>
        Empate é resultado válido — sem desempate.
      </p>

      {isHost && (
        <Button variant="accent" size="lg" fullWidth onClick={onReset} disabled={loading}>
          <RotateCcw size={17} /> Voltar pro lobby
        </Button>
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
  teams: GameState['teams']
  turnOrder: string[]
  clueRoundQuestions: string[] | null
  currentPlayerId: string
  isHost: boolean
  onReset: () => void
  loading: boolean
}) {
  if (props.modeId === 'who-am-i') {
    return (
      <WhoAmIRevealView
        characters={props.result.characters ?? []}
        currentPlayerId={props.currentPlayerId}
        isHost={props.isHost}
        onReset={props.onReset}
        loading={props.loading}
      />
    )
  }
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
  if (props.modeId === 'who-knows-you') {
    return (
      <WhoKnowsYouRevealView
        result={props.result}
        teams={props.teams}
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
  turnOrder,
  clueRoundQuestions,
  isHost,
  onReset,
  loading,
}: {
  result: NonNullable<GameState['result']>
  players: Player[]
  clues: Clue[]
  modeId: string
  turnOrder: string[]
  clueRoundQuestions: string[] | null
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
        <ClueList
          clues={clues}
          players={players}
          questions={modeId === 'word-hint' ? clueRoundQuestions : null}
          uniquePlayerCount={new Set(turnOrder).size || players.length}
        />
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
          <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 320, overflowY: 'auto', overscrollBehavior: 'contain', WebkitOverflowScrolling: 'touch' }}>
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
          <div style={{ marginTop: 8, maxHeight: 260, overflowY: 'auto', overscrollBehavior: 'contain', WebkitOverflowScrolling: 'touch' }}>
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

function phaseLabel(phase: string, modeId?: string): string {
  if (phase === 'clueGiving') return modeId === 'word-hint' ? 'Perguntas' : 'Dicas'
  const labels: Record<string, string> = {
    discussion:    'Discussão',
    voting:        'Votação',
    impostorGuess: 'Palpite',
    answering:     'Respostas',
    teamAnswering: 'Respostas',
    roundReveal:   'Revelação',
    reveal:        'Resultado',
  }
  return labels[phase] ?? phase
}

function phaseTitleShort(phase: string, modeId?: string): string {
  if (phase === 'clueGiving') return modeId === 'word-hint' ? 'Fase de perguntas' : 'Fase de dicas'
  const labels: Record<string, string> = {
    discussion:    'Discussão',
    voting:        'Votação',
    impostorGuess: 'Última chance',
    answering:     'Top 10 & Duvido',
    teamAnswering: 'Bronexão',
    roundReveal:   'Revelação',
    reveal:        'Resultado',
  }
  return labels[phase] ?? phase
}
