import type { ReactNode } from 'react'
import { Crown } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import type { Person } from './table-ring'

/** Quem ganhou, com a coroa caindo na cabeça. */
export function WinnerHero({ winners, title, children, disc = false }: { winners: Person[]; title: string; children?: ReactNode; /** Rosto com o fundo na cor da pessoa. */ disc?: boolean }) {
  const size = winners.length > 4 ? 62 : winners.length > 2 ? 84 : winners.length > 1 ? 112 : 168
  return (
    <div className="winner">
      {winners.length > 0 && (
        <div className="winner-faces">
          {winners.map((w) => (
            <span key={w.id}>
              <Crown className="winner-crown" size={Math.round(size * 0.42)} fill="var(--card)" color="#141414" strokeWidth={1.8} aria-hidden />
              <Avatar nick={w.nick} color={w.color} size={size} disc={disc} />
            </span>
          ))}
        </div>
      )}
      <h1 className="phase-title phase-title--big">{title}</h1>
      {children}
    </div>
  )
}
