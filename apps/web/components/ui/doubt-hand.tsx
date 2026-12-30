/** Mão aberta de "pare", do botão Duvido!. */
export function DoubtHand({ size = 30 }: { size?: number }) {
  return (
    <svg className="doubt-hand" width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      <path
        d="M14 27V12.5a3.2 3.2 0 0 1 6.4 0V8a3.2 3.2 0 0 1 6.4 0v3a3.2 3.2 0 0 1 6.4 0v5a3.2 3.2 0 0 1 6.3 0v15.500C39.5 40 34 45 26.5 45c-6 0-9.5-2.5-12.5-7.500L7.2 28.800a3.3 3.3 0 0 1 5.3-3.900L14 27z"
        fill="#FFD02B" stroke="#141414" strokeWidth="3" strokeLinejoin="round"
      />
      <path d="M20.4 12.500V23M26.8 11V23M33.2 16v7.5" fill="none" stroke="#141414" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  )
}
