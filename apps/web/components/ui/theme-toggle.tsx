'use client'

import { useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'cml-theme'

function applyTheme(theme: Theme) {
  document.documentElement.setAttribute('data-theme', theme)
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#1B1712' : '#F6EDDC')
}

/** Preferência salva pelo usuário; null = nunca escolheu manualmente (segue o SO). */
export function useTheme() {
  const [theme, setThemeState] = useState<Theme>('light')

  useEffect(() => {
    const current = document.documentElement.getAttribute('data-theme')
    setThemeState(current === 'dark' ? 'dark' : 'light')
  }, [])

  function setTheme(next: Theme) {
    setThemeState(next)
    localStorage.setItem(STORAGE_KEY, next)
    applyTheme(next)
  }

  return { theme, setTheme }
}

const THEME_OPTIONS: { id: Theme; name: string }[] = [
  { id: 'light', name: 'Claro' },
  { id: 'dark', name: 'Escuro' },
]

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
