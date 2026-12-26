'use client'

import './duvido.css'
import { useEffect, useState, type CSSProperties } from 'react'
import { Avatar } from '@/components/ui/avatar'
import { Burst } from '@/components/game/shared/burst'
import { reducedMotion, useSteps } from '@/components/game/modes/amigo-da-onca/parts'
import { nextAct, type Top10Act } from '@/components/tv/top10-acts'
import { ACT_STEPS } from '@/components/tv/top10-timing'
import type { GameState, Player } from '@/components/game/game-types'
import { soundAt, type GameSound } from '@/lib/hooks/use-game-sounds'

/** Quando o soco acerta, contado do começo da cena. O CSS usa o mesmo. */
export const PUNCH_MS = 520

/** O braço de quem duvidou, na cor dele. Sai de trás do rosto e vai pra direita. */
export function Punch({ color, style }: { color: string; style?: CSSProperties }) {
  const line = { stroke: '#141414', strokeWidth: 9, strokeLinejoin: 'round' } as const
  return (
    <span className="dv-punch" style={style} aria-hidden>
      <svg viewBox="0 0 620 200" preserveAspectRatio="xMaxYMid meet">
        <path d="M-900 58H408V146H-900Z" fill={color} {...line} />
        <path d="M250 62V142M318 62V142" stroke="#141414" strokeOpacity=".22" strokeWidth="16" />
        <rect x="392" y="42" width="50" height="120" rx="16" fill="#fff" {...line} />
        <path d="M440 50C462 18 510 8 548 14C594 18 612 40 610 62C616 76 614 90 608 100C614 114 612 128 604 138C606 160 590 180 556 182C508 188 462 176 440 150Z" fill={color} {...line} />
        <path d="M610 62C592 66 566 65 552 58M608 100C588 105 562 103 546 98M604 138C586 143 564 142 550 136" fill="none" stroke="#141414" strokeWidth="8" strokeLinecap="round" />
        <path d="M452 92C476 70 520 72 540 88C556 102 544 124 522 122C500 121 486 126 468 134" fill={color} {...line} strokeLinecap="round" />
        <path d="M470 42C492 28 520 26 540 30" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="10" strokeLinecap="round" />
      </svg>
    </span>
  )
}

const HEART = 'M60 106C24 80 6 58 6 34C6 16 20 5 35 5C46 5 55 11 60 21C65 11 74 5 85 5C100 5 114 16 114 34C114 58 96 80 60 106Z'
const LEFT = 'M60 106C24 80 6 58 6 34C6 16 20 5 35 5C46 5 55 11 60 21L49 42L68 58L52 78Z'
const RIGHT = 'M60 106L52 78L68 58L49 42L60 21C65 11 74 5 85 5C100 5 114 16 114 34C114 58 96 80 60 106Z'
const SHARDS = [[-10, 5], [15, -25], [70, -30], [108, 0], [112, 55]]

/** A vida perdida: bate duas vezes, racha e cai. Fica só o lugar vazio. */
export function BrokenHeart({ size, delay }: { size: number; delay: number }) {
  const line = { stroke: '#fff', strokeWidth: 6, strokeLinejoin: 'round' } as const
  return (
    <span className="dv-heart" style={{ '--heart': `${size}px`, '--at': `${delay}ms` } as CSSProperties} aria-hidden>
      <svg viewBox="0 0 120 110">
        <path className="dv-heart-hole" d={HEART} fill="#141414" fillOpacity=".2" stroke="#141414" strokeOpacity=".6" strokeWidth="5" strokeDasharray="10 9" />
        <g className="dv-heart-l"><path d={LEFT} fill="#E8283F" {...line} /><path d="M20 36C20 26 27 19 36 19" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" /></g>
        <g className="dv-heart-r"><path d={RIGHT} fill="#E8283F" {...line} /></g>
        {SHARDS.map(([x, y], i) => <path key={i} className="dv-shard" style={{ '--x': `${x}%`, '--y': `${y}%` } as CSSProperties} d="M-9 -7L10 -3L-1 10Z" fill="#E8283F" stroke="#fff" strokeWidth="3" />)}
      </svg>
    </span>
  )
}

/** Os dez lugares da lista. `lit` já saíram; `hit` acende agora. */
export function Lamps({ lit, seeking = false, hit = false, size }: { lit: number; seeking?: boolean; hit?: boolean; size: number }) {
  return (
    <span className={`dv-lamps ${seeking ? 'is-seeking' : ''}`} style={{ '--lamp': `${size}px` } as CSSProperties} aria-hidden>
      {Array.from({ length: 10 }, (_, i) => (
        <i key={i} className={`${i < lit ? 'is-on' : ''} ${hit && i === lit - 1 ? 'is-hit' : ''}`} style={{ '--i': i } as CSSProperties} />
      ))}
    </span>
  )
}

/** Quantas respostas provadas havia antes desta. */
export const provenBefore = (game: GameState, order: number) => game.answers.filter((a) => a.challenged && a.valid && a.order < order).length

type Doubt = Extract<Top10Act, { kind: 'doubt' }>

/** O último "Duvido!" que aconteceu com esta tela aberta. */
function useDoubt(game: GameState): Doubt | null {
  const [state, setState] = useState<{ game: GameState; act: Doubt | null }>({ game, act: null })
  if (game !== state.game) {
    const act = nextAct(state.game, game)
    // Veio outra resposta: a carta dela não pode ficar tapada.
    const keep = game.pendingAnswer ? null : state.act
    setState({ game, act: act?.kind === 'doubt' ? act : keep })
  }
  return state.act
}

/** A resposta que a cena sem TV ainda está julgando. O resto da tela segura o
 *  veredito dela até o fim, pra não estragar o suspense. */
export function useJudging(game: GameState): number | null {
  const act = useDoubt(game)
  const [told, setTold] = useState<string | null>(null)
  const key = act?.key
  useEffect(() => {
    if (!key) return
    const t = setTimeout(() => setTold(key), reducedMotion() ? 0 : PHONE_STEPS.reduce((a, b) => a + b, 0))
    return () => clearTimeout(t)
  }, [key])
  return act && act.key !== told ? act.order : null
}

const buzz = (pattern: number[]) => { try { navigator.vibrate?.(pattern) } catch { /* sem suporte */ } }
const [SHOUT_MS, TENSE_MS] = ACT_STEPS.doubt
const PHONE_STEPS = [1500, 2600]
export const BREAK_MS = 1150

/** O soco e o coração começam antes do impacto: aqui o som casa com ele. */
export const punchSound = (onSound: (sound: GameSound) => void) => soundAt(onSound, 'soco', PUNCH_MS - 130)
export const heartSound = (onSound: (sound: GameSound) => void) => soundAt(onSound, 'coracao', BREAK_MS - 800)
const GONE = { nick: 'Quem saiu', color: '#141414' }

/** Sem TV, o celular conta. Com TV, só quem perdeu a vida sente, na hora em que
 *  o coração quebra lá. */
export function DoubtOnPhone({ game, meId, onTv, onSound }: { game: GameState; meId: string; onTv: boolean; onSound?: (sound: GameSound) => void }) {
  const act = useDoubt(game)
  if (!act) return null
  if (!onTv) return <PhoneScene key={act.key} act={act} players={game.players} meId={meId} onSound={onSound} />
  return act.loserId === meId ? <LostLife key={act.key} /> : null
}

function LostLife() {
  const [step] = useSteps([SHOUT_MS + TENSE_MS, 2300])
  useEffect(() => {
    if (step !== 1 || reducedMotion()) return
    const t = setTimeout(() => buzz([30, 60, 180]), BREAK_MS)
    return () => clearTimeout(t)
  }, [step])
  return step === 1 ? <div className="dv-toast"><BrokenHeart size={160} delay={BREAK_MS} /></div> : null
}

function PhoneScene({ act, players, meId, onSound }: { act: Doubt; players: Player[]; meId: string; onSound?: (sound: GameSound) => void }) {
  const [step] = useSteps(PHONE_STEPS)
  const lost = act.loserId === meId
  useEffect(() => {
    if (step >= PHONE_STEPS.length) return
    if (step === 0) return onSound && punchSound(onSound)
    onSound?.(act.valid ? 'leva' : 'rasgou')
    if (!act.loserId) return
    const quiet = onSound && heartSound(onSound)
    const t = setTimeout(() => { if (lost) buzz([30, 60, 180]) }, BREAK_MS)
    return () => { quiet?.(); clearTimeout(t) }
  }, [step, act.valid, act.loserId, lost, onSound])
  if (step >= PHONE_STEPS.length) return null
  const find = (id: string | null) => players.find((p) => p.id === id)
  const author = find(act.authorId) ?? GONE
  const challenger = find(act.challengerId)
  const loser = find(act.loserId)
  const name = (p: Pick<Player, 'nick'> & { id?: string }) => (p.id === meId ? 'Você' : p.nick)
  if (step === 0) {
    return (
      <div className="dv-phone" role="status">
        <div className="dv-shout">
          <h2>DUVIDO!</h2>
          <div className="dv-row">
            {challenger ? <span style={{ lineHeight: 0 }}><Avatar nick={challenger.nick} color={challenger.color} size={76} shadow={false} disc /></span> : <span />}
            <Burst size={150} delay={PUNCH_MS} style={{ left: 'calc(100% - 82px)' }} />
            {challenger && <Punch color={challenger.color} />}
            <span className="dv-target"><Avatar nick={author.nick} color={author.color} size={76} shadow={false} disc /></span>
          </div>
          <p>{challenger ? `${name(challenger)} ${challenger.id === meId ? 'duvidou' : 'duvida'} de ${act.authorId === meId ? 'você' : author.nick}` : `Duvidaram de ${author.nick}`}</p>
        </div>
      </div>
    )
  }
  return (
    <div className={`dv-phone ${act.valid ? 'is-true' : 'is-false'}`} role="status">
      <div>
        <h2>{act.valid ? 'Tá na lista!' : 'Não valeu!'}</h2>
        <p>{act.text}</p>
        {loser && (
          <div className="dv-lost">
            <Avatar nick={loser.nick} color={loser.color} size={72} shadow={false} disc />
            <BrokenHeart size={84} delay={BREAK_MS} />
            <p>{name(loser)}<br />perdeu uma vida</p>
          </div>
        )}
      </div>
    </div>
  )
}
