// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
const refresh = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => router }))
const router = { refresh }
import PageError from './error'

afterEach(() => { cleanup(); vi.useRealTimers(); refresh.mockClear() })

it('busca a página de novo sozinho e também no toque', () => {
  vi.useFakeTimers()
  const reset = vi.fn()
  render(<PageError error={new Error('x')} reset={reset} />)
  act(() => { vi.advanceTimersByTime(4000) })
  expect(refresh).toHaveBeenCalledTimes(1)
  expect(reset).toHaveBeenCalledTimes(1)
  fireEvent.click(screen.getByRole('button', { name: 'Tentar agora' }))
  expect(refresh).toHaveBeenCalledTimes(2)
})
