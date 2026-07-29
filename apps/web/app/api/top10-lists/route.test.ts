import { describe, it, expect } from 'vitest'
import { GET } from './route'

describe('GET /api/top10-lists', () => {
  it('retorna resumos das listas sem os itens secretos', async () => {
    const res = await GET()
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(Array.isArray(data)).toBe(true)
    expect(data.length).toBeGreaterThan(0)
    for (const list of data) {
      expect(Object.keys(list).sort()).toEqual(['category', 'id', 'title'])
    }
  })
})
