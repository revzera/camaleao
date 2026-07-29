export type BackgroundVariant = 'halftone-corners' | 'dot-grid'

const STYLES: Record<BackgroundVariant, React.CSSProperties> = {
  'halftone-corners': {
    position: 'absolute', inset: 0, zIndex: -1, pointerEvents: 'none', opacity: 0.5,
    backgroundImage:
      'radial-gradient(circle, var(--color-ink) 1.4px, transparent 1.6px), ' +
      'radial-gradient(circle, var(--color-ink) 1.4px, transparent 1.6px)',
    backgroundSize: '9px 9px, 9px 9px',
    backgroundPosition: '0 0, 4.5px 4.5px',
    WebkitMaskImage:
      'radial-gradient(ellipse 260px 260px at 100% 0%, black 0%, transparent 70%), ' +
      'radial-gradient(ellipse 260px 260px at 0% 100%, black 0%, transparent 70%)',
    maskImage:
      'radial-gradient(ellipse 260px 260px at 100% 0%, black 0%, transparent 70%), ' +
      'radial-gradient(ellipse 260px 260px at 0% 100%, black 0%, transparent 70%)',
  },
  'dot-grid': {
    position: 'absolute', inset: 0, zIndex: -1, pointerEvents: 'none', opacity: 0.35,
    backgroundImage: 'radial-gradient(circle, var(--color-ink-faint) 1px, transparent 1.3px)',
    backgroundSize: '22px 22px',
  },
}

export function CamaleaoBackground({ variant }: { variant: BackgroundVariant }) {
  return <div style={STYLES[variant]} />
}
