import './stage.css'
import type { CSSProperties, ReactNode } from 'react'
import { Avatar } from '@/components/ui/avatar'
import { Rays } from './shapes'

export interface Person { nick: string; color: string }
/** O que toda cena de poder recebe. `size` é o rosto, e o resto acompanha. */
export interface PowerSceneProps { person: Person; mine: boolean; size: number }

export function Face({ person, size, className = '' }: { person: Person; size: number; className?: string }) {
  return <span className={`pow-face ${className}`} style={{ '--who': person.color } as CSSProperties}><Avatar nick={person.nick} color={person.color} size={Math.round(size * 0.92)} shadow={false} /></span>
}

/** Palco das cenas: a cor do globo na tela inteira, o desenho no meio e a frase embaixo. */
export function PowerStage({ name, size, title, note, children }: { name: string; size: number; title: string; note: string; children: ReactNode }) {
  return (
    <div className={`pow pow-${name}`} style={{ '--u': `${size / 40}px`, '--face': `${size}px` } as CSSProperties}>
      <Rays />
      <div className="pow-art" aria-hidden>{children}</div>
      <strong>{title}</strong>
      <span className="pow-note">{note}</span>
      <i className="pow-flash" aria-hidden />
    </div>
  )
}
