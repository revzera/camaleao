'use client'

import { useState } from 'react'
import { Copy, Eye, RefreshCw, Snowflake, Zap, type LucideIcon } from 'lucide-react'
import { PowerCard } from './card-art'
import { Avatar } from '@/components/ui/avatar'
import { Sheet } from '@/components/ui/sheet'
import type { Player } from '@/components/game/game-types'
import type { PistasState } from '@/lib/game/modes/pistas'
import type { Power } from '@/lib/game/modes/pistas-rules'
import { POWER_NAMES } from './power-names'

export const POWER_INFO: Record<Power, { name: string; desc: string; icon: LucideIcon }> = {
  trocar:  { name: POWER_NAMES.trocar, desc: 'Joga fora a carta da mesa e vem outra.', icon: RefreshCw },
  extra:   { name: POWER_NAMES.extra, desc: 'Mais um chute seu nesta pista.', icon: Copy },
  secreta: { name: POWER_NAMES.secreta, desc: 'Abre uma pista só pra você.', icon: Eye },
  congela: { name: POWER_NAMES.congela, desc: 'Alguém fica sem chutar na próxima pista.', icon: Snowflake },
  dobro:   { name: POWER_NAMES.dobro, desc: 'Se você acertar esta carta, vale em dobro.', icon: Zap },
}

/** Quem ainda dá pra congelar. */
const freezable = (pistas: PistasState, meId: string) => pistas.activePlayerIds.filter((id) =>
  id !== meId && id !== pistas.mediatorId && !pistas.frozenIds.includes(id) && !pistas.freezeNextIds.includes(id))

/** Por que a carta não pode agora; null = pode. O servidor confere de novo. */
export function blockedReason(power: Power, pistas: PistasState, phase: string, meId: string): string | null {
  if (pistas.usedPowerIds.includes(meId)) return 'Você já usou uma carta nesta pista.'
  const guessing = phase === 'clueGuessing'
  switch (power) {
    case 'trocar': return pistas.swapped ? 'Esta carta já foi trocada uma vez.' : null
    case 'extra': return meId in pistas.guessesLeft ? null : 'Só pra quem chuta nesta pista.'
    case 'secreta': return pistas.clues.length >= 10 ? 'Todas as pistas já abriram.' : null
    case 'congela': return freezable(pistas, meId).length ? null : 'Não sobrou ninguém pra congelar.'
    case 'dobro':
      if (pistas.doubledIds.includes(meId)) return 'Seu dobro já está valendo.'
      return guessing && (pistas.judge === 'mediador' || pistas.guesses.some((g) => g.playerId === meId)) ? 'Só dá pra usar antes do chute.' : null
  }
}

export function PowerHand({ open, onClose, hand, pistas, phase, meId, players, loading, onUse }: {
  open: boolean
  onClose: () => void
  hand: Power[]
  pistas: PistasState
  phase: string
  meId: string
  players: Player[]
  loading: boolean
  onUse: (power: Power, targetId: string | null) => Promise<boolean>
}) {
  const [aiming, setAiming] = useState(false)
  const targets = freezable(pistas, meId)
  const close = () => { setAiming(false); onClose() }
  const use = async (power: Power, targetId: string | null = null) => { if (await onUse(power, targetId)) close() }

  return (
    <Sheet open={open} onClose={close} title={aiming ? 'Congelar quem?' : 'Suas cartas'} maxHeight="82%">
      {aiming ? (
        <div className="pis-faces">
          {players.filter((p) => targets.includes(p.id)).map((p) => (
            <button key={p.id} type="button" disabled={loading} onClick={() => use('congela', p.id)}>
              <Avatar nick={p.nick} color={p.color} size={48} shadow={false} /><span>{p.nick}</span>
            </button>
          ))}
        </div>
      ) : hand.length === 0 ? (
        <p className="phase-lead">Sua mão está vazia. Quem não pontua numa carta ganha uma.</p>
      ) : (
        <div className="pis-hand">
          {hand.map((power, i) => {
            const { name, desc } = POWER_INFO[power]
            const blocked = blockedReason(power, pistas, phase, meId)
            return (
              <button key={i} type="button" className="pis-power" aria-label={`${name}. ${blocked ?? desc}`} disabled={loading || !!blocked} onClick={() => (power === 'congela' ? setAiming(true) : use(power))}>
                <PowerCard power={power} />
                <small>{blocked ?? desc}</small>
              </button>
            )
          })}
          <p className="pis-hand-note">Dá pra usar uma por pista. Todo mundo vê qual você usou.</p>
        </div>
      )}
    </Sheet>
  )
}
