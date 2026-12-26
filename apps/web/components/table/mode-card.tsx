import { memo, useId } from 'react'
import type { ModeMeta } from '@/lib/game/modes/meta'
import { tableStyle } from '@/lib/game/modes/look'
import { ModeArtSymbol } from './mode-art'
import { ModeIcon } from './mode-icon'
import { SCENES } from './mode-scenes'

/** A janela da carta. Parada, mostra o meio da história. */
function ModeScene({ modeId }: { modeId: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const scene = SCENES[modeId]
  if (!scene) return null
  return (
    <svg viewBox="0 0 300 260" fontWeight="800" aria-hidden>
      <style>{scene.css}</style>
      <ModeArtSymbol modeId={modeId} id={id} />
      <g dangerouslySetInnerHTML={{ __html: scene.html.replaceAll('#ART', `#${id}`) }} />
    </svg>
  )
}

/** Carta de escolha do jogo. Com `playing`, a cena começa do início. O lobby
 *  tem dez delas: sem o memo, todo toque redesenharia todas. */
export const ModeCard = memo(function ModeCard({ mode, playing = false }: { mode: ModeMeta; playing?: boolean }) {
  return (
    <span className={`mode-card ${playing ? 'is-playing' : ''}`} style={tableStyle(mode.id)}>
      <span className="mode-card-in">
        <span className="mode-card-scene"><ModeScene key={playing ? 'playing' : 'still'} modeId={mode.id} /></span>
        <span className="mode-card-title"><strong>{mode.name}</strong><ModeIcon modeId={mode.id} /></span>
        <span className="mode-card-hook">{mode.hook}</span>
        <small>{mode.minPlayers} a {mode.maxPlayers} pessoas, {mode.minutes} min</small>
      </span>
    </span>
  )
})
