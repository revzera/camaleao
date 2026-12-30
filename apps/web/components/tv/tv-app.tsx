'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { LogOut, Maximize, Volume2, VolumeX } from 'lucide-react'
import { PlayerFaces } from '@/components/ui/player-faces'
import type { GameState } from '@/components/game/game-types'
import { useGameSounds, useSoundEnabled, type GameSound } from '@/lib/hooks/use-game-sounds'
import { useWakeLock } from '@/lib/hooks/use-wake-lock'
import { useTvChannel } from '@/lib/realtime/client'
import type { TvState } from '@/lib/game/tv'
import { useTurnSounds } from '@/components/game/turn-sounds'
import { TV_SCENES } from './scenes'
import { TvStage } from './stage'
import { TvLobby } from './tv-lobby'
import { TvPlainGame } from './tv-game'
import { useOnlyTab, useRemoteArrows, useSoundUnlocked, useTvState } from './use-tv'

const TOAST_MS = 3500

function names(list: string[]) {
  if (list.length > 3) return `Mais ${list.length} pessoas entraram`
  const all = list.length > 1 ? `${list.slice(0, -1).join(', ')} e ${list.at(-1)}` : list[0]
  return `${all} ${list.length > 1 ? 'entraram' : 'entrou'}`
}

export function TvApp({ initial, siteUrl }: { initial: TvState | null; siteUrl: string }) {
  const { state, setState, offline, refetch, onNews } = useTvState(initial)
  useRemoteArrows()
  if (!state) return <TvStart onReady={setState} siteUrl={siteUrl} />
  // Sala nova = tudo de novo: nada da sala anterior sobra na tela.
  return <TvRoom key={state.room.id} state={state} siteUrl={siteUrl} offline={offline} refetch={refetch} onNews={onNews} onExit={() => setState(null)} />
}

function TvStart({ onReady, siteUrl }: { onReady: (state: TvState) => void; siteUrl: string }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  async function start() {
    setBusy(true)
    setError(null)
    const res = await fetch('/api/tv', { method: 'POST' }).catch(() => null)
    const data = await res?.json().catch(() => null)
    if (res?.ok && data) { onReady(data); return }
    setError(data?.error ?? 'Não deu pra abrir a sala. Tente de novo.')
    setBusy(false)
  }
  return (
    <TvStage>
      <div className="tv-start">
        <p className="tv-address">{siteUrl.replace(/^https?:\/\//, '')}/tv</p>
        <h1>Camaleão</h1>
        <p>A mesa fica aqui. Cada um joga no seu celular.</p>
        <button type="button" className="cml-btn cml-btn--gold" onClick={start} disabled={busy} autoFocus>
          {busy ? 'Abrindo a sala...' : 'Usar como TV'}
        </button>
        <p role="alert" className="tv-error">{error}</p>
        {/* Página inteira de novo: a TV larga o que estava fazendo. */}
        <a href="/tv/simples">Travando? Use a versão simples</a>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/?site=1">Voltar pro site</a>
      </div>
    </TvStage>
  )
}

function TvRoom({ state, siteUrl, offline, refetch, onNews, onExit }: {
  state: TvState
  siteUrl: string
  offline: boolean
  refetch: () => void
  onNews: ReturnType<typeof useTvState>['onNews']
  onExit: () => void
}) {
  const { room } = state
  const game = state.game as unknown as GameState | null
  useTvChannel(`room:${room.code}`, onNews)
  useWakeLock()

  const leader = useOnlyTab()
  const [unlocked, unlock] = useSoundUnlocked()
  const [soundOn, setSoundOn] = useSoundEnabled()
  const play = useGameSounds()
  const audible = leader && unlocked
  const onSound = useCallback((sound: GameSound) => { if (audible) play(sound) }, [audible, play])

  useEffect(() => {
    if (!leader) return
    // A outra aba acabou de fechar: diz logo que a TV continua ligada.
    refetch()
    const bye = () => { navigator.sendBeacon?.('/api/tv/bye') }
    window.addEventListener('pagehide', bye)
    return () => window.removeEventListener('pagehide', bye)
  }, [leader, refetch])

  // Quem chegou desde a última olhada entra pulando e com o nome na tela.
  const [known, setKnown] = useState(() => room.players.map((p) => p.id))
  const [arrived, setArrived] = useState<{ id: string; nick: string }[]>([])
  const fresh = room.players.filter((p) => !known.includes(p.id))
  if (fresh.length > 0) {
    setKnown([...known, ...fresh.map((p) => p.id)])
    setArrived((all) => [...all, ...fresh.map(({ id, nick }) => ({ id, nick }))])
  }
  const soundRef = useRef(onSound)
  useEffect(() => { soundRef.current = onSound }, [onSound])
  useTurnSounds(game, onSound, { shared: true })
  useEffect(() => {
    if (arrived.length === 0) return
    soundRef.current('entrou')
    const t = setTimeout(() => setArrived([]), TOAST_MS)
    return () => clearTimeout(t)
  }, [arrived])

  // O ponto em que a TV abriu (ou reabriu) não repete a animação dele.
  const moment = (g: GameState | null) => (g ? `${g.id}:${g.phase}:${g.revealKey ?? ''}` : null)
  const [openedAt] = useState(() => moment(game))
  const Scene = game ? TV_SCENES[game.modeId] : undefined

  const [leaving, setLeaving] = useState(false)
  useEffect(() => {
    if (!leaving) return
    const t = setTimeout(() => setLeaving(false), 5000)
    return () => clearTimeout(t)
  }, [leaving])
  async function exit() {
    if (!leaving) { setLeaving(true); return }
    await fetch('/api/tv', { method: 'DELETE' }).catch(() => null)
    onExit()
  }
  function fullscreen() {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    else document.documentElement.requestFullscreen?.().catch(() => {})
  }

  return (
    <PlayerFaces players={room.players}>
      <TvStage modeId={game?.modeId ?? (room.players.length ? room.modeId : null)}>
        {game
          ? Scene ? <Scene game={game} resumed={moment(game) === openedAt} onSound={onSound} /> : <TvPlainGame game={game} />
          : <TvLobby room={room} inviteUrl={`${siteUrl}/room/${room.code}`} arrived={arrived.map((p) => p.id)} />}

        <p className="tv-toast" role="status">{offline ? <span className="is-offline">Sem conexão, voltando...</span> : !game && arrived.length > 0 && <span key={arrived.length}>{names(arrived.map((p) => p.nick))}</span>}</p>

        <nav className={`tv-tools ${game ? 'is-quiet' : ''}`} aria-label="TV">
          {!unlocked
            ? <button type="button" className="is-main" onClick={() => { unlock(); setSoundOn(true) }}><Volume2 size={24} /> Ligar o som</button>
            : <button type="button" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}>{soundOn ? <Volume2 size={22} /> : <VolumeX size={22} />} {soundOn ? 'Som' : 'Sem som'}</button>}
          <button type="button" onClick={fullscreen}><Maximize size={22} /> Tela cheia</button>
          <button type="button" onClick={exit}><LogOut size={22} /> {leaving ? 'Sair mesmo?' : 'Sair'}</button>
        </nav>
      </TvStage>
    </PlayerFaces>
  )
}
