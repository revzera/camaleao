import { describe, expect, it } from 'vitest'
import { modesMeta } from '../../modes/meta'
import { top10Categories, top10Library } from './top10'

describe('listas do Top 10', () => {
  it('o lobby oferece exatamente os temas que têm lista', () => {
    const offered = modesMeta.find((m) => m.id === 'top10-duvido')!.categories!.map((c) => c.value).filter(Boolean)
    expect([...offered].sort()).toEqual([...top10Categories].sort())
  })

  it.each(top10Library.map((l) => [l.title, l] as const))('%s: 10 itens, todos com valor e fonte', (_title, list) => {
    expect(list.items).toHaveLength(10)
    expect(new Set(list.items.map((i) => i.name)).size).toBe(10)
    expect(list.items.filter((i) => !i.value)).toEqual([])
    expect(list.valueLabel).toBeTruthy()
    expect(list.source).toMatch(/^https:\/\//)
  })
})
