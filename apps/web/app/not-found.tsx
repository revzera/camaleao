import Link from 'next/link'
import { Avatar } from '@/components/ui/avatar'

export default function NotFound() {
  return (
    <main style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24, textAlign: 'center' }}>
      <Avatar nick="perdido" face="sherlock-holmes" color="#F4B53F" size={132} tilt={-5} />
      <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 38, letterSpacing: '-0.03em', lineHeight: 1.05 }}>
        Sala não encontrada
      </h1>
      <p style={{ margin: 0, maxWidth: 290, fontSize: 16, fontWeight: 600, lineHeight: 1.4, color: 'var(--color-ink-soft)' }}>
        Confere o código com quem te chamou. As letras O e I e os números 0 e 1 nunca aparecem nele.
      </p>
      <Link href="/" className="cml-btn cml-btn--accent" style={{ marginTop: 10, textDecoration: 'none' }}>
        Digitar o código de novo
      </Link>
    </main>
  )
}
