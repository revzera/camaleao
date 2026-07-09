'use client'

import { useEffect } from 'react'
import { VenetianMask, CircleCheckBig, RotateCcw } from 'lucide-react'
import confetti from 'canvas-confetti'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Avatar } from '@/components/ui/avatar'
import type { GameState, Player, Clue } from '@/components/game/game-types'
import { ClueList } from '@/components/game/shared/clue-turn-ui'

export function ImpostorRevealView({
  result,
  players,
  clues,
  modeId,
  turnOrder,
  clueRoundQuestions,
  isHost,
  onReset,
  loading,
}: {
  result: NonNullable<GameState['result']>
  players: Player[]
  clues: Clue[]
  modeId: string
  turnOrder: string[]
  clueRoundQuestions: string[] | null
  isHost: boolean
  onReset: () => void
  loading: boolean
}) {
  const civ = result.winner === 'civilian'
  const impostorPlayer = result.impostorIds.length > 0
    ? players.find((p) => p.id === result.impostorIds[0])
    : null
  const impostorNicks = result.impostorIds
    .map((id) => players.find((p) => p.id === id)?.nick ?? id)
    .join(', ')

  const civilianSecret = result.revealSecrets?.civilian as Record<string, unknown> | undefined
  const impostorSecret = result.revealSecrets?.impostor as Record<string, unknown> | undefined

  // Confetti on reveal
  useEffect(() => {
    const burst = (opts: Parameters<typeof confetti>[0]) =>
      confetti({ disableForReducedMotion: true, ...opts })

    if (civ) {
      burst({ particleCount: 90, spread: 65, origin: { y: 0.55 }, colors: ['#1E8F76', '#F4B53F', '#F6EDDC', '#3A47A6'] })
      setTimeout(() => {
        burst({ particleCount: 45, angle: 60,  spread: 52, origin: { x: 0 }, colors: ['#1E8F76', '#F4B53F'] })
        burst({ particleCount: 45, angle: 120, spread: 52, origin: { x: 1 }, colors: ['#1E8F76', '#F4B53F'] })
      }, 280)
    } else {
      burst({ particleCount: 60, spread: 55, origin: { y: 0.55 }, colors: ['#E14B33', '#7A4FB5', '#C0418A', '#211B14'] })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Verdict card */}
      <Card
        variant={civ ? 'teal' : 'accent'}
        shadow="lg"
        padding={24}
        style={{ textAlign: 'center', animation: 'reveal-pop 0.44s cubic-bezier(0.2,0,0.1,1) both' }}
      >
        <div
          style={{
            display: 'inline-flex',
            width: 54,
            height: 54,
            borderRadius: 16,
            border: '2.5px solid var(--color-ink)',
            background: 'var(--color-paper)',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-hard-sm)',
          }}
        >
          {civ
            ? <CircleCheckBig size={26} color="var(--color-ink)" />
            : <VenetianMask size={26} color="var(--color-ink)" />}
        </div>
        <h1
          style={{
            margin: '14px 0 0',
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: 36,
            letterSpacing: '-0.035em',
            lineHeight: 0.98,
            color: 'var(--color-paper)',
          }}
        >
          {civ ? 'Civis venceram!' : 'Impostor venceu!'}
        </h1>
        <p
          style={{
            margin: '10px auto 0',
            maxWidth: 280,
            fontSize: 14.5,
            fontWeight: 600,
            lineHeight: 1.4,
            color: 'var(--color-paper)',
            opacity: 0.9,
          }}
        >
          {result.reason}
        </p>
      </Card>

      {/* Impostor reveal */}
      <Card padding={14} style={{ display: 'flex', alignItems: 'center', gap: 14, animation: 'reveal-pop 0.44s 0.13s cubic-bezier(0.2,0,0.1,1) both' }}>
        {impostorPlayer && (
          <Avatar nick={impostorPlayer.nick} color={impostorPlayer.color} size={52} tilt={-5} />
        )}
        <div>
          <Badge tone="impostor">O impostor era</Badge>
          <p
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: 22,
              letterSpacing: '-0.02em',
              color: 'var(--color-ink)',
              margin: '4px 0 0',
            }}
          >
            {impostorNicks}
          </p>
        </div>
      </Card>

      {/* Secrets */}
      {modeId === 'word-hint' && civilianSecret && (
        <div>
          <div style={{ marginBottom: 10 }}>
            <Badge tone="neutral">Os segredos</Badge>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <Card variant="gold" padding={14} style={{ flex: 1, textAlign: 'center' }}>
              <p
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: 'var(--color-ink)',
                  opacity: 0.7,
                  margin: 0,
                }}
              >
                Palavra (civis)
              </p>
              <p
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: 18,
                  letterSpacing: '-0.02em',
                  color: 'var(--color-ink)',
                  margin: '6px 0 0',
                  lineHeight: 1.1,
                }}
              >
                {String(civilianSecret.word ?? '')}
              </p>
            </Card>
            {impostorSecret && (
              <Card variant="accent" padding={14} style={{ flex: 1, textAlign: 'center' }}>
                <p
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 10.5,
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: 'var(--color-paper)',
                    opacity: 0.85,
                    margin: 0,
                  }}
                >
                  Dica (impostor)
                </p>
                <p
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 800,
                    fontSize: 18,
                    letterSpacing: '-0.02em',
                    color: 'var(--color-paper)',
                    margin: '6px 0 0',
                    lineHeight: 1.1,
                  }}
                >
                  {String(impostorSecret.hint ?? '')}
                </p>
              </Card>
            )}
          </div>
        </div>
      )}

      {modeId === 'hidden-name' && civilianSecret && impostorSecret && (
        <div>
          <div style={{ marginBottom: 10 }}>
            <Badge tone="neutral">Os segredos</Badge>
          </div>
          {!!civilianSecret.theme && (
            <p style={{ fontSize: 12, color: 'var(--color-ink-soft)', margin: '0 0 8px', fontWeight: 600 }}>
              Tema: {String(civilianSecret.theme)}
            </p>
          )}
          <div style={{ display: 'flex', gap: 12 }}>
            <Card variant="gold" padding={14} style={{ flex: 1, textAlign: 'center' }}>
              <p
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: 'var(--color-ink)',
                  opacity: 0.7,
                  margin: 0,
                }}
              >
                Civis tinham
              </p>
              <p
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: 18,
                  letterSpacing: '-0.02em',
                  color: 'var(--color-ink)',
                  margin: '6px 0 0',
                  lineHeight: 1.1,
                }}
              >
                {String(civilianSecret.name ?? '')}
              </p>
            </Card>
            <Card variant="accent" padding={14} style={{ flex: 1, textAlign: 'center' }}>
              <p
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: 'var(--color-paper)',
                  opacity: 0.85,
                  margin: 0,
                }}
              >
                Impostor tinha
              </p>
              <p
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: 18,
                  letterSpacing: '-0.02em',
                  color: 'var(--color-paper)',
                  margin: '6px 0 0',
                  lineHeight: 1.1,
                }}
              >
                {String(impostorSecret.name ?? '')}
              </p>
            </Card>
          </div>
        </div>
      )}

      {/* Clue recap */}
      {clues.length > 0 && (
        <ClueList
          clues={clues}
          players={players}
          questions={modeId === 'word-hint' ? clueRoundQuestions : null}
          uniquePlayerCount={new Set(turnOrder).size || players.length}
        />
      )}

      {isHost && (
        <Button variant="primary" size="lg" fullWidth onClick={onReset} disabled={loading}>
          <RotateCcw size={18} /> Jogar de novo
        </Button>
      )}
    </div>
  )
}
