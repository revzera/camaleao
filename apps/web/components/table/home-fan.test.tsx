// @vitest-environment jsdom
import { act, fireEvent, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { modesMeta } from '@/lib/game/modes/meta'
import { HomeFan } from './home-fan'

const front = () => document.querySelector('[data-place="front"] strong')!.textContent

describe('leque da entrada', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('passa por todos os jogos e recomeça, com no máximo quatro cartas na tela', () => {
    render(<HomeFan />)
    const first = front()
    const seen = new Set<string | null>()
    for (let i = 0; i < modesMeta.length; i++) {
      seen.add(front())
      act(() => { vi.advanceTimersByTime(6000) })
      expect(document.querySelectorAll('.mode-card').length).toBeLessThanOrEqual(4)
    }
    expect(seen.size).toBe(modesMeta.length)
    expect(front()).toBe(first)
  })

  it('um toque chama a próxima, e só a da frente se mexe', () => {
    render(<HomeFan />)
    const before = front()
    fireEvent.click(document.querySelector('.home-fan')!)
    expect(front()).not.toBe(before)
    expect(document.querySelectorAll('.is-playing')).toHaveLength(1)
  })
})
