import { X, TriangleAlert } from 'lucide-react'

/** Aviso fixo de que algo não foi enviado. Fica até a pessoa fechar ou tentar de novo. */
export function ActionError({ message, onClose }: { message: string | null; onClose: () => void }) {
  if (!message) return null
  return (
    <div
      role="alert"
      style={{
        position: 'fixed', zIndex: 70, left: '50%', transform: 'translateX(-50%)',
        bottom: 'calc(16px + env(safe-area-inset-bottom))', width: 'min(92vw, 420px)',
        display: 'flex', alignItems: 'center', gap: 10, padding: '6px 6px 6px 14px',
        background: '#F4B53F', color: '#141414', border: '2.5px solid #141414', borderRadius: 14,
        boxShadow: '4px 4px 0 var(--color-shadow-ink)', fontWeight: 700, fontSize: 15, lineHeight: 1.3,
      }}
    >
      <TriangleAlert size={18} style={{ flexShrink: 0 }} />
      <span style={{ flex: 1 }}>{message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Fechar aviso"
        style={{ width: 44, height: 44, display: 'grid', placeItems: 'center', background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}
      >
        <X size={18} />
      </button>
    </div>
  )
}
