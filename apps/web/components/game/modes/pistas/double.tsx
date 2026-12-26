import './double.css'
import { Bolt, Coin, Sparks, Strike } from './shapes'
import { Face, PowerStage, type PowerSceneProps } from './stage'

/** Dobro: escurece, o raio cai na pessoa e ela fica com a corrente. */
export function DoubleScene({ person, mine, size }: PowerSceneProps) {
  return (
    <PowerStage name="double" size={size} title={mine ? 'Você está valendo em dobro!' : `${person.nick} está valendo em dobro!`} note="Se acertar esta carta, anda o dobro">
      <Bolt className="dbl-far is-left" />
      <Bolt className="dbl-far is-right" />
      <Face person={person} size={size} className="dbl-face" />
      <Sparks round className="dbl-arc" />
      <Strike className="dbl-bolt" />
      <Coin text="2x" className="dbl-coin" />
      <i className="dbl-flash" />
    </PowerStage>
  )
}
