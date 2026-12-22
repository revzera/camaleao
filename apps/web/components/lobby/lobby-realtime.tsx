'use client'

import { useState, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Play, LogOut, Copy, Check, Users, VenetianMask,
  Link as LinkIcon, Repeat2, Minus, Plus, X, Trophy, Crown,
} from 'lucide-react'
import { useAblyEvent, useAblyPresenceSync, resetRealtime } from '@/lib/realtime/client'
import { postAction } from '@/lib/hooks/use-game-action'
import { ModeCarousel } from './mode-carousel'
import { Sheet } from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar } from '@/components/ui/avatar'
import { modesMeta, type ModeMeta } from '@/lib/game/modes/meta'
import type { WinRuleId } from '@/lib/game/types'
import { Lightbulb, Sparkles, CircleCheckBig, TriangleAlert, Wifi, MapPin, Image as ImageIcon, HeartHandshake, Clock, Drama } from 'lucide-react'
import { CamaleaoBackground } from '@/components/ui/background'
import { BackgroundSwatchPicker } from '@/components/ui/background-picker'
import { ThemeSwitcher } from '@/components/ui/theme-toggle'
import { useBackgroundVariant } from '@/lib/hooks/use-background-variant'
import { TourSheet, MODE_TOURS } from '@/components/game/tour-sheet'

// ── icons per mode id ────────────────────────────────────────────
import type { LucideIcon } from 'lucide-react'
const MODE_ICONS: Record<string, LucideIcon> = {
  'word-hint':     Lightbulb,
  'hidden-name':   VenetianMask,
  'top10-duvido':  Sparkles,
  'who-knows-you': HeartHandshake,
  'who-am-i':      Drama,
}

// ── win rule catalogue ───────────────────────────────────────────
const WIN_RULES: { id: WinRuleId; name: string; desc: string }[] = [
  { id: 'IMPOSTOR_VOTED_LOSES',            name: 'Pegou, perdeu',  desc: 'Impostor mais votado perde na hora.' },
  { id: 'IMPOSTOR_VOTED_BUT_GUESSES_WINS', name: 'Última chance',  desc: 'Pego, o impostor pode adivinhar a palavra e virar.' },
  { id: 'IMPOSTOR_NOT_VOTED_WINS',         name: 'Passou batido',  desc: 'Impostor vence se não for o mais votado.' },
  { id: 'TIE_NO_ELIMINATION',              name: 'Empate',         desc: 'Empate na votação → ninguém sai, revota.' },
]

type PickerKey = 'rule' | 'content' | 'impostors' | 'rounds' | 'lives' | 'teams' | 'teamSize' | 'scoring' | 'session' | 'contentRating' | 'background' | 'answerTime' | 'qsmScoring' | null

const SCORING_MODES = [
  { id: 'mamao', name: 'Mamão com açúcar', desc: '2 de 3 respostas iguais = 5 pts. As 3 iguais = 10 pts.' },
  { id: 'melhores-amigos', name: 'Melhores amigos', desc: 'Só pontua (10 pts) se os 3 acertarem juntos.' },
] as const

const QSM_SCORING_MODES = [
  { id: 'coins', name: 'Moedas por colocação', desc: 'Pódio de moedas (1º/2º/3º) — aposte tudo na rodada final.' },
  { id: 'closest-farthest', name: 'Mais perto / mais longe', desc: '+1 pra quem chega mais perto, -1 pra quem chuta mais longe. Sem aposta.' },
] as const

const CONTENT_RATINGS = [
  { id: 'family', name: 'Family friendly', desc: 'Só perguntas leves, sem climão.' },
  { id: 'roupa-suja', name: 'Roupa suja', desc: 'Perguntas ácidas e pesadas entram na mistura.' },
] as const

const ANSWER_TIME_OPTIONS = [
  { id: 30, name: '30s', desc: 'Rápido, sem tempo pra pensar demais.' },
  { id: 45, name: '45s', desc: 'O padrão — dá pra pensar sem travar o jogo.' },
  { id: 60, name: '60s', desc: 'Mais folga pra respostas mais elaboradas.' },
  { id: 90, name: '90s', desc: 'Bem tranquilo, pra grupos mais lentos no digitar.' },
  { id: 0, name: 'Sem limite', desc: 'Ninguém é pulado automaticamente — o host pula na mão se quiser.' },
] as const

// quem-sabe-mais: palpite numérico é rápido de digitar, então as opções são
// mais curtas que as do word-hint (que envolve pensar numa palavra).
const QSM_ANSWER_TIME_OPTIONS = [
  { id: 10, name: '10s', desc: 'Bem apertado — só pra quem já manja do jogo.' },
  { id: 15, name: '15s', desc: 'O padrão — dá pra pensar num palpite rápido.' },
  { id: 20, name: '20s', desc: 'Um pouco mais de folga.' },
  { id: 30, name: '30s', desc: 'Tranquilo, sem pressa.' },
  { id: 0, name: 'Sem limite', desc: 'Ninguém é desqualificado automaticamente — o host fecha a rodada na mão se quiser.' },
] as const

// top10-duvido: um turno é só "dizer 1 item da lista", então as opções são
// mais longas que as do word-hint/quem-sabe-mais — dá tempo de puxar da
// memória sem travar quem já respondeu tudo que sabia.
const TOP10_ANSWER_TIME_OPTIONS = [
  { id: 45, name: '45s', desc: 'Rápido — mantém o ritmo do jogo.' },
  { id: 60, name: '1min', desc: 'O padrão — dá tempo de pensar num item novo.' },
  { id: 90, name: '1min30s', desc: 'Bem tranquilo, pra grupos mais lentos.' },
  { id: 0, name: 'Sem tempo', desc: 'Ninguém é pulado automaticamente — o turno espera o quanto for preciso.' },
] as const

function answerTimeOptionsFor(modeId: string) {
  if (modeId === 'quem-sabe-mais') return QSM_ANSWER_TIME_OPTIONS
  if (modeId === 'top10-duvido') return TOP10_ANSWER_TIME_OPTIONS
  return ANSWER_TIME_OPTIONS
}

const TEAM_SIZE_OPTIONS = [
  { id: 2, name: '2 por time', desc: 'Times mais enxutos — dá pra jogar com só 4 pessoas.' },
  { id: 3, name: '3 por time', desc: 'O padrão original do Bronexão.' },
] as const
type Top10ListSummary = { id: string; title: string; category: string }

interface Player {
  id: string
  nick: string
  color: string
  isHost: boolean
  connected: boolean
}

type RoomStats = Record<string, { games: number; wins: number }>

interface LobbyRealtimeProps {
  roomCode: string
  initialPlayers: Player[]
  initialStats: RoomStats
  currentPlayerId: string
  currentNick: string
  isHost: boolean
  inviteUrl?: string
  initialSessionMode?: 'local' | 'online'
  initialModeId?: string | null
  initialConfig?: Record<string, unknown> | null
}

const SESSION_MODES = [
  { id: 'local', name: 'Presencial', desc: 'Todo mundo no mesmo lugar — cards ficam ocultos até tocar (evita vazar pela luz da tela).' },
  { id: 'online', name: 'Online', desc: 'Cada um na sua casa — cards já vêm abertos, com animações de revelação.' },
] as const

// ── sub-components ───────────────────────────────────────────────

function SectionLabel({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 11 }}>
      <Badge tone="neutral">{children}</Badge>
      {right && (
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12, color: 'var(--color-ink-soft)' }}>
          {right}
        </span>
      )}
    </div>
  )
}

function RosterStrip({
  players,
  currentPlayerId,
  isHost,
  onKick,
  stats,
}: {
  players: Player[]
  currentPlayerId: string
  isHost: boolean
  onKick: (id: string) => void
  stats: RoomStats
}) {
  // Campeão = quem tem mais vitórias na sala (empate mostra coroa nos dois)
  const maxWins = Math.max(0, ...players.map((p) => stats[p.id]?.wins ?? 0))

  return (
    <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 4, scrollbarWidth: 'none' }}>
      {players.map((p, i) => {
        const entry = stats[p.id]
        const wins = entry?.wins ?? 0
        const gamesPlayed = entry?.games ?? 0
        const isChampion = maxWins > 0 && wins === maxWins
        return (
          <div
            key={p.id}
            title={`${p.nick} — ${wins} vitória${wins === 1 ? '' : 's'} em ${gamesPlayed} partida${gamesPlayed === 1 ? '' : 's'}`}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flexShrink: 0, width: 54 }}
          >
            <div style={{ position: 'relative' }}>
              {isChampion && (
                <Crown
                  size={16}
                  fill="var(--color-marigold)"
                  color="var(--color-ink)"
                  style={{ position: 'absolute', top: -13, left: '50%', transform: 'translateX(-50%) rotate(-8deg)', zIndex: 1 }}
                />
              )}
              <Avatar nick={p.nick} color={p.color} size={48} connected={p.connected} tilt={i % 2 ? 5 : -5} />
              {/* Kick button — host sees X on non-host players */}
              {isHost && !p.isHost && p.id !== currentPlayerId && (
                <button
                  type="button"
                  onClick={() => onKick(p.id)}
                  aria-label={`Kick ${p.nick}`}
                  style={{
                    position: 'absolute', top: -5, right: -5,
                    width: 18, height: 18, borderRadius: '50%',
                    border: '2px solid var(--color-ink)',
                    background: 'var(--color-paper)',
                    cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  <X size={9} />
                </button>
              )}
              {wins > 0 && (
                <div style={{
                  position: 'absolute', bottom: -4, right: -6,
                  display: 'flex', alignItems: 'center', gap: 2,
                  background: 'var(--color-paper)', border: '2px solid var(--color-ink)',
                  borderRadius: 99, padding: '1px 5px 1px 3px',
                }}>
                  <Trophy size={9} color="var(--color-marigold)" fill="var(--color-marigold)" />
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 10, color: 'var(--color-ink)' }}>
                    {wins}
                  </span>
                </div>
              )}
            </div>
            <span style={{
              fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12,
              color: 'var(--color-ink)',
              maxWidth: 54, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>
              {p.nick}{p.id === currentPlayerId ? '*' : ''}
            </span>
          </div>
        )
      })}
    </div>
  )
}

function SettingRow({
  icon: Icon,
  label,
  value,
  onClick,
  disabled = false,
}: {
  icon: LucideIcon
  label: string
  value: string
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      style={{
        display: 'flex', alignItems: 'center', gap: 13,
        width: '100%', textAlign: 'left', cursor: disabled ? 'default' : 'pointer',
        background: 'var(--color-paper)', border: '2.5px solid var(--color-ink)',
        borderRadius: 15, boxShadow: '2px 2px 0 var(--color-shadow-ink)',
        padding: '12px 14px', opacity: disabled ? 0.7 : 1,
      }}
    >
      <span style={{
        width: 36, height: 36, borderRadius: 11,
        border: '2.5px solid var(--color-ink)', background: 'var(--color-paper-2)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        <Icon size={17} />
      </span>
      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15.5, color: 'var(--color-ink)' }}>
        {label}
      </span>
      <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 7 }}>
        <span style={{
          fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 14,
          color: 'var(--color-ink-soft)', maxWidth: 120, overflow: 'hidden',
          textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          {value}
        </span>
        {!disabled && (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-ink-soft)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        )}
      </span>
    </button>
  )
}

function PickerRow({
  name,
  desc,
  on,
  onClick,
}: {
  name: string
  desc?: string
  on: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: 12,
        width: '100%', textAlign: 'left', cursor: 'pointer',
        background: on ? 'var(--color-marigold)' : 'var(--color-paper)',
        border: '2.5px solid var(--color-ink)', borderRadius: 14,
        boxShadow: on ? '3px 3px 0 var(--color-shadow-ink)' : '2px 2px 0 var(--color-shadow-ink)',
        transform: on ? 'none' : 'translate(1px, 1px)',
        padding: 13, transition: 'all 0.12s',
      }}
    >
      <span style={{ flex: 1 }}>
        <span style={{ display: 'block', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, color: 'var(--color-ink)' }}>
          {name}
        </span>
        {desc && (
          <span style={{ display: 'block', fontSize: 12.5, color: 'var(--color-ink-soft)', fontWeight: 500, marginTop: 2, lineHeight: 1.35 }}>
            {desc}
          </span>
        )}
      </span>
      <span style={{
        width: 24, height: 24, borderRadius: 99,
        border: '2.5px solid var(--color-ink)',
        background: on ? 'var(--color-ink)' : 'var(--color-paper)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        {on && <Check size={13} color="var(--color-paper)" />}
      </span>
    </button>
  )
}

function StepperRow({
  value,
  onChange,
  min,
  max,
  disabled = false,
}: {
  value: number
  onChange: (v: number) => void
  min: number
  max: number
  disabled?: boolean
}) {
  const atMin = disabled || value <= min
  const atMax = disabled || value >= max
  const btnStyle = (disabled: boolean): React.CSSProperties => ({
    width: 34, height: 34, borderRadius: 10,
    border: '2.5px solid var(--color-ink)', background: 'var(--color-paper)',
    boxShadow: disabled ? 'none' : '2px 2px 0 var(--color-shadow-ink)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.35 : 1,
  })
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      background: 'var(--color-paper-2)', border: '2.5px solid var(--color-ink)',
      borderRadius: 14, padding: '14px 16px', boxShadow: '2px 2px 0 var(--color-shadow-ink)',
    }}>
      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, color: 'var(--color-ink)' }}>
        {value}
      </span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <button type="button" disabled={atMin} onClick={() => onChange(Math.max(min, value - 1))} style={btnStyle(atMin)} aria-label="Menos">
          <Minus size={15} />
        </button>
        <button type="button" disabled={atMax} onClick={() => onChange(Math.min(max, value + 1))} style={btnStyle(atMax)} aria-label="Mais">
          <Plus size={15} />
        </button>
      </div>
    </div>
  )
}

// ── Copy button with tick feedback ───────────────────────────────
function CopyBtn({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* ignore */ }
  }
  return (
    <Button variant="secondary" size="sm" onClick={handleCopy}>
      {copied ? <Check size={15} /> : <Copy size={15} />}
      {copied ? 'Copiado' : 'Copiar'}
    </Button>
  )
}

// ══ Main component ════════════════════════════════════════════════

export function LobbyRealtime({
  roomCode,
  initialPlayers,
  initialStats,
  currentPlayerId,
  currentNick,
  isHost,
  inviteUrl,
  initialSessionMode = 'local',
  initialModeId,
  initialConfig,
}: LobbyRealtimeProps) {
  const router = useRouter()
  const cfg = initialConfig ?? {}
  const initialMode = modesMeta.find((m) => m.id === initialModeId) ?? modesMeta[0]
  const [players, setPlayers] = useState(initialPlayers)
  const [stats, setStats] = useState<RoomStats>(initialStats)
  const [sessionMode, setSessionMode] = useState<'local' | 'online'>(initialSessionMode)
  const [bgVariant, setBgVariant] = useBackgroundVariant()
  const [tourModeId, setTourModeId] = useState<string | null>(null)
  const [tourOpen, setTourOpen] = useState(false)
  const [changingSessionMode, setChangingSessionMode] = useState(false)
  const [selectedMode, setSelectedMode] = useState<ModeMeta>(initialMode)
  const [contentSource, setContentSource] = useState<'library' | 'hostCustom'>(
    (cfg.contentSource as 'library' | 'hostCustom') ?? 'library',
  )
  const [winRule, setWinRule] = useState<WinRuleId>((cfg.winRule as WinRuleId) ?? 'IMPOSTOR_VOTED_LOSES')
  const [category, setCategory] = useState((cfg.category as string) ?? '')
  const [impostorCount, setImpostorCount] = useState((cfg.impostorCount as number) ?? initialMode.defaultImpostors)
  const [rounds, setRounds] = useState((cfg.rounds as number) ?? 3)
  const [livesPerPlayer, setLivesPerPlayer] = useState(
    (cfg.livesPerPlayer as number) ?? initialMode.livesConfig?.defaultValue ?? 1,
  )
  const [teamsCount, setTeamsCount] = useState((cfg.teamsCount as number) ?? initialMode.teamsConfig?.defaultValue ?? 2)
  const [playersPerTeam, setPlayersPerTeam] = useState((cfg.playersPerTeam as number) ?? initialMode.teamsConfig?.playersPerTeam ?? 3)
  const [scoringMode, setScoringMode] = useState<'mamao' | 'melhores-amigos'>(
    (cfg.scoringMode as 'mamao' | 'melhores-amigos') ?? 'mamao',
  )
  const [contentRating, setContentRating] = useState<'family' | 'roupa-suja'>(
    (cfg.contentRating as 'family' | 'roupa-suja') ?? 'family',
  )
  const [answerTimeSec, setAnswerTimeSec] = useState(
    (cfg.answerTimeSec as number) ??
      (initialMode.id === 'quem-sabe-mais' ? 15 : initialMode.id === 'top10-duvido' ? 60 : 45),
  )
  const [qsmScoringMode, setQsmScoringMode] = useState<'coins' | 'closest-farthest'>(
    (cfg.qsmScoringMode as 'coins' | 'closest-farthest') ?? 'coins',
  )
  const [customFieldValues, setCustomFieldValues] = useState<Record<string, string>>({})
  const [starting, setStarting] = useState(false)
  const [startError, setStartError] = useState<string | null>(null)
  const [picker, setPicker] = useState<PickerKey>(null)

  // top10-duvido: escolher lista específica ou aleatória por tema(s)
  const [top10Lists, setTop10Lists] = useState<Top10ListSummary[]>([])
  const [contentGranularity, setContentGranularity] = useState<'random' | 'specific'>(
    (cfg.contentGranularity as 'random' | 'specific') ?? 'random',
  )
  const [selectedListId, setSelectedListId] = useState<string | null>((cfg.selectedListId as string) ?? null)
  const [excludedCategories, setExcludedCategories] = useState<string[]>((cfg.excludedCategories as string[]) ?? [])

  useEffect(() => {
    fetch('/api/top10-lists')
      .then((r) => r.json())
      .then((data: Top10ListSummary[]) => setTop10Lists(Array.isArray(data) ? data : []))
      .catch(() => null)
  }, [])

  const refetch = useCallback(async () => {
    try {
      const res = await fetch(`/api/rooms/${roomCode}`)
      if (!res.ok) return
      const data = await res.json()
      // A partida já começou (ex.: perdemos o evento game:started porque a
      // conexão Ably caiu bem nessa hora — mobile em background, rede
      // instável). O componente de lobby não sabe montar a tela de jogo
      // sozinho; só um refresh do server component faz a troca.
      if (data.status === 'IN_GAME') {
        router.refresh()
        return
      }
      setPlayers(data.players)
      setStats(data.stats ?? {})
      if (data.sessionMode) setSessionMode(data.sessionMode)
    } catch { /* ignora */ }
  }, [roomCode, router])

  // Rede de segurança independente do Ably: mesmo que o evento game:started
  // nunca chegue (aba em background, socket suspenso), o lobby confere o
  // status real no Postgres a cada poucos segundos.
  useEffect(() => {
    const interval = setInterval(refetch, 6000)
    return () => clearInterval(interval)
  }, [refetch])

  async function handleSessionModeChange(mode: 'local' | 'online') {
    setChangingSessionMode(true)
    try {
      const res = await fetch(`/api/rooms/${roomCode}/session-mode`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionMode: mode }),
      })
      if (res.ok) setSessionMode(mode)
    } finally {
      setChangingSessionMode(false)
    }
  }

  useAblyPresenceSync(`room:${roomCode}`, roomCode, currentPlayerId, currentNick, false, refetch)
  useAblyEvent(`room:${roomCode}`, 'player:joined', refetch)
  useAblyEvent(`room:${roomCode}`, 'player:left', refetch)
  useAblyEvent(`room:${roomCode}`, 'room:settings-updated', (msg) => {
    if (msg.data?.sessionMode) setSessionMode(msg.data.sessionMode)
  })
  // Rascunho de configuração do modo — o host publica a cada mudança (debounced,
  // ver efeito abaixo); os demais jogadores só espelham, nunca editam.
  useAblyEvent(`room:${roomCode}`, 'lobby:config-updated', (msg) => {
    if (isHost) return
    const d = msg.data as Record<string, unknown> | null
    if (!d) return
    const mode = modesMeta.find((m) => m.id === d.modeId)
    if (mode) setSelectedMode(mode)
    if (typeof d.winRule === 'string') setWinRule(d.winRule as WinRuleId)
    if (d.contentSource === 'library' || d.contentSource === 'hostCustom') setContentSource(d.contentSource)
    if (typeof d.category === 'string') setCategory(d.category)
    if (d.contentGranularity === 'random' || d.contentGranularity === 'specific') setContentGranularity(d.contentGranularity)
    if (typeof d.selectedListId === 'string' || d.selectedListId === null) setSelectedListId(d.selectedListId as string | null)
    if (Array.isArray(d.excludedCategories)) setExcludedCategories(d.excludedCategories as string[])
    if (typeof d.rounds === 'number') setRounds(d.rounds)
    if (typeof d.impostorCount === 'number') setImpostorCount(d.impostorCount)
    if (typeof d.livesPerPlayer === 'number') setLivesPerPlayer(d.livesPerPlayer)
    if (typeof d.teamsCount === 'number') setTeamsCount(d.teamsCount)
    if (typeof d.playersPerTeam === 'number') setPlayersPerTeam(d.playersPerTeam)
    if (d.scoringMode === 'mamao' || d.scoringMode === 'melhores-amigos') setScoringMode(d.scoringMode)
    if (d.contentRating === 'family' || d.contentRating === 'roupa-suja') setContentRating(d.contentRating)
    if (typeof d.answerTimeSec === 'number') setAnswerTimeSec(d.answerTimeSec)
    if (d.qsmScoringMode === 'coins' || d.qsmScoringMode === 'closest-farthest') setQsmScoringMode(d.qsmScoringMode)
    // customFieldValues (palavra/dica/termos custom) NUNCA vem nesse evento —
    // é o conteúdo secreto do modo hostCustom, filtrado no servidor antes de
    // publicar (ver §5 do CLAUDE.md). Cada jogador só vê o próprio quando o
    // jogo já começou, via /me.
  })

  // Host publica o rascunho de configuração (debounced) sempre que muda algo,
  // pra quem não é host ver em tempo real o que está sendo ajustado.
  useEffect(() => {
    if (!isHost) return
    const payload = {
      modeId: selectedMode.id, winRule, contentSource, category, contentGranularity,
      selectedListId, excludedCategories, rounds, impostorCount, livesPerPlayer,
      teamsCount, playersPerTeam, scoringMode, contentRating, answerTimeSec, qsmScoringMode, customFieldValues,
    }
    const t = setTimeout(() => {
      fetch(`/api/rooms/${roomCode}/lobby-config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }).catch(() => {})
    }, 250)
    return () => clearTimeout(t)
  }, [
    isHost, roomCode, selectedMode, winRule, contentSource, category, contentGranularity,
    selectedListId, excludedCategories, rounds, impostorCount, livesPerPlayer,
    teamsCount, playersPerTeam, scoringMode, contentRating, answerTimeSec, qsmScoringMode, customFieldValues,
  ])
  useAblyEvent(`room:${roomCode}`, 'player:kicked', (msg) => {
    if (msg.data?.playerId === currentPlayerId) {
      resetRealtime()
      router.push('/')
    } else refetch()
  })
  useAblyEvent(`room:${roomCode}`, 'game:started', () => {
    router.refresh()
    setTimeout(() => router.refresh(), 700)
    setTimeout(() => router.refresh(), 2000)
  })

  async function handleKick(targetPlayerId: string) {
    await fetch(`/api/rooms/${roomCode}/kick`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetPlayerId }),
    })
    refetch()
  }

  async function handleLeave() {
    const result = await postAction(`/api/rooms/${roomCode}/leave`)
    if (!result.ok) {
      setStartError(result.error)
      return
    }
    resetRealtime()
    router.push('/')
  }

  function handleSelectMode(mode: ModeMeta) {
    setSelectedMode(mode)
    setCustomFieldValues({})
    setContentSource('library')
    setCategory('')
    setImpostorCount(mode.defaultImpostors)
    setRounds(mode.teamsConfig ? 10 : 3)
    setLivesPerPlayer(mode.livesConfig?.defaultValue ?? 1)
    setTeamsCount(mode.teamsConfig?.defaultValue ?? 2)
    setPlayersPerTeam(mode.teamsConfig?.playersPerTeam ?? 3)
    setScoringMode('mamao')
    setContentGranularity('random')
    setSelectedListId(null)
    setExcludedCategories([])
    setAnswerTimeSec(mode.id === 'quem-sabe-mais' ? 15 : 45)
    setQsmScoringMode('coins')
    const firstSupported = WIN_RULES.find((r) => mode.supportedWinRules.includes(r.id))
    if (firstSupported) setWinRule(firstSupported.id)
  }

  function toggleExcludedCategory(value: string) {
    setExcludedCategories((prev) =>
      prev.includes(value) ? prev.filter((c) => c !== value) : [...prev, value],
    )
  }

  const hasCluePhase = selectedMode.phases.includes('Dicas')
  const showRounds = hasCluePhase || !!selectedMode.teamsConfig || selectedMode.id === 'quem-sabe-mais'
  const usesImpostors = selectedMode.usesImpostors !== false
  const maxImpostors = Math.max(1, Math.floor((players.length - 1) / 2))
  const isTop10 = selectedMode.id === 'top10-duvido'
  const isWhoAmI = selectedMode.id === 'who-am-i'
  const specificListValid =
    !isTop10 || contentSource !== 'library' || contentGranularity !== 'specific' || !!selectedListId
  const customFieldsValid =
    contentSource === 'library' ||
    selectedMode.hostCustomFields.every((f) => (customFieldValues[f.key] ?? '').trim())
  // Não precisa mais bater um múltiplo exato de playersPerTeam — só o
  // mínimo de 2 por time. O motor distribui o mais parelho possível e os
  // jogadores ainda podem trocar de time manualmente antes de começar (fase
  // teamAssign), então isso aqui só bloqueia o caso realmente inviável.
  const teamsValid = !selectedMode.teamsConfig || players.length >= teamsCount * 2
  const canStart = players.length >= selectedMode.minPlayers && customFieldsValid && specificListValid && teamsValid

  async function handleStart() {
    setStarting(true)
    setStartError(null)
    const modeFields: Record<string, string | number | string[]> = {}
    if (contentSource === 'hostCustom') {
      for (const f of selectedMode.hostCustomFields) {
        modeFields[f.key] = (customFieldValues[f.key] ?? '').trim()
      }
    }
    if (contentSource === 'library' && isTop10 && contentGranularity === 'specific' && selectedListId) {
      modeFields.listId = selectedListId
    } else if (contentSource === 'library') {
      if (category) modeFields.category = category
      if (isTop10 && excludedCategories.length > 0) modeFields.excludedCategories = excludedCategories
    }
    if (selectedMode.livesConfig) modeFields.livesPerPlayer = livesPerPlayer
    if (selectedMode.teamsConfig) { modeFields.teamsCount = teamsCount; modeFields.playersPerTeam = playersPerTeam; modeFields.scoringMode = scoringMode; modeFields.rounds = rounds; modeFields.contentRating = contentRating }
    if (selectedMode.id === 'word-hint' || selectedMode.id === 'quem-sabe-mais' || selectedMode.id === 'top10-duvido') modeFields.answerTimeSec = answerTimeSec
    if (selectedMode.id === 'quem-sabe-mais') { modeFields.rounds = rounds; modeFields.qsmScoringMode = qsmScoringMode }
    try {
      const body: Record<string, unknown> = { modeId: selectedMode.id, contentSource, ...modeFields }
      if (usesImpostors) { body.impostorCount = impostorCount; body.rounds = rounds }
      if (selectedMode.supportedWinRules.length > 0) body.winRule = winRule
      const res = await fetch(`/api/rooms/${roomCode}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      router.refresh()
    } catch (err) {
      setStartError(err instanceof Error ? err.message : 'Erro ao iniciar')
      setStarting(false)
    }
  }

  // Derived display values for SettingRows
  const ruleLabel = WIN_RULES.find((r) => r.id === winRule)?.name ?? '—'
  const selectedListTitle = selectedListId ? top10Lists.find((l) => l.id === selectedListId)?.title : undefined
  const contentLabel = isWhoAmI
    ? (contentSource === 'library' ? 'Sistema + votação' : 'Jogadores escrevem')
    : contentSource !== 'library'
    ? 'Host digita'
    : isTop10 && contentGranularity === 'specific'
    ? (selectedListTitle ?? 'Escolher lista')
    : 'Biblioteca'
  const impostorsLabel = `${impostorCount}`
  const roundsLabel = `${rounds}×`
  const livesLabel = `${livesPerPlayer}`
  const teamsLabel = `${teamsCount}`
  const teamSizeLabel = TEAM_SIZE_OPTIONS.find((t) => t.id === playersPerTeam)?.name ?? `${playersPerTeam} por time`
  const scoringLabel = SCORING_MODES.find((s) => s.id === scoringMode)?.name ?? '—'
  const contentRatingLabel = CONTENT_RATINGS.find((c) => c.id === contentRating)?.name ?? '—'
  const answerTimeLabel = answerTimeOptionsFor(selectedMode.id).find((t) => t.id === answerTimeSec)?.name ?? '—'
  const qsmScoringLabel = QSM_SCORING_MODES.find((s) => s.id === qsmScoringMode)?.name ?? '—'

  // Win rules available for current mode
  const availableRules = WIN_RULES.filter((r) => selectedMode.supportedWinRules.includes(r.id))

  return (
    <div style={{ position: 'relative', zIndex: 0, minHeight: '100dvh', display: 'flex', flexDirection: 'column', background: 'var(--color-paper)' }}>
      <CamaleaoBackground variant={bgVariant} />

      {/* ── Header band (tomato) ── */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 18px',
        background: 'var(--color-tomato)', borderBottom: '2.5px solid var(--color-ink)',
        flexShrink: 0,
      }}>
        <div>
          <div style={{
            fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 11,
            letterSpacing: '0.12em', textTransform: 'uppercase',
            color: 'var(--color-paper)', opacity: 0.85,
          }}>
            Sala
          </div>
          <div style={{
            fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 28,
            letterSpacing: '0.01em', color: 'var(--color-paper)', lineHeight: 1,
          }}>
            {roomCode}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {inviteUrl && <CopyBtn value={inviteUrl} />}
          <button
            type="button"
            onClick={() => setPicker('background')}
            aria-label="Fundo"
            style={{
              width: 36, height: 36, borderRadius: 11, flexShrink: 0,
              border: '2.5px solid var(--color-ink)', background: 'var(--color-paper)',
              boxShadow: '2px 2px 0 var(--color-shadow-ink)',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <ImageIcon size={17} />
          </button>
          <button
            type="button"
            onClick={() => setPicker('session')}
            aria-label="Sessão"
            style={{
              width: 36, height: 36, borderRadius: 11, flexShrink: 0,
              border: '2.5px solid var(--color-ink)', background: 'var(--color-paper)',
              boxShadow: '2px 2px 0 var(--color-shadow-ink)',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            {sessionMode === 'online' ? <Wifi size={17} /> : <MapPin size={17} />}
          </button>
        </div>
      </div>

      {/* ── Scrollable content ── */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
      <div style={{ maxWidth: 430, margin: '0 auto', padding: 18 }}>

        {/* Roster — troféu de vitórias + coroa do campeão por jogador */}
        <SectionLabel right={`${players.length} na sala`}>Jogadores</SectionLabel>
        <RosterStrip
          players={players}
          currentPlayerId={currentPlayerId}
          isHost={isHost}
          onKick={handleKick}
          stats={stats}
        />

        {/* Mode carousel — visível pra todos; só o host pode trocar */}
        <div style={{ marginTop: 24 }}>
          <SectionLabel right={isHost ? 'arraste →' : undefined}>Modo de jogo</SectionLabel>
          <ModeCarousel
            modes={modesMeta}
            selectedId={selectedMode.id}
            onSelect={handleSelectMode}
            onInfoClick={(mode) => { setTourModeId(mode.id); setTourOpen(true) }}
            icons={MODE_ICONS}
            disabled={!isHost}
          />
          <p style={{ fontSize: 12, color: 'var(--color-ink-faint)', fontWeight: 600, margin: '8px 0 0' }}>
            Toque no ícone do modo pra ver como jogar.
          </p>
        </div>

        {/* Setting rows inline — mesma tela pro host e pros demais, só que
            os não-host não conseguem abrir os sheets pra alterar. */}
        <div style={{ marginTop: 20 }}>
          <SectionLabel>Ajustes da partida</SectionLabel>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {availableRules.length > 0 && (
              <SettingRow icon={VenetianMask} label="Regra"      value={ruleLabel}      onClick={() => setPicker('rule')} disabled={!isHost} />
            )}
            {!selectedMode.teamsConfig && (
              <SettingRow icon={LinkIcon}     label="Conteúdo"   value={contentLabel}   onClick={() => setPicker('content')} disabled={!isHost} />
            )}
            {showRounds && (
              <SettingRow icon={Repeat2}   label="Rodadas"    value={roundsLabel}    onClick={() => setPicker('rounds')} disabled={!isHost} />
            )}
            {usesImpostors && (
              <SettingRow icon={Users}        label="Impostores" value={impostorsLabel} onClick={() => setPicker('impostors')} disabled={!isHost} />
            )}
            {selectedMode.livesConfig && (
              <SettingRow icon={Users}        label="Vidas"      value={livesLabel}     onClick={() => setPicker('lives')} disabled={!isHost} />
            )}
            {selectedMode.teamsConfig && (
              <SettingRow icon={Users}        label="Times"      value={teamsLabel}     onClick={() => setPicker('teams')} disabled={!isHost} />
            )}
            {selectedMode.teamsConfig?.playersPerTeamOptions && (
              <SettingRow icon={Users}        label="Tamanho do time" value={teamSizeLabel} onClick={() => setPicker('teamSize')} disabled={!isHost} />
            )}
            {selectedMode.teamsConfig && (
              <SettingRow icon={VenetianMask} label="Pontuação"  value={scoringLabel}   onClick={() => setPicker('scoring')} disabled={!isHost} />
            )}
            {selectedMode.teamsConfig && (
              <SettingRow icon={VenetianMask} label="Conteúdo"   value={contentRatingLabel} onClick={() => setPicker('contentRating')} disabled={!isHost} />
            )}
            {(selectedMode.id === 'word-hint' || selectedMode.id === 'quem-sabe-mais' || selectedMode.id === 'top10-duvido') && (
              <SettingRow icon={Clock}        label="Tempo por resposta" value={answerTimeLabel} onClick={() => setPicker('answerTime')} disabled={!isHost} />
            )}
            {selectedMode.id === 'quem-sabe-mais' && (
              <SettingRow icon={VenetianMask} label="Pontuação"  value={qsmScoringLabel} onClick={() => setPicker('qsmScoring')} disabled={!isHost} />
            )}
          </div>
          {selectedMode.teamsConfig && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8, marginTop: 10,
              padding: '9px 12px', borderRadius: 11,
              border: `2px solid ${teamsValid ? 'var(--color-teal)' : 'var(--color-tomato)'}`,
              background: teamsValid ? 'rgba(30,143,118,0.1)' : 'rgba(225,75,51,0.1)',
            }}>
              {teamsValid ? <CircleCheckBig size={16} color="var(--color-teal)" /> : <TriangleAlert size={16} color="var(--color-tomato)" />}
              <span style={{ fontSize: 13, fontWeight: 600, color: teamsValid ? 'var(--color-teal)' : 'var(--color-tomato)' }}>
                {teamsValid ? (() => {
                  const base = Math.floor(players.length / teamsCount)
                  const remainder = players.length % teamsCount
                  return remainder === 0
                    ? `${teamsCount} times de ${base} — pronto pra iniciar`
                    : `${teamsCount} times de ${base} ou ${base + 1} — dá pra ajustar depois de sortear`
                })() : (
                  `Precisa de pelo menos ${teamsCount * 2} jogadores pra formar ${teamsCount} times`
                )}
              </span>
            </div>
          )}
        </div>

        {!isHost && (
          <div style={{
            marginTop: 16, textAlign: 'center',
            background: 'var(--color-paper-2)',
            border: '2.5px solid var(--color-ink)',
            borderRadius: 18, padding: '14px 16px',
            boxShadow: '3px 3px 0 var(--color-shadow-ink)',
          }}>
            <p style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--color-ink-soft)', margin: 0 }}>
              Aguardando o host iniciar a partida...
            </p>
          </div>
        )}
      </div>{/* /centered */}
      </div>{/* /scrollable */}

      {/* ── Footer ── */}
      <div style={{ position: 'relative', flexShrink: 0, borderTop: '2px solid var(--color-paper-3)', background: 'var(--color-paper)' }}>
      <div style={{ maxWidth: 430, margin: '0 auto', padding: '12px 18px 18px' }}>
        {isHost && (
          <>
            {startError && (
              <p style={{ fontSize: 13, color: 'var(--color-tomato)', fontWeight: 600, margin: '0 0 10px' }}>
                {startError}
              </p>
            )}
            <Button
              variant="accent"
              size="lg"
              fullWidth
              onClick={handleStart}
              disabled={starting || !canStart}
              style={{ marginBottom: 10 }}
            >
              {starting
                ? 'Iniciando...'
                : players.length < selectedMode.minPlayers
                ? `Aguardando jogadores (mín. ${selectedMode.minPlayers})`
                : !teamsValid
                ? `Precisa de pelo menos ${teamsCount * 2} jogadores pra ${teamsCount} times (há ${players.length})`
                : 'Começar o jogo'}
              {!starting && canStart && <Play size={18} />}
            </Button>
          </>
        )}
        <Button
          variant="ghost"
          size="sm"
          fullWidth
          onClick={handleLeave}
        >
          <LogOut size={15} /> Sair da sala
        </Button>
      </div>{/* /footer-inner */}
      </div>{/* /footer-outer */}

      {/* ── Rule sheet ── */}
      <Sheet open={picker === 'rule'} onClose={() => setPicker(null)} title="Regra de vitória">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {availableRules.map((r) => (
            <PickerRow
              key={r.id}
              name={r.name}
              desc={r.desc}
              on={winRule === r.id}
              onClick={() => { setWinRule(r.id); setPicker(null) }}
            />
          ))}
        </div>
      </Sheet>

      {/* ── Content sheet ── */}
      <Sheet
        open={picker === 'content'}
        onClose={() => setPicker(null)}
        title="Conteúdo"
        maxHeight="85%"
        footer={<Button variant="primary" size="lg" fullWidth onClick={() => setPicker(null)}>Pronto</Button>}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          <PickerRow
            name={isWhoAmI ? 'Sistema + votação' : 'Biblioteca'}
            desc={isWhoAmI ? 'Saem 3 personagens por vez e o grupo vota em qual vai pra cada um.' : 'Sorteado da biblioteca.'}
            on={contentSource === 'library'}
            onClick={() => setContentSource('library')}
          />
          <PickerRow
            name={isWhoAmI ? 'Jogadores escrevem' : 'Host digita'}
            desc={isWhoAmI ? 'Sorteio surpresa: cada um escreve o personagem de um colega, sem saber quem escreveu o seu.' : 'O host digita palavra e dica.'}
            on={contentSource === 'hostCustom'}
            onClick={() => setContentSource('hostCustom')}
          />
        </div>

        {/* top10-duvido: escolher lista específica vs. aleatória por tema */}
        {contentSource === 'library' && isTop10 && (
          <div style={{ marginTop: 18, display: 'flex', gap: 9 }}>
            <button
              type="button"
              onClick={() => setContentGranularity('random')}
              style={{
                flex: 1, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13.5,
                cursor: 'pointer', padding: '9px 10px', borderRadius: 11,
                border: '2.5px solid var(--color-ink)',
                background: contentGranularity === 'random' ? 'var(--color-selected-fill)' : 'var(--color-paper)',
                color: 'var(--color-ink)',
                boxShadow: contentGranularity === 'random' ? 'none' : '2px 2px 0 var(--color-shadow-ink)',
                transform: contentGranularity === 'random' ? 'translate(2px, 2px)' : 'none',
              }}
            >
              Por tema
            </button>
            <button
              type="button"
              onClick={() => setContentGranularity('specific')}
              style={{
                flex: 1, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13.5,
                cursor: 'pointer', padding: '9px 10px', borderRadius: 11,
                border: '2.5px solid var(--color-ink)',
                background: contentGranularity === 'specific' ? 'var(--color-selected-fill)' : 'var(--color-paper)',
                color: 'var(--color-ink)',
                boxShadow: contentGranularity === 'specific' ? 'none' : '2px 2px 0 var(--color-shadow-ink)',
                transform: contentGranularity === 'specific' ? 'translate(2px, 2px)' : 'none',
              }}
            >
              Lista específica
            </button>
          </div>
        )}

        {/* Category picker (library + word-hint, ou top10-duvido no modo "por tema") */}
        {contentSource === 'library' && selectedMode.categories && (!isTop10 || contentGranularity === 'random') && (
          <div style={{ marginTop: 18 }}>
            <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--color-ink-soft)', margin: '0 0 10px' }}>
              Categoria
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 9 }}>
              {selectedMode.categories.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setCategory(c.value)}
                  style={{
                    fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13.5,
                    cursor: 'pointer', padding: '8px 14px', borderRadius: 11,
                    border: '2.5px solid var(--color-ink)',
                    background: category === c.value ? 'var(--color-selected-fill)' : 'var(--color-paper)',
                    color: 'var(--color-ink)',
                    boxShadow: category === c.value ? 'none' : '2px 2px 0 var(--color-shadow-ink)',
                    transform: category === c.value ? 'translate(2px, 2px)' : 'none',
                    transition: 'all 0.12s',
                  }}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {/* Excluir temas — só faz sentido quando "Aleatória" (sem categoria única escolhida) */}
            {isTop10 && category === '' && (
              <div style={{ marginTop: 16 }}>
                <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--color-ink-soft)', margin: '0 0 10px' }}>
                  Evitar temas (opcional)
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 9 }}>
                  {selectedMode.categories.filter((c) => c.value !== '').map((c) => {
                    const excluded = excludedCategories.includes(c.value)
                    return (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => toggleExcludedCategory(c.value)}
                        style={{
                          fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13,
                          cursor: 'pointer', padding: '7px 12px', borderRadius: 11,
                          border: '2.5px solid var(--color-ink)',
                          background: excluded ? 'var(--color-paper-2)' : 'var(--color-teal)',
                          color: excluded ? 'var(--color-ink-faint)' : 'var(--color-paper)',
                          textDecoration: excluded ? 'line-through' : 'none',
                          opacity: excluded ? 0.6 : 1,
                          transition: 'all 0.12s',
                        }}
                      >
                        {c.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* top10-duvido: escolher uma lista específica, agrupada por tema */}
        {contentSource === 'library' && isTop10 && contentGranularity === 'specific' && (
          <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
            {selectedMode.categories?.filter((c) => c.value !== '').map((c) => {
              const listsInCategory = top10Lists.filter((l) => l.category === c.value)
              if (listsInCategory.length === 0) return null
              return (
                <div key={c.value}>
                  <p style={{ fontSize: 11.5, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--color-ink-faint)', margin: '0 0 7px' }}>
                    {c.label}
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {listsInCategory.map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => setSelectedListId(l.id)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 8,
                          width: '100%', textAlign: 'left', cursor: 'pointer',
                          fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13.5,
                          padding: '9px 12px', borderRadius: 11,
                          border: '2.5px solid var(--color-ink)',
                          background: selectedListId === l.id ? 'var(--color-marigold)' : 'var(--color-paper)',
                          boxShadow: selectedListId === l.id ? 'none' : '2px 2px 0 var(--color-shadow-ink)',
                          transform: selectedListId === l.id ? 'translate(2px, 2px)' : 'none',
                          color: 'var(--color-ink)',
                        }}
                      >
                        {selectedListId === l.id && <Check size={14} />}
                        {l.title}
                      </button>
                    ))}
                  </div>
                </div>
              )
            })}
            {top10Lists.length === 0 && (
              <p style={{ fontSize: 13, color: 'var(--color-ink-faint)', textAlign: 'center' }}>Carregando listas...</p>
            )}
          </div>
        )}

        {/* Custom fields (hostCustom) */}
        {contentSource === 'hostCustom' && (
          <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {selectedMode.hostCustomFields.map((f) => (
              <div key={f.key}>
                <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-ink-soft)', margin: '0 0 6px' }}>
                  {f.label}
                </p>
                {f.multiline ? (
                  <textarea
                    className="cml-input"
                    value={customFieldValues[f.key] ?? ''}
                    onChange={(e) => setCustomFieldValues((prev) => ({ ...prev, [f.key]: e.target.value }))}
                    placeholder={f.placeholder}
                    rows={10}
                    style={{ resize: 'vertical', lineHeight: 1.5 }}
                  />
                ) : (
                  <Input
                    value={customFieldValues[f.key] ?? ''}
                    onChange={(e) => setCustomFieldValues((prev) => ({ ...prev, [f.key]: e.target.value }))}
                    placeholder={f.placeholder}
                    maxLength={80}
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </Sheet>

      {/* ── Rounds sheet ── */}
      {showRounds && (
        <Sheet
          open={picker === 'rounds'}
          onClose={() => setPicker(null)}
          title={selectedMode.teamsConfig || selectedMode.id === 'word-hint' || selectedMode.id === 'quem-sabe-mais' ? 'Perguntas' : 'Rodadas de dicas'}
          maxHeight="44%"
          footer={<Button variant="primary" size="lg" fullWidth onClick={() => setPicker(null)}>Pronto</Button>}
        >
          <p style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--color-ink-soft)', fontWeight: 500, margin: '0 0 16px', lineHeight: 1.4 }}>
            {selectedMode.teamsConfig
              ? 'Quantas perguntas terá a partida? (1 a 20)'
              : selectedMode.id === 'word-hint'
              ? 'Quantas rodadas de perguntas coringa? (1 a 20)'
              : selectedMode.id === 'quem-sabe-mais'
              ? 'Quantas perguntas terá a partida? A última é a rodada de aposta. (3 a 20)'
              : 'Quantas rodadas de dicas por jogador? (1 a 5)'}
          </p>
          <StepperRow
            value={rounds}
            onChange={setRounds}
            min={selectedMode.id === 'quem-sabe-mais' ? 3 : 1}
            max={selectedMode.teamsConfig || selectedMode.id === 'word-hint' || selectedMode.id === 'quem-sabe-mais' ? 20 : 5}
          />
        </Sheet>
      )}

      {/* ── Impostors sheet ── */}
      {usesImpostors && (
        <Sheet
          open={picker === 'impostors'}
          onClose={() => setPicker(null)}
          title="Impostores"
          maxHeight="44%"
          footer={<Button variant="primary" size="lg" fullWidth onClick={() => setPicker(null)}>Pronto</Button>}
        >
          <p style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--color-ink-soft)', fontWeight: 500, margin: '0 0 8px', lineHeight: 1.4 }}>
            Quantos impostores nesta partida?
          </p>
          <StepperRow value={impostorCount} onChange={setImpostorCount} min={1} max={maxImpostors} />
          <p style={{ fontSize: 12.5, color: 'var(--color-ink-faint)', fontWeight: 600, margin: '10px 0 0', textAlign: 'center' }}>
            Máx. {maxImpostors} com {players.length} jogador{players.length === 1 ? '' : 'es'} na sala
          </p>
        </Sheet>
      )}

      {/* ── Lives sheet ── */}
      {selectedMode.livesConfig && (
        <Sheet
          open={picker === 'lives'}
          onClose={() => setPicker(null)}
          title="Vidas"
          maxHeight="44%"
          footer={<Button variant="primary" size="lg" fullWidth onClick={() => setPicker(null)}>Pronto</Button>}
        >
          <p style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--color-ink-soft)', fontWeight: 500, margin: '0 0 16px', lineHeight: 1.4 }}>
            Quantas vidas cada jogador tem antes de ser eliminado?
          </p>
          <StepperRow
            value={livesPerPlayer}
            onChange={setLivesPerPlayer}
            min={selectedMode.livesConfig.min}
            max={selectedMode.livesConfig.max}
          />
        </Sheet>
      )}

      {/* ── Teams sheet ── */}
      {selectedMode.teamsConfig && (
        <Sheet
          open={picker === 'teams'}
          onClose={() => setPicker(null)}
          title="Times"
          maxHeight="44%"
          footer={<Button variant="primary" size="lg" fullWidth onClick={() => setPicker(null)}>Pronto</Button>}
        >
          <p style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--color-ink-soft)', fontWeight: 500, margin: '0 0 16px', lineHeight: 1.4 }}>
            Quantos times? Não precisa dividir certinho — o jogo distribui parelho
            e todo mundo ainda pode trocar de time antes de começar.
          </p>
          <StepperRow
            value={teamsCount}
            onChange={setTeamsCount}
            min={selectedMode.teamsConfig.min}
            max={selectedMode.teamsConfig.max}
          />
        </Sheet>
      )}

      {/* ── Team size sheet ── */}
      {selectedMode.teamsConfig?.playersPerTeamOptions && (
        <Sheet open={picker === 'teamSize'} onClose={() => setPicker(null)} title="Tamanho do time">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {TEAM_SIZE_OPTIONS.filter((t) => selectedMode.teamsConfig!.playersPerTeamOptions!.includes(t.id)).map((t) => (
              <PickerRow
                key={t.id}
                name={t.name}
                desc={t.desc}
                on={playersPerTeam === t.id}
                onClick={() => { setPlayersPerTeam(t.id); setPicker(null) }}
              />
            ))}
          </div>
        </Sheet>
      )}

      {/* ── Scoring sheet ── */}
      {selectedMode.teamsConfig && (
        <Sheet open={picker === 'scoring'} onClose={() => setPicker(null)} title="Pontuação">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {SCORING_MODES.map((s) => (
              <PickerRow
                key={s.id}
                name={s.name}
                desc={s.desc}
                on={scoringMode === s.id}
                onClick={() => { setScoringMode(s.id); setPicker(null) }}
              />
            ))}
          </div>
        </Sheet>
      )}

      {/* ── Content rating sheet ── */}
      {selectedMode.teamsConfig && (
        <Sheet open={picker === 'contentRating'} onClose={() => setPicker(null)} title="Conteúdo">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {CONTENT_RATINGS.map((c) => (
              <PickerRow
                key={c.id}
                name={c.name}
                desc={c.desc}
                on={contentRating === c.id}
                onClick={() => { setContentRating(c.id); setPicker(null) }}
              />
            ))}
          </div>
        </Sheet>
      )}

      {/* ── Answer time sheet ── */}
      {(selectedMode.id === 'word-hint' || selectedMode.id === 'quem-sabe-mais' || selectedMode.id === 'top10-duvido') && (
        <Sheet open={picker === 'answerTime'} onClose={() => setPicker(null)} title="Tempo por resposta">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {answerTimeOptionsFor(selectedMode.id).map((t) => (
              <PickerRow
                key={t.id}
                name={t.name}
                desc={t.desc}
                on={answerTimeSec === t.id}
                onClick={() => { setAnswerTimeSec(t.id); setPicker(null) }}
              />
            ))}
          </div>
        </Sheet>
      )}

      {/* ── QSM scoring sheet ── */}
      {selectedMode.id === 'quem-sabe-mais' && (
        <Sheet open={picker === 'qsmScoring'} onClose={() => setPicker(null)} title="Pontuação">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {QSM_SCORING_MODES.map((s) => (
              <PickerRow
                key={s.id}
                name={s.name}
                desc={s.desc}
                on={qsmScoringMode === s.id}
                onClick={() => { setQsmScoringMode(s.id); setPicker(null) }}
              />
            ))}
          </div>
        </Sheet>
      )}

      {/* ── Background sheet ── */}
      <Sheet open={picker === 'background'} onClose={() => setPicker(null)} title="Fundo">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <BackgroundSwatchPicker value={bgVariant} onChange={(v) => setBgVariant(v)} />
          <div>
            <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--color-ink-soft)', margin: '0 0 10px', textAlign: 'center' }}>
              Tema
            </p>
            <ThemeSwitcher />
          </div>
        </div>
      </Sheet>

      {/* ── Tour "como jogar" do modo — aberto pelo selo no card do carrossel ── */}
      {tourModeId && MODE_TOURS[tourModeId] && (
        <TourSheet open={tourOpen} onClose={() => setTourOpen(false)} tour={MODE_TOURS[tourModeId]} />
      )}

      {/* ── Session mode sheet ── */}
      <Sheet open={picker === 'session'} onClose={() => setPicker(null)} title="Sessão">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {SESSION_MODES.map((s) => (
            <PickerRow
              key={s.id}
              name={s.name}
              desc={s.desc}
              on={sessionMode === s.id}
              onClick={isHost ? () => { setPicker(null); handleSessionModeChange(s.id) } : () => {}}
            />
          ))}
        </div>
        {!isHost && (
          <p style={{ textAlign: 'center', fontSize: 12.5, color: 'var(--color-ink-faint)', fontWeight: 600, margin: '10px 0 0' }}>
            Só o host pode mudar a sessão.
          </p>
        )}
        {changingSessionMode && (
          <p style={{ textAlign: 'center', fontSize: 12.5, color: 'var(--color-ink-faint)', fontWeight: 600, margin: '10px 0 0' }}>
            Salvando...
          </p>
        )}
      </Sheet>
    </div>
  )
}
