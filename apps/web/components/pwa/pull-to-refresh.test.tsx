// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { Sheet } from '@/components/ui/sheet'
import { canPullToRefresh } from './pull-to-refresh'

const sheet = (open: boolean) => <Sheet open={open} onClose={() => {}} title="Escolha">lista</Sheet>

afterEach(() => { Object.defineProperty(window, 'scrollY', { value: 0, configurable: true }) })

describe('canPullToRefresh', () => {
  it('com a gaveta aberta, rolar a lista não atualiza a página', () => {
    const { rerender } = render(sheet(true))
    expect(canPullToRefresh()).toBe(false)
    rerender(sheet(false))
    expect(canPullToRefresh()).toBe(true)
  })

  it('no meio da página também não', () => {
    Object.defineProperty(window, 'scrollY', { value: 40, configurable: true })
    expect(canPullToRefresh()).toBe(false)
  })
})
