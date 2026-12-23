import { describe, it, expect } from 'vitest'
import { hiddenNameLibrary, hiddenNameSetId } from './hidden-name'

describe('hiddenNameSetId', () => {
  it('não tem ids duplicados na biblioteca inteira', () => {
    const ids = hiddenNameLibrary.map(hiddenNameSetId)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('é estável (mesmo set sempre gera o mesmo id)', () => {
    const set = hiddenNameLibrary[0]
    expect(hiddenNameSetId(set)).toBe(hiddenNameSetId(set))
  })
})
