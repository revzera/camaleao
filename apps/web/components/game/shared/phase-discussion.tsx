'use client'

import { MessageCircle, Vote } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ActionBar } from '@/components/ui/action-bar'
import { Card } from '@/components/ui/card'
import type { Player, Clue } from '@/components/game/game-types'
import { ClueList } from '@/components/game/shared/clue-turn-ui'

export function PhaseDiscussion({
  clues,
  players,
  questions,
  uniquePlayerCount,
  isHost,
  loading,
  onNext,
}: {
  clues: Clue[]
  players: Player[]
  questions?: string[] | null
  uniquePlayerCount?: number
  isHost: boolean
  loading: boolean
  onNext: () => void
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <Badge tone="gold">Fase · Discussão</Badge>
      </div>
      <div style={{ textAlign: 'center', padding: '12px 0' }}>
        <div
          style={{
            display: 'inline-flex',
            width: 64,
            height: 64,
            borderRadius: 18,
            border: '2.5px solid var(--color-ink)',
            background: 'var(--color-indigo)',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-hard)',
            transform: 'rotate(-5deg)',
          }}
        >
          <MessageCircle size={30} color="var(--color-paper)" />
        </div>
        <h2
          style={{
            margin: '18px 0 0',
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: 32,
            letterSpacing: '-0.03em',
            color: 'var(--color-ink)',
            lineHeight: 1,
          }}
        >
          Falem alto!
        </h2>
        <p
          style={{
            margin: '12px auto 0',
            maxWidth: 290,
            fontSize: 15.5,
            fontWeight: 500,
            lineHeight: 1.42,
            color: 'var(--color-ink-soft)',
          }}
        >
          Debatam as dicas em voz alta e tentem farejar o impostor. Quando der, o host abre a votação.
        </p>
      </div>

      {clues.length > 0 && (
        <Card variant="sunken" padding={16}>
          <ClueList clues={clues} players={players} questions={questions} uniquePlayerCount={uniquePlayerCount} />
        </Card>
      )}

      {isHost && (
        <ActionBar>
          <Button variant="accent" size="lg" fullWidth onClick={onNext} disabled={loading}>
            Abrir votação <Vote size={19} />
          </Button>
        </ActionBar>
      )}
    </div>
  )
}
