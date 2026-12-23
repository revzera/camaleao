import { X, TriangleAlert } from 'lucide-react'

/** Aviso de que algo não foi enviado. Fica até a pessoa fechar ou tentar de novo,
 *  no topo: embaixo ele cobria o botão principal da tela. */
export function ActionError({ message, onClose }: { message: string | null; onClose: () => void }) {
  if (!message) return null
  return (
    <div
      role="alert"
      style={{
        position: 'fixed', zIndex: 70, left: '50%', transform: 'translateX(-50%)',
        top: 'calc(74px + env(safe-area-inset-top))', width: 'min(92vw, 420px)',
        display: 'flex', alignItems: 'center', gap: 10, padding: '6px 6px 6px 14px',
        background: '#FFFFFF', color: '#141414', borderRadius: 20,
        boxShadow: '0 10px 26px rgb(0 0 0 / 0.35)', fontWeight: 700, fontSize: 15, lineHeight: 1.3,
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
