import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { normalize } from './fuzzy-match'
import { whoAmICharacters } from './who-am-i'

const PUBLIC = join(process.cwd(), 'public')
const svgs = (dir: string) => readdirSync(join(PUBLIC, dir)).filter((f) => f.endsWith('.svg'))
const local = whoAmICharacters.filter((c) => !c.image.startsWith('https://')).map((c) => c.image)

describe('biblioteca do Quem Sou Eu?', () => {
  it('não repete personagem', () => {
    const names = whoAmICharacters.map((c) => normalize(c.name))
    expect(new Set(names).size).toBe(names.length)
  })

  it('cada desenho nosso está na biblioteca uma vez, e cada caminho local existe', () => {
    expect([...local].sort()).toEqual(svgs('personagens').map((f) => `/personagens/${f}`).sort())
  })

  it('todo personagem desenhado tem a versão peça', () => {
    expect(svgs('personagens/peca')).toEqual(svgs('personagens'))
  })

  it.each([...svgs('personagens').map((f) => `personagens/${f}`), ...svgs('personagens/peca').map((f) => `personagens/peca/${f}`)])(
    '%s é leve e não traz nada de fora',
    (file) => {
      const svg = readFileSync(join(PUBLIC, file), 'utf8')
      expect(Buffer.byteLength(svg)).toBeLessThan(12 * 1024)
      expect(svg).not.toMatch(/<script|<foreignObject|<image|<style|<text|\son\w+=|javascript:|href=|@import/i)
      expect(svg.replace('xmlns="http://www.w3.org/2000/svg"', '')).not.toMatch(/https?:|url\((?!#)/i)
      const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
      expect(new Set(ids).size).toBe(ids.length)
      // A peça tem fundo transparente e a base sempre no mesmo lugar: o anel
      // com a cor da pessoa é desenhado por fora, contando com essas medidas.
      const peca = file.includes('/peca/')
      expect(svg).toContain('viewBox="0 0 200 224"')
      expect(svg).toContain('<ellipse cx="100" cy="182" rx="62" ry="14"')
      expect(svg.includes('data-parte="fundo"')).toBe(!peca)
      expect(svg.match(/--peca-base/g) ?? []).toHaveLength(peca ? 1 : 0)
    },
  )
})
