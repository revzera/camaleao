'use client'

import { useEffect, useState } from 'react'
import { Crown } from 'lucide-react'
import { QrImage } from '@/components/lobby/invite'
import { ModeCard } from '@/components/table/mode-card'
import { MODE_TOURS } from '@/components/game/tour-sheet'
import { modesMeta } from '@/lib/game/modes/meta'
import type { TvState } from '@/lib/game/tv'
import { TvCrowd } from './tv-person'

const STEP_MS = 8000

/** Como joga, um passo por vez, sem ninguém precisar tocar em nada. */
function HowTo({ modeId }: { modeId: string }) {
  const steps = MODE_TOURS[modeId]?.steps ?? []
  const [at, setAt] = useState(0)
  useEffect(() => {
    if (steps.length < 2) return
    const id = setInterval(() => setAt((n) => (n + 1) % steps.length), STEP_MS)
    return () => clearInterval(id)
  }, [steps.length])
  const step = steps[at]
  return step ? <p key={at} className="tv-howto"><strong>{step.title}</strong>{step.body}</p> : null
}

export function TvLobby({ room, inviteUrl, arrived }: { room: TvState['room']; inviteUrl: string; arrived: string[] }) {
  const { players } = room
  const host = players.find((p) => p.isHost)
  const mode = host ? modesMeta.find((m) => m.id === room.modeId) : undefined
  const summary = typeof room.config?.summary === 'string' ? room.config.summary : ''
  const missing = mode ? mode.minPlayers - players.length : 0

  return (
    <>
      <section className="tv-invite">
        <QrImage value={inviteUrl} />
        <p>Aponte a câmera ou entre em <b>{inviteUrl.replace(/^https?:\/\//, '').split('/')[0]}</b></p>
        <strong aria-label="Código da sala">{room.code}</strong>
      </section>

      <section className="tv-mid">
        <h1 className="tv-title">
          {players.length === 0 ? 'Quem entrar primeiro é o host'
            : !mode ? `${host?.nick ?? 'O host'} escolhe o jogo no celular`
            : missing > 0 ? (missing === 1 ? 'Falta 1 pessoa' : `Faltam ${missing} pessoas`)
            : `${players.length} na mesa`}
        </h1>
        <TvCrowd
          people={players} width={500} height={520}
          className={(p) => (arrived.includes(p.id) ? 'is-new' : '')}
          badge={(p) => p.isHost && <span className="tv-crown" role="img" aria-label="Host"><Crown fill="currentColor" aria-hidden /></span>}
        />
      </section>

      {mode && (
        <section className="tv-pick">
          <ModeCard key={mode.id} mode={mode} playing />
          {summary && <p className="tv-rules">{summary.charAt(0).toUpperCase() + summary.slice(1)}</p>}
          <HowTo key={`how-${mode.id}`} modeId={mode.id} />
        </section>
      )}
    </>
  )
}
