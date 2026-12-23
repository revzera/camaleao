import { useId, type ReactNode } from 'react'

// A onça de cada tema, fantasiada conforme o assunto. Tudo em duas cores: o
// traço é a cor do texto da carta (currentColor) e o fundo é --onca-bg, então
// a paleta muda sem tocar no desenho.
const BG = 'var(--onca-bg)'
const LINE = 'currentColor'

function Rosette({ x, y, s, r }: { x: number; y: number; s: number; r: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}
      d="M-10 -3A10.5 10.5 0 0 1 1 -10.5M6 -8.5A10.5 10.5 0 0 1 9 5.5M4 9.7A10.5 10.5 0 0 1 -9.5 4.5"
      fill="none" stroke={LINE} strokeWidth="5"
    />
  )
}

const HEART = 'M0 14C-20 0 -17 -15 -8 -15C-3 -15 0 -11 0 -8C0 -11 3 -15 8 -15C17 -15 20 0 0 14Z'
const STAR = 'M0 -12L3 -3L12 0L3 3L0 12L-3 3L-12 0L-3 -3Z'

const EYES = (
  <>
    <g fill={LINE}>
      <path d="M52 98C60 88 78 90 87 106C76 113 60 112 52 98Z" />
      <path d="M148 98C140 88 122 90 113 106C124 113 140 112 148 98Z" />
    </g>
    <ellipse cx="72" cy="101" rx="4.5" ry="7" fill={BG} />
    <ellipse cx="131" cy="101" rx="4.5" ry="7" fill={BG} />
  </>
)
const BROWS = <path d="M48 90C58 80 76 82 89 98M152 84C142 76 124 80 112 96" fill="none" strokeWidth="8" />
const SMIRK = (
  <>
    <path d="M100 134V145M100 145C94 154 80 156 70 148M100 145C108 156 126 154 134 138" fill="none" strokeWidth="4.5" />
    <path d="M115 151L119 162L124 148Z" fill={LINE} strokeWidth="2" />
  </>
)

/** Cabeça da onça. `eyes` e `mouth` trocam a expressão; `children` vai por cima. */
export function OncaHead({ eyes = EYES, brows = BROWS, mouth = SMIRK, children }: {
  eyes?: ReactNode
  brows?: ReactNode
  mouth?: ReactNode
  children?: ReactNode
}) {
  return (
    <>
      <path d="M34 78C16 52 26 22 50 22C66 22 78 34 82 46ZM166 78C184 52 174 22 150 22C134 22 122 34 118 46Z" fill={BG} />
      <path d="M40 60C34 46 40 35 51 35C59 35 65 41 67 47ZM160 60C166 46 160 35 149 35C141 35 135 41 133 47Z" fill={LINE} stroke="none" />
      <path d="M100 36C146 36 178 64 178 106C178 128 168 144 154 156C140 176 122 186 100 186C78 186 60 176 46 156C32 144 22 128 22 106C22 64 54 36 100 36Z" fill={BG} />
      <Rosette x={100} y={56} s={0.75} r={0} />
      <Rosette x={72} y={62} s={0.62} r={40} />
      <Rosette x={128} y={62} s={0.62} r={-60} />
      <Rosette x={42} y={102} s={0.6} r={20} />
      <Rosette x={158} y={102} s={0.6} r={90} />
      <Rosette x={44} y={132} s={0.62} r={70} />
      <Rosette x={156} y={132} s={0.62} r={10} />
      <g fill={LINE} stroke="none">
        <ellipse cx="86" cy="76" rx="4" ry="6" /><ellipse cx="114" cy="76" rx="4" ry="6" />
      </g>
      <path d="M100 122C112 114 142 122 142 146C142 160 126 164 118 160C116 174 108 178 100 178C92 178 84 174 82 160C74 164 58 160 58 146C58 122 88 114 100 122Z" fill={BG} strokeWidth="4" />
      {eyes}
      {brows}
      <path d="M85 116C92 111 108 111 115 116C114 126 106 132 100 134C94 132 86 126 85 116Z" fill={LINE} />
      {mouth}
      <g fill={LINE} stroke="none">
        <circle cx="74" cy="137" r="2.3" /><circle cx="82" cy="142" r="2.3" /><circle cx="122" cy="133" r="2.3" /><circle cx="118" cy="141" r="2.3" />
      </g>
      {children}
    </>
  )
}

const ART: Record<string, ReactNode> = {
  // Metade do rosto atrás de uma máscara sorridente.
  falsidade: (
    <OncaHead>
      <path d="M100 30C146 26 188 52 186 104C184 150 154 188 100 194Z" fill={LINE} />
      <path d="M116 104C122 86 146 84 156 100C144 94 128 95 116 104Z" fill={BG} stroke="none" />
      <path d="M100 138C122 146 144 138 156 122C154 154 130 170 100 168Z" fill={BG} stroke="none" />
      <path d="M150 178L168 214" fill="none" strokeWidth="8" />
    </OncaHead>
  ),
  // Coroa e olhar de cima.
  ego: (
    <OncaHead
      eyes={<><path d="M52 102H88C84 114 58 114 52 102ZM112 102H148C142 114 116 114 112 102Z" fill={LINE} /><path d="M50 100H90M110 100H150" fill="none" strokeWidth="7" /></>}
      brows={<path d="M52 84C62 76 76 76 86 82M114 82C124 72 140 72 150 78" fill="none" strokeWidth="6" />}
    >
      <path d="M56 40L48 -8L76 14L100 -22L124 14L152 -8L144 40C118 30 82 30 56 40Z" fill={LINE} />
      <g fill={BG} stroke="none"><circle cx="100" cy="16" r="6" /><circle cx="74" cy="24" r="4" /><circle cx="126" cy="24" r="4" /></g>
      <g fill={LINE} stroke="none"><path d={STAR} transform="translate(12 14)" /><path d={STAR} transform="translate(192 30) scale(.7)" /></g>
    </OncaHead>
  ),
  // Olhos de coração, um deles partido.
  amor: (
    <OncaHead
      brows={null}
      eyes={<><path d={HEART} transform="translate(70 102) scale(1.35)" fill={LINE} /><path d={HEART} transform="translate(130 102) scale(1.35)" fill={LINE} /><path d="M131 84L125 95L135 103L129 118" fill="none" stroke={BG} strokeWidth="5" /></>}
    >
      <path d="M52 124C46 136 48 142 53 142C58 142 60 136 52 124Z" fill={LINE} strokeWidth="2" />
      <path d={HEART} transform="translate(8 26) rotate(-18)" fill={LINE} stroke="none" />
      <path d={HEART} transform="translate(192 12) rotate(16) scale(.7)" fill={LINE} stroke="none" />
    </OncaHead>
  ),
  // Cartola e monóculo.
  dinheiro: (
    <OncaHead
      eyes={<><path d="M52 98C60 88 78 90 87 106C76 113 60 112 52 98Z" fill={LINE} /><ellipse cx="72" cy="101" rx="4.5" ry="7" fill={BG} stroke="none" /><circle cx="133" cy="101" r="25" fill={BG} strokeWidth="6" /><path d="M116 101C124 91 142 91 150 101C142 111 124 111 116 101Z" fill={LINE} strokeWidth="2" /><circle cx="133" cy="101" r="5" fill={BG} stroke="none" /></>}
      brows={<path d="M48 90C58 80 76 82 89 98" fill="none" strokeWidth="8" />}
    >
      <path d="M56 30L50 -36H150L144 30Z" fill={LINE} />
      <path d="M57 14H143" stroke={BG} strokeWidth="8" strokeLinecap="butt" />
      <path d="M14 32C40 22 160 22 186 32C190 42 180 48 168 47C124 40 76 40 32 47C20 48 10 42 14 32Z" fill={LINE} stroke={BG} strokeWidth="4" />
      <path d="M157 110C172 132 168 164 178 190" fill="none" strokeWidth="4" strokeDasharray="1 8" />
    </OncaHead>
  ),
  // Saco de papel na cabeça.
  vergonha: (
    <>
      <path d="M34 34L44 14L58 30L72 12L86 30L100 12L114 30L128 12L142 30L156 14L166 34L176 196H24Z" fill={BG} />
      <path d="M50 44L42 180M150 44L158 180" fill="none" strokeWidth="3" opacity="0.6" />
      <circle cx="70" cy="96" r="20" fill={LINE} /><circle cx="130" cy="96" r="20" fill={LINE} />
      <circle cx="75" cy="102" r="7" fill={BG} stroke="none" /><circle cx="125" cy="102" r="7" fill={BG} stroke="none" />
      <path d="M48 70L82 62M152 70L118 62" fill="none" strokeWidth="6" />
      <path d="M78 150C84 140 92 140 97 148C103 156 112 156 122 144" fill="none" strokeWidth="6" />
      <path d="M44 128L54 122M52 134L62 128M138 128L148 134M146 122L156 128" fill="none" strokeWidth="4" />
      <path d="M182 60C174 76 177 86 184 86C191 86 194 76 182 60Z" fill={LINE} stroke="none" />
    </>
  ),
  // Óculos, olheira e gravata.
  trabalho: (
    <OncaHead
      eyes={<><path d="M56 104H86M114 104H144" fill="none" strokeWidth="7" /><path d="M60 116C66 121 76 121 82 116M118 116C124 121 134 121 140 116" fill="none" strokeWidth="3.5" /></>}
      brows={<path d="M52 80L86 76M148 80L114 76" fill="none" strokeWidth="6" />}
      mouth={<path d="M100 134V146M80 156C90 146 110 146 120 156" fill="none" strokeWidth="4.5" />}
    >
      <g fill="none" strokeWidth="5.5"><rect x="46" y="86" width="46" height="38" rx="8" /><rect x="108" y="86" width="46" height="38" rx="8" /><path d="M92 100C97 96 103 96 108 100" /></g>
      <path d="M88 186H112L108 200H92Z" fill={LINE} /><path d="M92 202H108L116 230H84Z" fill={LINE} />
    </OncaHead>
  ),
  // Chapéu de festa, olhos em X e língua pra fora.
  festa: (
    <OncaHead
      brows={null}
      eyes={<path d="M58 90L84 114M84 90L58 114M116 90L142 114M142 90L116 114" fill="none" strokeWidth="8" />}
      mouth={<><path d="M100 134V145M72 146C86 156 114 156 128 146" fill="none" strokeWidth="4.5" /><path d="M96 153H122V172C122 184 96 184 96 172Z" fill={LINE} /><path d="M109 156V168" stroke={BG} strokeWidth="3" /></>}
    >
      <path d="M72 40L112 -26L136 46C116 36 92 34 72 40Z" fill={BG} />
      <path d="M86 20L126 24M98 0L120 4" fill="none" /><circle cx="112" cy="-28" r="9" fill={LINE} />
      <g fill="none" strokeWidth="6"><path d="M12 30L20 42M190 20L182 34M8 84L-2 90M196 84L206 78" /></g>
      <g fill={LINE} stroke="none"><circle cx="40" cy="0" r="5" /><circle cx="164" cy="-6" r="5" /><circle cx="2" cy="58" r="4" /><circle cx="200" cy="56" r="4" /></g>
    </OncaHead>
  ),
  // Presa dentro do celular, com curtida.
  redes: (
    <>
      <rect x="24" y="-26" width="152" height="250" rx="22" fill={BG} strokeWidth="7" />
      <path d="M84 -12H116" fill="none" strokeWidth="6" /><path d="M24 4H176M24 196H176" fill="none" strokeWidth="4" />
      <g transform="translate(30 32) scale(.7)"><OncaHead /></g>
      <circle cx="100" cy="210" r="5" fill={LINE} stroke="none" />
      <path d="M146 -20H204C212 -20 216 -14 216 -8V16C216 24 210 28 204 28H190L178 42V28H146C138 28 134 22 134 16V-8C134 -14 138 -20 146 -20Z" fill={LINE} stroke={BG} />
      <path d={HEART} transform="translate(175 5)" fill={BG} stroke="none" />
    </>
  ),
  // Máscara de ladrão e pavio aceso.
  caos: (
    <OncaHead
      brows={null}
      eyes={<><path d="M20 94C50 72 82 80 100 92C118 80 150 72 180 94C176 118 148 128 118 118C108 114 92 114 82 118C52 128 24 118 20 94Z" fill={LINE} /><path d="M52 98C62 90 78 92 86 106C74 112 58 110 52 98ZM148 98C138 90 122 92 114 106C126 112 142 110 148 98Z" fill={BG} stroke="none" /><circle cx="72" cy="102" r="5" fill={LINE} stroke="none" /><circle cx="130" cy="102" r="5" fill={LINE} stroke="none" /></>}
    >
      <path d="M100 38C70 30 74 2 92 -8C90 4 98 6 100 -2C102 -16 96 -24 104 -34C108 -16 134 -4 126 18C124 30 112 36 100 38Z" fill={LINE} />
      <path d="M100 34C88 28 90 14 100 8C110 16 112 28 100 34Z" fill={BG} stroke="none" />
    </OncaHead>
  ),
  // Vidente: turbante e olhar vazio.
  futuro: (
    <OncaHead
      brows={null}
      eyes={<><path d="M52 104C60 88 80 88 88 104C80 116 60 116 52 104ZM112 104C120 88 140 88 148 104C140 116 120 116 112 104Z" fill={BG} strokeWidth="5" /><path d={STAR} transform="translate(70 103) scale(.8)" fill={LINE} stroke="none" /><path d={STAR} transform="translate(130 103) scale(.8)" fill={LINE} stroke="none" /></>}
    >
      <path d="M28 74C10 20 54 -22 100 -22C146 -22 190 20 172 74C140 50 60 50 28 74Z" fill={BG} />
      <path d="M36 66C50 26 82 4 118 -20M172 74C160 32 124 10 76 -18M66 54C78 32 92 18 100 10M134 54C124 34 110 20 100 10" fill="none" strokeWidth="4" />
      <path d="M100 10L114 28L100 48L86 28Z" fill={LINE} />
      <path d="M190 -14A17 17 0 1 0 208 14A21 21 0 0 1 190 -14Z" fill={LINE} stroke="none" />
      <g fill={LINE} stroke="none"><path d={STAR} transform="translate(4 -2)" /><path d={STAR} transform="translate(-4 46) scale(.6)" /></g>
    </OncaHead>
  ),
  // Chifres e piscadinha.
  adulto: (
    <OncaHead
      eyes={<><path d="M52 98C60 88 78 90 87 106C76 113 60 112 52 98Z" fill={LINE} /><ellipse cx="72" cy="101" rx="4.5" ry="7" fill={BG} stroke="none" /><path d="M112 102C122 114 140 114 150 100M146 108L153 114" fill="none" strokeWidth="7" /></>}
      brows={<path d="M48 86C58 76 76 78 89 92" fill="none" strokeWidth="8" />}
    >
      <path d="M64 46C46 34 44 4 60 -18C62 6 76 20 96 36ZM136 46C154 34 156 4 140 -18C138 6 124 20 104 36Z" fill={LINE} />
      <path d={HEART} transform="translate(192 60) rotate(14)" fill={LINE} stroke="none" />
    </OncaHead>
  ),
}

export function OncaArt({ theme }: { theme: string }) {
  return (
    <svg className="onca-face" viewBox="-20 -42 240 276" aria-hidden stroke={LINE} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
      {ART[theme] ?? <OncaHead />}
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
          <circle r="6" fill={BG}/>
          <path d="M-10 -3A10.5 10.5 0 0 1 1 -10.500M6 -8.500A10.5 10.5 0 0 1 9 5.500M4 9.700A10.5 10.500 0 0 1 -9.500 4.500" fill="none" stroke={LINE} strokeWidth="5" strokeLinecap="round"/>
          </g>
          <g transform="translate(47 20) rotate(80) scale(0.7)">
          <circle r="6" fill={BG}/>
          <path d="M-10 -3A10.5 10.5 0 0 1 1 -10.500M6 -8.500A10.5 10.5 0 0 1 9 5.500M4 9.700A10.5 10.500 0 0 1 -9.500 4.500" fill="none" stroke={LINE} strokeWidth="5" strokeLinecap="round"/>
          </g>
          <g transform="translate(30 42) rotate(150) scale(0.8)">
          <circle r="6" fill={BG}/>
          <path d="M-10 -3A10.5 10.5 0 0 1 1 -10.500M6 -8.500A10.5 10.5 0 0 1 9 5.500M4 9.700A10.5 10.500 0 0 1 -9.500 4.500" fill="none" stroke={LINE} strokeWidth="5" strokeLinecap="round"/>
          </g>
          <g transform="translate(58 48) rotate(40) scale(0.55)">
          <circle r="6" fill={BG}/>
          <path d="M-10 -3A10.5 10.5 0 0 1 1 -10.500M6 -8.500A10.5 10.5 0 0 1 9 5.500M4 9.700A10.5 10.500 0 0 1 -9.500 4.500" fill="none" stroke={LINE} strokeWidth="5" strokeLinecap="round"/>
          </g>
          <ellipse cx="4" cy="40" rx="3.5" ry="5" fill={LINE}/>
          <ellipse cx="32" cy="5" rx="4" ry="2.5" fill={LINE}/>
        </pattern>
      </defs>
      <rect width="280" height="402" fill={`url(#${id})`} />
    </svg>
  )
}
