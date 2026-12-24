// Desenha o Casarão com 30, 50 e 70 casas e anota onde fica cada uma.
//   npm pack three@0.170.0 e descompacte numa pasta qualquer
//   node scripts/casarao/gerar.mjs <pasta do three> [executável do Chromium]
// Sai em public/boards/*.webp e components/game/modes/pistas/casarao.json.
import { chromium } from '@playwright/test'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const [, , three, executablePath] = process.argv
if (!three) throw new Error('Diga a pasta do three.')
const here = dirname(fileURLToPath(import.meta.url))
const web = join(here, '../..')
const WIDTH = 1700
const PASSES = 60

const browser = await chromium.launch({ executablePath, args: ['--ignore-gpu-blocklist', '--enable-gpu'] })
mkdirSync(join(web, 'public/boards'), { recursive: true })
const out = { boards: {} }
for (const goal of [30, 50, 70]) {
  const page = await browser.newPage()
  page.on('pageerror', (e) => { throw e })
  await page.route('http://casa.test/**', (route) => {
    const { pathname } = new URL(route.request().url())
    if (pathname === '/') {
      return route.fulfill({ contentType: 'text/html', body: '<script type="importmap">{"imports":{"three":"/build/three.module.js"}}</script><script type="module">import { bake } from "/cena.js"; window.bake = bake</script>' })
    }
    const file = pathname === '/cena.js' ? join(here, 'cena.js') : join(three, pathname)
    return route.fulfill({ contentType: 'text/javascript', body: readFileSync(file) })
  })
  // O endereço do módulo não leva a query, mas `location.search` da página leva.
  await page.goto(`http://casa.test/?casas=${goal}`)
  await page.waitForFunction(() => window.bake)
  const { img, w, h, unit, sp, room, lamps, fire, chim, yard } = await page.evaluate(([a, b]) => window.bake(a, b), [WIDTH, PASSES])
  writeFileSync(join(web, `public/boards/casarao-${goal}.webp`), Buffer.from(img.split(',')[1], 'base64'))
  Object.assign(out, { ratio: h / w, unit, lamps, fire: fire[0], chimney: chim, yard })
  out.boards[goal] = { houses: sp, rooms: room }
  await page.close()
}
writeFileSync(join(web, 'components/game/modes/pistas/casarao.json'), `${JSON.stringify(out)}\n`)
await browser.close()
