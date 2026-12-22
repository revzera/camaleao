'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Download, Share, X } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const DISMISS_KEY = 'camaleao:pwa-install-dismissed'
const SHOW_DELAY_MS = 2500

function isStandalone(): boolean {
  const navStandalone = (window.navigator as unknown as { standalone?: boolean }).standalone
  return window.matchMedia?.('(display-mode: standalone)').matches || navStandalone === true
}

function isIOSSafari(): boolean {
  const ua = navigator.userAgent
  return /iPad|iPhone|iPod/.test(ua) && !(window as unknown as { MSStream?: unknown }).MSStream
}

/**
 * Banner de sugestão de instalação do PWA — aparece uma vez, no primeiro
 * acesso, depois de um pequeno delay. Se a pessoa dispensar, nunca mais
 * aparece (localStorage). No iOS Safari não existe prompt automático, então
 * mostramos o passo a passo manual (Compartilhar → Adicionar à Tela de Início).
 */
export function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [platform, setPlatform] = useState<'android' | 'ios' | null>(null)
  const [visible, setVisible] = useState(false)
  // Na sala cobriria o botão principal.
  const inRoom = usePathname()?.startsWith('/room') ?? false

  useEffect(() => {
    let dismissed = false
    try {
      dismissed = localStorage.getItem(DISMISS_KEY) === '1'
    } catch { /* localStorage indisponível */ }
    if (dismissed || isStandalone()) return

    let showTimer: ReturnType<typeof setTimeout> | null = null
    const scheduleShow = () => {
      if (showTimer) return
      showTimer = setTimeout(() => setVisible(true), SHOW_DELAY_MS)
    }

    function onBeforeInstallPrompt(e: Event) {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      setPlatform('android')
      scheduleShow()
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt)

    let iosTimer: ReturnType<typeof setTimeout> | null = null
    if (isIOSSafari()) {
      iosTimer = setTimeout(() => {
        setPlatform('ios')
        scheduleShow()
      }, 0)
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt)
      if (showTimer) clearTimeout(showTimer)
      if (iosTimer) clearTimeout(iosTimer)
    }
  }, [])

  function dismiss() {
    setVisible(false)
    try {
      localStorage.setItem(DISMISS_KEY, '1')
    } catch { /* ignora */ }
  }

  async function handleInstall() {
    if (!deferredPrompt) return
    await deferredPrompt.prompt()
    await deferredPrompt.userChoice
    dismiss()
  }

  if (!visible || !platform || inRoom) return null

  return (
    <div style={{ position: 'fixed', left: 12, right: 12, bottom: 'calc(12px + env(safe-area-inset-bottom))', zIndex: 80, maxWidth: 420, margin: '0 auto' }}>
      <div
        style={{
          display: 'flex', alignItems: 'center', gap: 12,
          background: 'var(--color-ink)', border: '2.5px solid var(--color-ink)', borderRadius: 16,
          boxShadow: 'var(--shadow-hard-lg)', padding: '14px 16px',
          animation: 'reveal-pop 0.35s cubic-bezier(0.2,0,0.1,1)',
        }}
      >
        <span
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: 40, height: 40, borderRadius: 12, flexShrink: 0,
            background: 'var(--color-marigold)', border: '2px solid var(--color-paper)',
          }}
        >
          {platform === 'ios' ? <Share size={18} color="#211B14" /> : <Download size={18} color="#211B14" />}
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14.5, color: 'var(--color-paper)' }}>
            Instale o Camaleão
          </p>
          <p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--color-paper)', fontWeight: 500, lineHeight: 1.35 }}>
            {platform === 'ios'
              ? 'Toque em Compartilhar e depois em "Adicionar à Tela de Início".'
              : 'Acesso rápido, direto da tela inicial do celular.'}
          </p>
        </div>
        {platform === 'android' && (
          <Button variant="gold" size="sm" onClick={handleInstall}>Instalar</Button>
        )}
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dispensar"
          style={{ background: 'none', border: 'none', cursor: 'pointer', width: 44, height: 44, padding: 0, color: 'var(--color-paper)', opacity: 0.6, flexShrink: 0 }}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  )
}
