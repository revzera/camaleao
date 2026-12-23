import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { PLAYER_FACES, defaultFace, faceUrl } from './player-faces'

describe('galeria de rostos', () => {
  it('cada rosto da lista tem um arquivo, sem script nem link de fora', () => {
    for (const face of PLAYER_FACES) {
      const file = join(process.cwd(), 'public', faceUrl(face))
      expect(existsSync(file), face).toBe(true)
      expect(readFileSync(file, 'utf8')).not.toMatch(/<script|href="http/)
    }
  })

  it('quem não escolheu recebe sempre o mesmo pelo nome', () => {
    expect(defaultFace(' Léo ')).toBe(defaultFace('léo'))
    expect(PLAYER_FACES).toContain(defaultFace(''))
  })
})
