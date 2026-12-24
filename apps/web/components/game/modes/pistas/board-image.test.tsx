// @vitest-environment jsdom
import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { useBoardImage } from './board-image'

const Show = ({ url }: { url: string }) => <p>{useBoardImage(url) ?? 'nada'}</p>

beforeEach(() => { vi.useFakeTimers(); URL.createObjectURL = () => 'blob:casa' })
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals() })

it('tenta de novo quando a internet cai e depois guarda o desenho', async () => {
  const get = vi.fn().mockRejectedValueOnce(new Error('sem internet')).mockResolvedValue({ ok: true, blob: async () => new Blob() })
  vi.stubGlobal('fetch', get)
  const first = render(<Show url="/a.webp" />)
  await act(() => vi.advanceTimersByTimeAsync(0))
  expect(screen.getByText('nada')).toBeTruthy()
  await act(() => vi.advanceTimersByTimeAsync(2000))
  expect(screen.getByText('blob:casa')).toBeTruthy()

  // Abriu de novo, agora sem internet: não pede nada.
  first.unmount()
  render(<Show url="/a.webp" />)
  expect(screen.getByText('blob:casa')).toBeTruthy()
  expect(get).toHaveBeenCalledTimes(2)
})
