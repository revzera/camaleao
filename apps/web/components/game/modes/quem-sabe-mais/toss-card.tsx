'use client'

import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { ChevronsUp } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { textOn } from '@/components/ui/text-on'
import './toss-card.css'

type Face = { nick: string; color: string }
const FAR = 90
/** Pixels por milissegundo: um peteleco curto também vale. */
const FLICK = 0.45

const colors = (p: Face) => ({ '--who': p.color, '--on-who': textOn(p.color) }) as CSSProperties

/** O rosto da vez numa carta: arrastar pra cima (ou tocar) joga ela na TV. Quem
 *  não arrasta usa o botão da tela, que faz a mesma coisa. */
export function TossCard({ person, next, hint, disabled, onToss }: {
  person: Face
  next?: Face
  hint: string
  disabled: boolean
  onToss: () => unknown
}) {
  const card = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number; t: number } | null>(null)
  const [gone, setGone] = useState(false)
  // Dois toques no mesmo instante: o estado ainda não mudou, a trava já.
  const sent = useRef(false)

  async function toss() {
    if (disabled || sent.current) return
    sent.current = true
    setGone(true)
    // Deu certo: a próxima carta entra no lugar. Senão, esta volta.
    if (await onToss() === false) {
      sent.current = false
      setGone(false)
    }
  }
  function place(x: number, y: number) {
    if (!card.current) return
    card.current.style.transition = 'none'
    card.current.style.transform = `translate(${x}px, ${y}px) rotate(${x / 18}deg)`
  }
  function onDown(e: PointerEvent<HTMLDivElement>) {
    if (disabled || gone) return
    drag.current = { x: e.clientX, y: e.clientY, t: e.timeStamp }
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* ponteiro já solto */ }
  }
  function onMove(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current
    // Pra baixo ela resiste: o caminho é pra cima.
    if (d) place((e.clientX - d.x) * 0.6, Math.min(e.clientY - d.y, (e.clientY - d.y) * 0.25))
  }
  function onUp(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current
    drag.current = null
    if (!d || !card.current) return
    card.current.style.transition = ''
    card.current.style.transform = ''
    if (e.type === 'pointercancel') return
    const dx = e.clientX - d.x
    const up = d.y - e.clientY
    const tapped = Math.hypot(dx, up) < 8
    if (tapped || up > FAR || (up > 24 && up / Math.max(1, e.timeStamp - d.t) > FLICK)) toss()
  }

  return (
    <div className="qsm-hand" aria-hidden>
      <p><ChevronsUp size={26} strokeWidth={3} /> {hint}</p>
      <div className="qsm-hand-deck">
        {next && <div className="qsm-hand-card is-next" style={colors(next)}><Avatar nick={next.nick} color={next.color} size={150} shadow={false} /></div>}
        <div
          ref={card} className={`qsm-hand-card ${gone ? 'is-gone' : ''}`} style={colors(person)}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        >
          <Avatar nick={person.nick} color={person.color} size={150} shadow={false} />
          <strong>{person.nick}</strong>
        </div>
      </div>
    </div>
  )
}
