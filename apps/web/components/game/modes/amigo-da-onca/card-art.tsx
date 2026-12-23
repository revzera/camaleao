import { useId } from 'react'

// Desenhos da carta, em traço dourado sobre preto. As cores são fixas: a carta
// é a mesma nos temas claro e escuro.
const INK = '#211B14'
const GOLD = '#E9B44C'

export function OncaFace() {
  return (
    <svg className="onca-face" viewBox="0 0 200 200" aria-hidden>
      
      <g stroke={GOLD} strokeWidth="5" strokeLinejoin="round">
      <path d="M34 78C16 52 26 22 50 22C66 22 78 34 82 46Z" fill={INK}/>
      <path d="M166 78C184 52 174 22 150 22C134 22 122 34 118 46Z" fill={INK}/>
      <path d="M40 60C34 46 40 35 51 35C59 35 65 41 67 47Z" fill={GOLD} stroke="none"/>
      <path d="M160 60C166 46 160 35 149 35C141 35 135 41 133 47Z" fill={GOLD} stroke="none"/>
      <path d="M100 36C146 36 178 64 178 106C178 128 168 144 154 156C140 176 122 186 100 186C78 186 60 176 46 156C32 144 22 128 22 106C22 64 54 36 100 36Z" fill={INK}/>
      </g>
      <g transform="translate(100 56) rotate(0) scale(0.75)">
      <circle r="6" fill={INK}/>
      <path d="M-10 -3A10.5 10.5 0 0 1 1 -10.500M6 -8.500A10.5 10.5 0 0 1 9 5.500M4 9.700A10.5 10.500 0 0 1 -9.500 4.500" fill="none" stroke={GOLD} strokeWidth="5" strokeLinecap="round"/>
      </g>
      <g transform="translate(72 62) rotate(40) scale(0.62)">
      <circle r="6" fill={INK}/>
      <path d="M-10 -3A10.5 10.5 0 0 1 1 -10.500M6 -8.500A10.5 10.5 0 0 1 9 5.500M4 9.700A10.5 10.500 0 0 1 -9.500 4.500" fill="none" stroke={GOLD} strokeWidth="5" strokeLinecap="round"/>
      </g>
      <g transform="translate(128 62) rotate(-60) scale(0.62)">
      <circle r="6" fill={INK}/>
      <path d="M-10 -3A10.5 10.5 0 0 1 1 -10.500M6 -8.500A10.5 10.5 0 0 1 9 5.500M4 9.700A10.5 10.500 0 0 1 -9.500 4.500" fill="none" stroke={GOLD} strokeWidth="5" strokeLinecap="round"/>
      </g>
      <g transform="translate(42 100) rotate(20) scale(0.6)">
      <circle r="6" fill={INK}/>
      <path d="M-10 -3A10.5 10.5 0 0 1 1 -10.500M6 -8.500A10.5 10.5 0 0 1 9 5.500M4 9.700A10.5 10.500 0 0 1 -9.500 4.500" fill="none" stroke={GOLD} strokeWidth="5" strokeLinecap="round"/>
      </g>
      <g transform="translate(158 100) rotate(90) scale(0.6)">
      <circle r="6" fill={INK}/>
      <path d="M-10 -3A10.5 10.5 0 0 1 1 -10.500M6 -8.500A10.5 10.5 0 0 1 9 5.500M4 9.700A10.5 10.500 0 0 1 -9.500 4.500" fill="none" stroke={GOLD} strokeWidth="5" strokeLinecap="round"/>
      </g>
      <g transform="translate(44 130) rotate(70) scale(0.62)">
      <circle r="6" fill={INK}/>
      <path d="M-10 -3A10.5 10.5 0 0 1 1 -10.500M6 -8.500A10.5 10.5 0 0 1 9 5.500M4 9.700A10.5 10.500 0 0 1 -9.500 4.500" fill="none" stroke={GOLD} strokeWidth="5" strokeLinecap="round"/>
      </g>
      <g transform="translate(156 130) rotate(10) scale(0.62)">
      <circle r="6" fill={INK}/>
      <path d="M-10 -3A10.5 10.5 0 0 1 1 -10.500M6 -8.500A10.5 10.5 0 0 1 9 5.500M4 9.700A10.5 10.500 0 0 1 -9.500 4.500" fill="none" stroke={GOLD} strokeWidth="5" strokeLinecap="round"/>
      </g>
      <g fill={GOLD}>
      <ellipse cx="86" cy="74" rx="4" ry="6"/>
      <ellipse cx="114" cy="74" rx="4" ry="6"/>
      <ellipse cx="58" cy="80" rx="4" ry="5"/>
      <ellipse cx="142" cy="80" rx="4" ry="5"/>
      </g>
      <path d="M100 122C112 114 142 122 142 146C142 160 126 164 118 160C116 174 108 178 100 178C92 178 84 174 82 160C74 164 58 160 58 146C58 122 88 114 100 122Z" fill={INK} stroke={GOLD} strokeWidth="4"/>
      <g stroke={GOLD} strokeWidth="4.500" strokeLinejoin="round">
      <path d="M52 98C60 88 78 90 87 106C76 113 60 112 52 98Z" fill={GOLD}/>
      <path d="M148 98C140 88 122 90 113 106C124 113 140 112 148 98Z" fill={GOLD}/>
      </g>
      <ellipse cx="72" cy="101" rx="4.500" ry="7" fill={INK}/>
      <ellipse cx="131" cy="101" rx="4.500" ry="7" fill={INK}/>
      <path d="M48 90C58 80 76 82 89 98" fill="none" stroke={GOLD} strokeWidth="8" strokeLinecap="round"/>
      <path d="M152 84C142 76 124 80 112 96" fill="none" stroke={GOLD} strokeWidth="8" strokeLinecap="round"/>
      <path d="M85 116C92 111 108 111 115 116C114 126 106 132 100 134C94 132 86 126 85 116Z" fill={GOLD} stroke={GOLD} strokeWidth="4" strokeLinejoin="round"/>
      <path d="M100 134V145M100 145C94 154 80 156 70 148M100 145C108 156 126 154 134 138" fill="none" stroke={GOLD} strokeWidth="4.500" strokeLinecap="round"/>
      <path d="M115 151L119 162L124 148Z" fill={GOLD} stroke={GOLD} strokeWidth="3" strokeLinejoin="round"/>
      <g fill={GOLD}>
      <circle cx="74" cy="136" r="2.300"/>
      <circle cx="82" cy="142" r="2.300"/>
      <circle cx="72" cy="144" r="2.300"/>
      <circle cx="122" cy="132" r="2.300"/>
      <circle cx="118" cy="141" r="2.300"/>
      </g>
    </svg>
  )
}

/** Verso: estampa de rosetas. */
export function OncaRosettes() {
  const id = useId()
  return (
    <svg className="onca-rosettes" viewBox="0 0 280 402" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <pattern id={id} width="62" height="58" patternUnits="userSpaceOnUse" patternTransform="rotate(8) scale(0.95)">
          <g transform="translate(16 15) rotate(10) scale(0.95)">
          <circle r="6" fill={INK}/>
          <path d="M-10 -3A10.5 10.5 0 0 1 1 -10.500M6 -8.500A10.5 10.5 0 0 1 9 5.500M4 9.700A10.5 10.500 0 0 1 -9.500 4.500" fill="none" stroke={GOLD} strokeWidth="5" strokeLinecap="round"/>
          </g>
          <g transform="translate(47 20) rotate(80) scale(0.7)">
          <circle r="6" fill={INK}/>
          <path d="M-10 -3A10.5 10.5 0 0 1 1 -10.500M6 -8.500A10.5 10.5 0 0 1 9 5.500M4 9.700A10.5 10.500 0 0 1 -9.500 4.500" fill="none" stroke={GOLD} strokeWidth="5" strokeLinecap="round"/>
          </g>
          <g transform="translate(30 42) rotate(150) scale(0.8)">
          <circle r="6" fill={INK}/>
          <path d="M-10 -3A10.5 10.5 0 0 1 1 -10.500M6 -8.500A10.5 10.5 0 0 1 9 5.500M4 9.700A10.5 10.500 0 0 1 -9.500 4.500" fill="none" stroke={GOLD} strokeWidth="5" strokeLinecap="round"/>
          </g>
          <g transform="translate(58 48) rotate(40) scale(0.55)">
          <circle r="6" fill={INK}/>
          <path d="M-10 -3A10.5 10.5 0 0 1 1 -10.500M6 -8.500A10.5 10.5 0 0 1 9 5.500M4 9.700A10.5 10.500 0 0 1 -9.500 4.500" fill="none" stroke={GOLD} strokeWidth="5" strokeLinecap="round"/>
          </g>
          <ellipse cx="4" cy="40" rx="3.5" ry="5" fill={GOLD}/>
          <ellipse cx="32" cy="5" rx="4" ry="2.5" fill={GOLD}/>
        </pattern>
      </defs>
      <rect width="280" height="402" fill={`url(#${id})`} />
    </svg>
  )
}
