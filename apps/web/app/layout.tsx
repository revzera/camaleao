import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, Hanken_Grotesk } from 'next/font/google'
import './globals.css'
import { InstallPrompt } from '@/components/pwa/install-prompt'
import { PullToRefresh } from '@/components/pwa/pull-to-refresh'

const bricolage = Bricolage_Grotesque({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-bricolage',
  display: 'swap',
})

const hanken = Hanken_Grotesk({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-hanken',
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
    statusBarStyle: 'default',
    title: 'Camaleão',
  },
}

export const viewport: Viewport = {
  themeColor: '#F6EDDC',
  width: 'device-width',
  initialScale: 1,
  // Ocupa a tela toda no iPhone; as barras compensam com env(safe-area-inset-*).
  viewportFit: 'cover',
}

// Roda ANTES da hidratação (bloqueante, no <head>) pra não piscar claro. O
// padrão do jogo é o CLARO; escuro só pra quem escolheu (theme-toggle.tsx).
const themeInitScript = `
(function () {
  try {
    var stored = localStorage.getItem('cml-theme');
    var theme = stored === 'dark' || stored === 'night' ? stored : 'light';
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {}
})();
`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" data-theme="light" className={`${bricolage.variable} ${hanken.variable} h-full`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-paper">
        {children}
        <PullToRefresh />
        <InstallPrompt />
      </body>
    </html>
  )
}
