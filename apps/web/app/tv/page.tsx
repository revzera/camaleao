import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { getTvRoomId, loadTvState } from '@/lib/game/tv'
import { siteUrlOf } from '@/lib/game/site-url'
import { TvApp } from '@/components/tv/tv-app'

export const metadata: Metadata = { title: 'Camaleão na TV' }

// Roda antes de tudo e em navegador velho: nada de sintaxe nova aqui. O app usa
// cores e seletores que chegaram no Chrome 111 (2023); sem eles, a tela quebra.
// Quem não passa vai pra TV simples, que é só HTML montado no servidor.
const OLD_TV = `(function(){try{var c=window.CSS&&CSS.supports;if(c&&CSS.supports('color','color-mix(in oklab,red,blue)')&&CSS.supports('selector(:has(a))'))return}catch(e){}
location.replace('/tv/simples')})()`

export default async function TvPage() {
  const roomId = await getTvRoomId()
  const initial = roomId ? await loadTvState(roomId) : null
  const siteUrl = siteUrlOf((await headers()).get('host'))
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: OLD_TV }} />
      <TvApp initial={initial} siteUrl={siteUrl} />
    </>
  )
}
