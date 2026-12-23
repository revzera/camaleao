// @vitest-environment jsdom
import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { modesMeta } from '@/lib/game/modes/meta'
import { ModeCard } from './mode-card'
import { MODE_ICONS } from './mode-icon'
import { SCENES } from './mode-scenes'

describe('ModeCard', () => {
  it.each(modesMeta.map((m) => [m.name, m] as const))('%s tem símbolo, cena e só usa rostos que existem', (_name, mode) => {
    render(<ModeCard mode={mode} playing />)
    expect(screen.getByText(mode.name)).toBeInTheDocument()
    expect(MODE_ICONS[mode.id]).toBeTruthy()
    const { html, css } = SCENES[mode.id]
    expect(html + css).not.toMatch(/undefined|NaN/)
    const faces = [...html.matchAll(/href="(\/faces\/[^"]+)"/g)].map((m) => m[1])
    expect(faces.length).toBeGreaterThan(0)
    for (const face of faces) expect(existsSync(`public${face}`), face).toBe(true)
  })
})
