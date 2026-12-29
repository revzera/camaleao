import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { PLAYER_FACES, defaultFace, faceOf, faceUrl } from './player-faces'

describe('avatares', () => {
  it('cada personagem tem um arquivo, sem script nem link de fora, e não sobra arquivo', () => {
    for (const face of PLAYER_FACES) {
      const file = join(process.cwd(), 'public', faceUrl(face))
      expect(existsSync(file), face).toBe(true)
      expect(readFileSync(file, 'utf8')).not.toMatch(/<script|href="http/)
    }
    expect(readdirSync(join(process.cwd(), 'public/faces'))).toHaveLength(PLAYER_FACES.length)
  })

  it('quem não escolheu recebe sempre o mesmo pelo nome', () => {
    expect(defaultFace(' Léo ')).toBe(defaultFace('léo'))
    expect(PLAYER_FACES).toContain(defaultFace(''))
  })

  it('rosto que saiu da galeria vira o do nome', () => {
    expect(faceOf({ nick: 'Bia', face: 'saci' })).toBe('saci')
    for (const face of ['micah-03', 'toString', '', null]) expect(faceOf({ nick: 'Bia', face })).toBe(defaultFace('Bia'))
  })
})
