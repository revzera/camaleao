'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  RotateCcw,
  TriangleAlert,
  LogOut,
  Settings,
} from 'lucide-react'
import { useAblyEvent, useAblyPresenceSync, resetRealtime } from '@/lib/realtime/client'
import { useGameAction } from '@/lib/hooks/use-game-action'
import { ActionError } from '@/components/ui/action-error'
import { GameHeader } from '@/components/ui/game-header'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { SecretCard } from '@/components/ui/secret-card'
import { Sheet } from '@/components/ui/sheet'
import { Table } from '@/components/ui/table'
import { useGameSounds, type GameSound } from '@/lib/hooks/use-game-sounds'
import { createChangeCheck, useLiveRefresh } from '@/lib/hooks/use-live-refresh'
import { useExpiryRefetch } from '@/lib/hooks/use-expiry-refetch'
import { TV_SCENE_MODES, oncaRoundMs } from '@/components/game/tv-timing'
import { LookAtTv, TvHold, useTvTelling } from '@/components/game/tv-watch'
import { caughtMs } from '@/components/tv/impostor-timing'
import { tvEndMs } from '@/components/tv/end-timing'
import { teamRevealMs } from '@/components/tv/equipes-timing'
import { TvNotice, useTvOn } from '@/components/ui/tv-notice'
import { SoundToggle } from '@/components/ui/sound-toggle'
import { PlayerFaces } from '@/components/ui/player-faces'
import { useWakeLock } from '@/lib/hooks/use-wake-lock'
import { TourSheet, TourHelpButton, MODE_TOURS, hasSeenTour } from '@/components/game/tour-sheet'
import { ImpostorFlash } from '@/components/game/impostor-flash'
import {
  PhaseCharacterAssign, WhoAmIMainScreen, PhaseCardVoting, PhaseCardReveal, PhasePistas, PhaseFiada, PhaseMedida, PhaseRank, PhaseStop, PhaseLeilao, PhaseVoting, PhaseGuess, PhaseAnswering, PhaseTeamAssign, PhaseTeamAnswering, PhaseRoundReveal, PhaseClue, PhaseDiscussion, PhaseGuessing, PhaseBetting, PhaseQsmRoundReveal, preloadMode,
} from '@/components/game/mode-screens'

import type { GameState, MyAssignment } from '@/components/game/game-types'
import { adjustExpiryTimestampsForClockOffset } from '@/components/game/clock-offset'
import { leilaoTurn } from '@/components/game/modes/quem-da-menos/turn'
import { phaseLabel, phaseTitleShort } from '@/components/game/phase-copy'
import type { PistasPrivate } from '@/lib/game/modes/pistas'
import type { MedidaPrivate } from '@/lib/game/modes/na-medida'
import type { RankPrivate } from '@/lib/game/modes/ranking-maluco'
import { PhaseReveal } from '@/components/game/reveal-router'
import { useTurnSounds } from '@/components/game/turn-sounds'

/** O som de quando uma etapa começa, sem TV. As cenas com som próprio ficam fora. */
const OPENING: Record<string, GameSound> = {
  voting: 'votacao', teamAnswering: 'pergunta',
  'conversa-fiada.answering': 'carta', 'conversa-fiada.cardVoting': 'votacao',
  medidaClue: 'carta', medidaGuess: 'votacao', rankWrite: 'carta', rankOrder: 'votacao',
}

interface Props {
  roomCode: string
  gameId: string
  initialState: GameState
  currentPlayerId: string
  isHost: boolean
  sessionMode?: 'local' | 'online'
  _devAssignment?: MyAssignment
  _devPistas?: PistasPrivate
  _devMedida?: MedidaPrivate
  _devRank?: RankPrivate
}

export function GameScreen({ roomCode, gameId, initialState, currentPlayerId, isHost, sessionMode = 'local', _devAssignment, _devPistas, _devMedida, _devRank }: Props) {
  const router = useRouter()
  const [game, setGame] = useState<GameState>(initialState)
  // Quem abre a tela com a fase já nela não vê a cena de novo.
  const [openedOn] = useState(initialState.phase)
  const [myAssignment, setMyAssignment] = useState<MyAssignment | null>(_devAssignment ?? null)
  const [clueInput, setClueInput] = useState('')
  const [guessInput, setGuessInput] = useState('')
  const [answerInput, setAnswerInput] = useState('')
  const [teamAnswerInput, setTeamAnswerInput] = useState('')
  const [qsmGuessInput, setQsmGuessInput] = useState('')
  const [votedFor, setVotedFor] = useState<string | null>(null)
  const { loading, error: actionError, clearError, run } = useGameAction()
  const [assignmentFailed, setAssignmentFailed] = useState(false)
  const [assignmentTry, setAssignmentTry] = useState(0)
  const [confirmLeave, setConfirmLeave] = useState(false)
  const [offline, setOffline] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [confirmEndMatch, setConfirmEndMatch] = useState(false)
  const [flagStatus, setFlagStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const [tourOpen, setTourOpen] = useState(false)
  const tour = MODE_TOURS[game.modeId]
  const tvOn = useTvOn(game.tv)
  // Só com cena própria na TV o celular vira controle.
  const onTv = tvOn && TV_SCENE_MODES.includes(game.modeId)
  // A TV ainda está contando quem foi pego: nada aqui pode entregar antes.
  const tvTelling = useTvTelling(onTv, game.phase === 'impostorGuess', caughtMs())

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

  // Mudou a fase: um erro da fase anterior não diz mais nada.
  useEffect(() => { clearError() }, [game.phase, clearError])

  const [isNews] = useState(createChangeCheck)
  const newest = useRef(0)
  /** Põe na tela, se não for mais velha que a que já está. */
  const show = useCallback((body: string): boolean => {
    const data = JSON.parse(body)
    if (data.asOf < newest.current) return false
    newest.current = data.asOf ?? 0
    if (!isNews(body)) return true
    // Rede de segurança do Ably: o aviso pode ter se perdido com o celular bloqueado.
    if (data.over) { router.refresh(); isNews('') }
    adjustExpiryTimestampsForClockOffset(data)
    setGame(data)
    return true
  }, [isNews, router])
  const refetch = useLiveRefresh(async (signal) => {
    const res = await fetch(`/api/games/${gameId}`, { signal, cache: 'no-store' }).catch(() => null)
    setOffline(res === null)
    if (!res) return
    // Saiu da sala, sala apagada ou sessão perdida: a página decide pra onde ir.
    if ([401, 403, 404].includes(res.status)) return router.refresh()
    if (!res.ok) return
    show(await res.text())
  }, { everyMs: 6000, on: !_devAssignment })

  useExpiryRefetch(game, refetch)
  // O primeiro estado vem da página, sem a hora do servidor: num celular com o
  // relógio errado, os prazos só ficam certos depois de uma consulta.
  const [timedOnOpen] = useState(() => !!(initialState.turnExpiresAt || initialState.votingExpiresAt || initialState.guessExpiresAt))
  useEffect(() => { if (timedOnOpen) refetch() }, [timedOnOpen, refetch])

  /** O aviso já traz a partida. Sem ela, ou se veio fora de ordem, consulta. */
  const onNews = useCallback((msg: { data?: { state?: { id?: string } } }) => {
    const state = msg.data?.state
    if (state?.id === gameId && show(JSON.stringify(state))) return
    refetch()
  }, [gameId, show, refetch])

  useEffect(() => {
    if (_devAssignment) return
    const goOffline = () => setOffline(true)
    window.addEventListener('offline', goOffline)
    return () => window.removeEventListener('offline', goOffline)
  }, [_devAssignment])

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
      else setAssignmentFailed(true)
    }
    tryFetch()
    return () => { cancelled = true }
  }, [gameId, _devAssignment, assignmentTry])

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
    onNews(msg)
  })
  useAblyEvent(`room:${roomCode}`, 'turn:changed', onNews)
  useAblyEvent(`room:${roomCode}`, 'vote:cast', onNews)
  useAblyEvent(`room:${roomCode}`, 'answer:submitted', onNews)
  useAblyEvent(`room:${roomCode}`, 'answer:resolved', onNews)
  useAblyEvent(`room:${roomCode}`, 'team-answer:submitted', onNews)
  useAblyEvent(`room:${roomCode}`, 'guess:submitted', onNews)
  useAblyEvent(`room:${roomCode}`, 'bet:submitted', onNews)
  useAblyEvent(`room:${roomCode}`, 'team:switched', onNews)
  useAblyEvent(`room:${roomCode}`, 'team:renamed', onNews)
  useAblyEvent(`room:${roomCode}`, 'character:assigned', onNews)
  useAblyEvent(`room:${roomCode}`, 'character:vote-cast', onNews)
  useAblyEvent(`room:${roomCode}`, 'player:left', onNews)
  useAblyEvent(`room:${roomCode}`, 'tv:changed', onNews)
  useAblyEvent(`room:${roomCode}`, 'player:joined', onNews)
  useAblyEvent(`room:${roomCode}`, 'player:kicked', (msg) => {
    if (msg.data?.playerId === currentPlayerId) {
      resetRealtime()
      router.push('/')
    }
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

  /** Envia uma ação da partida e atualiza a tela. Devolve se deu certo: só
   *  limpar o que a pessoa digitou quando for `true`. */
  async function act(action: string, body?: unknown): Promise<boolean> {
    if (_devAssignment) return true
    const result = await run(`/api/games/${gameId}/${action}`, body)
    refetch()
    return result.ok
  }

  async function sendClue() {
    if (!clueInput.trim()) return
    if (await act('clue', { text: clueInput.trim() })) setClueInput('')
  }

  async function sendVote(targetId: string) {
    // Na hora: a carta já foi arremessada. Se o servidor recusar, ela volta.
    const previous = votedFor
    setVotedFor(targetId)
    if (!(await act('vote', { targetId }))) setVotedFor(previous)
  }

  async function sendAnswer() {
    if (!answerInput.trim()) return
    if (await act('answer', { text: answerInput.trim() })) setAnswerInput('')
  }

  async function sendTeamAnswer(value: string) {
    if (!value.trim()) return
    if (await act('team-answer', { value: value.trim() })) setTeamAnswerInput('')
  }

  async function sendGuess() {
    if (!guessInput.trim()) return
    if (await act('guess', { guess: guessInput.trim() })) setGuessInput('')
  }

  async function sendQsmGuess(value: number) {
    if (await act('submit-guess', { value })) setQsmGuessInput('')
  }

  function sendCardVote(targetId: string, ballot: string): Promise<boolean> {
    return act('card-vote', { targetId, ballot })
  }

  const sendChallenge = () => act('challenge')
  const sendSwitchTeam = (teamId: string) => act('switch-team', { teamId })
  const sendRenameTeam = (teamId: string, name: string) => act('rename-team', { teamId, name })
  const sendQsmBet = (targetPlayerId: string, amount: number) => act('submit-bet', { targetPlayerId, amount })
  const sendAdvanceReveal = () => act('advance-reveal', { fromKey: game.revealKey })
  const skipTeamAnswerPending = () => act('skip-team-answer')
  const skipCharacterWritePending = () => act('skip-character-write')
  const skipPendingGuesses = () => act('skip-pending-guesses')
  // A fase e o turno que o host está VENDO vão junto: um segundo toque atrasado
  // não pula a fase nem o jogador seguintes.
  const nextPhase = () => act('next-phase', { fromPhase: game.phase })
  const skipTurn = () => act('skip-turn', { turn: game.turnIndex })

  async function resetGame() {
    if (await act('reset')) router.refresh()
  }

  async function claimHost() {
    const result = await run(`/api/rooms/${roomCode}/transfer-host`)
    if (result.ok) router.refresh()
  }

  async function leaveGame() {
    // Um esbarrão tirava a pessoa da partida, e não dá pra voltar antes do fim.
    if (!confirmLeave) {
      setConfirmLeave(true)
      return
    }
    const result = await run(`/api/rooms/${roomCode}/leave`)
    if (!result.ok) return
    resetRealtime()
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
    (c) =>
      c.playerId === currentPlayerId &&
      (c.round !== undefined && game.clueRound !== undefined ? c.round === game.clueRound : c.order >= currentRoundStart),
  )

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

  // Em que passo a partida estava quando esta tela abriu.
  const [openedAt] = useState(game.revealKey)

  // O título vira etiqueta quando a pessoa precisa agir agora.
  const mustAct =
    (game.phase === 'clueGiving' && isMyTurn && !alreadyClued) ||
    (game.phase === 'answering' && game.modeId === 'top10-duvido' && isMyTurn) ||
    (game.phase === 'impostorGuess' && !tvTelling && game.guesserId === currentPlayerId) ||
    (game.phase === 'cluePicking' && game.pistas?.pickerId === currentPlayerId) ||
    (game.phase === 'medidaClue' && game.medida?.medidorId === currentPlayerId) ||
    leilaoTurn(game, currentPlayerId)

  useEffect(() => {
    if (!mustAct) return
    document.title = 'Sua vez! — Camaleão'
    try { navigator.vibrate?.([100, 50, 100]) } catch { /* sem suporte */ }
    return () => { document.title = 'Camaleão' }
  }, [mustAct])

  // Presencial: o que é de todo mundo toca só no celular do host, senão a mesa
  // inteira apita junto. "Sua vez" e "votei" tocam só no celular da pessoa.
  const play = useGameSounds()
  const playRef = useRef(play)
  useEffect(() => { playRef.current = play }, [play])
  useEffect(() => { if (mustAct) playRef.current('vez') }, [mustAct])
  // Com a cena na TV, quem toca é ela.
  const playsShared = !onTv && (isHost || sessionMode === 'online')
  const lastPhase = useRef(game.phase)
  useEffect(() => {
    if (lastPhase.current === game.phase) return
    lastPhase.current = game.phase
    if (!playsShared) return
    const opening = OPENING[`${game.modeId}.${game.phase}`] ?? OPENING[game.phase]
    if (opening) playRef.current(opening)
    // Estes têm sons próprios, no tempo das animações deles.
    if (game.phase === 'reveal' && !['amigo-da-onca', 'word-hint', 'hidden-name'].includes(game.modeId)) playRef.current('fim')
  }, [game.phase, game.modeId, playsShared])
  const playShared = useCallback((sound: GameSound) => {
    if (playsShared) playRef.current(sound)
  }, [playsShared])
  useTurnSounds(game, play, { meId: currentPlayerId, shared: playsShared })

  useWakeLock(!_devAssignment)

  // As próximas fases já ficam no aparelho, mesmo se a internet cair.
  useEffect(() => { preloadMode(game.modeId) }, [game.modeId])

  // Só estes dois modos têm segredo da própria pessoa; no Quem Sou Eu? é o
  // contrário (ela nunca pode ver o seu) e nos outros a carta é pública.
  const hasSecret = game.modeId === 'word-hint' || game.modeId === 'hidden-name'
  const shownPhase = tvTelling ? 'voting' : game.phase
  const secretCard = hasSecret && myAssignment ? (
    <SecretCard
      role={myAssignment.role}
      modeId={game.modeId}
      secret={myAssignment.secret}
      compact={game.phase !== 'clueGiving'}
      sessionMode={sessionMode}
    />
  ) : null

  return (
    <PlayerFaces players={game.players}>
    <Table modeId={game.modeId} style={{ position: 'relative', zIndex: 0, minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      {offline && <p role="status" className="cml-offline">Sem conexão. Tentando voltar...</p>}
      <ActionError message={actionError} onClose={clearError} />
      <TvNotice on={tvOn} />
      <GameHeader
        eyebrow={`${roomCode} · ${phaseLabel(shownPhase, game.modeId)}`}
        title={mustAct ? 'Sua vez!' : phaseTitleShort(shownPhase, game.modeId)}
        alert={mustAct}
        action={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {tour && <TourHelpButton onClick={() => setTourOpen(true)} />}
            <button type="button" className="cml-icon-btn" onClick={() => setSettingsOpen(true)} aria-label="Opções">
              <Settings size={20} />
            </button>
          </div>
        }
      />

      <div
        style={{
          flex: 1,
          padding: '16px var(--spacing-gutter) 0',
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

        {/* top10-duvido: o tema é público, não é segredo. No fim, a lista mostra o dela. */}
        {game.modeId === 'top10-duvido' && game.top10Title && game.phase !== 'reveal' && (
          <div>
            <p className="phase-round">
              {(game.top10ListNumber ?? 1) > 1 ? `Saíram os 10! Lista ${game.top10ListNumber}` : 'A lista é'}
            </p>
            <h2 className="phase-question">{game.top10Title}</h2>
          </div>
        )}

        {/* Flash "Você é o Impostor" — só word-hint + sessão online (§6) */}
        <ImpostorFlash show={showImpostorFlash} onDone={() => setShowImpostorFlash(false)} />

        {/* Sem o card a pessoa jogaria sem saber a palavra: avisa e deixa tentar. */}
        {!myAssignment && assignmentFailed && game.phase !== 'reveal' && (
          <Card variant="gold" padding={14}>
            <p style={{ margin: '0 0 10px', fontSize: 15, fontWeight: 700, color: 'var(--color-ink)' }}>
              Não consegui buscar seu card.
            </p>
            <Button variant="primary" size="md" fullWidth onClick={() => { setAssignmentFailed(false); setAssignmentTry((n) => n + 1) }}>
              Tentar de novo
            </Button>
          </Card>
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
            card={secretCard}
            onTv={onTv}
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
            me={game.players.find((p) => p.id === currentPlayerId)}
            gameId={gameId}
            roomCode={roomCode}
            sessionMode={sessionMode}
            isHost={isHost}
            onAdvance={nextPhase}
            loading={loading}
            onTv={onTv}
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
            card={secretCard}
            onTv={onTv}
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
            onTv={onTv}
            onSound={playShared}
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
            onTv={onTv}
            onSound={playShared}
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
            onTv={onTv}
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
            onTv={onTv}
          />
        )}

        {/* ── Fase: roundReveal (who-knows-you) ── */}
        {game.phase === 'roundReveal' && game.modeId === 'who-knows-you' && (
          <TvHold key={game.revealKey ?? game.revealStep} on={onTv && game.revealStep > 0} ms={teamRevealMs(game)}>
          <PhaseRoundReveal
            game={game}
            currentPlayerId={currentPlayerId}
            onSound={playShared}
            isHost={isHost}
            onAdvance={sendAdvanceReveal}
            loading={loading}
            onTv={onTv}
          />
          </TvHold>
        )}

        {/* ── Fase: roundReveal (quem-sabe-mais) ── */}
        {game.phase === 'roundReveal' && game.modeId === 'quem-sabe-mais' && (
          <PhaseQsmRoundReveal
            key={`qsm-round-${game.qsmCurrentRoundIndex}`}
            game={game}
            currentPlayerId={currentPlayerId}
            onTv={onTv}
            isHost={isHost}
            onAdvance={sendAdvanceReveal}
            loading={loading}
            onSound={playShared}
            resumed={openedAt === game.revealKey}
          />
        )}

        {/* ── amigo-da-onca ── */}
        {game.phase === 'cardVoting' && game.onca && (
          <PhaseCardVoting
            // Carta nova ou revota: remonta, pra não sobrar o voto anterior.
            key={game.onca.ballot}
            gameId={gameId}
            onca={game.onca}
            players={game.players}
            expiresAt={game.turnExpiresAt}
            currentPlayerId={currentPlayerId}
            isHost={isHost}
            loading={loading}
            onVote={sendCardVote}
            onSound={playShared}
            onClose={skipPendingGuesses}
            onTv={onTv}
          />
        )}
        {game.phase === 'roundReveal' && game.onca?.lastRound && (
          <TvHold key={game.onca.ballot} on={onTv} ms={oncaRoundMs(game.onca.lastRound)}>
          <PhaseCardReveal
            settled={onTv}
            onca={game.onca}
            round={game.onca.lastRound}
            onSound={playShared}
            players={game.players}
            isHost={isHost}
            loading={loading}
            onNext={sendAdvanceReveal}
          />
          </TvHold>
        )}

        {/* ── pistas ── */}
        {game.pistas && game.phase !== 'reveal' && (
          <PhasePistas
            gameId={gameId}
            game={game}
            pistas={game.pistas}
            currentPlayerId={currentPlayerId}
            isHost={isHost}
            loading={loading}
            onMove={(move) => act('pistas', move)}
            onSound={playShared}
            preview={_devPistas}
            onTv={onTv}
          />
        )}

        {/* ── conversa-fiada ── */}
        {game.fiada && game.phase !== 'reveal' && (
          <PhaseFiada
            gameId={gameId}
            game={game}
            fiada={game.fiada}
            currentPlayerId={currentPlayerId}
            isHost={isHost}
            loading={loading}
            onMove={(move) => act('fiada', move)}
            onSound={playShared}
            onTv={onTv}
          />
        )}

        {/* ── na-medida ── */}
        {game.medida && game.phase !== 'reveal' && (
          <PhaseMedida
            gameId={gameId}
            phase={game.phase}
            medida={game.medida}
            players={game.players}
            currentPlayerId={currentPlayerId}
            isHost={isHost}
            loading={loading}
            onMove={(move) => act('medida', move)}
            onSound={playShared}
            preview={_devMedida}
            onTv={onTv}
          />
        )}

        {/* ── ranking-maluco ── */}
        {game.rank && game.phase !== 'reveal' && (
          <PhaseRank
            gameId={gameId}
            phase={game.phase}
            rank={game.rank}
            players={game.players}
            currentPlayerId={currentPlayerId}
            isHost={isHost}
            loading={loading}
            onMove={(move) => act('ranking', move)}
            onSound={playShared}
            preview={_devRank}
            onTv={onTv}
          />
        )}

        {/* ── stop ── */}
        {game.stop && game.phase !== 'reveal' && (
          <PhaseStop
            gameId={gameId}
            phase={game.phase}
            stop={game.stop}
            expiresAt={game.turnExpiresAt}
            players={game.players}
            currentPlayerId={currentPlayerId}
            isHost={isHost}
            loading={loading}
            onMove={(move) => act('stop', move)}
            onSound={playShared}
            onTv={onTv}
          />
        )}

        {/* ── quem-da-menos ── */}
        {game.leilao && game.phase !== 'reveal' && (
          <PhaseLeilao
            gameId={gameId}
            phase={game.phase}
            leilao={game.leilao}
            expiresAt={game.turnExpiresAt}
            players={game.players}
            currentPlayerId={currentPlayerId}
            isHost={isHost}
            loading={loading}
            onMove={(move) => act('leilao', move)}
            onSound={playShared}
          />
        )}

        {/* ── Fase: voting ── */}
        {game.phase === 'voting' && (
          <PhaseVoting
            // Revota: a fase continua 'voting', então é a key que zera tempo e
            // contagem. Não serve votingExpiresAt: o acerto de relógio mexe nele
            // a cada consulta, e a carta sumia da mão no meio do arremesso.
            key={game.votingRound ?? 0}
            game={game}
            currentPlayerId={currentPlayerId}
            votedFor={votedFor}
            loading={loading}
            onVote={sendVote}
            isHost={isHost}
            onForce={nextPhase}
            card={secretCard}
          />
        )}

        {/* ── Fase: impostorGuess ── */}
        {tvTelling && <LookAtTv />}
        {game.phase === 'impostorGuess' && !tvTelling && (
          <PhaseGuess
            isImpostor={game.guesserId ? game.guesserId === currentPlayerId : myAssignment?.role === 'impostor'}
            isHost={isHost}
            onSkip={nextPhase}
            guessInput={guessInput}
            setGuessInput={setGuessInput}
            onGuess={sendGuess}
            loading={loading}
            onTv={onTv}
            caught={openedOn === 'impostorGuess' ? undefined : game.players.find((p) => p.id === game.guesserId)}
            onSound={playShared}
          />
        )}

        {/* ── Fase: reveal ── */}
        {game.phase === 'reveal' && game.result && (
          <TvHold on={onTv} ms={tvEndMs(game)}>
          <PhaseReveal
            settled={onTv}
            fresh={openedOn !== 'reveal'}
            guesserId={game.guesserId}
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
            rank={game.rank}
            stop={game.stop}
            leilao={game.leilao}
            qsmPlayerCoins={game.qsmPlayerCoins}
            qsmRoundHistory={game.qsmRoundHistory}
            qsmScoringMode={game.qsmScoringMode}
            onca={game.onca}
            pistas={game.pistas}
            fiada={game.fiada}
            medida={game.medida}
            onSound={playShared}
          />
          </TvHold>
        )}

      </div>

      {/* Opções — engrenagem no header */}
      <Sheet
        open={settingsOpen}
        onClose={() => { setSettingsOpen(false); setConfirmEndMatch(false); setFlagStatus('idle') }}
        title="Opções"
        maxHeight="60%"
      >
        <div style={{ marginBottom: 14 }}><SoundToggle /></div>
        {myAssignment && (
          <div style={{ marginBottom: 20 }}>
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
            <p style={{ margin: '8px 0 0', fontSize: 15, color: 'var(--color-ink-soft)', fontWeight: 600, textAlign: 'center' }}>
              Achou confusa ou fácil demais? Marca aqui, sem parar o jogo.
            </p>
          </div>
        )}
        {isHost ? (
          confirmEndMatch ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <p style={{ margin: 0, fontSize: 16, fontWeight: 600, color: 'var(--color-ink)', lineHeight: 1.35 }}>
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
          <p style={{ margin: 0, fontSize: 16, fontWeight: 600, color: 'var(--color-ink-soft)', textAlign: 'center' }}>
            Só o host pode encerrar a partida.
          </p>
        )}
        {/* Longe da ação principal e com confirmação: não dá pra voltar. */}
        <div style={{ marginTop: 14 }}>
          <Button variant="ghost" size="md" fullWidth onClick={leaveGame}>
            <LogOut size={15} /> {confirmLeave ? 'Sair mesmo? Não dá pra voltar' : 'Sair da partida'}
          </Button>
          {confirmLeave && (
            <Button variant="secondary" size="md" fullWidth onClick={() => setConfirmLeave(false)} style={{ marginTop: 8 }}>
              Continuar jogando
            </Button>
          )}
        </div>
      </Sheet>

      {tour && <TourSheet open={tourOpen} onClose={() => setTourOpen(false)} tour={tour} />}
    </Table>
    </PlayerFaces>
  )
}

// ── Sub-componentes de fase ────────────────────────────────────


// ── Helpers ───────────────────────────────────────────────────

