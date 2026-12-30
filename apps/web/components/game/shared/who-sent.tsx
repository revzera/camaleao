import './who-sent.css'
import { Check } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import type { Player } from '@/components/game/game-types'

/** Apelido inteiro: a letra encolhe até a palavra mais comprida caber. */
const nickSize = (nick: string) => Math.min(14, Math.max(10, 70 / (0.58 * Math.max(...nick.split(' ').map((w) => w.length)))))

/** Os rostos de quem precisa jogar, com um certinho em quem já foi. */
export function WhoSent({ people, doneIds, label, done }: { people: Player[]; doneIds: string[]; label: string; done: string }) {
  return (
    <ul className="who-sent" aria-label={label}>
      {people.map((p) => {
        const ok = doneIds.includes(p.id)
        return (
          <li key={p.id} className={ok ? 'is-done' : undefined}>
            <span><Avatar nick={p.nick} color={p.color} size={46} disc />{ok && <i className="seat-check"><Check size={14} strokeWidth={4} aria-label={done} /></i>}</span>
            <b style={{ fontSize: nickSize(p.nick) }}>{p.nick}</b>
          </li>
        )
      })}
    </ul>
  )
}
