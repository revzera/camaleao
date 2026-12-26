'use client'

import { useState } from 'react'
import { ActionBar } from '@/components/ui/action-bar'
import { GameCard } from '@/components/table/game-card'
import { LookAtTv } from '@/components/game/tv-watch'
import { Input } from '@/components/ui/input'
import { PhoneUnmask } from '@/components/game/shared/unmask'
import type { Player } from '@/components/game/game-types'
import type { GameSound } from '@/lib/hooks/use-game-sounds'

export function PhaseGuess({
  isImpostor,
  guessInput,
  setGuessInput,
  onGuess,
  loading,
  isHost = false,
  onSkip,
  onTv = false,
  caught,
  onSound,
}: {
  isImpostor: boolean
  guessInput: string
  setGuessInput: (v: string) => void
  onGuess: () => void
  loading: boolean
  isHost?: boolean
  onSkip?: () => void
  /** Quem não palpita acompanha pela TV. */
  onTv?: boolean
  /** Quem acabou de ser pego, pra contar no celular. Só sem TV. */
  caught?: Player
  onSound?: (sound: GameSound) => void
}) {
  const [told, setTold] = useState(!caught || onTv)
  // Quem palpita já está com o relógio correndo: pra ele, nada na frente do campo.
  if (!told && caught && !isImpostor) {
    return <PhoneUnmask modeId="word-hint" beats={['guilty']} suspect={caught} impostors={[]} onSound={onSound} onDone={() => setTold(true)} />
  }
  return (
    <div className="phase phase--center">
      {(isImpostor || !onTv) && <GameCard art dark modeId="word-hint" className="phase-hero-card">Última chance</GameCard>}
      {isImpostor ? (
        <>
          <div>
            <h2 className="phase-title">Você foi pego.</h2>
            <p className="phase-lead">Adivinhe a palavra secreta e você vira o jogo.</p>
          </div>
          <ActionBar>
            <Input
              value={guessInput}
              onChange={(e) => setGuessInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onGuess()}
              placeholder="Qual era a palavra?"
              maxLength={100}
              align="center"
              autoFocus
            />
            <button type="button" className="cml-btn cml-btn--accent cml-btn--big" style={{ marginTop: 10 }} onClick={onGuess} disabled={loading || !guessInput.trim()}>
              Palpitar
            </button>
          </ActionBar>
        </>
      ) : (
        <>
          {onTv ? <LookAtTv>O palpite sai lá.</LookAtTv> : (
            <div>
              <h2 className="phase-title">O impostor foi pego</h2>
              <p className="phase-lead">Se acertar a palavra, ele vira o jogo.</p>
              <p className="phase-lead">Aguardando o palpite (até 1 minuto)</p>
            </div>
          )}
          {isHost && onSkip && (
            <ActionBar>
              <button type="button" className="cml-btn cml-btn--ghost cml-btn--big" onClick={onSkip} disabled={loading}>
                Encerrar sem palpite
              </button>
            </ActionBar>
          )}
        </>
      )}
    </div>
  )
}
