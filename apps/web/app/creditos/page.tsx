import type { Metadata } from 'next'
import Link from 'next/link'
import { Table } from '@/components/ui/table'
import { whoAmICharacters } from '@/lib/game/content/library/who-am-i'
import { commonsFile, PHOTO_CREDITS } from '@/lib/game/content/library/who-am-i-credits'

export const metadata: Metadata = { title: 'Créditos das fotos' }

export default function CreditsPage() {
  const photos = new Map<string, string[]>()
  for (const { name, image } of whoAmICharacters) {
    const file = commonsFile(image)
    if (file) photos.set(file, [...(photos.get(file) ?? []), name])
  }
  const rows = [...photos].sort(([, a], [, b]) => a[0].localeCompare(b[0], 'pt-BR'))
  return (
    <Table as="main" className="credits">
      <Link href="/" className="cml-btn">Voltar</Link>
      <h1>Créditos das fotos</h1>
      <p>As fotos do Quem Sou Eu? vêm da Wikimedia Commons. Obrigado a quem fotografou e liberou o uso. Elas aparecem recortadas no jogo.</p>
      <ul>
        {rows.map(([file, names]) => {
          const [author, license, url] = PHOTO_CREDITS[file] ?? ['Autor não informado', '', '']
          return (
            <li key={file}>
              <a href={`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(' ', '_'))}`} rel="noreferrer">{names.join(', ')}</a>
              <span>{author}</span>
              {url ? <a href={url} rel="license noreferrer">{license}</a> : <span>{license === 'Public domain' ? 'Domínio público' : license}</span>}
            </li>
          )
        })}
      </ul>
    </Table>
  )
}
