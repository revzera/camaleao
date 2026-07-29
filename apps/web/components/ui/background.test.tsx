// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { CamaleaoBackground } from './background'

describe('CamaleaoBackground', () => {
  it('renderiza uma div de background para halftone-corners', () => {
    const { container } = render(<CamaleaoBackground variant="halftone-corners" />)
    const el = container.querySelector('div')
    expect(el).toBeInTheDocument()
    expect(el?.getAttribute('style')).toContain('position: absolute')
  })

  it('renderiza uma div de background para dot-grid', () => {
    const { container } = render(<CamaleaoBackground variant="dot-grid" />)
    const el = container.querySelector('div')
    expect(el).toBeInTheDocument()
    expect(el?.getAttribute('style')).toContain('opacity: 0.35')
  })

  it('estilos diferem entre variantes', () => {
    const { container: c1 } = render(<CamaleaoBackground variant="halftone-corners" />)
    const { container: c2 } = render(<CamaleaoBackground variant="dot-grid" />)
    expect(c1.querySelector('div')?.getAttribute('style')).not.toEqual(
      c2.querySelector('div')?.getAttribute('style')
    )
  })
})
