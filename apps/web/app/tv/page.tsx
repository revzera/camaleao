import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { getTvRoomId, loadTvState } from '@/lib/game/tv'
import { TvApp } from '@/components/tv/tv-app'

export const metadata: Metadata = { title: 'Camaleão na TV' }

// Roda antes de tudo e em navegador velho: nada de sintaxe nova aqui. O app usa
// cores e seletores que chegaram no Chrome 111 (2023); sem eles, a tela quebra.
const OLD_TV = `(function(){try{var c=window.CSS&&CSS.supports;if(c&&CSS.supports('color','color-mix(in oklab,red,blue)')&&CSS.supports('selector(:has(a))'))return}catch(e){}
var a=document.getElementById('tv-antiga'),b=document.getElementById('tv-app');if(a)a.style.display='block';if(b)b.style.display='none'})()`

export default async function TvPage() {
  const roomId = await getTvRoomId()
  const initial = roomId ? await loadTvState(roomId) : null
  const host = (await headers()).get('host') ?? 'localhost:8000'
  const siteUrl = process.env.NEXT_PUBLIC_APP_URL ?? `${/^(localhost|127\.)/.test(host) ? 'http' : 'https'}://${host}`
  return (
    <>
      <div id="tv-app"><TvApp initial={initial} siteUrl={siteUrl} /></div>
      <div id="tv-antiga" style={{ display: 'none', position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: '#17795B', color: '#fff', textAlign: 'center', fontFamily: 'Arial, sans-serif' }}>
        <div style={{ padding: '12% 10%' }}>
          <h1 style={{ fontSize: 56, margin: '0 0 24px' }}>Esta TV é antiga demais pro Camaleão</h1>
          <p style={{ fontSize: 32, lineHeight: 1.4, margin: 0 }}>Ligue um notebook por cabo HDMI, ou espelhe o Chrome pela TV, e abra o Camaleão por lá.</p>
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: OLD_TV }} />
    </>
  )
}
