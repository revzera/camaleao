import { describe, it, expect } from 'vitest'
import { CONTEUDO_FIXO, PISTAS_COM_VALIDADE, venceEm, venceu } from './validade'
import { top10Library } from './top10'
import { quemSabeMaisLibrary } from './quem-sabe-mais'
import { pistasCards } from './pistas'

describe('validade do conteúdo', () => {
  it('soma o prazo na data da última conferência', () => {
    expect(venceEm('mensal', '2026-12-28')).toBe('2027-01-28')
    expect(venceEm('trimestral', '2026-11-30')).toBe('2027-02-28')
    expect(venceEm('anual', '2028-02-29')).toBe('2029-02-28')
    expect(venceEm('nunca', '2020-01-01')).toBeNull()
  })

  it('vence no próprio dia, e nunca antes', () => {
    expect(venceu('mensal', '2026-12-28', '2027-01-27')).toBe(false)
    expect(venceu('mensal', '2026-12-28', '2027-01-28')).toBe(true)
    expect(venceu('nunca', '2000-01-01', '2099-01-01')).toBe(false)
  })

  it('toda lista e toda pergunta tem data de conferência', () => {
    for (const item of [...top10Library, ...quemSabeMaisLibrary]) {
      expect(item.verifiedAt, item.id).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
  })

  it('dado que muda tem fonte, senão não dá pra conferir', () => {
    for (const item of [...top10Library, ...quemSabeMaisLibrary]) {
      if (item.validade !== 'nunca') expect(item.source, item.id).toMatch(/^https?:\/\//)
    }
  })

  it('pergunta que fala de agora tem prazo', () => {
    const agora = /\b(atual(?! Brasil)|atualmente|hoje em dia|até o momento)\b/i
    const esquecidas = quemSabeMaisLibrary.filter((q) => q.validade === 'nunca' && agora.test(q.question)).map((q) => q.id)
    expect(esquecidas).toEqual([])
  })

  it('as exceções do Pistas apontam para cartas que existem', () => {
    const ids = new Set(pistasCards.map((c) => c.id))
    expect(Object.keys(PISTAS_COM_VALIDADE).filter((id) => !ids.has(id))).toEqual([])
    expect(CONTEUDO_FIXO).toContain('pistas')
  })
})
