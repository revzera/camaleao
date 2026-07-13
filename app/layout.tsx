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
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${bricolage.variable} ${hanken.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-paper">
        {children}
        <PullToRefresh />
        <InstallPrompt />
      </body>
    </html>
  )
}
