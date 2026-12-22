// Sincroniza os ícones oficiais (Camaleão Design System/assets/app-icons) pro
// app e reconstrói o favicon.ico multi-resolução. Rode de novo se o design
// atualizar essas artes.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import toIco from 'to-ico'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')
const src = path.join(root, 'Camaleão Design System/assets/app-icons')

async function main() {
  if (!fs.existsSync(src)) {
    console.error('Pasta de assets não encontrada:', src)
    process.exit(1)
  }

  fs.copyFileSync(path.join(src, 'icon-192.png'), path.join(root, 'public/icons/icon-192.png'))
  fs.copyFileSync(path.join(src, 'icon-512.png'), path.join(root, 'public/icons/icon-512.png'))
  fs.copyFileSync(path.join(src, 'icon-maskable-512.png'), path.join(root, 'public/icons/icon-512-maskable.png'))
  fs.copyFileSync(path.join(src, 'apple-touch-icon.png'), path.join(root, 'public/apple-touch-icon.png'))
  fs.copyFileSync(path.join(src, 'icon-512.png'), path.join(root, 'app/icon.png'))

  const icoBuffers = [
    fs.readFileSync(path.join(src, 'favicon-16.png')),
    fs.readFileSync(path.join(src, 'favicon-32.png')),
    fs.readFileSync(path.join(src, 'icon-48.png')),
  ]
  const icoBuffer = await toIco(icoBuffers)
  fs.writeFileSync(path.join(root, 'app/favicon.ico'), icoBuffer)

  console.log('Ícones sincronizados a partir do Design System.')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
