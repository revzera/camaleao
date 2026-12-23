'use client'

import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { GameCard, GameCardBack } from '@/components/table/game-card'
import { CardText } from '@/components/table/card-text'

interface SecretCardProps {
  role: 'civilian' | 'impostor'
  modeId: string
  secret: Record<string, unknown>
  /** Faixa em vez de carta, pra quando o meio da mesa tem outra coisa. */
  compact?: boolean
  defaultRevealed?: boolean
  /** 'online': cada jogador está sozinho na própria tela, então já vem aberto. */
  sessionMode?: 'local' | 'online'
}

export function SecretCard({ role, modeId, secret, compact = false, defaultRevealed = false, sessionMode = 'local' }: SecretCardProps) {
  const [revealed, setRevealed] = useState(sessionMode === 'online' ? true : defaultRevealed)
  const toggle = () => setRevealed((v) => !v)

  // No hidden-name o impostor não sabe que é o impostor: card idêntico ao dos civis.
  const isImpostor = modeId !== 'hidden-name' && role === 'impostor'
  const label = modeId === 'hidden-name' ? 'Seu nome' : isImpostor ? 'Sua dica' : String(secret.label ?? 'Palavra secreta')
  const text = String((modeId === 'hidden-name' ? secret.name : isImpostor ? secret.hint : secret.word) ?? '')
  const note = isImpostor ? 'Você é o impostor' : modeId === 'word-hint' && secret.category ? String(secret.category) : null
  // Presencial, a carta preta denunciaria o impostor de longe: fica igual à dos outros.
  const dark = isImpostor && sessionMode === 'online'

  const eye = (
    <button
      type="button"
      className={compact ? 'secret-eye' : 'sr-only'}
      onClick={(e) => { e.stopPropagation(); toggle() }}
      aria-label={revealed ? 'Ocultar card' : 'Revelar card'}
    >
      {revealed ? <EyeOff size={20} /> : <Eye size={20} />}
    </button>
  )

  if (compact) {
    return (
      <div className={`secret-strip ${revealed ? 'is-open' : ''}`} onClick={toggle}>
        <span>
          {revealed ? (<><small>{label}</small><strong>{text}</strong>{note && <small>{note}</small>}</>) : 'Toque para ver seu card'}
        </span>
        {eye}
      </div>
    )
  }

  return (
    <div className="secret" onClick={toggle}>
      {revealed ? (
        <GameCard key="face" modeId={modeId} dark={dark} label={label} className="secret-flip">
          <CardText>{text}</CardText>
          {note && <small className="secret-note">{note}</small>}
        </GameCard>
      ) : (
        <>
          <GameCardBack key="back" modeId={modeId} className="secret-flip" />
          <span className="secret-hint">Toque para ver seu card</span>
        </>
      )}
      {eye}
    </div>
  )
}
