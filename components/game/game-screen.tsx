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
import { Sheet } from '@/components/ui/sheet'
import { CopyButton } from '@/components/lobby/copy-button'
import { TourSheet, TourHelpButton, MODE_TOURS, hasSeenTour } from '@/components/game/tour-sheet'
import { ImpostorFlash } from '@/components/game/impostor-flash'
import { PhaseCharacterAssign, WhoAmIMainScreen, WhoAmIRevealView } from '@/components/game/who-am-i-panel'

import type { Player, Clue, GameState, MyAssignment } from '@/components/game/game-types'
import { phaseLabel, phaseTitleShort } from '@/components/game/phase-copy'
import { PhaseVoting } from '@/components/game/shared/phase-voting'
import { PhaseGuess } from '@/components/game/shared/phase-impostor-guess'
import { PhaseAnswering } from '@/components/game/modes/top10-duvido/phase-answering'
import { Top10RevealView } from '@/components/game/modes/top10-duvido/reveal-view'
import { PhaseTeamAnswering } from '@/components/game/modes/who-knows-you/phase-team-answering'
import { PhaseRoundReveal } from '@/components/game/modes/who-knows-you/phase-round-reveal'
import { WhoKnowsYouRevealView } from '@/components/game/modes/who-knows-you/reveal-view'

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

// ── Helpers ───────────────────────────────────────────────────

