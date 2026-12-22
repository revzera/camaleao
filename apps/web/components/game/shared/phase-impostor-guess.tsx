'use client'

import { VenetianMask, Clock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export function PhaseGuess({
  isImpostor,
  guessInput,
  setGuessInput,
  onGuess,
  loading,
  isHost = false,
  onSkip,
}: {
  isImpostor: boolean
  guessInput: string
  setGuessInput: (v: string) => void
  onGuess: () => void
  loading: boolean
  isHost?: boolean
  onSkip?: () => void
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 0 }}>
      <div
        style={{
          display: 'inline-flex',
          width: 68,
          height: 68,
          borderRadius: 20,
          border: '2.5px solid var(--color-ink)',
          background: 'var(--color-tomato)',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: 'var(--shadow-hard)',
          transform: 'rotate(-6deg)',
          marginBottom: 18,
        }}
      >
        <VenetianMask size={32} color="var(--color-paper)" />
      </div>
      <Badge tone="impostor">Última chance</Badge>
      {isImpostor ? (
        <>
          <h2
            style={{
              margin: '12px 0 0',
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: 30,
              letterSpacing: '-0.03em',
              color: 'var(--color-ink)',
            }}
          >
            Você foi pego.
          </h2>
          <p
            style={{
              margin: '10px auto 22px',
              maxWidth: 280,
              fontSize: 15.5,
              fontWeight: 500,
              lineHeight: 1.42,
              color: 'var(--color-ink-soft)',
            }}
          >
            Mas dá pra virar: adivinhe a palavra secreta e você ganha.
          </p>
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Input
              value={guessInput}
              onChange={(e) => setGuessInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onGuess()}
              placeholder="Qual era a palavra?"
              maxLength={100}
              align="center"
              autoFocus
            />
            <Button
              variant="accent"
              size="lg"
              fullWidth
              onClick={onGuess}
              disabled={loading || !guessInput.trim()}
            >
              Palpitar
            </Button>
          </div>
        </>
      ) : (
        <>
          <h2
            style={{
              margin: '12px 0 0',
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: 28,
              letterSpacing: '-0.03em',
              color: 'var(--color-ink)',
            }}
          >
            O impostor foi pego
          </h2>
          <p
            style={{
              margin: '10px auto 0',
              maxWidth: 280,
              fontSize: 15.5,
              fontWeight: 500,
              lineHeight: 1.42,
              color: 'var(--color-ink-soft)',
            }}
          >
            Ele está tentando adivinhar a palavra. Se acertar, vira o jogo...
          </p>
          <div
            style={{
              marginTop: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              color: 'var(--color-ink-soft)',
              fontWeight: 600,
              fontSize: 14,
            }}
          >
            <Clock size={15} /> Aguardando o palpite (até 1 minuto)
          </div>
          {isHost && onSkip && (
            <Button variant="ghost" size="md" fullWidth onClick={onSkip} disabled={loading} style={{ marginTop: 20 }}>
              Encerrar sem palpite
            </Button>
          )}
        </>
      )}
    </div>
  )
}
