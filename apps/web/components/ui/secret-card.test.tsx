// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SecretCard } from './secret-card'

describe('SecretCard — sessão local (presencial)', () => {
  it('começa escondido, e um clique revela o segredo', async () => {
    render(<SecretCard role="civilian" modeId="word-hint" secret={{ word: 'Batcaverna', label: 'Lugar' }} />)
    expect(screen.getByText('Toque para ver seu card')).toBeInTheDocument()
    expect(screen.queryByText('Batcaverna')).not.toBeInTheDocument()

    await userEvent.click(screen.getByText('Toque para ver seu card'))
    expect(screen.getByText('Batcaverna')).toBeInTheDocument()
  })

  it('o botão de olho também alterna revelado/escondido', async () => {
    render(<SecretCard role="civilian" modeId="word-hint" secret={{ word: 'Batcaverna' }} />)
    await userEvent.click(screen.getByRole('button', { name: 'Revelar card' }))
    expect(screen.getByText('Batcaverna')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Ocultar card' }))
    expect(screen.queryByText('Batcaverna')).not.toBeInTheDocument()
  })
})

describe('SecretCard — sessão online', () => {
  it('já começa revelado (cada um está sozinho na própria tela)', () => {
    render(<SecretCard role="civilian" modeId="word-hint" secret={{ word: 'Torre Eiffel' }} sessionMode="online" />)
    expect(screen.getByText('Torre Eiffel')).toBeInTheDocument()
  })
})

describe('SecretCard — word-hint', () => {
  it('civil vê a palavra', () => {
    render(<SecretCard role="civilian" modeId="word-hint" secret={{ word: 'Praia', label: 'Lugar' }} sessionMode="online" />)
    expect(screen.getByText('Lugar')).toBeInTheDocument()
    expect(screen.getByText('Praia')).toBeInTheDocument()
    expect(screen.queryByText('Você é o impostor')).not.toBeInTheDocument()
  })

  it('impostor vê só a dica, nunca a palavra', () => {
    render(<SecretCard role="impostor" modeId="word-hint" secret={{ hint: 'onde a areia encontra o mar' }} sessionMode="online" />)
    expect(screen.getByText('Sua dica')).toBeInTheDocument()
    expect(screen.getByText('onde a areia encontra o mar')).toBeInTheDocument()
    expect(screen.getByText('Você é o impostor')).toBeInTheDocument()
  })
})

// Regra crítica do modo: o impostor de hidden-name NÃO SABE que é o
// impostor — o card dele tem que ser idêntico ao de um civil (ver §11 do
// CLAUDE.md, "o impostor não sabe que é o impostor").
describe('SecretCard — hidden-name (impostor disfarçado)', () => {
  it('impostor nunca vê "Você é o impostor" nem a dica — vê um nome, igual ao civil', () => {
    render(<SecretCard role="impostor" modeId="hidden-name" secret={{ name: 'Lebron James' }} sessionMode="online" />)
    expect(screen.getByText('Seu nome')).toBeInTheDocument()
    expect(screen.getByText('Lebron James')).toBeInTheDocument()
    expect(screen.queryByText('Você é o impostor')).not.toBeInTheDocument()
    expect(screen.queryByText('Sua dica')).not.toBeInTheDocument()
  })

  it('civil também vê "Seu nome" — layout idêntico ao do impostor', () => {
    render(<SecretCard role="civilian" modeId="hidden-name" secret={{ name: 'Lebron James' }} sessionMode="online" />)
    expect(screen.getByText('Seu nome')).toBeInTheDocument()
    expect(screen.getByText('Lebron James')).toBeInTheDocument()
  })
})
