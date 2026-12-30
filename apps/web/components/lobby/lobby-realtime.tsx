'use client'

import { useState, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Play, LogOut, Check, Users, VenetianMask,
  Link as LinkIcon, Gauge, Repeat2, Minus, Plus, X, Trophy, Crown,
} from 'lucide-react'
import { useAblyEvent, useAblyPresenceSync, resetRealtime } from '@/lib/realtime/client'
import { postAction } from '@/lib/hooks/use-game-action'
import { ModePicker } from './mode-picker'
import { ModeRow, type Fans } from './mode-row'
import { GuestTable } from './guest-table'
import { InviteButtons } from './invite'
import { FacePicker } from './face-picker'
import { PlayerFaces } from '@/components/ui/player-faces'
import { preloadMode } from '@/components/game/mode-screens'
import { useLiveRefresh } from '@/lib/hooks/use-live-refresh'
import { useMyFace } from '@/lib/hooks/use-my-face'
import { Sheet } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar } from '@/components/ui/avatar'
import { modesMeta, type ModeMeta } from '@/lib/game/modes/meta'
import type { WinRuleId } from '@/lib/game/types'
import { DEFAULT_ROUNDS, DEFAULT_TIME, FIADA_ROUNDS } from '@/lib/game/modes/conversa-fiada-rules'
import { defaultJudge, type GuessRule, type JudgeRule } from '@/lib/game/modes/pistas-rules'
import { STOP_DEFAULT_THEMES, STOP_ROUNDS, STOP_TIMES, themesFrom } from '@/lib/game/modes/stop-rules'
import { StopThemesSheet } from './stop-themes'
import { LEILAO_STYLES, LEILAO_TIMES, packOf, secondsOf, leilaoStyleOf, type LeilaoStyle } from '@/lib/game/modes/quem-da-menos-rules'
import { LEILAO_PACKS, type LeilaoPack } from '@/lib/game/content/library/quem-da-menos'
import { RANK_STYLES, rankStyleOf, type RankStyle } from '@/lib/game/modes/ranking-maluco-rules'
import { lengthFor, lengthOptions, roundsFor, type MedidaLength, MEDIDA_STYLES, styleOf, type MedidaStyle } from '@/lib/game/modes/na-medida-rules'
import { CircleCheckBig, TriangleAlert, Wifi, MapPin, Volume2, Clock, HelpCircle, Flag, BookOpen, Flame, MessageCircle, Scale, Layers, Pencil } from 'lucide-react'
import { Table } from '@/components/ui/table'
import { TableRing } from '@/components/table/table-ring'
import { ModeCard } from '@/components/table/mode-card'
import { TvNotice, useTvOn } from '@/components/ui/tv-notice'
import type { TvStatus } from '@/lib/game/tv-status'
import { SoundToggle } from '@/components/ui/sound-toggle'
import { useGameSounds } from '@/lib/hooks/use-game-sounds'
import { TourSheet, MODE_TOURS } from '@/components/game/tour-sheet'

import type { LucideIcon } from 'lucide-react'

// ── win rule catalogue ───────────────────────────────────────────
const WIN_RULES: { id: WinRuleId; name: string; desc: string }[] = [
  { id: 'IMPOSTOR_VOTED_LOSES',            name: 'Pegou, perdeu',  desc: 'Impostor mais votado perde na hora.' },
  { id: 'IMPOSTOR_VOTED_BUT_GUESSES_WINS', name: 'Última chance',  desc: 'Pego, o impostor pode adivinhar a palavra e virar.' },
  { id: 'IMPOSTOR_NOT_VOTED_WINS',         name: 'Passou batido',  desc: 'Impostor vence se não for o mais votado.' },
  { id: 'TIE_NO_ELIMINATION',              name: 'Empate',         desc: 'Empate na votação → ninguém sai, revota.' },
]

type PickerKey = 'mode' | 'leilaoStyle' | 'leilaoPack' | 'leilaoTime' | 'face' | 'kick' | 'rule' | 'content' | 'impostors' | 'rounds' | 'lives' | 'endRule' | 'teams' | 'scoring' | 'session' | 'contentRating' | 'sound' | 'answerTime' | 'qsmScoring' | 'oncaReader' | 'oncaDeck' | 'oncaGoal' | 'pistasGuess' | 'pistasJudge' | 'pistasPowers' | 'pistasGoal' | 'fiadaRounds' | 'medidaStyle' | 'medidaLength' | 'stopThemes' | 'stopRounds' | 'stopTime' | 'rankStyle' | 'rankLength' | null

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

const PISTAS_GUESS = [
  { id: 'vez', name: 'Na vez', desc: 'Só quem abriu a pista chuta.' },
  { id: 'livre', name: 'Livre', desc: 'A cada pista, todo mundo tem um chute.' },
] as const

const PISTAS_JUDGE = [
  { id: 'mediador', name: 'Mediador', desc: 'Um de vocês vê a resposta, lê as pistas e diz quem acertou. O papel roda a cada carta.' },
  { id: 'app', name: 'App e galera', desc: 'Todo mundo joga e digita o chute. O app confere, e a galera vota se alguém contestar.' },
] as const

const PISTAS_POWERS = [
  { on: true, name: 'Com cartas de poder', desc: 'Cada um começa com duas: trocar a carta, chutar de novo, congelar alguém...' },
  { on: false, name: 'Sem cartas de poder', desc: 'Só as pistas e o tabuleiro.' },
] as const

const PISTAS_GOAL_OPTIONS = [
  { id: 30, name: '30 casas', desc: 'Partida rápida.' },
  { id: 50, name: '50 casas', desc: 'O padrão.' },
  { id: 70, name: '70 casas', desc: 'Partida longa.' },
] as const

const FIADA_ROUND_OPTIONS = [
  { id: 3, name: '3 palavras', desc: 'Partida rápida.' },
  { id: 5, name: '5 palavras', desc: 'O padrão.' },
  { id: 7, name: '7 palavras', desc: 'Partida longa.' },
] as const

const FIADA_TIME_OPTIONS = [
  { id: 60, name: '1min', desc: 'Só pra quem inventa rápido.' },
  { id: 90, name: '1min30s', desc: 'O padrão. O voto tem 1 minuto.' },
  { id: 120, name: '2min', desc: 'Dá tempo de caprichar na mentira.' },
  { id: 0, name: 'Sem limite', desc: 'Espera todo mundo. O host fecha quando quiser.' },
] as const
const MEDIDA_LENGTHS: Record<MedidaLength, { name: string; desc: string }> = {
  uma: { name: 'Uma volta', desc: 'Todo mundo é o Medidor uma vez.' },
  duas: { name: 'Duas voltas', desc: 'Todo mundo é o Medidor duas vezes.' },
  oito: { name: '8 rodadas', desc: 'Mais curta. Só 8 pessoas são o Medidor.' },
}
const RANK_LENGTHS: typeof MEDIDA_LENGTHS = {
  uma: { name: 'Uma volta', desc: 'Todo mundo vai pra berlinda uma vez.' },
  duas: { name: 'Duas voltas', desc: 'Todo mundo vai pra berlinda duas vezes.' },
  oito: { name: '8 rodadas', desc: 'Mais curta. Só 8 pessoas vão pra berlinda.' },
}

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
  if (modeId === 'conversa-fiada') return FIADA_TIME_OPTIONS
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
  initialTv?: TvStatus
}

const SESSION_MODES = [
  { id: 'local', name: 'Presencial', desc: 'Todo mundo no mesmo lugar — cards ficam ocultos até tocar (evita vazar pela luz da tela).' },
  { id: 'online', name: 'Online', desc: 'Cada um na sua casa — cards já vêm abertos, com animações de revelação.' },
] as const

// ── sub-components ───────────────────────────────────────────────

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
        background: 'var(--color-paper)', border: 0,
        borderRadius: 20, padding: '12px 14px', opacity: disabled ? 0.7 : 1,
      }}
    >
      <span style={{
        width: 36, height: 36, borderRadius: 11,
        border: 'var(--edge)', background: 'var(--color-paper-2)',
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
        border: 'var(--edge)', borderRadius: 14,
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
        border: 'var(--edge)',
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
    border: 'var(--edge)', background: 'var(--color-paper)',
    boxShadow: disabled ? 'none' : '2px 2px 0 var(--color-shadow-ink)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.35 : 1,
  })
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      background: 'var(--color-paper-2)', border: 'var(--edge)',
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

/** Mapa novo com o pedido da pessoa trocado (null tira). */
function withWish(all: Record<string, string>, playerId: string, modeId: string | null) {
  const next = { ...all }
  if (modeId) next[playerId] = modeId
  else delete next[playerId]
  return next
}

// ══ Main component ════════════════════════════════════════════════

export function LobbyRealtime({
  roomCode,
  initialPlayers,
  initialStats: stats,
  currentPlayerId,
  currentNick,
  isHost: isHostAtLoad,
  inviteUrl,
  initialSessionMode = 'local',
  initialModeId,
  initialConfig,
  initialTv = null,
}: LobbyRealtimeProps) {
  const router = useRouter()
  const cfg = initialConfig ?? {}
  const initialMode = modesMeta.find((m) => m.id === initialModeId) ?? modesMeta[0]
  const [players, setPlayers] = useState(initialPlayers)
  // O host muda com a tela aberta: quem manda é a lista, não o que veio na página.
  const host = players.find((p) => p.isHost)
  const isHost = players.find((p) => p.id === currentPlayerId)?.isHost ?? isHostAtLoad
  const [seenHostId, setSeenHostId] = useState(host?.id)
  const [notice, setNotice] = useState<string | null>(null)
  // "Quero ser o host": id de quem pediu -> quando.
  const [hostAsks, setHostAsks] = useState<Record<string, number>>((cfg.hostAsks as Record<string, number>) ?? {})
  const [passing, setPassing] = useState(false)
  const [sessionMode, setSessionMode] = useState<'local' | 'online'>(initialSessionMode)
  // Convidado espiando outro jogo; null = acompanhando a escolha do host.
  const [viewId, setViewId] = useState<string | null>(null)
  const [tv, setTv] = useState<TvStatus>(initialTv)
  const tvOn = useTvOn(tv)
  // Host: carta em que o baralho de jogos abre (a que ele tocou nos ícones).
  const [pickerStartId, setPickerStartId] = useState<string | null>(null)
  // "Quero esse": id de quem pediu -> jogo.
  const [wishes, setWishes] = useState<Record<string, string>>((cfg.wishes as Record<string, string>) ?? {})
  const [tourModeId, setTourModeId] = useState<string | null>(null)
  const [tourOpen, setTourOpen] = useState(false)
  const [kickId, setKickId] = useState<string | null>(null)
  const [confirmPass, setConfirmPass] = useState(false)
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
      (initialMode.id === 'quem-sabe-mais' ? 15 : initialMode.id === 'top10-duvido' ? 60 : initialMode.id === 'conversa-fiada' ? DEFAULT_TIME : 45),
  )
  const [top10EndRule, setTop10EndRule] = useState<'lives' | 'list'>(cfg.top10EndRule === 'list' ? 'list' : 'lives')
  const [qsmScoringMode, setQsmScoringMode] = useState<'coins' | 'closest-farthest'>(
    (cfg.qsmScoringMode as 'coins' | 'closest-farthest') ?? 'coins',
  )
  // amigo-da-onca
  const [oncaReaderId, setOncaReaderId] = useState<string | null>((cfg.oncaReaderId as string | null) ?? null)
  const [oncaAdult, setOncaAdult] = useState(cfg.oncaAdult === true)
  const [oncaGoal, setOncaGoal] = useState<4 | 5 | 7>((cfg.oncaGoal as 4 | 5 | 7) ?? 5)
  // pistas. `pistasJudge` null = o host não escolheu, vale o padrão da sessão.
  const [pistasGuess, setPistasGuess] = useState<GuessRule>(cfg.pistasGuess === 'livre' ? 'livre' : 'vez')
  const [pistasJudge, setPistasJudge] = useState<JudgeRule | null>((cfg.pistasJudge as JudgeRule | null) ?? null)
  const [pistasPowers, setPistasPowers] = useState(cfg.pistasPowers !== false)
  const [pistasGoal, setPistasGoal] = useState<30 | 50 | 70>((cfg.pistasGoal as 30 | 50 | 70) ?? 50)
  // na-medida. null = o host não escolheu, vale o padrão pra esse tanto de gente.
  const [medidaStyle, setMedidaStyle] = useState<MedidaStyle>(styleOf(cfg.medidaStyle))
  const [medidaLength, setMedidaLength] = useState<MedidaLength | null>((cfg.medidaLength as MedidaLength | null) ?? null)
  // ranking-maluco
  const [rankStyle, setRankStyle] = useState<RankStyle>(rankStyleOf(cfg.rankStyle))
  const [rankLength, setRankLength] = useState<MedidaLength | null>((cfg.rankLength as MedidaLength | null) ?? null)
  // stop
  const [stopThemes, setStopThemes] = useState<string[]>(() => themesFrom(cfg.stopThemes))
  const [stopRounds, setStopRounds] = useState<number>(STOP_ROUNDS.find((n) => n === cfg.stopRounds) ?? 5)
  const [stopTimeSec, setStopTimeSec] = useState<number>(STOP_TIMES.find((n) => n === cfg.stopTimeSec) ?? 90)
  // quem-da-menos
  const [leilaoStyle, setLeilaoStyle] = useState<LeilaoStyle>(leilaoStyleOf(cfg.leilaoStyle))
  const [leilaoPack, setLeilaoPack] = useState<LeilaoPack>(packOf(cfg.leilaoPack))
  const [leilaoClueSec, setLeilaoClueSec] = useState<number>(secondsOf(cfg.leilaoClueSec))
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

  /** Espelha pro convidado o que o host escolheu. */
  const applyConfig = useCallback((d: Record<string, unknown> | null) => {
    if (isHost || !d) return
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
    if (d.pistasGuess === 'vez' || d.pistasGuess === 'livre') setPistasGuess(d.pistasGuess)
    if (d.pistasJudge === 'mediador' || d.pistasJudge === 'app' || d.pistasJudge === null) setPistasJudge(d.pistasJudge)
    if (typeof d.pistasPowers === 'boolean') setPistasPowers(d.pistasPowers)
    if (d.pistasGoal === 30 || d.pistasGoal === 50 || d.pistasGoal === 70) setPistasGoal(d.pistasGoal)
    if (d.medidaStyle === 'situacao' || d.medidaStyle === 'opostos') setMedidaStyle(d.medidaStyle)
    if (d.medidaLength === 'uma' || d.medidaLength === 'duas' || d.medidaLength === 'oito' || d.medidaLength === null) setMedidaLength(d.medidaLength)
    if (typeof d.rankStyle === 'string') setRankStyle(rankStyleOf(d.rankStyle))
    if (d.rankLength === 'uma' || d.rankLength === 'duas' || d.rankLength === 'oito' || d.rankLength === null) setRankLength(d.rankLength)
    if (Array.isArray(d.stopThemes)) setStopThemes(themesFrom(d.stopThemes))
    if (typeof d.stopRounds === 'number') setStopRounds(d.stopRounds)
    if (typeof d.stopTimeSec === 'number') setStopTimeSec(d.stopTimeSec)
    if (d.leilaoStyle) setLeilaoStyle(leilaoStyleOf(d.leilaoStyle))
    if (d.leilaoPack) setLeilaoPack(packOf(d.leilaoPack))
    if (d.leilaoClueSec) setLeilaoClueSec(secondsOf(d.leilaoClueSec))
    // customFieldValues (palavra/dica/termos custom) NUNCA vem nesse evento —
    // é o conteúdo secreto do modo hostCustom, filtrado no servidor antes de
    // publicar (ver §5 do CLAUDE.md). Cada jogador só vê o próprio quando o
    // jogo já começou, via /me.
  }, [isHost])

  const refetch = useLiveRefresh(async (signal) => {
    const res = await fetch(`/api/rooms/${roomCode}`, { signal, cache: 'no-store' })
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
    if (data.sessionMode) setSessionMode(data.sessionMode)
    setTv(data.tv ?? null)
    setWishes(data.config?.wishes ?? {})
    setHostAsks(data.config?.hostAsks ?? {})
    // Se o aviso do host saiu antes de a conexão abrir, é aqui que chega.
    applyConfig({ ...data.config, modeId: data.modeId })
  }, { everyMs: 6000 })

  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(null), 4000)
    return () => clearTimeout(t)
  }, [notice])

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

  // Enquanto a galera conversa, a partida já vai baixando: o jogo abre na hora.
  const modeId = selectedMode.id
  useEffect(() => {
    const t = setTimeout(() => {
      import('@/components/game/game-screen').then(() => preloadMode(modeId)).catch(() => {})
    }, 2500)
    return () => clearTimeout(t)
  }, [modeId])
  const play = useGameSounds()
  useAblyEvent(`room:${roomCode}`, 'player:joined', () => {
    refetch()
    // Com a TV ligada, quem apita é ela.
    if (isHost && !tvOn) play('entrou')
  })
  useAblyEvent(`room:${roomCode}`, 'player:left', refetch)
  useAblyEvent(`room:${roomCode}`, 'tv:changed', refetch)
  useAblyEvent(`room:${roomCode}`, 'player:updated', refetch)
  useAblyEvent(`room:${roomCode}`, 'host:transferred', (msg) => {
    if (typeof msg.data?.newHostId === 'string') crownPlayer(msg.data.newHostId)
    refetch()
  })
  useAblyEvent(`room:${roomCode}`, 'host:asked', refetch)
  useAblyEvent(`room:${roomCode}`, 'host:refused', (msg) => {
    if (msg.data?.playerId === currentPlayerId) setNotice(`${host?.nick ?? 'O host'} vai continuar de host`)
    refetch()
  })
  useAblyEvent(`room:${roomCode}`, 'room:settings-updated', (msg) => {
    if (msg.data?.sessionMode) setSessionMode(msg.data.sessionMode)
  })
  useAblyEvent(`room:${roomCode}`, 'lobby:wish', (msg) => {
    const { playerId, modeId } = msg.data ?? {}
    if (typeof playerId === 'string') setWishes((all) => withWish(all, playerId, modeId ?? null))
  })
  // Rascunho de configuração do modo — o host publica a cada mudança (debounced,
  // ver efeito abaixo); os demais jogadores só espelham, nunca editam.
  useAblyEvent(`room:${roomCode}`, 'lobby:config-updated', (msg) => {
    applyConfig(msg.data as Record<string, unknown> | null)
  })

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

  async function handleWish(modeId: string | null) {
    const previous = wishes[currentPlayerId] ?? null
    setWishes((all) => withWish(all, currentPlayerId, modeId))
    const result = await postAction(`/api/rooms/${roomCode}/wish`, { modeId })
    if (!result.ok) {
      setWishes((all) => withWish(all, currentPlayerId, previous))
      setStartError(result.error)
    }
  }

  function crownPlayer(id: string) {
    setPlayers((all) => (all.some((p) => p.id === id) ? all.map((p) => ({ ...p, isHost: p.id === id })) : all))
    setHostAsks({})
  }

  async function passHost(toPlayerId: string) {
    if (passing) return
    setPassing(true)
    const result = await postAction(`/api/rooms/${roomCode}/transfer-host`, { toPlayerId })
    setPassing(false)
    setPicker(null)
    if (result.ok) crownPlayer(toPlayerId)
    else setStartError(result.error)
    refetch()
  }

  async function answerHostAsk(action: 'ask' | 'cancel' | 'refuse', playerId = currentPlayerId) {
    setStartError(null)
    const previous = hostAsks
    setHostAsks((all) => {
      const next = { ...all }
      if (action === 'ask') next[playerId] = Date.now()
      else delete next[playerId]
      return next
    })
    const result = await postAction(`/api/rooms/${roomCode}/host-request`, action === 'refuse' ? { action, playerId } : { action })
    if (!result.ok) {
      setHostAsks(previous)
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
    setRounds(mode.teamsConfig ? 10 : mode.id === 'conversa-fiada' ? DEFAULT_ROUNDS : 3)
    setLivesPerPlayer(mode.livesConfig?.defaultValue ?? 1)
    setTop10EndRule('lives')
    setTeamsCount(mode.teamsConfig?.defaultValue ?? 2)
    setPlayersPerTeam(mode.teamsConfig?.playersPerTeam ?? 3)
    setScoringMode('mamao')
    setContentGranularity('random')
    setSelectedListId(null)
    setExcludedCategories([])
    setAnswerTimeSec(mode.id === 'quem-sabe-mais' ? 15 : mode.id === 'conversa-fiada' ? DEFAULT_TIME : 45)
    setQsmScoringMode('coins')
    setOncaReaderId(null)
    setOncaAdult(false)
    setOncaGoal(5)
    setPistasGuess('vez')
    setPistasJudge(null)
    setPistasPowers(true)
    setPistasGoal(50)
    setMedidaLength(null)
    setRankStyle('misto')
    setRankLength(null)
    setStopThemes(STOP_DEFAULT_THEMES)
    setStopRounds(5)
    setStopTimeSec(90)
    setLeilaoStyle('leilao')
    setLeilaoPack('misto')
    setLeilaoClueSec(30)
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
  // Tema com menos perguntas que o pedido: a partida encolhe em vez de falhar.
  const theme = showRounds && contentSource === 'library' ? selectedMode.categories?.find((c) => c.value === category) : undefined
  const smallThemeNote = theme?.count !== undefined && theme.count < rounds
    ? `${theme.label} só tem ${theme.count} perguntas, então a partida vai ter ${theme.count}.`
    : null
  const usesImpostors = selectedMode.usesImpostors !== false
  const maxImpostors = Math.max(1, Math.floor((players.length - 1) / 2))
  const isTop10 = selectedMode.id === 'top10-duvido'
  const isWhoAmI = selectedMode.id === 'who-am-i'
  const isOnca = selectedMode.id === 'amigo-da-onca'
  const isPistas = selectedMode.id === 'pistas'
  const isFiada = selectedMode.id === 'conversa-fiada'
  const hasAnswerTime = isTop10 || isFiada || selectedMode.id === 'word-hint' || selectedMode.id === 'quem-sabe-mais'
  const fiadaRounds = FIADA_ROUNDS.includes(rounds) ? rounds : DEFAULT_ROUNDS
  const isMedida = selectedMode.id === 'na-medida'
  const length = lengthFor(medidaLength, players.length)
  const isRank = selectedMode.id === 'ranking-maluco'
  const isStop = selectedMode.id === 'stop'
  const isLeilao = selectedMode.id === 'quem-da-menos'
  const rankLap = lengthFor(rankLength, players.length)
  const judge = pistasJudge ?? defaultJudge(sessionMode)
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
  // Cada pessoa vira uma definição na tela: com mais gente não dá pra ler.
  const extraPeople = isFiada ? Math.max(0, players.length - selectedMode.maxPlayers) : 0
  const canStart = players.length >= selectedMode.minPlayers && extraPeople === 0 && customFieldsValid && specificListValid && teamsValid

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
    if (hasAnswerTime) modeFields.answerTimeSec = answerTimeSec
    if (selectedMode.id === 'quem-sabe-mais') { modeFields.rounds = rounds; modeFields.qsmScoringMode = qsmScoringMode }
    try {
      const body: Record<string, unknown> = { modeId: selectedMode.id, contentSource, ...modeFields }
      if (isOnca) { body.oncaReaderId = oncaReader?.id ?? null; body.oncaAdult = oncaAdult; body.oncaGoal = oncaGoal }
      if (isPistas) { body.pistasGuess = pistasGuess; body.pistasJudge = judge; body.pistasPowers = pistasPowers; body.pistasGoal = pistasGoal }
      if (isFiada) body.rounds = fiadaRounds
      if (isMedida) { body.medidaStyle = medidaStyle; body.medidaLength = length }
      if (isStop) { body.stopThemes = stopThemes; body.stopRounds = stopRounds; body.stopTimeSec = stopTimeSec }
      if (isLeilao) { body.leilaoStyle = leilaoStyle; body.leilaoPack = leilaoPack; body.leilaoClueSec = leilaoClueSec }
      if (isRank) { body.rankStyle = rankStyle; body.rankLength = rankLap }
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

  const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

  // Win rules available for current mode
  const availableRules = WIN_RULES.filter((r) => selectedMode.supportedWinRules.includes(r.id))

  // Uma lista só: vira os botões do host e a linha de resumo do convidado
  // (`short`; vazio = não vale a pena contar).
  const settings: { picker: Exclude<PickerKey, null>; icon: LucideIcon; label: string; value: string; short: string }[] = []
  if (availableRules.length > 0) settings.push({ picker: 'rule', icon: VenetianMask, label: 'Regra', value: ruleLabel, short: `regra “${ruleLabel}”` })
  if (isOnca) {
    settings.push(
      { picker: 'oncaReader', icon: BookOpen, label: 'Quem vê a carta', value: oncaReader ? `${oncaReader.nick} lê` : 'Todo mundo', short: oncaReader ? `${oncaReader.nick} lê a carta` : 'todo mundo vê a carta' },
      { picker: 'oncaDeck', icon: Flame, label: 'Baralho', value: oncaAdult ? 'Normal + Adulto' : 'Normal', short: oncaAdult ? 'com baralho adulto' : '' },
      { picker: 'oncaGoal', icon: Trophy, label: 'Cartas pra ganhar', value: `${oncaGoal}`, short: `ganha com ${oncaGoal} cartas` },
    )
  }
  if (isPistas) {
    settings.push(
      { picker: 'pistasGuess', icon: MessageCircle, label: 'Quem chuta', value: pistasGuess === 'vez' ? 'Na vez' : 'Livre', short: pistasGuess === 'vez' ? 'chuta quem abriu a pista' : 'todo mundo chuta' },
      { picker: 'pistasJudge', icon: Scale, label: 'Quem confere', value: judge === 'mediador' ? 'Mediador' : 'App e galera', short: judge === 'mediador' ? 'com mediador' : 'o app confere' },
      { picker: 'pistasPowers', icon: Layers, label: 'Cartas de poder', value: pistasPowers ? 'Com' : 'Sem', short: pistasPowers ? 'com cartas de poder' : 'sem cartas de poder' },
      { picker: 'pistasGoal', icon: Flag, label: 'Tabuleiro', value: `${pistasGoal} casas`, short: `${pistasGoal} casas` },
    )
  }
  if (!selectedMode.teamsConfig && !isOnca && !isPistas && !isFiada && !isMedida && !isRank && !isStop && !isLeilao) settings.push({ picker: 'content', icon: LinkIcon, label: 'Conteúdo', value: contentLabel, short: contentSource === 'library' && contentGranularity === 'random' ? '' : isWhoAmI ? 'vocês escrevem os personagens' : contentSource === 'library' ? `lista “${contentLabel}”` : 'o host escreve' })
  if (isFiada) settings.push({ picker: 'fiadaRounds', icon: Repeat2, label: 'Palavras', value: `${fiadaRounds}`, short: `${fiadaRounds} palavras` })
  if (isMedida) {
    const { name } = MEDIDA_LENGTHS[length]
    settings.push({ picker: 'medidaStyle', icon: Gauge, label: 'Jeito', value: MEDIDA_STYLES[medidaStyle].name, short: MEDIDA_STYLES[medidaStyle].name })
    settings.push({ picker: 'medidaLength', icon: Repeat2, label: 'Tamanho', value: name, short: length === 'oito' ? name : `${name.toLowerCase()}, ${roundsFor(length, players.length)} rodadas` })
  }
  if (isStop) {
    settings.push(
      { picker: 'stopThemes', icon: Pencil, label: 'Temas', value: `${stopThemes.length}`, short: `${stopThemes.length} temas` },
      { picker: 'stopRounds', icon: Repeat2, label: 'Letras', value: `${stopRounds}`, short: `${stopRounds} letras` },
      { picker: 'stopTime', icon: Clock, label: 'Tempo por letra', value: `${stopTimeSec} s`, short: `${stopTimeSec} segundos cada` },
    )
  }
  if (isLeilao) {
    settings.push(
      { picker: 'leilaoStyle', icon: Gauge, label: 'Jeito', value: LEILAO_STYLES[leilaoStyle].name, short: LEILAO_STYLES[leilaoStyle].name.toLowerCase() },
      { picker: 'leilaoPack', icon: Pencil, label: 'Palavras', value: LEILAO_PACKS[leilaoPack].name, short: `palavras: ${LEILAO_PACKS[leilaoPack].name.toLowerCase()}` },
      { picker: 'leilaoTime', icon: Clock, label: 'Tempo por dica', value: `${leilaoClueSec} s`, short: `${leilaoClueSec} segundos por dica` },
    )
  }
  if (isRank) {
    const { name } = RANK_LENGTHS[rankLap]
    settings.push({ picker: 'rankStyle', icon: Pencil, label: 'As cinco coisas', value: RANK_STYLES[rankStyle].name, short: rankStyle === 'misto' ? 'cartas prontas e escritas' : rankStyle === 'prontas' ? 'cartas prontas' : 'a galera escreve' })
    settings.push({ picker: 'rankLength', icon: Repeat2, label: 'Tamanho', value: name, short: rankLap === 'oito' ? name : `${name.toLowerCase()}, ${roundsFor(rankLap, players.length)} rodadas` })
  }
  if (showRounds) settings.push({ picker: 'rounds', icon: Repeat2, label: 'Rodadas', value: roundsLabel, short: count(rounds, 'rodada', 'rodadas') })
  if (usesImpostors) settings.push({ picker: 'impostors', icon: Users, label: 'Impostores', value: impostorsLabel, short: count(impostorCount, 'impostor', 'impostores') })
  if (selectedMode.livesConfig) settings.push({ picker: 'lives', icon: Users, label: 'Vidas', value: livesLabel, short: count(livesPerPlayer, 'vida', 'vidas') })
  if (isTop10) settings.push({ picker: 'endRule', icon: Flag, label: 'Quando acaba', value: top10EndRule === 'list' ? 'Fim da lista' : 'Fim das vidas', short: top10EndRule === 'list' ? 'acaba no fim da lista' : 'acaba no fim das vidas' })
  if (selectedMode.teamsConfig) {
    settings.push(
      { picker: 'teams', icon: Users, label: 'Times', value: teamsLabel, short: `${teamsCount} times` },
      { picker: 'scoring', icon: VenetianMask, label: 'Pontuação', value: scoringLabel, short: `pontuação “${scoringLabel}”` },
      { picker: 'contentRating', icon: VenetianMask, label: 'Conteúdo', value: contentRatingLabel, short: contentRating === 'family' ? 'perguntas leves' : 'perguntas pesadas' },
    )
  }
  if (hasAnswerTime) settings.push({ picker: 'answerTime', icon: Clock, label: isFiada ? 'Tempo pra escrever' : 'Tempo por resposta', value: answerTimeLabel, short: answerTimeSec ? `${answerTimeLabel} ${isFiada ? 'pra escrever' : 'por resposta'}` : 'sem limite de tempo' })
  if (selectedMode.id === 'quem-sabe-mais') settings.push({ picker: 'qsmScoring', icon: VenetianMask, label: 'Pontuação', value: qsmScoringLabel, short: qsmScoringMode === 'coins' ? 'com moedas' : 'ganha quem chega mais perto' })

  // Quem não é host e a TV leem isto.
  const summary = settings.map((s) => s.short).filter(Boolean).join(', ')

  // Host publica o rascunho de configuração (debounced) sempre que muda algo,
  // pra quem não é host ver em tempo real o que está sendo ajustado.
  useEffect(() => {
    if (!isHost) return
    const payload = {
      modeId: selectedMode.id, winRule, contentSource, category, contentGranularity,
      selectedListId, excludedCategories, rounds, impostorCount, livesPerPlayer, top10EndRule,
      teamsCount, playersPerTeam, scoringMode, contentRating, answerTimeSec, qsmScoringMode, customFieldValues,
      oncaReaderId, oncaAdult, oncaGoal,
      pistasGuess, pistasJudge, pistasPowers, pistasGoal, medidaStyle, medidaLength, rankStyle, rankLength, stopThemes, stopRounds, stopTimeSec, leilaoStyle, leilaoPack, leilaoClueSec, summary,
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
    pistasGuess, pistasJudge, pistasPowers, pistasGoal, medidaStyle, medidaLength, rankStyle, rankLength, stopThemes, stopRounds, stopTimeSec, leilaoStyle, leilaoPack, leilaoClueSec, summary,
  ])
  // Campeão da sala: quem mais venceu (empate mostra a coroa nos dois).
  const maxWins = Math.max(0, ...players.map((p) => stats[p.id]?.wins ?? 0))
  const canRemove = (p: Player) => isHost && !p.isHost && p.id !== currentPlayerId
  const me = players.find((p) => p.id === currentPlayerId)
  const kickTarget = players.find((p) => p.id === kickId)
  const seatMarks = (id: string) => (
    <>
      {id === host?.id && <span className="seat-host" role="img" aria-label="Host"><Crown size={15} fill="currentColor" aria-hidden /></span>}
      {winsBadge(id)}
    </>
  )
  const winsBadge = (id: string) => {
    const wins = stats[id]?.wins ?? 0
    if (!wins) return null
    return (
      <span className="seat-badge" title={`${wins} vitória${wins === 1 ? '' : 's'}`}>
        <Trophy size={wins === maxWins ? 18 : 14} fill={wins === maxWins ? 'var(--card)' : 'none'} /> {wins}
      </span>
    )
  }
  // A coroa mudou de mão, por qualquer caminho: avisa todo mundo, e o host
  // antigo não fica com um ajuste aberto que já não pode mexer.
  if (host && host.id !== seenHostId) {
    setSeenHostId(host.id)
    setNotice(host.id === currentPlayerId ? 'Agora você é o host' : `${host.nick} agora é o host`)
    setPicker(null)
    setStartError(null)
  }
  // Quem pediu primeiro aparece primeiro; quem saiu da sala não conta.
  const asking = isHost
    ? players.filter((p) => !p.isHost && hostAsks[p.id]).sort((a, b) => hostAsks[a.id] - hostAsks[b.id])[0]
    : undefined
  const iAsked = !isHost && !!hostAsks[currentPlayerId]
  // O host escolheu justo o que a pessoa olhava: ela volta a acompanhar.
  if (viewId === selectedMode.id) setViewId(null)
  // O host escolhe direto, então pedido dele não conta; quem saiu também não.
  const fans: Fans = {}
  for (const p of players) {
    if (!p.isHost && wishes[p.id]) (fans[wishes[p.id]] ??= []).push(p)
  }
  const viewMode = (!isHost && modesMeta.find((m) => m.id === viewId)) || selectedMode
  function openModes(startId: string) {
    setPickerStartId(startId)
    setPicker('mode')
  }
  function openTour(mode: ModeMeta) {
    setPicker(null)
    setTourModeId(mode.id)
    setTourOpen(true)
  }

  return (
    <PlayerFaces players={players}>
    <Table modeId={viewMode.id} style={{ position: 'relative', zIndex: 0, height: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <header className="cml-header">
        <div>
          <p className="cml-header-eyebrow">{tvOn ? 'Sala na TV' : 'Sala'}</p>
          <p className="cml-header-title">{roomCode}</p>
        </div>
        {inviteUrl && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <InviteButtons url={inviteUrl} roomCode={roomCode} />
          </div>
        )}
      </header>

      <TvNotice on={tvOn} />
      <div className="lobby-notice" role="status">{notice && <span key={notice}><Crown size={17} fill="currentColor" aria-hidden /> {notice}</span>}</div>

      {/* ── Scrollable content ── */}
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', overscrollBehavior: 'contain' }}>
      <div style={{ maxWidth: 430, margin: '0 auto', padding: '4px 14px 18px' }}>

        {isHost ? (
        <>
        <TableRing
          people={players}
          meId={currentPlayerId}
          height="clamp(340px, 54dvh, 560px)"
          canPick={(p) => p.id === currentPlayerId || canRemove(p)}
          seatLabel={(p) => (p.id === currentPlayerId ? 'Trocar meu rosto' : canRemove(p) ? `Opções de ${p.nick}` : p.nick)}
          faded={(p) => !p.connected}
          onSeat={(p) => {
            if (p.id === currentPlayerId) { setPicker('face'); return }
            setKickId(p.id)
            setConfirmPass(false)
            setPicker('kick')
          }}
          badge={(p) => seatMarks(p.id)}
        >
          <button type="button" className="lobby-card" aria-label="Trocar jogo" onClick={() => openModes(selectedMode.id)}>
            <ModeCard key={selectedMode.id} mode={selectedMode} playing />
            <span className="lobby-swap"><Repeat2 size={22} strokeWidth={2.6} /></span>
          </button>
        </TableRing>

        <ModeRow chosenId={selectedMode.id} viewId={selectedMode.id} fans={fans} onPick={openModes} />

        <div className="lobby-pitch">
          <p>{selectedMode.hook}</p>
          <button type="button" className="cml-btn cml-btn--ghost" onClick={() => openTour(selectedMode)}>
            <HelpCircle size={18} /> Como joga
          </button>
        </div>
        </>
        ) : (
          <GuestTable
            people={players}
            meId={currentPlayerId}
            chosen={selectedMode}
            viewId={viewMode.id}
            onView={(id) => setViewId(id === selectedMode.id ? null : id)}
            onFace={() => setPicker('face')}
            onHowTo={openTour}
            badge={seatMarks}
            fans={fans}
            onWish={handleWish}
          />
        )}

        {isHost && (
        <div style={{ marginTop: 26 }}>
          <h2 className="cml-label">Ajustes</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {settings.map((s) => (
              <SettingRow key={s.picker} icon={s.icon} label={s.label} value={s.value} onClick={() => setPicker(s.picker)} />
            ))}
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
        )}

        <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 9 }}>
          <h2 className="cml-label" style={{ margin: '0 0 2px' }}>Sala</h2>
          {!tvOn && <SettingRow icon={sessionMode === 'online' ? Wifi : MapPin} label="Sessão" value={sessionMode === 'online' ? 'Online' : 'Presencial'} onClick={() => setPicker('session')} />}
          <SettingRow icon={Volume2} label="Som" value="" onClick={() => setPicker('sound')} />
          <Button variant="ghost" size="md" fullWidth onClick={handleLeave} style={{ marginTop: 6 }}>
            <LogOut size={17} /> Sair da sala
          </Button>
        </div>
      </div>{/* /centered */}
      </div>{/* /scrollable */}

      <div style={{ flexShrink: 0 }}>
      <div style={{ maxWidth: 430, margin: '0 auto', padding: '12px 18px calc(12px + env(safe-area-inset-bottom))' }}>
        {startError && (
          <p role="alert" style={{ fontSize: 15, color: 'var(--color-ink)', fontWeight: 700, margin: '0 0 10px' }}>
            {startError}
          </p>
        )}
        {asking && (
          <div className="host-ask" role="alert">
            <Avatar nick={asking.nick} color={asking.color} size={38} shadow={false} />
            <p><b>{asking.nick}</b> quer ser o host</p>
            <button type="button" onClick={() => answerHostAsk('refuse', asking.id)}>Agora não</button>
            <button type="button" className="is-yes" disabled={passing} onClick={() => passHost(asking.id)}>Passar</button>
          </div>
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
                : extraPeople > 0
                ? `Este jogo vai até ${selectedMode.maxPlayers} pessoas`
                : players.length < selectedMode.minPlayers
                ? selectedMode.minPlayers - players.length === 1 ? 'Falta 1 pessoa' : `Faltam ${selectedMode.minPlayers - players.length} pessoas`
                : !teamsValid
                ? `Faltam ${teamsCount * 2 - players.length} pra ${teamsCount} times`
                : `Começar com ${players.length}`}
              {!starting && canStart && <Play size={18} />}
            </Button>
        ) : (
          <div className="guest-bar">
            <p>Esperando {host?.nick ?? 'o host'} começar</p>
            <small>{viewMode.id !== selectedMode.id && <b>{selectedMode.name}: </b>}{summary}</small>
            <button type="button" aria-pressed={iAsked} onClick={() => answerHostAsk(iAsked ? 'cancel' : 'ask')}>
              <Crown size={16} aria-hidden /> {iAsked ? 'Pedido enviado. Desistir?' : 'Quero ser o host'}
            </button>
          </div>
        )}
      </div>{/* /footer-inner */}
      </div>{/* /footer-outer */}

      {isHost && (
        <ModePicker
          open={picker === 'mode'}
          onClose={() => setPicker(null)}
          selectedId={selectedMode.id}
          startId={pickerStartId ?? selectedMode.id}
          fans={fans}
          playerCount={players.length}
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
        {kickTarget && (confirmPass ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <p style={{ margin: 0, fontWeight: 700 }}>{kickTarget.nick} passa a escolher o jogo e a começar a partida. Você continua na sala.</p>
            <Button variant="accent" size="lg" fullWidth disabled={passing} onClick={() => passHost(kickTarget.id)}>
              <Crown size={18} /> Passar pra {kickTarget.nick}
            </Button>
            <Button variant="ghost" size="lg" fullWidth onClick={() => setConfirmPass(false)}>Voltar</Button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Button variant="accent" size="lg" fullWidth onClick={() => setConfirmPass(true)}>
              <Crown size={18} /> Passar o host
            </Button>
            <Button variant="ghost" size="lg" fullWidth onClick={() => { handleKick(kickTarget.id); setPicker(null) }}>
              <X size={18} /> Remover {kickTarget.nick} da sala
            </Button>
          </div>
        ))}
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
                border: 'var(--edge)',
                background: contentGranularity === 'random' ? 'var(--color-selected-fill)' : 'var(--color-paper)',
                color: contentGranularity === 'random' ? '#141414' : 'var(--color-ink)',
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
                border: 'var(--edge)',
                background: contentGranularity === 'specific' ? 'var(--color-selected-fill)' : 'var(--color-paper)',
                color: contentGranularity === 'specific' ? '#141414' : 'var(--color-ink)',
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
            <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-ink-soft)', margin: '0 0 10px' }}>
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
                    border: 'var(--edge)',
                    background: category === c.value ? 'var(--color-selected-fill)' : 'var(--color-paper)',
                    color: category === c.value ? '#141414' : 'var(--color-ink)',
                    boxShadow: category === c.value ? 'none' : '2px 2px 0 var(--color-shadow-ink)',
                    transform: category === c.value ? 'translate(2px, 2px)' : 'none',
                    transition: 'all 0.12s',
                  }}
                >
                  {c.label}
                </button>
              ))}
            </div>
            {smallThemeNote && (
              <p role="status" style={{ fontFamily: 'var(--font-body)', fontSize: 14, fontWeight: 700, color: 'var(--color-ink)', margin: '12px 0 0', lineHeight: 1.4 }}>
                {smallThemeNote}
              </p>
            )}

            {/* Excluir temas — só faz sentido quando "Aleatória" (sem categoria única escolhida) */}
            {isTop10 && category === '' && (
              <div style={{ marginTop: 16 }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-ink-soft)', margin: '0 0 10px' }}>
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
                          border: 'var(--edge)',
                          background: excluded ? 'var(--color-paper-2)' : 'var(--color-teal)',
                          color: excluded ? 'var(--color-ink-faint)' : '#141414',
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
                  <p style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--color-ink-faint)', margin: '0 0 7px' }}>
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
                          border: 'var(--edge)',
                          background: selectedListId === l.id ? 'var(--color-marigold)' : 'var(--color-paper)',
                          boxShadow: selectedListId === l.id ? 'none' : '2px 2px 0 var(--color-shadow-ink)',
                          transform: selectedListId === l.id ? 'translate(2px, 2px)' : 'none',
                          color: selectedListId === l.id ? '#141414' : 'var(--color-ink)',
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
          {smallThemeNote && (
              <p role="status" style={{ fontFamily: 'var(--font-body)', fontSize: 14, fontWeight: 700, color: 'var(--color-ink)', margin: '12px 0 0', lineHeight: 1.4 }}>
                {smallThemeNote}
              </p>
          )}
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
      {hasAnswerTime && (
        <Sheet open={picker === 'answerTime'} onClose={() => setPicker(null)} title={isFiada ? 'Tempo pra escrever' : 'Tempo por resposta'}>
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
                  desc="Só essa pessoa vê a carta, e lê em voz alta."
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

      {/* ── Conversa Fiada ── */}
      {isFiada && (
        <Sheet open={picker === 'fiadaRounds'} onClose={() => setPicker(null)} title="Palavras">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {FIADA_ROUND_OPTIONS.map((o) => (
              <PickerRow key={o.id} name={o.name} desc={o.desc} on={fiadaRounds === o.id} onClick={() => { setRounds(o.id); setPicker(null) }} />
            ))}
          </div>
        </Sheet>
      )}

      {/* ── Pistas ── */}
      {isPistas && (
        <>
          <Sheet open={picker === 'pistasGuess'} onClose={() => setPicker(null)} title="Quem chuta">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {PISTAS_GUESS.map((o) => (
                <PickerRow key={o.id} name={o.name} desc={o.desc} on={pistasGuess === o.id} onClick={() => { setPistasGuess(o.id); setPicker(null) }} />
              ))}
            </div>
          </Sheet>
          <Sheet open={picker === 'pistasJudge'} onClose={() => setPicker(null)} title="Quem confere">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {PISTAS_JUDGE.map((o) => (
                <PickerRow key={o.id} name={o.name} desc={o.desc} on={judge === o.id} onClick={() => { setPistasJudge(o.id); setPicker(null) }} />
              ))}
            </div>
          </Sheet>
          <Sheet open={picker === 'pistasPowers'} onClose={() => setPicker(null)} title="Cartas de poder">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {PISTAS_POWERS.map((o) => (
                <PickerRow key={o.name} name={o.name} desc={o.desc} on={pistasPowers === o.on} onClick={() => { setPistasPowers(o.on); setPicker(null) }} />
              ))}
            </div>
          </Sheet>
          <Sheet open={picker === 'pistasGoal'} onClose={() => setPicker(null)} title="Tabuleiro">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {PISTAS_GOAL_OPTIONS.map((o) => (
                <PickerRow key={o.id} name={o.name} desc={o.desc} on={pistasGoal === o.id} onClick={() => { setPistasGoal(o.id); setPicker(null) }} />
              ))}
            </div>
          </Sheet>
        </>
      )}

      {/* ── Na Medida ── */}
      {isMedida && (
        <Sheet open={picker === 'medidaStyle'} onClose={() => setPicker(null)} title="Jeito de jogar">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {(Object.keys(MEDIDA_STYLES) as MedidaStyle[]).map((id) => (
              <PickerRow key={id} name={MEDIDA_STYLES[id].name} desc={MEDIDA_STYLES[id].desc} on={medidaStyle === id} onClick={() => { setMedidaStyle(id); setPicker(null) }} />
            ))}
          </div>
        </Sheet>
      )}
      {isMedida && (
        <Sheet open={picker === 'medidaLength'} onClose={() => setPicker(null)} title="Tamanho">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {lengthOptions(players.length).map((id) => {
              const { name, desc } = MEDIDA_LENGTHS[id]
              return (
                <PickerRow
                  key={id} name={name} desc={id === 'oito' ? desc : `${desc} São ${roundsFor(id, players.length)} rodadas.`} on={length === id}
                  onClick={() => { setMedidaLength(id); setPicker(null) }}
                />
              )
            })}
          </div>
        </Sheet>
      )}

      {/* ── Quem Dá Menos ── */}
      {isLeilao && (
        <Sheet open={picker === 'leilaoStyle'} onClose={() => setPicker(null)} title="Jeito de jogar">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {(Object.keys(LEILAO_STYLES) as LeilaoStyle[]).map((id) => (
              <PickerRow key={id} name={LEILAO_STYLES[id].name} desc={LEILAO_STYLES[id].desc} on={leilaoStyle === id} onClick={() => { setLeilaoStyle(id); setPicker(null) }} />
            ))}
          </div>
        </Sheet>
      )}
      {isLeilao && (
        <Sheet open={picker === 'leilaoPack'} onClose={() => setPicker(null)} title="Palavras">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {(['misto', 'dia', 'brasil', 'dificil'] as LeilaoPack[]).map((id) => (
              <PickerRow key={id} name={`${LEILAO_PACKS[id].emoji} ${LEILAO_PACKS[id].name}`} desc={LEILAO_PACKS[id].desc} on={leilaoPack === id} onClick={() => { setLeilaoPack(id); setPicker(null) }} />
            ))}
          </div>
        </Sheet>
      )}
      {isLeilao && (
        <Sheet open={picker === 'leilaoTime'} onClose={() => setPicker(null)} title="Tempo por dica">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {LEILAO_TIMES.map((n) => (
              <PickerRow key={n} name={`${n} segundos`} desc={n === 20 ? 'Só pra quem é rápido.' : n === 30 ? 'O padrão.' : 'Dá pra pensar bem na dica.'} on={leilaoClueSec === n} onClick={() => { setLeilaoClueSec(n); setPicker(null) }} />
            ))}
          </div>
        </Sheet>
      )}
      {/* ── Stop ── */}
      {isStop && <StopThemesSheet open={picker === 'stopThemes'} onClose={() => setPicker(null)} themes={stopThemes} onChange={setStopThemes} />}
      {isStop && (
        <Sheet open={picker === 'stopRounds'} onClose={() => setPicker(null)} title="Letras">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {STOP_ROUNDS.map((n) => (
              <PickerRow key={n} name={`${n} letras`} desc={n === 3 ? 'Partida rápida.' : n === 5 ? 'O padrão.' : 'Partida longa.'} on={stopRounds === n} onClick={() => { setStopRounds(n); setPicker(null) }} />
            ))}
          </div>
        </Sheet>
      )}
      {isStop && (
        <Sheet open={picker === 'stopTime'} onClose={() => setPicker(null)} title="Tempo por letra">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {STOP_TIMES.map((n) => (
              <PickerRow key={n} name={`${n} segundos`} desc={n === 60 ? 'Só pra quem é rápido.' : n === 90 ? 'O padrão.' : 'Bom pra muitos temas.'} on={stopTimeSec === n} onClick={() => { setStopTimeSec(n); setPicker(null) }} />
            ))}
          </div>
        </Sheet>
      )}

      {/* ── Ranking Maluco ── */}
      {isRank && (
        <Sheet open={picker === 'rankStyle'} onClose={() => setPicker(null)} title="De onde vêm as cinco coisas">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {(Object.keys(RANK_STYLES) as RankStyle[]).map((id) => (
              <PickerRow key={id} name={RANK_STYLES[id].name} desc={RANK_STYLES[id].desc} on={rankStyle === id} onClick={() => { setRankStyle(id); setPicker(null) }} />
            ))}
          </div>
        </Sheet>
      )}
      {isRank && (
        <Sheet open={picker === 'rankLength'} onClose={() => setPicker(null)} title="Tamanho">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {lengthOptions(players.length).map((id) => {
              const { name, desc } = RANK_LENGTHS[id]
              return (
                <PickerRow
                  key={id} name={name} desc={id === 'oito' ? desc : `${desc} São ${roundsFor(id, players.length)} rodadas.`} on={rankLap === id}
                  onClick={() => { setRankLength(id); setPicker(null) }}
                />
              )
            })}
          </div>
        </Sheet>
      )}

      {/* ── Som ── */}
      <Sheet open={picker === 'sound'} onClose={() => setPicker(null)} title="Som">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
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
    </Table>
    </PlayerFaces>
  )
}
