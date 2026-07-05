'use client'

import { redirect } from 'next/navigation'
import { useState } from 'react'
import { GameScreen } from '@/components/game/game-screen'

if (process.env.NODE_ENV === 'production') redirect('/')

// ─── Dados mockados ───────────────────────────────────────────────────────────

const PLAYERS = [
  { id: 'p1', nick: 'Você', color: '#3b82f6', isHost: true, connected: true },
  { id: 'p2', nick: 'Bob', color: '#22c55e', isHost: false, connected: true },
  { id: 'p3', nick: 'Carlos', color: '#ef4444', isHost: false, connected: true },
  { id: 'p4', nick: 'Diana', color: '#a855f7', isHost: false, connected: true },
]

type Phase = 'clueGiving' | 'discussion' | 'voting' | 'impostorGuess' | 'answering' | 'reveal'
type ModeId = 'word-hint' | 'hidden-name' | 'top10-duvido'
type Role = 'civilian' | 'impostor'

const PHASES_WORD_HINT: Phase[] = ['clueGiving', 'discussion', 'voting', 'impostorGuess', 'reveal']
const PHASES_HIDDEN_NAME: Phase[] = ['clueGiving', 'discussion', 'voting', 'reveal']
const PHASES_TOP10: Phase[] = ['answering', 'reveal']

const PHASE_LABELS: Record<Phase, string> = {
  clueGiving: 'Dicas',
  discussion: 'Discussão',
  voting: 'Votação',
  impostorGuess: 'Palpite',
  answering: 'Respostas',
  reveal: 'Resultado',
}

const MOCK_CLUES_DONE = [
  { playerId: 'p2', nick: 'Bob', text: 'música', order: 0 },
  { playerId: 'p3', nick: 'Carlos', text: 'jovem', order: 1 },
  { playerId: 'p4', nick: 'Diana', text: 'internacional', order: 2 },
]

function buildGameState(phase: Phase, modeId: ModeId, isMyTurn: boolean, myTurnDone: boolean) {
  const turnOrder = ['p2', 'p3', 'p4', 'p1']

  let clues = MOCK_CLUES_DONE
  let currentTurnPlayerId: string | null = null

  if (phase === 'clueGiving') {
    if (isMyTurn) {
      clues = MOCK_CLUES_DONE
      currentTurnPlayerId = 'p1'
    } else if (myTurnDone) {
      clues = [
        ...MOCK_CLUES_DONE,
        { playerId: 'p1', nick: 'Você', text: 'pop', order: 3 },
      ]
      currentTurnPlayerId = null
    } else {
      clues = MOCK_CLUES_DONE.slice(0, 1)
      currentTurnPlayerId = 'p3'
    }
  }

  const revealSecrets =
    modeId === 'word-hint'
      ? {
          civilian: { word: 'Sabrina Carpenter', label: 'palavra' },
          impostor: { hint: 'cantora pop', label: 'dica' },
        }
      : {
          civilian: { name: 'Messi', commonTerm: 'Messi', outlierTerm: 'LeBron James', theme: 'atletas mais famosos do mundo' },
          impostor: { name: 'LeBron James', commonTerm: 'Messi', outlierTerm: 'LeBron James', theme: 'atletas mais famosos do mundo' },
        }

  // top10-duvido: preview usa os toggles de turno (isMyTurn/myTurnDone) pra
  // simular "minha vez" / "aguardando resposta pendente" / "log de respostas".
  const livesByPlayer = modeId === 'top10-duvido' ? { p1: 2, p2: 1, p3: 0, p4: 2 } : null
  let answeringCurrentTurn: string | null = null
  let pendingAnswer: { playerId: string; text: string } | null = null
  const mockAnswers = [
    { playerId: 'p4', nick: 'Diana', text: 'Tóquio', order: 0, challenged: true, valid: true as boolean | null },
    { playerId: 'p2', nick: 'Bob', text: 'Paris', order: 1, challenged: false, valid: null as boolean | null },
  ]

  if (phase === 'answering') {
    if (isMyTurn) {
      // Sem prazo: dá pra ter uma pendente de outro jogador E ser minha vez ao mesmo tempo
      answeringCurrentTurn = 'p1'
      pendingAnswer = { playerId: 'p4', text: 'Cidade do México' }
    } else if (myTurnDone) {
      answeringCurrentTurn = 'p2'
    } else {
      answeringCurrentTurn = 'p4'
      pendingAnswer = { playerId: 'p4', text: 'Cidade do México' }
    }
  }

  const top10Reveal = {
    title: 'cidades mais populosas do mundo',
    valueLabel: 'população',
    targets: [
      { rank: 1, id: 'Tóquio', names: ['Tóquio'], value: '37,4 milhões' },
      { rank: 2, id: 'Deli', names: ['Deli'], value: '32,9 milhões' },
      { rank: 3, id: 'Xangai', names: ['Xangai'], value: '29,2 milhões' },
    ],
    log: [
      { playerId: 'p4', nick: 'Diana', text: 'Tóquio', matchedItem: 'Tóquio', valid: true, challengedBy: 'p2', order: 0 },
      { playerId: 'p2', nick: 'Bob', text: 'Paris', matchedItem: null, valid: false, challengedBy: null, order: 1 },
    ],
  }

  return {
    id: 'dev-game',
    phase,
    modeId,
    turnOrder,
    currentTurnPlayerId: phase === 'answering' ? answeringCurrentTurn : currentTurnPlayerId,
    top10Title: modeId === 'top10-duvido' ? 'cidades mais populosas do mundo' : null,
    clues,
    voteCount: phase === 'voting' ? 2 : 0,
    votedPlayerIds: phase === 'voting' ? ['p2', 'p4'] : [],
    eligibleVoters: 4,
    votingExpiresAt: phase === 'voting' ? Date.now() + 30_000 : null,
    livesByPlayer,
    pendingAnswer,
    answers: modeId === 'top10-duvido' ? mockAnswers : [],
    result:
      phase === 'reveal'
        ? modeId === 'top10-duvido'
          ? {
              winner: 'players' as const,
              impostorIds: [],
              eliminatedId: null,
              winnerPlayerIds: ['p1'],
              reason: 'Último jogador de pé venceu',
              top10Reveal,
            }
          : {
              winner: 'civilian' as const,
              impostorIds: ['p3'],
              eliminatedId: 'p3',
              reason: 'Carlos foi o mais votado e era o impostor.',
              revealSecrets,
            }
        : null,
    players: PLAYERS,
  }
}

function buildAssignment(modeId: ModeId, role: Role) {
  if (modeId === 'word-hint') {
    return role === 'civilian'
      ? { role: 'civilian' as const, isDealer: false, secret: { word: 'Sabrina Carpenter', label: 'palavra' } }
      : { role: 'impostor' as const, isDealer: false, secret: { hint: 'cantora pop', label: 'dica' } }
  }
  if (modeId === 'top10-duvido') {
    return { role: 'civilian' as const, isDealer: false, secret: {} }
  }
  // hidden-name
  return role === 'civilian'
    ? { role: 'civilian' as const, isDealer: false, secret: { name: 'Messi', commonTerm: 'Messi', outlierTerm: 'LeBron James', theme: 'atletas mais famosos do mundo' } }
    : { role: 'impostor' as const, isDealer: false, secret: { name: 'LeBron James', commonTerm: 'Messi', outlierTerm: 'LeBron James', theme: 'atletas mais famosos do mundo' } }
}

// ─── Página ───────────────────────────────────────────────────────────────────

export default function DevPreviewPage() {
  const [modeId, setModeId] = useState<ModeId>('word-hint')
  const [phase, setPhase] = useState<Phase>('discussion')
  const [role, setRole] = useState<Role>('civilian')
  const [isHost, setIsHost] = useState(true)
  const [isMyTurn, setIsMyTurn] = useState(false)
  const [myTurnDone, setMyTurnDone] = useState(false)

  const availablePhases =
    modeId === 'word-hint' ? PHASES_WORD_HINT : modeId === 'hidden-name' ? PHASES_HIDDEN_NAME : PHASES_TOP10
  const safePhase = availablePhases.includes(phase) ? phase : availablePhases[0]

  const gameState = buildGameState(safePhase, modeId, isMyTurn, myTurnDone)
  const assignment = buildAssignment(modeId, role)

  const key = `${safePhase}-${modeId}-${role}-${isHost}-${isMyTurn}-${myTurnDone}`

  return (
    <div style={{ display: 'flex', height: '100dvh', background: '#090909', fontFamily: 'system-ui, sans-serif' }}>

      {/* Painel de controles */}
      <aside style={{
        width: 220,
        borderRight: '1px solid #1a1a1a',
        padding: '16px 14px',
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
        overflowY: 'auto',
        flexShrink: 0,
      }}>
        <div>
          <p style={{ fontSize: '10px', color: '#555', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 2 }}>
            DEV PREVIEW
          </p>
          <p style={{ fontSize: '11px', color: '#444', lineHeight: 1.4 }}>
            Simule qualquer tela sem criar sala.
          </p>
        </div>

        {/* Modo */}
        <ControlGroup label="Modo">
          {(['word-hint', 'hidden-name', 'top10-duvido'] as ModeId[]).map((m) => (
            <ControlBtn
              key={m}
              active={modeId === m}
              onClick={() => { setModeId(m); setPhase(m === 'word-hint' ? phase : m === 'hidden-name' ? 'discussion' : 'answering') }}
            >
              {m === 'word-hint' ? '🔤 Palavra & Dica' : m === 'hidden-name' ? '🎭 Impostor Disfarçado' : '🔟 Top 10 & Duvido'}
            </ControlBtn>
          ))}
        </ControlGroup>

        {/* Fase */}
        <ControlGroup label="Fase">
          {availablePhases.map((p) => (
            <ControlBtn key={p} active={safePhase === p} onClick={() => setPhase(p)}>
              {PHASE_LABELS[p]}
            </ControlBtn>
          ))}
        </ControlGroup>

        {/* Papel */}
        <ControlGroup label="Seu papel">
          <ControlBtn active={role === 'civilian'} onClick={() => setRole('civilian')}>
            👤 Civil
          </ControlBtn>
          <ControlBtn active={role === 'impostor'} onClick={() => setRole('impostor')}>
            🎭 Impostor
          </ControlBtn>
        </ControlGroup>

        {/* Host */}
        <ControlGroup label="Permissão">
          <ControlBtn active={isHost} onClick={() => setIsHost(true)}>Host</ControlBtn>
          <ControlBtn active={!isHost} onClick={() => setIsHost(false)}>Jogador</ControlBtn>
        </ControlGroup>

        {/* Opções de fase clueGiving / answering */}
        {(safePhase === 'clueGiving' || safePhase === 'answering') && (
          <ControlGroup label={safePhase === 'answering' ? 'Turno (respostas)' : 'Turno (dicas)'}>
            <ControlBtn active={!isMyTurn && !myTurnDone} onClick={() => { setIsMyTurn(false); setMyTurnDone(false) }}>
              {safePhase === 'answering' ? 'Resposta pendente' : 'Vez do outro'}
            </ControlBtn>
            <ControlBtn active={isMyTurn} onClick={() => { setIsMyTurn(true); setMyTurnDone(false) }}>
              Minha vez
            </ControlBtn>
            <ControlBtn active={myTurnDone && !isMyTurn} onClick={() => { setIsMyTurn(false); setMyTurnDone(true) }}>
              {safePhase === 'answering' ? 'Aguardando outro' : 'Já joguei'}
            </ControlBtn>
          </ControlGroup>
        )}

        <div style={{ marginTop: 'auto', padding: '10px 0', borderTop: '1px solid #1a1a1a' }}>
          <p style={{ fontSize: '10px', color: '#333', lineHeight: 1.5 }}>
            Jogador fixo: <span style={{ color: '#555' }}>Você (p1)</span><br />
            Impostor mockado: <span style={{ color: '#555' }}>Carlos</span>
          </p>
        </div>
      </aside>

      {/* Preview */}
      <main style={{ flex: 1, overflow: 'auto', position: 'relative' }}>
        {/* Badge DEV */}
        <div style={{
          position: 'absolute', top: 12, right: 12, zIndex: 10,
          fontSize: '10px', color: '#555', background: '#111',
          border: '1px solid #222', borderRadius: 100,
          padding: '3px 10px', fontFamily: 'monospace', letterSpacing: '0.06em',
        }}>
          DEV · {modeId} · {safePhase}
        </div>

        <GameScreen
          key={key}
          roomCode="DEV"
          gameId="dev-game"
          initialState={gameState}
          currentPlayerId="p1"
          isHost={isHost}
          _devAssignment={assignment}
        />
      </main>
    </div>
  )
}

// ─── Componentes de controle ─────────────────────────────────────────────────

function ControlGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p style={{ fontSize: '10px', color: '#555', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>
        {label}
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {children}
      </div>
    </div>
  )
}

function ControlBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: active ? '#fff' : '#141414',
        color: active ? '#000' : '#666',
        border: active ? 'none' : '1px solid #222',
        borderRadius: 8,
        padding: '7px 10px',
        fontSize: '12px',
        fontWeight: active ? 600 : 400,
        cursor: 'pointer',
        textAlign: 'left',
        transition: 'all 0.1s',
      }}
    >
      {children}
    </button>
  )
}
