'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import {
  RotateCcw,
  TriangleAlert,
  LogOut,
  Settings,
} from 'lucide-react'
import { useAblyEvent, useAblyPresenceSync } from '@/lib/realtime/client'
import { GameHeader } from '@/components/ui/game-header'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { SecretCard } from '@/components/ui/secret-card'
import { Sheet } from '@/components/ui/sheet'
import { CopyButton } from '@/components/lobby/copy-button'
import { TourSheet, TourHelpButton, MODE_TOURS, hasSeenTour } from '@/components/game/tour-sheet'
import { ImpostorFlash } from '@/components/game/impostor-flash'
import { PhaseCharacterAssign, WhoAmIMainScreen } from '@/components/game/who-am-i-panel'

import type { GameState, MyAssignment } from '@/components/game/game-types'
import { adjustExpiryTimestampsForClockOffset } from '@/components/game/clock-offset'
import { phaseLabel, phaseTitleShort } from '@/components/game/phase-copy'
import { PhaseReveal } from '@/components/game/reveal-router'
import { PhaseVoting } from '@/components/game/shared/phase-voting'
import { PhaseGuess } from '@/components/game/shared/phase-impostor-guess'
import { PhaseAnswering } from '@/components/game/modes/top10-duvido/phase-answering'
import { PhaseTeamAssign } from '@/components/game/modes/who-knows-you/phase-team-assign'
import { PhaseTeamAnswering } from '@/components/game/modes/who-knows-you/phase-team-answering'
import { PhaseRoundReveal } from '@/components/game/modes/who-knows-you/phase-round-reveal'
import { PhaseClue } from '@/components/game/shared/phase-clue'
import { PhaseDiscussion } from '@/components/game/shared/phase-discussion'
import { PhaseGuessing } from '@/components/game/modes/quem-sabe-mais/phase-guessing'
import { PhaseBetting } from '@/components/game/modes/quem-sabe-mais/phase-betting'
import { PhaseRoundReveal as PhaseQsmRoundReveal } from '@/components/game/modes/quem-sabe-mais/phase-round-reveal'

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
  const [qsmGuessInput, setQsmGuessInput] = useState('')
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
    if (!res.ok) return
    const data = await res.json()
    adjustExpiryTimestampsForClockOffset(data)
    setGame(data)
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
  useAblyEvent(`room:${roomCode}`, 'team:switched', refetch)
  useAblyEvent(`room:${roomCode}`, 'team:renamed', refetch)
  useAblyEvent(`room:${roomCode}`, 'character:assigned', refetch)
  useAblyEvent(`room:${roomCode}`, 'character:vote-cast', refetch)
  useAblyEvent(`room:${roomCode}`, 'player:left', refetch)
  useAblyEvent(`room:${roomCode}`, 'player:joined', refetch)
  useAblyEvent(`room:${roomCode}`, 'player:kicked', (msg) => {
    if (msg.data?.playerId === currentPlayerId) router.push('/')
  })
  useAblyEvent(`room:${roomCode}`, 'host:transferred', () => router.refresh())
  useAblyEvent(`room:${roomCode}`, 'game:reset-to-lobby', () => router.refresh())

  // Rede de segurança independente do Ably (mesmo padrão do lobby, ver
  // lobby-realtime.tsx): se um evento se perder — aba em background, socket
  // suspenso, publish que falhou silenciosamente (catch "Ably indisponível")
  // — o jogador ficava preso pra sempre (turno de outro jogador sem
  // atualizar, tela de resultado sem voltar pro lobby). Confere o estado
  // real a cada poucos segundos como reforço, sem depender só do evento.
  useEffect(() => {
    if (_devAssignment) return
    const interval = setInterval(async () => {
      refetch()
      try {
        // Endpoint enxuto (só {status}) em vez do GET /api/rooms/[code]
        // completo — este só precisa saber se a sala voltou pro lobby, e o
        // endpoint completo recalcularia getRoomStats (varredura do histórico
        // inteiro da sala) a cada 6s, por jogador, à toa. Ver achado P0 da
        // auditoria de performance.
        const res = await fetch(`/api/rooms/${roomCode}/status`)
        if (res.ok) {
          const data = await res.json()
          if (data.status === 'LOBBY') router.refresh()
        }
      } catch { /* ignora */ }
    }, 6000)
    return () => clearInterval(interval)
  }, [_devAssignment, refetch, roomCode, router])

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

  async function sendSwitchTeam(teamId: string) {
    if (_devAssignment) return
    setLoading(true)
    await fetch(`/api/games/${gameId}/switch-team`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teamId }),
    })
    setLoading(false)
    refetch()
  }

  async function sendRenameTeam(teamId: string, name: string) {
    if (_devAssignment) return
    setLoading(true)
    await fetch(`/api/games/${gameId}/rename-team`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teamId, name }),
    })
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

  async function skipTeamAnswerPending() {
    if (_devAssignment) return
    setLoading(true)
    await fetch(`/api/games/${gameId}/skip-team-answer`, { method: 'POST' })
    setLoading(false)
    refetch()
  }

  async function skipCharacterWritePending() {
    if (_devAssignment) return
    setLoading(true)
    await fetch(`/api/games/${gameId}/skip-character-write`, { method: 'POST' })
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

  async function sendQsmGuess(value: number) {
    if (_devAssignment) return
    setLoading(true)
    await fetch(`/api/games/${gameId}/submit-guess`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ value }),
    })
    setQsmGuessInput('')
    setLoading(false)
    refetch()
  }

  async function sendQsmBet(targetPlayerId: string, amount: number) {
    if (_devAssignment) return
    setLoading(true)
    await fetch(`/api/games/${gameId}/submit-bet`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetPlayerId, amount }),
    })
    setLoading(false)
    refetch()
  }

  async function skipPendingGuesses() {
    if (_devAssignment) return
    setLoading(true)
    await fetch(`/api/games/${gameId}/skip-pending-guesses`, { method: 'POST' })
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
    betting:       'var(--color-tomato)',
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
                boxShadow: '2px 2px 0 var(--color-shadow-ink)',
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
            who-am-i é o oposto: NUNCA mostra o próprio segredo (ver painel dedicado).
            Na fase reveal não faz mais sentido ("toque pra ver seu card") — o
            próprio reveal já mostra os segredos e quem era o impostor. */}
        {game.modeId !== 'top10-duvido' && game.modeId !== 'who-knows-you' && game.modeId !== 'who-am-i' && game.modeId !== 'quem-sabe-mais' && game.phase !== 'reveal' && myAssignment && (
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
          <PhaseCharacterAssign
            gameId={gameId}
            roomCode={roomCode}
            isHost={isHost}
            onSkipPending={skipCharacterWritePending}
          />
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
        {game.phase === 'answering' && game.modeId === 'top10-duvido' && (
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

        {/* ── Fase: answering (quem-sabe-mais) ── */}
        {game.phase === 'answering' && game.modeId === 'quem-sabe-mais' && (
          <PhaseGuessing
            game={game}
            currentPlayerId={currentPlayerId}
            guessInput={qsmGuessInput}
            setGuessInput={setQsmGuessInput}
            onSend={sendQsmGuess}
            loading={loading}
            isHost={isHost}
            onSkipPending={skipPendingGuesses}
          />
        )}

        {/* ── Fase: betting (quem-sabe-mais) ── */}
        {game.phase === 'betting' && game.modeId === 'quem-sabe-mais' && (
          <PhaseBetting
            game={game}
            currentPlayerId={currentPlayerId}
            loading={loading}
            onSend={sendQsmBet}
            isHost={isHost}
            onSkipPending={skipPendingGuesses}
          />
        )}

        {/* ── Fase: teamAssign (who-knows-you) ── */}
        {game.phase === 'teamAssign' && (
          <PhaseTeamAssign
            game={game}
            currentPlayerId={currentPlayerId}
            isHost={isHost}
            loading={loading}
            onSwitchTeam={sendSwitchTeam}
            onConfirm={nextPhase}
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
            isHost={isHost}
            onSkipPending={skipTeamAnswerPending}
            onRenameTeam={sendRenameTeam}
          />
        )}

        {/* ── Fase: roundReveal (who-knows-you) ── */}
        {game.phase === 'roundReveal' && game.modeId === 'who-knows-you' && (
          <PhaseRoundReveal
            game={game}
            isHost={isHost}
            onAdvance={sendAdvanceReveal}
            loading={loading}
          />
        )}

        {/* ── Fase: roundReveal (quem-sabe-mais) ── */}
        {game.phase === 'roundReveal' && game.modeId === 'quem-sabe-mais' && (
          <PhaseQsmRoundReveal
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
            teamNames={game.teamNames}
            roundHistory={game.roundHistory}
            turnOrder={game.turnOrder}
            clueRoundQuestions={game.clueRoundQuestions}
            currentPlayerId={currentPlayerId}
            isHost={isHost}
            onReset={resetGame}
            loading={loading}
            qsmPlayerCoins={game.qsmPlayerCoins}
            qsmRoundHistory={game.qsmRoundHistory}
            qsmScoringMode={game.qsmScoringMode}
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


// ── Helpers ───────────────────────────────────────────────────

