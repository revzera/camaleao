import { describe, it, expect } from 'vitest'
import { whoKnowsYouLibrary } from './who-knows-you'

describe('whoKnowsYouLibrary', () => {
  it('não tem ids duplicados na biblioteca inteira', () => {
    const ids = whoKnowsYouLibrary.map((q) => q.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
