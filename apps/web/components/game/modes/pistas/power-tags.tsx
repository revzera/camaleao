import './stage.css'
import './power-tags.css'
import { Ball, Coin, Flame, Sparks } from './shapes'

/** O que a pessoa carrega no nome: a bola do Chute extra e a moeda do Dobro. */
export function PowerTags({ extra, doubled }: { extra: boolean; doubled: boolean }) {
  if (!extra && !doubled) return null
  return (
    <span className="pow-tags">
      {doubled && <Sparks />}
      {extra && <i className="pow-tag" role="img" aria-label="Tem um chute a mais"><Flame /><Ball /><em>+1</em></i>}
      {doubled && <i className="pow-tag" role="img" aria-label="Dobro valendo"><Coin text="2x" /></i>}
    </span>
  )
}
