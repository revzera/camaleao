// Lista o conteúdo que precisa ser conferido de novo. Uso: pnpm conteudo [AAAA-MM-DD]
// A data opcional mostra o que vai vencer até aquele dia. Prazos em lib/game/content/library/validade.ts.
import { venceEm, PISTAS_COM_VALIDADE } from '../lib/game/content/library/validade.ts'
import { top10Library } from '../lib/game/content/library/top10.ts'
import { quemSabeMaisLibrary } from '../lib/game/content/library/quem-sabe-mais.ts'

const ate = process.argv[2] ?? new Date().toISOString().slice(0, 10)
if (!/^\d{4}-\d{2}-\d{2}$/.test(ate)) throw new Error('Data no formato AAAA-MM-DD')

const modos = {
  'Top 10': top10Library.map((l) => ({ ...l, texto: l.title })),
  'Quem Sabe Mais?': quemSabeMaisLibrary.map((q) => ({ ...q, texto: `${q.question} (${q.answer}${q.unit ? ` ${q.unit}` : ''})` })),
  Pistas: Object.entries(PISTAS_COM_VALIDADE).map(([id, c]) => ({ ...c, id, texto: c.porque })),
}

for (const [modo, itens] of Object.entries(modos)) {
  const revisar = itens.filter((i) => i.validade !== 'nunca')
  const fixos = itens.length - revisar.length
  const vencidos = revisar
    .map((i) => ({ ...i, limite: venceEm(i.validade, i.verifiedAt) }))
    .filter((i) => i.limite <= ate)
    .sort((a, b) => a.limite.localeCompare(b.limite))
  console.log(`\n${modo}: ${vencidos.length} para conferir até ${ate} (${revisar.length} têm prazo${fixos ? `, ${fixos} nunca vencem` : ''})`)
  for (const i of vencidos) console.log(`  ${i.limite}  ${i.validade.padEnd(10)}  ${i.id}  ${i.texto}`)
}
