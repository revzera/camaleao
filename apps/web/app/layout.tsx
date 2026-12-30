import type { Metadata, Viewport } from 'next'
import { Onest } from 'next/font/google'
import './globals.css'
import { InstallPrompt } from '@/components/pwa/install-prompt'
import { PullToRefresh } from '@/components/pwa/pull-to-refresh'

const onest = Onest({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-onest',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Camaleão',
  description: 'Jogo de impostor presencial — crie uma sala e descubra quem é o impostor',
  manifest: '/manifest.json',
  icons: {
    icon: [{ url: '/icon.png', type: 'image/png', sizes: '512x512' }],
    apple: '/apple-touch-icon.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Camaleão',
  },
}

export const viewport: Viewport = {
  themeColor: '#17795B',
  width: 'device-width',
  initialScale: 1,
  // Ocupa a tela toda no iPhone; as barras compensam com env(safe-area-inset-*).
  viewportFit: 'cover',
  // No Android o teclado encolhe a página: barra de baixo e gavetas ficam acima dele.
  interactiveWidget: 'resizes-content',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${onest.variable} h-full`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        {children}
        <PullToRefresh />
        <InstallPrompt />
      </body>
    </html>
  )
}
