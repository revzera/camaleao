import { Avatar } from '@/components/ui/avatar'
import type { Player } from '@/components/game/game-types'
import type { RankState } from '@/lib/game/modes/ranking-maluco'
import { askAbout } from '@/lib/game/modes/ranking-maluco-rules'

/** A pergunta, com o rosto de quem está na berlinda. */
export function Ask({ rank, players, meId, question }: { rank: RankState; players: Player[]; meId: string; question: string }) {
  const owner = players.find((p) => p.id === rank.ownerId)
  const text = askAbout(question, rank.ownerId === meId ? null : owner?.nick ?? 'quem saiu')
  return (
    <header className="rank-ask">
      {owner && <Avatar nick={owner.nick} color={owner.color} size={58} disc />}
      <div>
        <p>Rodada {rank.round} de {rank.totalRounds}</p>
        <h2 className={text.length > 44 ? 'is-long' : undefined}>{text}</h2>
      </div>
    </header>
  )
}
