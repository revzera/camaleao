import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// Daqui pra frente uma migração só pode ACRESCENTAR: nada que apague, renomeie
// ou quebre a versão que está no ar, já que o banco muda antes do código.
const SINCE = '20261222220000'
const DIR = join(process.cwd(), 'prisma/migrations')
const FORBIDDEN = /\b(DROP|TRUNCATE|DELETE\s+FROM|RENAME|UPDATE\s+"|SET\s+NOT\s+NULL|ALTER\s+COLUMN)\b/i

describe('migrações novas', () => {
  const names = readdirSync(DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name >= SINCE)
    .map((d) => d.name)

  it.each(names)('%s só acrescenta', (name) => {
    const sql = readFileSync(join(DIR, name, 'migration.sql'), 'utf8').replace(/--.*$/gm, '')
    expect(sql).not.toMatch(FORBIDDEN)
  })
})
