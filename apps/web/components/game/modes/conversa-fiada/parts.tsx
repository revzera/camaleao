import type { FiadaRound, FiadaState } from '@/lib/game/modes/conversa-fiada'
import { gainsOf } from '@/lib/game/modes/conversa-fiada-rules'
import type { Player } from '@/components/game/game-types'
import { Avatar } from '@/components/ui/avatar'
import { listNames } from '@/lib/game/modes/amigo-da-onca-awards'
import { whoStyle } from '@/components/tv/tv-person'

export type SendFiada = (move: Record<string, unknown>) => Promise<boolean>

export const people = (n: number) => `${n} ${n === 1 ? 'pessoa' : 'pessoas'}`
export const points = (n: number) => `${n} ${n === 1 ? 'ponto' : 'pontos'}`

/** Verbete: a palavra e a classe dela. */
export function FiadaWord({ word, kind, small = false }: { word: string; kind: string; small?: boolean }) {
  return (
    <div className={`fia-word ${small ? 'is-small' : ''}`}>
      {/* A letra encolhe pra palavra comprida caber numa linha. */}
      <h2 style={{ fontSize: small ? undefined : `min(60px, ${Math.floor(154 / Math.max(6, word.length))}vw)` }}>{word}</h2>
      <p>{kind}</p>
    </div>
  )
}

/** Gente em etiquetas na cor de cada um. Quem saiu da sala não tem mais rosto. */
export function FiadaChips({ ids, players, meId }: { ids: string[]; players: Player[]; meId?: string }) {
  const known = ids.map((id) => players.find((p) => p.id === id)).filter((p): p is Player => !!p)
  const gone = ids.length - known.length
  return (
    <span className="fia-chips">
      {known.map((p) => (
        <span key={p.id} style={whoStyle(p.color)}>
          <Avatar nick={p.nick} color={p.color} size={28} shadow={false} /> <b>{p.id === meId ? 'Você' : p.nick}</b>
        </span>
      ))}
      {gone > 0 && <span className="is-gone">Quem saiu</span>}
    </span>
  )
}

/** Uma definição na revelação. Fechada, mostra só o texto. */
export function FiadaCard({ option, open, players, meId }: {
  option: FiadaRound['options'][number]
  open: boolean
  players: Player[]
  meId: string
}) {
  const { number, text, truth, authorIds, voterIds } = option
  return (
    <li className={`fia-def ${open ? (truth ? 'is-truth' : 'is-lie') : ''}`}>
      <b className="fia-number">{number}</b>
      <div>
        <p>{text}</p>
        {open && (
          <dl>
            {truth && <><dt>É a verdadeira!</dt><dd /></>}
            {authorIds.length > 0 && <><dt>{truth ? 'Sabia e escreveu' : 'Inventou'}</dt><dd><FiadaChips ids={authorIds} players={players} meId={meId} /></dd></>}
            <dt>{truth ? 'Achou' : 'Caiu'}</dt>
            <dd>{voterIds.length ? <FiadaChips ids={voterIds} players={players} meId={meId} /> : 'Ninguém'}</dd>
          </dl>
        )}
      </div>
    </li>
  )
}

/** As mentiras numa linha cada: quem inventou e quem caiu. */
export function FiadaLies({ options, players, meId }: { options: FiadaRound['options']; players: Player[]; meId: string }) {
  const nameOf = (id: string) => (id === meId ? 'você' : players.find((p) => p.id === id)?.nick ?? 'quem saiu')
  const names = (ids: string[]) => listNames(ids.map(nameOf))
  return (
    <ul className="fia-lies">
      {options.map((o) => {
        const author = players.find((p) => p.id === o.authorIds[0])
        const who = names(o.authorIds)
        return (
          <li key={o.number}>
            {author && <Avatar nick={author.nick} color={author.color} size={40} shadow={false} disc />}
            <p>
              {o.number}. {o.text}
              <small>{who[0].toUpperCase() + who.slice(1)} {!o.voterIds.length && 'não '}{o.authorIds.length > 1 ? 'enganaram' : 'enganou'} {o.voterIds.length ? names(o.voterIds) : 'ninguém'}</small>
            </p>
          </li>
        )
      })}
    </ul>
  )
}

export function FiadaScores({ fiada, players, meId, round, winnerIds = [] }: {
  fiada: FiadaState
  players: Player[]
  meId: string
  /** A palavra que acabou: mostra de onde veio cada ponto. */
  round?: FiadaRound
  winnerIds?: string[]
}) {
  const { scores } = fiada
  const rows = players.filter((p) => fiada.activePlayerIds.includes(p.id)).sort((a, b) => scores[b.id] - scores[a.id])
  return (
    <section>
      <h3 className="cml-label">Pontos</h3>
      <ol className="tally">
        {rows.map((p) => (
          <li key={p.id} className={winnerIds.includes(p.id) ? 'is-culprit' : undefined}>
            <span className="tally-score">{rows.filter((o) => scores[o.id] > scores[p.id]).length + 1}º</span>
            <Avatar nick={p.nick} color={p.color} size={44} shadow={false} disc />
            <span className="tally-name">
              <strong>{p.id === meId ? 'Você' : p.nick}</strong>
              {round && gainsOf(round, p.id).map(({ why, points: n }) => <span key={why} className="fia-gain">+{n} {why}</span>)}
            </span>
            <span className="tally-score">{scores[p.id]}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
