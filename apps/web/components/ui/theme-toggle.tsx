'use client'

import { useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark' | 'night'

const STORAGE_KEY = 'cml-theme'

const THEME_OPTIONS: { id: Theme; name: string; paper: string }[] = [
  { id: 'light', name: 'Claro', paper: '#F6EDDC' },
  { id: 'dark', name: 'Preto', paper: '#1B1712' },
  { id: 'night', name: 'Azul-noite', paper: '#171A2E' },
]

// O tema mora no <html>, posto lá antes da hidratação (ver layout.tsx).
const listeners = new Set<() => void>()
function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
function currentTheme(): Theme {
  const id = document.documentElement.getAttribute('data-theme')
  return THEME_OPTIONS.find((t) => t.id === id)?.id ?? 'light'
}

export function useTheme() {
  const theme = useSyncExternalStore<Theme>(subscribe, currentTheme, () => 'light')

  function setTheme(next: Theme) {
    localStorage.setItem(STORAGE_KEY, next)
    document.documentElement.setAttribute('data-theme', next)
    const paper = THEME_OPTIONS.find((t) => t.id === next)!.paper
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', paper)
    listeners.forEach((l) => l())
  }

  return { theme, setTheme }
}

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme()
  return (
    <div style={{ display: 'flex', gap: 9 }}>
      {THEME_OPTIONS.map((opt) => {
        const on = theme === opt.id
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setTheme(opt.id)}
            className={on ? 'on-accent' : undefined}
            style={{
              flex: 1, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13.5,
              cursor: 'pointer', padding: '9px 10px', borderRadius: 11,
              border: '2.5px solid var(--color-ink)',
              background: on ? 'var(--color-selected-fill)' : 'var(--color-paper)',
              color: 'var(--color-ink)',
              boxShadow: on ? 'none' : '2px 2px 0 var(--color-shadow-ink)',
              transform: on ? 'translate(2px, 2px)' : 'none',
              transition: 'all 0.12s',
            }}
          >
            {opt.name}
          </button>
        )
      })}
    </div>
  )
}
