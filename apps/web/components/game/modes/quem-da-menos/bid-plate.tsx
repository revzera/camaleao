import type { Player } from '@/components/game/game-types'
import { Avatar } from '@/components/ui/avatar'
import { LEILAO_TEAMS, type LeilaoBid } from '@/lib/game/modes/quem-da-menos-rules'
import { clues } from './lines'
import { teamStyle } from './word-slots'

/** O lance que está valendo, na plaquinha de quem deu, e os que ele derrubou. */
export function BidPlate({ bids, players, face = 52 }: { bids: LeilaoBid[]; players: Player[]; face?: number }) {
  const last = bids.at(-1)
  if (!last || last.n === null) return null
  const who = players.find((p) => p.id === last.playerId)
  const { name } = LEILAO_TEAMS[last.side]
  return (
    <div className="lei-plates">
      <p className="sr-only" role="status">{who?.nick ?? `Time ${name}`}, do time {name}: {clues(last.n)}</p>
      <div className={`lei-plate ${last.side === 1 ? 'is-right' : ''}`} key={bids.length} style={teamStyle(last.side)} aria-hidden>
        {who && <Avatar nick={who.nick} color={who.color} size={face} shadow={false} disc />}
        <strong>{last.n}</strong><span>{last.n === 1 ? 'dica' : 'dicas'}<small>{who?.nick ?? name}</small></span>
      </div>
      {bids.length > 1 && <ul aria-hidden>{bids.slice(0, -1).map((b, i) => <li key={i} style={teamStyle(b.side)}>{b.n}</li>)}</ul>}
    </div>
  )
}
