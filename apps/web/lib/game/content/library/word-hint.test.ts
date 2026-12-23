import { describe, it, expect } from 'vitest'
import { wordHintLibrary, wordHintEntryId } from './word-hint'

describe('wordHintEntryId', () => {
  it('não tem ids duplicados na biblioteca inteira', () => {
    const ids = wordHintLibrary.map(wordHintEntryId)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('é estável (mesma entrada sempre gera o mesmo id)', () => {
    const entry = wordHintLibrary[0]
    expect(wordHintEntryId(entry)).toBe(wordHintEntryId(entry))
  })
})
