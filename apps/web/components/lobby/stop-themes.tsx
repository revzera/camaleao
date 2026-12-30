'use client'

import './stop-themes.css'
import { useState } from 'react'
import { Check, Dices } from 'lucide-react'
import { Sheet } from '@/components/ui/sheet'
import { cleanText, keyOf, STOP_DEFAULT_THEMES, STOP_MAX_THEMES, STOP_MIN_THEMES, STOP_THEME_MAX, STOP_THEMES, themeEmoji } from '@/lib/game/modes/stop-rules'

const has = (list: readonly string[], theme: string) => list.some((t) => keyOf(t) === keyOf(theme))

/** Os escritos pelo host ficam, e o resto vem do sorteio. */
export function drawThemes(themes: string[]): string[] {
  const own = themes.filter((t) => !has(STOP_THEMES, t))
  const pool = [...STOP_THEMES]
  const drawn: string[] = []
  while (own.length + drawn.length < STOP_DEFAULT_THEMES.length) drawn.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0])
  return [...own, ...drawn]
}

/** A gaveta em que o host monta os temas do Stop. */
export function StopThemesSheet({ open, onClose, themes, onChange }: {
  open: boolean; onClose: () => void; themes: string[]; onChange: (themes: string[]) => void
}) {
  const [text, setText] = useState('')
  const [note, setNote] = useState<string | null>(null)
  /** Tema escrito e depois tirado continua na lista, pra dar pra voltar atrás. */
  const [written, setWritten] = useState<string[]>([])
  const own = [...themes, ...written].filter((t, i, all) => !has(STOP_THEMES, t) && all.findIndex((o) => keyOf(o) === keyOf(t)) === i)
  const wanted = cleanText(text)

  function toggle(theme: string) {
    if (has(themes, theme)) {
      if (themes.length <= STOP_MIN_THEMES) { setNote(`São pelo menos ${STOP_MIN_THEMES}. Escolha outro antes de tirar este`); return }
      onChange(themes.filter((t) => keyOf(t) !== keyOf(theme)))
    } else if (themes.length >= STOP_MAX_THEMES) { setNote(`${STOP_MAX_THEMES} é o máximo. Tire um tema antes`); return }
    else onChange([...themes, theme])
    setNote(null)
  }
  function add() {
    if (!wanted) return
    if (has(themes, wanted)) { setNote('Esse já está na lista'); return }
    if (themes.length >= STOP_MAX_THEMES) { setNote(`${STOP_MAX_THEMES} é o máximo. Tire um tema antes`); return }
    const known = STOP_THEMES.find((t) => keyOf(t) === keyOf(wanted)) ?? wanted
    if (known === wanted) setWritten((w) => [...w, wanted])
    onChange([...themes, known])
    setText('')
    setNote(`“${known}” entrou`)
  }
  return (
    <Sheet
      open={open} onClose={onClose} title="Temas" maxHeight="88%"
      footer={<button type="button" className="cml-btn cml-btn--gold cml-btn--big" onClick={onClose}>Usar {themes.length} temas</button>}
    >
      <form className="stp-own" onSubmit={(e) => { e.preventDefault(); add() }}>
        <input className="cml-input" value={text} maxLength={STOP_THEME_MAX} onChange={(e) => setText(e.target.value)} aria-label="Escreva um tema seu" placeholder="Escreva um tema seu" autoComplete="off" enterKeyHint="done" />
        <button type="submit" className="cml-btn cml-btn--accent" disabled={!wanted}>Adicionar</button>
      </form>
      <p className="stp-note" role="status">{note ?? `${themes.length} escolhidos, até ${STOP_MAX_THEMES}`}</p>
      <ul className="stp-grid">
        {[...own, ...STOP_THEMES].map((theme) => {
          const on = has(themes, theme)
          return (
            <li key={theme}>
              <button type="button" className={on ? 'is-on' : undefined} aria-pressed={on} onClick={() => toggle(theme)}>
                <i aria-hidden>{themeEmoji(theme)}</i><span>{theme}</span>{on && <Check size={18} strokeWidth={4} aria-hidden />}
              </button>
            </li>
          )
        })}
      </ul>
      <button type="button" className="cml-btn cml-btn--ghost stp-draw" onClick={() => { onChange(drawThemes(themes)); setNote('Temas sorteados') }}><Dices size={19} /> Sortear temas</button>
    </Sheet>
  )
}
