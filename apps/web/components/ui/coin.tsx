interface CoinProps {
  size?: number
}

export function Coin({ size = 18 }: CoinProps) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        borderRadius: 9999,
        background: 'var(--color-marigold)',
        border: '2px solid var(--color-ink)',
        boxShadow: 'inset 0 0 0 2px var(--color-paper)',
        boxSizing: 'border-box',
        flexShrink: 0,
      }}
    />
  )
}

interface CoinsProps {
  value: number
  size?: number
  big?: boolean
}

export function Coins({ value, size = 18, big = false }: CoinsProps) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <Coin size={size} />
      <span
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: big ? size * 1.15 : size * 0.9,
          color: 'var(--color-ink)',
          lineHeight: 1,
        }}
      >
        {value}
      </span>
    </span>
  )
}
