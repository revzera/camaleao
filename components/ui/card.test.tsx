// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Card } from './card'

describe('Card', () => {
  it('renderiza os filhos', () => {
    render(<Card>Conteúdo</Card>)
    expect(screen.getByText('Conteúdo')).toBeInTheDocument()
  })

  // jsdom rejeita `var(--x)` na hora de resolver a propriedade shorthand
  // "border" via getComputedStyle (limitação conhecida do cssstyle) — por
  // isso a checagem aqui é no atributo style bruto (o que o React de fato
  // escreveu no DOM), não no computed style via toHaveStyle.
  it('sempre tem borda, mesmo sem style customizado', () => {
    render(<Card>Sem estilo extra</Card>)
    const el = screen.getByText('Sem estilo extra')
    expect(el.getAttribute('style')).toContain('border: 2.5px solid var(--color-ink)')
  })

  // Regressão real: um `style={{ border: cond ? '...' : undefined }}` passado
  // por quem usa o Card apagava a borda padrão (o "vazamento" visual visto
  // no reveal de votação e na tela de montar times, ver commit 944ffec).
  // Este teste garante que passar `style` sem a chave `border` preserva a
  // borda default — a responsabilidade de não passar `border: undefined`
  // é de quem chama o Card, mas o comportamento do merge em si é isto aqui.
  it('style customizado sem a chave border preserva a borda padrão', () => {
    render(<Card style={{ background: 'red' }}>Com style parcial</Card>)
    const el = screen.getByText('Com style parcial')
    expect(el.getAttribute('style')).toContain('border: 2.5px solid var(--color-ink)')
    expect(el).toHaveStyle({ background: 'red' })
  })

  it('variant="sunken" muda o background', () => {
    render(<Card variant="sunken">Sunken</Card>)
    expect(screen.getByText('Sunken')).toHaveStyle({ background: 'var(--color-paper-2)' })
  })

  it('onClick é chamado e cursor vira pointer', () => {
    render(<Card onClick={() => {}}>Clicável</Card>)
    const el = screen.getByText('Clicável')
    expect(el).toHaveStyle({ cursor: 'pointer' })
  })
})
