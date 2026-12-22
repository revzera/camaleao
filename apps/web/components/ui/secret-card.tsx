'use client'

import { useState } from 'react'

import { Eye, EyeOff } from 'lucide-react'

interface SecretCardProps {
  role: 'civilian' | 'impostor'
  modeId: string
  secret: Record<string, unknown>
  compact?: boolean
  defaultRevealed?: boolean
  /** 'online': cada jogador está sozinho na própria tela — não há risco de
   *  vazar a cor/conteúdo do card pra quem está do lado, então já vem aberto. */
  sessionMode?: 'local' | 'online'
}

export function SecretCard({
  role,
  modeId,
  secret,
  compact = false,
  defaultRevealed = false,
  sessionMode = 'local',
}: SecretCardProps) {
  const [revealed, setRevealed] = useState(sessionMode === 'online' ? true : defaultRevealed)

  // No hidden-name o impostor não sabe que é o impostor — card idêntico ao dos civis
  const maskedRole = modeId === 'hidden-name' ? 'civilian' : role
  const isImpostor = maskedRole === 'impostor'
  // Card fica neutro (papel) enquanto oculto — só muda de cor ao revelar,
  // para que ninguém veja a cor diferente pelo celular do outro antes da hora
  const cardBg = revealed && isImpostor ? 'var(--color-tomato)' : 'var(--color-paper)'
  const textColor = revealed && isImpostor ? '#211B14' : 'var(--color-ink)'
  const mutedColor = revealed && isImpostor ? '#211B14' : 'var(--color-ink-soft)'

  function renderSecret() {
    if (modeId === 'hidden-name') {
      return (
        <div>
          <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: mutedColor, margin: '0 0 4px' }}>
            Seu nome
          </p>
          <p style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: compact ? 22 : 30, letterSpacing: '-0.03em', color: textColor, margin: 0, lineHeight: 1 }}>
            {String(secret.name ?? '')}
          </p>
        </div>
      )
    }

    if (isImpostor) {
      return (
        <div>
          <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: mutedColor, margin: '0 0 4px' }}>
            Sua dica
          </p>
          <p style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: compact ? 22 : 30, letterSpacing: '-0.03em', color: textColor, margin: 0, lineHeight: 1 }}>
            {String(secret.hint ?? '')}
          </p>
          <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: mutedColor, margin: '8px 0 0' }}>
            Você é o impostor
          </p>
        </div>
      )
    }

    return (
      <div>
        <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: mutedColor, margin: '0 0 4px' }}>
          {String(secret.label ?? 'Palavra secreta')}
        </p>
        <p style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: compact ? 22 : 30, letterSpacing: '-0.03em', color: textColor, margin: 0, lineHeight: 1 }}>
          {String(secret.word ?? '')}
        </p>
        {!!secret.category && (
          <p style={{ fontSize: 12, color: mutedColor, margin: '6px 0 0', fontWeight: 600 }}>
            {String(secret.category)}
          </p>
        )}
      </div>
    )
  }

  return (
    <div
      onClick={() => setRevealed((v) => !v)}
      style={{
        background: cardBg,
        border: '2.5px solid var(--color-ink)',
        borderRadius: 'var(--radius-card)',
        boxShadow: 'var(--shadow-hard-lg)',
        padding: compact ? '12px 16px' : '20px',
        cursor: 'pointer',
        userSelect: 'none',
        position: 'relative',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ flex: 1 }}>
          {revealed ? (
            renderSecret()
          ) : (
            <div style={{ textAlign: 'center', padding: compact ? '4px 0' : '12px 0' }}>
              <p style={{
                fontFamily: 'var(--font-display)',
                fontSize: 16,
                fontWeight: 700,
                color: textColor,
                margin: 0,
                opacity: 0.9,
              }}>
                Toque para ver seu card
              </p>
            </div>
          )}
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); setRevealed((v) => !v) }}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            width: 44,
            height: 44,
            margin: -10,
            display: 'grid',
            placeItems: 'center',
            padding: 0,
            color: textColor,
            opacity: 0.85,
            flexShrink: 0,
          }}
          aria-label={revealed ? 'Ocultar card' : 'Revelar card'}
        >
          {revealed ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  )
}
