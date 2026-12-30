'use client'

import { useCallback, useEffect, useState } from 'react'
import { modesMeta } from '@/lib/game/modes/meta'
import { ModeCard } from './mode-card'
import './home-fan.css'

const SHOW_MS = 6000
/** Os de carta mais chamativa abrem a fila; o resto vem na ordem do catálogo. */
const FIRST = ['pistas', 'amigo-da-onca', 'na-medida', 'conversa-fiada']
const DECK = [...modesMeta].sort((a, b) => (FIRST.indexOf(a.id) + 1 || 99) - (FIRST.indexOf(b.id) + 1 || 99))
const PLACES = ['front', 'right', 'left']

/** O leque da entrada: as cartas dos jogos, com a cena da frente rodando. De
 *  tempos em tempos (ou com um toque) a da frente voa e vem a próxima. */
export function HomeFan() {
  const [turn, setTurn] = useState(0)
  const next = useCallback(() => setTurn((t) => t + 1), [])

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const timer = setTimeout(() => { if (!document.hidden) next() }, SHOW_MS)
    // Com a tela apagada a fila para; ao voltar, segue dali.
    const onShow = () => { if (!document.hidden) next() }
    document.addEventListener('visibilitychange', onShow)
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', onShow) }
  }, [turn, next])

  const at = (i: number) => DECK[i % DECK.length]
  return (
    <div className="home-fan" aria-hidden onClick={next}>
      {turn > 0 && <div key={turn - 1} className="home-fan-card" data-place="out"><ModeCard mode={at(turn - 1)} /></div>}
      {PLACES.map((place, i) => (
        <div key={turn + i} className="home-fan-card" data-place={place}><ModeCard mode={at(turn + i)} playing={i === 0} /></div>
      ))}
    </div>
  )
}
