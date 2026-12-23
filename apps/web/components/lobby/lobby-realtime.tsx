'use client'

import { useState, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Play, LogOut, Check, Users, VenetianMask,
  Link as LinkIcon, Repeat2, Minus, Plus, X, Trophy, Crown,
} from 'lucide-react'
import { useAblyEvent, useAblyPresenceSync, resetRealtime } from '@/lib/realtime/client'
import { postAction } from '@/lib/hooks/use-game-action'
import { ModeFacts, ModePicker } from './mode-picker'
import { InviteButtons } from './invite'
import { FacePicker } from './face-picker'
import { PlayerFaces } from '@/components/ui/player-faces'
import { useMyFace } from '@/lib/hooks/use-my-face'
import { Sheet } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar } from '@/components/ui/avatar'
import { modesMeta, type ModeMeta } from '@/lib/game/modes/meta'
import type { WinRuleId } from '@/lib/game/types'
import { Lightbulb, Sparkles, CircleCheckBig, TriangleAlert, Wifi, MapPin, Image as ImageIcon, HeartHandshake, Clock, Drama, Coins, HelpCircle, Flag, PawPrint, BookOpen, Flame } from 'lucide-react'
import { CamaleaoBackground } from '@/components/ui/background'
import { BackgroundSwatchPicker } from '@/components/ui/background-picker'
import { SoundToggle } from '@/components/ui/sound-toggle'
import { useGameSounds } from '@/lib/hooks/use-game-sounds'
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
  'quem-sabe-mais': Coins,
  'amigo-da-onca': PawPrint,
}

// ── win rule catalogue ───────────────────────────────────────────
const WIN_RULES: { id: WinRuleId; name: string; desc: string }[] = [
  { id: 'IMPOSTOR_VOTED_LOSES',            name: 'Pegou, perdeu',  desc: 'Impostor mais votado perde na hora.' },
  { id: 'IMPOSTOR_VOTED_BUT_GUESSES_WINS', name: 'Última chance',  desc: 'Pego, o impostor pode adivinhar a palavra e virar.' },
  { id: 'IMPOSTOR_NOT_VOTED_WINS',         name: 'Passou batido',  desc: 'Impostor vence se não for o mais votado.' },
  { id: 'TIE_NO_ELIMINATION',              name: 'Empate',         desc: 'Empate na votação → ninguém sai, revota.' },
]

type PickerKey = 'mode' | 'face' | 'kick' | 'rule' | 'content' | 'impostors' | 'rounds' | 'lives' | 'endRule' | 'teams' | 'scoring' | 'session' | 'contentRating' | 'background' | 'answerTime' | 'qsmScoring' | 'oncaReader' | 'oncaDeck' | 'oncaGoal' | null

const SCORING_MODES = [
  { id: 'mamao', name: 'Mamão com açúcar', desc: '2 de 3 respostas iguais = 5 pts. As 3 iguais = 10 pts.' },
  { id: 'melhores-amigos', name: 'Melhores amigos', desc: 'Só pontua (10 pts) se os 3 acertarem juntos.' },
] as const

const TOP10_END_RULES = [
  { id: 'lives', name: 'Até acabar as vidas', desc: 'Joga até sobrar um. Se os 10 itens saírem antes, vem outra lista e as vidas continuam.' },
  { id: 'list', name: 'Fim da lista', desc: 'Saíram os 10 itens, acabou. Ganha quem tiver mais vidas; empate divide a vitória.' },
] as const

const QSM_SCORING_MODES = [
  { id: 'coins', name: 'Moedas por colocação', desc: 'Pódio de moedas (1º/2º/3º) — aposte tudo na rodada final.' },
  { id: 'closest-farthest', name: 'Mais perto / mais longe', desc: '+1 pra quem chega mais perto, -1 pra quem chuta mais longe. Sem aposta.' },
] as const

const ONCA_DECKS = [
  { adult: false, name: 'Normal', desc: 'Situações do dia a dia, pra qualquer roda.' },
  { adult: true, name: 'Normal + Adulto', desc: 'Entram as cartas +18. Só com todo mundo maior de idade.' },
] as const

const ONCA_GOALS = [
  { id: 4, name: '4 cartas', desc: 'Partida rápida.' },
  { id: 5, name: '5 cartas', desc: 'O padrão.' },
  { id: 7, name: '7 cartas', desc: 'Partida longa.' },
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
  { id: 45, name: '45s', desc: 'Rápido. Estourou, perde uma vida.' },
  { id: 60, name: '1min', desc: 'Dá tempo de pensar num item novo. Estourou, perde uma vida.' },
  { id: 90, name: '1min30s', desc: 'Bem tranquilo. Estourou, perde uma vida.' },
  { id: 0, name: 'Sem tempo', desc: 'Ninguém perde vida por demorar: o turno espera o quanto for preciso.' },
] as const

function answerTimeOptionsFor(modeId: string) {
  if (modeId === 'quem-sabe-mais') return QSM_ANSWER_TIME_OPTIONS
  if (modeId === 'top10-duvido') return TOP10_ANSWER_TIME_OPTIONS
  return ANSWER_TIME_OPTIONS
}

type Top10ListSummary = { id: string; title: string; category: string }

interface Player {
  id: string
  nick: string
  color: string
  face?: string | null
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

function RosterStrip({
  players,
  currentPlayerId,
  isHost,
  onPick,
  stats,
}: {
  players: Player[]
  currentPlayerId: string
  isHost: boolean
  onPick: (id: string) => void
  stats: RoomStats
}) {
  // Campeão = quem tem mais vitórias na sala (empate mostra coroa nos dois)
  const maxWins = Math.max(0, ...players.map((p) => stats[p.id]?.wins ?? 0))

  return (
    <div style={{ display: 'flex', gap: 12, overflowX: 'auto', padding: '14px 4px 6px', scrollbarWidth: 'none' }}>
      {players.map((p, i) => {
        const entry = stats[p.id]
        const wins = entry?.wins ?? 0
        const gamesPlayed = entry?.games ?? 0
        const isChampion = maxWins > 0 && wins === maxWins
        const isMe = p.id === currentPlayerId
        const canRemove = isHost && !p.isHost && !isMe
        const canTap = isMe || canRemove
        return (
          <button
            type="button"
            key={p.id}
            disabled={!canTap}
            aria-label={isMe ? 'Trocar meu rosto' : canRemove ? `Opções de ${p.nick}` : undefined}
            onClick={() => onPick(p.id)}
            title={`${p.nick} — ${wins} vitória${wins === 1 ? '' : 's'} em ${gamesPlayed} partida${gamesPlayed === 1 ? '' : 's'}`}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flexShrink: 0, width: 58, padding: 0, background: 'none', border: 'none', color: 'inherit', cursor: canTap ? 'pointer' : 'default' }}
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
              fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13,
              color: 'var(--color-ink)',
              maxWidth: 58, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>
              {p.id === currentPlayerId ? 'Você' : p.nick}
            </span>
          </button>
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
      aria-pressed={on}
      className={on ? 'on-accent' : undefined}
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
    width: 46, height: 46, borderRadius: 12,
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
  const [kickId, setKickId] = useState<string | null>(null)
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
  const [top10EndRule, setTop10EndRule] = useState<'lives' | 'list'>(cfg.top10EndRule === 'list' ? 'list' : 'lives')
  const [qsmScoringMode, setQsmScoringMode] = useState<'coins' | 'closest-farthest'>(
    (cfg.qsmScoringMode as 'coins' | 'closest-farthest') ?? 'coins',
  )
  // amigo-da-onca
  const [oncaReaderId, setOncaReaderId] = useState<string | null>((cfg.oncaReaderId as string | null) ?? null)
  const [oncaAdult, setOncaAdult] = useState(cfg.oncaAdult === true)
  const [oncaGoal, setOncaGoal] = useState<4 | 5 | 7>((cfg.oncaGoal as 4 | 5 | 7) ?? 5)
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
  const play = useGameSounds()
  useAblyEvent(`room:${roomCode}`, 'player:joined', () => {
    refetch()
    if (isHost) play('entrou')
  })
  useAblyEvent(`room:${roomCode}`, 'player:left', refetch)
  useAblyEvent(`room:${roomCode}`, 'player:updated', refetch)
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
    if (d.top10EndRule === 'lives' || d.top10EndRule === 'list') setTop10EndRule(d.top10EndRule)
    if (typeof d.teamsCount === 'number') setTeamsCount(d.teamsCount)
    if (typeof d.playersPerTeam === 'number') setPlayersPerTeam(d.playersPerTeam)
    if (d.scoringMode === 'mamao' || d.scoringMode === 'melhores-amigos') setScoringMode(d.scoringMode)
    if (d.contentRating === 'family' || d.contentRating === 'roupa-suja') setContentRating(d.contentRating)
    if (typeof d.answerTimeSec === 'number') setAnswerTimeSec(d.answerTimeSec)
    if (d.qsmScoringMode === 'coins' || d.qsmScoringMode === 'closest-farthest') setQsmScoringMode(d.qsmScoringMode)
    if (typeof d.oncaReaderId === 'string' || d.oncaReaderId === null) setOncaReaderId(d.oncaReaderId as string | null)
    if (typeof d.oncaAdult === 'boolean') setOncaAdult(d.oncaAdult)
    if (d.oncaGoal === 4 || d.oncaGoal === 5 || d.oncaGoal === 7) setOncaGoal(d.oncaGoal)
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
      selectedListId, excludedCategories, rounds, impostorCount, livesPerPlayer, top10EndRule,
      teamsCount, playersPerTeam, scoringMode, contentRating, answerTimeSec, qsmScoringMode, customFieldValues,
      oncaReaderId, oncaAdult, oncaGoal,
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
    selectedListId, excludedCategories, rounds, impostorCount, livesPerPlayer, top10EndRule,
    teamsCount, playersPerTeam, scoringMode, contentRating, answerTimeSec, qsmScoringMode, customFieldValues,
    oncaReaderId, oncaAdult, oncaGoal,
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

  const [, rememberFace] = useMyFace()
  async function handleFace(face: string) {
    rememberFace(face)
    const previous = players
    setPlayers((all) => all.map((p) => (p.id === currentPlayerId ? { ...p, face } : p)))
    const result = await postAction(`/api/rooms/${roomCode}/face`, { face })
    if (!result.ok) {
      setPlayers(previous)
      setStartError(result.error)
    }
  }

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
    setTop10EndRule('lives')
    setTeamsCount(mode.teamsConfig?.defaultValue ?? 2)
    setPlayersPerTeam(mode.teamsConfig?.playersPerTeam ?? 3)
    setScoringMode('mamao')
    setContentGranularity('random')
    setSelectedListId(null)
    setExcludedCategories([])
    setAnswerTimeSec(mode.id === 'quem-sabe-mais' ? 15 : 45)
    setQsmScoringMode('coins')
    setOncaReaderId(null)
    setOncaAdult(false)
    setOncaGoal(5)
    const firstSupported = WIN_RULES.find((r) => mode.supportedWinRules.includes(r.id))
    if (firstSupported) setWinRule(firstSupported.id)
  }

  function toggleExcludedCategory(value: string) {
    setExcludedCategories((prev) =>
      prev.includes(value) ? prev.filter((c) => c !== value) : [...prev, value],
    )
  }

  const hasCluePhase = selectedMode.phases.some((p) => p === 'Dicas' || p === 'Perguntas') && selectedMode.usesImpostors !== false
  const showRounds = hasCluePhase || !!selectedMode.teamsConfig || selectedMode.id === 'quem-sabe-mais'
  const usesImpostors = selectedMode.usesImpostors !== false
  const maxImpostors = Math.max(1, Math.floor((players.length - 1) / 2))
  const isTop10 = selectedMode.id === 'top10-duvido'
  const isWhoAmI = selectedMode.id === 'who-am-i'
  const isOnca = selectedMode.id === 'amigo-da-onca'
  const specificListValid =
    !isTop10 || contentSource !== 'library' || contentGranularity !== 'specific' || !!selectedListId
  const customFieldsValid =
    contentSource === 'library' ||
    selectedMode.hostCustomFields.every((f) => f.optional || (customFieldValues[f.key] ?? '').trim())
  // Não precisa mais bater um múltiplo exato de playersPerTeam — só o
  // mínimo de 2 por time. O motor distribui o mais parelho possível e os
  // jogadores ainda podem trocar de time manualmente antes de começar (fase
  // teamAssign), então isso aqui só bloqueia o caso realmente inviável.
  const teamsValid = !selectedMode.teamsConfig || players.length >= teamsCount * 2
  const canStart = players.length >= selectedMode.minPlayers && customFieldsValid && specificListValid && teamsValid

  // Quem ia ler pode ter saído da sala: volta pra "todo mundo".
  const oncaReader = players.find((p) => p.id === oncaReaderId)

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
    if (isTop10) modeFields.top10EndRule = top10EndRule
    if (selectedMode.teamsConfig) { modeFields.teamsCount = teamsCount; modeFields.playersPerTeam = playersPerTeam; modeFields.scoringMode = scoringMode; modeFields.rounds = rounds; modeFields.contentRating = contentRating }
    if (selectedMode.id === 'word-hint' || selectedMode.id === 'quem-sabe-mais' || selectedMode.id === 'top10-duvido') modeFields.answerTimeSec = answerTimeSec
    if (selectedMode.id === 'quem-sabe-mais') { modeFields.rounds = rounds; modeFields.qsmScoringMode = qsmScoringMode }
    try {
      const body: Record<string, unknown> = { modeId: selectedMode.id, contentSource, ...modeFields }
      if (isOnca) { body.oncaReaderId = oncaReader?.id ?? null; body.oncaAdult = oncaAdult; body.oncaGoal = oncaGoal }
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
  const scoringLabel = SCORING_MODES.find((s) => s.id === scoringMode)?.name ?? '—'
  const contentRatingLabel = CONTENT_RATINGS.find((c) => c.id === contentRating)?.name ?? '—'
  const answerTimeLabel = answerTimeOptionsFor(selectedMode.id).find((t) => t.id === answerTimeSec)?.name ?? '—'
  const qsmScoringLabel = QSM_SCORING_MODES.find((s) => s.id === qsmScoringMode)?.name ?? '—'

  // Win rules available for current mode
  const availableRules = WIN_RULES.filter((r) => selectedMode.supportedWinRules.includes(r.id))

  const ModeIcon = MODE_ICONS[selectedMode.id]
  const me = players.find((p) => p.id === currentPlayerId)
  const kickTarget = players.find((p) => p.id === kickId)
  function openTour(mode: ModeMeta) {
    setPicker(null)
    setTourModeId(mode.id)
    setTourOpen(true)
  }

  return (
    <PlayerFaces players={players}>
    <div style={{ position: 'relative', zIndex: 0, height: '100dvh', display: 'flex', flexDirection: 'column', background: 'var(--color-paper)' }}>
      <CamaleaoBackground variant={bgVariant} />

      <header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10,
        padding: 'calc(12px + env(safe-area-inset-top)) 18px 12px',
        background: 'var(--color-paper)', borderBottom: '2.5px solid var(--color-ink)', flexShrink: 0,
      }}>
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, color: 'var(--color-ink-soft)' }}>Sala</div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 26, letterSpacing: '0.01em', color: 'var(--color-ink)', lineHeight: 1 }}>
            {roomCode}
          </div>
        </div>
        {inviteUrl && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <InviteButtons url={inviteUrl} roomCode={roomCode} />
          </div>
        )}
      </header>

      {/* ── Scrollable content ── */}
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', overscrollBehavior: 'contain' }}>
      <div style={{ maxWidth: 430, margin: '0 auto', padding: 18 }}>

        {/* Roster — troféu de vitórias + coroa do campeão por jogador */}
        <h2 className="cml-label" style={{ margin: 0 }}>Na sala: {players.length}</h2>
        <RosterStrip
          players={players}
          currentPlayerId={currentPlayerId}
          isHost={isHost}
          onPick={(id) => {
            if (id === currentPlayerId) { setPicker('face'); return }
            setKickId(id)
            setPicker('kick')
          }}
          stats={stats}
        />

        <div style={{ marginTop: 18 }}>
          <h2 className="cml-label">Jogo da vez</h2>
          <div
            className={`cml-fill-${selectedMode.color}`}
            style={{ border: '2.5px solid var(--color-ink)', borderRadius: 20, boxShadow: 'var(--shadow-hard-lg)', padding: 16 }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 27, letterSpacing: '-0.03em', lineHeight: 1.02 }}>
                  {selectedMode.name}
                </p>
                <p style={{ margin: '8px 0 10px', fontSize: 15.5, fontWeight: 600, lineHeight: 1.35 }}>{selectedMode.hook}</p>
                <ModeFacts mode={selectedMode} />
              </div>
              {ModeIcon && (
                <span style={{ width: 60, height: 60, flexShrink: 0, display: 'grid', placeItems: 'center', borderRadius: 18, background: '#211B14', color: '#F6EDDC', transform: 'rotate(6deg)' }}>
                  <ModeIcon size={34} />
                </span>
              )}
            </div>
            <div style={{ display: 'flex', gap: 9, marginTop: 14 }}>
              {isHost && (
                <button type="button" className="cml-btn cml-hero-btn" onClick={() => setPicker('mode')}>
                  <Repeat2 size={17} /> Trocar jogo
                </button>
              )}
              <button type="button" className="cml-btn cml-hero-btn" onClick={() => openTour(selectedMode)}>
                <HelpCircle size={17} /> Como joga
              </button>
            </div>
          </div>
        </div>

        {/* Setting rows inline — mesma tela pro host e pros demais, só que
            os não-host não conseguem abrir os sheets pra alterar. */}
        <div style={{ marginTop: 20 }}>
          <h2 className="cml-label">Ajustes</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {availableRules.length > 0 && (
              <SettingRow icon={VenetianMask} label="Regra"      value={ruleLabel}      onClick={() => setPicker('rule')} disabled={!isHost} />
            )}
            {isOnca && (
              <>
                <SettingRow icon={BookOpen} label="Quem vê a carta" value={oncaReader ? `${oncaReader.nick} lê` : 'Todo mundo'} onClick={() => setPicker('oncaReader')} disabled={!isHost} />
                <SettingRow icon={Flame} label="Baralho" value={oncaAdult ? 'Normal + Adulto' : 'Normal'} onClick={() => setPicker('oncaDeck')} disabled={!isHost} />
                <SettingRow icon={Trophy} label="Cartas pra ganhar" value={`${oncaGoal}`} onClick={() => setPicker('oncaGoal')} disabled={!isHost} />
              </>
            )}
            {!selectedMode.teamsConfig && !isOnca && (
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
            {isTop10 && (
              <SettingRow icon={Flag}         label="Quando acaba" value={top10EndRule === 'list' ? 'Fim da lista' : 'Fim das vidas'} onClick={() => setPicker('endRule')} disabled={!isHost} />
            )}
            {selectedMode.teamsConfig && (
              <SettingRow icon={Users}        label="Times"      value={teamsLabel}     onClick={() => setPicker('teams')} disabled={!isHost} />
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
              padding: '9px 12px', minHeight: 44, borderRadius: 11,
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

        <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 9 }}>
          <h2 className="cml-label" style={{ margin: '0 0 2px' }}>Sala</h2>
          <SettingRow icon={sessionMode === 'online' ? Wifi : MapPin} label="Sessão" value={sessionMode === 'online' ? 'Online' : 'Presencial'} onClick={() => setPicker('session')} />
          <SettingRow icon={ImageIcon} label="Visual e som" value="Tema e fundo" onClick={() => setPicker('background')} />
          <Button variant="ghost" size="md" fullWidth onClick={handleLeave} style={{ marginTop: 6 }}>
            <LogOut size={17} /> Sair da sala
          </Button>
        </div>
      </div>{/* /centered */}
      </div>{/* /scrollable */}

      <div style={{ flexShrink: 0, borderTop: '2.5px solid var(--color-ink)', background: 'var(--color-paper)' }}>
      <div style={{ maxWidth: 430, margin: '0 auto', padding: '12px 18px calc(12px + env(safe-area-inset-bottom))' }}>
        {startError && (
          <p role="alert" style={{ fontSize: 15, color: 'var(--color-ink)', fontWeight: 700, margin: '0 0 10px' }}>
            {startError}
          </p>
        )}
        {isHost ? (
            <Button
              variant="accent"
              size="lg"
              fullWidth
              onClick={handleStart}
              disabled={starting || !canStart}
              style={{ minHeight: 58 }}
            >
              {starting
                ? 'Iniciando...'
                : players.length < selectedMode.minPlayers
                ? selectedMode.minPlayers - players.length === 1 ? 'Falta 1 pessoa' : `Faltam ${selectedMode.minPlayers - players.length} pessoas`
                : !teamsValid
                ? `Faltam ${teamsCount * 2 - players.length} pra ${teamsCount} times`
                : `Começar com ${players.length}`}
              {!starting && canStart && <Play size={18} />}
            </Button>
        ) : (
          <p className="cml-bar-note">Esperando {players.find((p) => p.isHost)?.nick ?? 'o host'} começar</p>
        )}
      </div>{/* /footer-inner */}
      </div>{/* /footer-outer */}

      {isHost && (
        <ModePicker
          open={picker === 'mode'}
          onClose={() => setPicker(null)}
          selectedId={selectedMode.id}
          playerCount={players.length}
          icons={MODE_ICONS}
          onSelect={(mode) => { if (mode.id !== selectedMode.id) handleSelectMode(mode); setPicker(null) }}
          onHowTo={openTour}
        />
      )}

      <FacePicker
        open={picker === 'face'}
        onClose={() => setPicker(null)}
        color={me?.color ?? '#F4B53F'}
        value={me?.face ?? null}
        onChange={handleFace}
      />

      <Sheet open={picker === 'kick'} onClose={() => setPicker(null)} title={kickTarget?.nick ?? ''}>
        {kickTarget && (
          <Button variant="accent" size="lg" fullWidth onClick={() => { handleKick(kickTarget.id); setPicker(null) }}>
            <X size={18} /> Remover {kickTarget.nick} da sala
          </Button>
        )}
      </Sheet>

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
                cursor: 'pointer', padding: '9px 10px', minHeight: 44, borderRadius: 11,
                border: '2.5px solid var(--color-ink)',
                background: contentGranularity === 'random' ? 'var(--color-selected-fill)' : 'var(--color-paper)',
                color: contentGranularity === 'random' ? '#211B14' : 'var(--color-ink)',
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
                cursor: 'pointer', padding: '9px 10px', minHeight: 44, borderRadius: 11,
                border: '2.5px solid var(--color-ink)',
                background: contentGranularity === 'specific' ? 'var(--color-selected-fill)' : 'var(--color-paper)',
                color: contentGranularity === 'specific' ? '#211B14' : 'var(--color-ink)',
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
                    cursor: 'pointer', padding: '8px 14px', minHeight: 44, borderRadius: 11,
                    border: '2.5px solid var(--color-ink)',
                    background: category === c.value ? 'var(--color-selected-fill)' : 'var(--color-paper)',
                    color: category === c.value ? '#211B14' : 'var(--color-ink)',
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
                          cursor: 'pointer', padding: '7px 12px', minHeight: 44, borderRadius: 11,
                          border: '2.5px solid var(--color-ink)',
                          background: excluded ? 'var(--color-paper-2)' : 'var(--color-teal)',
                          color: excluded ? 'var(--color-ink-faint)' : '#211B14',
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
                          padding: '9px 12px', minHeight: 44, borderRadius: 11,
                          border: '2.5px solid var(--color-ink)',
                          background: selectedListId === l.id ? 'var(--color-marigold)' : 'var(--color-paper)',
                          boxShadow: selectedListId === l.id ? 'none' : '2px 2px 0 var(--color-shadow-ink)',
                          transform: selectedListId === l.id ? 'translate(2px, 2px)' : 'none',
                          color: selectedListId === l.id ? '#211B14' : 'var(--color-ink)',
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

      {isTop10 && (
        <Sheet open={picker === 'endRule'} onClose={() => setPicker(null)} title="Quando acaba">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {TOP10_END_RULES.map((r) => (
              <PickerRow
                key={r.id}
                name={r.name}
                desc={r.desc}
                on={top10EndRule === r.id}
                onClick={() => { setTop10EndRule(r.id); setPicker(null) }}
              />
            ))}
          </div>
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

      {/* ── Amigo da Onça ── */}
      {isOnca && (
        <>
          <Sheet open={picker === 'oncaReader'} onClose={() => setPicker(null)} title="Quem vê a carta">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              <PickerRow
                name="Todo mundo"
                desc="A carta aparece em todos os celulares ao mesmo tempo."
                on={!oncaReader}
                onClick={() => { setOncaReaderId(null); setPicker(null) }}
              />
              {players.map((p) => (
                <PickerRow
                  key={p.id}
                  name={`${p.nick} lê`}
                  desc="Vê primeiro, lê em voz alta e abre a votação."
                  on={oncaReader?.id === p.id}
                  onClick={() => { setOncaReaderId(p.id); setPicker(null) }}
                />
              ))}
            </div>
          </Sheet>
          <Sheet open={picker === 'oncaDeck'} onClose={() => setPicker(null)} title="Baralho">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {ONCA_DECKS.map((d) => (
                <PickerRow key={d.name} name={d.name} desc={d.desc} on={oncaAdult === d.adult} onClick={() => { setOncaAdult(d.adult); setPicker(null) }} />
              ))}
            </div>
          </Sheet>
          <Sheet open={picker === 'oncaGoal'} onClose={() => setPicker(null)} title="Cartas pra ganhar">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {ONCA_GOALS.map((g) => (
                <PickerRow key={g.id} name={g.name} desc={g.desc} on={oncaGoal === g.id} onClick={() => { setOncaGoal(g.id); setPicker(null) }} />
              ))}
            </div>
          </Sheet>
        </>
      )}

      {/* ── Background sheet ── */}
      <Sheet open={picker === 'background'} onClose={() => setPicker(null)} title="Visual e som">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <BackgroundSwatchPicker value={bgVariant} onChange={(v) => setBgVariant(v)} />
          <div>
            <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--color-ink-soft)', margin: '0 0 10px', textAlign: 'center' }}>
              Tema
            </p>
            <ThemeSwitcher />
          </div>
          <SoundToggle />
          <p style={{ margin: 0, textAlign: 'center', fontSize: 12.5, fontWeight: 600, color: 'var(--color-ink-soft)' }}>
            Rostos de Davis Uche, Micah Lanier, Lisa Wischofsky e Ashley Seo, adaptados (
            <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer" style={{ color: 'inherit' }}>CC BY 4.0</a>)
          </p>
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
    </PlayerFaces>
  )
}
