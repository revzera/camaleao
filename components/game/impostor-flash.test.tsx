// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ImpostorFlash } from './impostor-flash'

describe('ImpostorFlash', () => {
  it('não renderiza nada quando show=false', () => {
    const { container } = render(<ImpostorFlash show={false} onDone={vi.fn()} />)
    expect(container.firstChild).toBeNull()
  })

  it('renderiza o aviso "Você é o Impostor" quando show=true', () => {
    render(<ImpostorFlash show={true} onDone={vi.fn()} />)
    expect(screen.getByText('Você é o Impostor')).toBeInTheDocument()
    expect(screen.getByText('Atenção')).toBeInTheDocument()
  })

  it('chama onDone só depois de duas animações (entrada + saída)', () => {
    const onDone = vi.fn()
    const { container } = render(<ImpostorFlash show={true} onDone={onDone} />)
    const banner = container.firstElementChild as HTMLElement

    // jsdom não implementa `AnimationEvent`, então o react-dom faz fallback
    // pro nome de evento com prefixo `webkit` (ver getVendorPrefixedEventName
    // em react-dom-client) — sem isso o onAnimationEnd nunca dispara em teste.
    const dispatchAnimationEnd = () => fireEvent(banner, new Event('webkitAnimationEnd', { bubbles: true }))

    dispatchAnimationEnd()
    expect(onDone).not.toHaveBeenCalled()

    dispatchAnimationEnd()
    expect(onDone).toHaveBeenCalledTimes(1)
  })
})
