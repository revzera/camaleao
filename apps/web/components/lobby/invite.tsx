'use client'

import { useMemo, useState } from 'react'
import { Check, Copy, QrCode, Share2 } from 'lucide-react'
import qrcode from 'qrcode-generator'
import { Sheet } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'

function QrImage({ value }: { value: string }) {
  const { size, path } = useMemo(() => {
    const qr = qrcode(0, 'M')
    qr.addData(value)
    qr.make()
    const n = qr.getModuleCount()
    let d = ''
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`
    return { size: n, path: d }
  }, [value])
  // Sempre escuro sobre claro, nos dois temas: leitor de QR precisa disso.
  return (
    <svg
      viewBox={`-3 -3 ${size + 6} ${size + 6}`}
      role="img"
      aria-label="QR code do convite"
      style={{ width: 'min(68vw, 260px)', background: '#fff', border: '2.5px solid var(--color-ink)', borderRadius: 18 }}
    >
      <path d={path} fill="#211B14" shapeRendering="crispEdges" />
    </svg>
  )
}

/** Convidar: abre o compartilhar do celular; sem ele, copia. QR pra quem está do lado. */
export function InviteButtons({ url, roomCode }: { url: string; roomCode: string }) {
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
    setTimeout(() => setStatus('idle'), 2500)
  }

  async function invite() {
    if (!navigator.share) {
      setOpen(true)
      return copy()
    }
    try {
      await navigator.share({ title: 'Camaleão', text: `Entra na sala ${roomCode}`, url })
    } catch { /* fechou o compartilhar */ }
  }

  return (
    <>
      <button type="button" className="cml-icon-btn" aria-label="Mostrar QR code" onClick={() => setOpen(true)}>
        <QrCode size={21} />
      </button>
      <button type="button" className="cml-btn cml-btn--gold" style={{ height: 44, padding: '0 14px', fontSize: 15 }} onClick={invite}>
        <Share2 size={17} /> Convidar
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={`Sala ${roomCode}`} maxHeight="88%">
        {open && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, textAlign: 'center' }}>
            <p style={{ margin: 0, fontSize: 15, fontWeight: 600, color: 'var(--color-ink-soft)' }}>
              Aponta a câmera do celular pra entrar
            </p>
            <QrImage value={url} />
            <Button variant="secondary" size="lg" fullWidth onClick={copy}>
              {status === 'copied' ? <Check size={18} /> : <Copy size={18} />}
              {status === 'copied' ? 'Link copiado' : status === 'failed' ? 'Não deu pra copiar' : 'Copiar link'}
            </Button>
          </div>
        )}
      </Sheet>
    </>
  )
}
