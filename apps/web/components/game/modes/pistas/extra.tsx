import './extra.css'
import { Ball, Burst, Coin, Flame } from './shapes'
import { Face, PowerStage, type PowerSceneProps } from './stage'

/** Chute extra: a bola em chamas vem do canto, bate na pessoa e fica com ela. */
export function ExtraScene({ person, mine, size }: PowerSceneProps) {
  return (
    <PowerStage name="extra" size={size} title={mine ? 'Mais um chute pra você!' : `Mais um chute pra ${person.nick}!`} note="Só vale nesta pista">
      <Burst className="ext-burst" />
      <Face person={person} size={size} className="ext-face" />
      <span className="ext-x"><span className="ext-y">
        <Flame className="ext-tail" />
        <Flame className="ext-fire" />
        <Ball className="ext-ball" />
      </span></span>
      <Coin text="+1" className="ext-coin" />
    </PowerStage>
  )
}
