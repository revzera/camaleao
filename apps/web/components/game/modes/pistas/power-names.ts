import type { Power } from '@/lib/game/modes/pistas-rules'

// Separado da tela porque a TV simples monta a página no servidor.
export const POWER_NAMES: Record<Power, string> = {
  trocar: 'Trocar carta',
  extra: 'Chute extra',
  secreta: 'Pista secreta',
  congela: 'Congela',
  dobro: 'Dobro',
}
