import type { ReactNode } from 'react'
import { OncaHead } from '@/components/game/modes/amigo-da-onca/card-art'

// O bicho de cada jogo, no mesmo traço de duas cores das onças: a linha é
// currentColor e o fundo é --onca-bg.
const BG = 'var(--onca-bg)'
const LINE = 'currentColor'

const eye = (x: number, y: number, r: number, look = 0) => (
  <g key={`${x}-${y}`}>
    <circle cx={x} cy={y} r={r} fill={BG} strokeWidth="6" />
    <circle cx={x + look} cy={y} r={r * 0.42} fill={LINE} stroke="none" />
  </g>
)

/** Pena do pavão: de 0 a 180 graus, da esquerda pra direita. */
const feather = (degrees: number) => (
  <g key={degrees} transform={`rotate(${degrees - 90} 100 140)`}>
    <path d="M100 140V62" fill="none" strokeWidth="5" />
    <ellipse cx="100" cy="46" rx="11" ry="15" fill={BG} strokeWidth="5" />
    <circle cx="100" cy="49" r="5" fill={LINE} stroke="none" />
  </g>
)

const ART: Record<string, ReactNode> = {
  // Pavão com a cauda de medidor: uma das penas é o ponteiro.
  'na-medida': (
    <>
      <path d="M-14 140A114 114 0 0 1 214 140Z" fill={BG} strokeWidth="9" />
      {[12, 34, 56, 78, 100, 146, 168].map(feather)}
      <path d="M100 140L150 26L162 34L112 146Z" fill={LINE} />
      <path d="M84 204V222M74 222H94M116 204V222M106 222H126" fill="none" strokeWidth="7" />
      <path d="M100 74C126 74 138 92 134 114C132 128 150 144 148 168C146 194 126 208 100 208C74 208 54 194 52 168C50 144 68 128 66 114C62 92 74 74 100 74Z" fill={BG} />
      <path d="M100 74V50M88 77L78 56M112 77L122 56" fill="none" strokeWidth="5" />
      <g fill={LINE} stroke="none"><circle cx="100" cy="47" r="6" /><circle cx="76" cy="53" r="6" /><circle cx="124" cy="53" r="6" /></g>
      {eye(84, 102, 15, 4)}{eye(116, 102, 15, 4)}
      <path d="M90 118L100 134L110 118Z" fill={LINE} />
      <path d="M78 158C84 166 92 166 98 158C104 166 112 166 118 158M84 180C90 188 98 186 102 180C106 186 112 186 118 180" fill="none" strokeWidth="5" />
    </>
  ),
  // Coruja detetive, com um olho enorme atrás da lupa.
  'pistas': (
    <>
      <path d="M36 62C30 120 32 176 62 200H138C168 176 170 120 164 62C140 40 60 40 36 62Z" fill={BG} />
      <path d="M72 200V212M86 200V212M114 200V212M128 200V212" fill="none" strokeWidth="8" />
      <path d="M78 156C84 164 92 164 100 156C108 164 116 164 122 156M84 176C90 184 96 182 100 176C104 182 110 184 116 176" fill="none" strokeWidth="5" />
      <path d="M12 58C44 40 156 40 188 58C160 70 40 70 12 58Z" fill={LINE} />
      <path d="M48 48C46 8 66 -14 100 -8C134 -14 154 8 152 48C120 40 80 40 48 48Z" fill={BG} />
      <path d="M49 34C80 26 120 26 151 34" fill="none" strokeWidth="9" />
      {eye(66, 98, 25, 6)}
      <path d="M92 116L100 138L108 116Z" fill={LINE} />
      <path d="M160 132L194 178" fill="none" strokeWidth="15" />
      {eye(138, 100, 40, -8)}
      <path d="M116 84C120 76 126 72 134 70" fill="none" strokeWidth="5" />
    </>
  ),
  // Papagaio tagarela em cima do dicionário aberto.
  'conversa-fiada': (
    <>
      <path d="M46 166C30 110 34 44 74 18C112 -4 158 20 166 72C172 112 164 146 152 166Z" fill={BG} />
      <path d="M78 18C66 -4 74 -26 90 -36C90 -22 96 -14 104 -10C108 -24 122 -32 136 -30C126 -18 126 -4 132 10" fill={BG} />
      <path d="M48 128C62 136 74 150 78 166M160 128C150 136 142 150 140 166" fill="none" strokeWidth="5" />
      {eye(76, 66, 21, 6)}{eye(140, 66, 19, -6)}
      <path d="M86 88C92 72 128 72 134 88C138 108 126 122 112 130C104 122 88 110 86 88Z" fill={LINE} />
      <path d="M96 124C98 146 122 148 128 122C122 130 116 134 112 136C106 134 100 130 96 124Z" fill={LINE} />
      <path d="M100 176C74 158 30 158 2 168V218C34 208 74 210 100 226C126 210 166 208 198 218V168C170 158 126 158 100 176Z" fill={BG} />
      <path d="M100 176V224M20 184C42 178 62 180 82 188M20 198C42 192 62 194 82 202M180 184C158 178 138 180 118 188M180 198C158 192 138 194 118 202" fill="none" strokeWidth="5" />
    </>
  ),
  // Camaleão disfarçando no galho, um olho pra cada lado.
  'word-hint': (
    <>
      <path d="M-14 172H214" fill="none" strokeWidth="11" />
      <path d="M150 128C196 122 212 82 184 62C162 48 138 66 146 86C152 101 174 96 170 82" fill="none" strokeWidth="13" />
      <path d="M4 108C2 74 26 38 66 26C92 -10 128 20 126 44C158 58 172 92 160 130C152 148 128 152 104 150H64C34 150 8 138 4 108Z" fill={BG} />
      <path d="M66 26C82 40 88 58 84 78M126 44C116 48 108 54 104 62M150 70C138 72 130 78 126 86" fill="none" strokeWidth="5" />
      <path d="M6 116C22 128 42 128 58 116" fill="none" strokeWidth="6" />
      {eye(50, 74, 25, -9)}
      <path d="M92 148V166M80 168H104M134 142V166M122 168H146" fill="none" strokeWidth="10" />
      <g fill={LINE} stroke="none"><circle cx="106" cy="94" r="6" /><circle cx="124" cy="110" r="5" /><circle cx="102" cy="120" r="5" /><circle cx="142" cy="116" r="4" /></g>
    </>
  ),
  // Disfarce de óculos, nariz e bigode.
  'hidden-name': (
    <>
      <path d="M100 14C152 14 182 50 180 104C178 160 146 200 100 200C54 200 22 160 20 104C18 50 48 14 100 14Z" fill={BG} />
      <path d="M30 60C24 18 60 -12 104 -10C150 -10 180 20 170 62C150 44 128 50 100 40C76 52 48 44 30 60Z" fill={LINE} />
      <path d="M36 74C46 58 72 58 84 72L82 82C68 74 52 74 40 84ZM164 74C154 58 128 58 116 72L118 82C132 74 148 74 160 84Z" fill={LINE} strokeWidth="2" />
      {eye(62, 104, 27, 7)}{eye(138, 104, 27, 7)}
      <path d="M89 100C96 96 104 96 111 100M35 100L20 94M165 100L180 94" fill="none" strokeWidth="6" />
      <path d="M100 100C116 122 124 138 112 146C104 150 96 150 88 146C76 138 84 122 100 100Z" fill={BG} />
      <path d="M100 150C116 138 150 146 160 172C140 164 118 176 100 164C82 176 60 164 40 172C50 146 84 138 100 150Z" fill={LINE} />
      <path d="M88 184C96 188 106 188 114 184" fill="none" strokeWidth="5" />
    </>
  ),
  // Troféu convencido.
  'top10-duvido': (
    <>
      <path d="M44 30C6 26 0 92 52 98M156 30C194 26 200 92 148 98" fill="none" strokeWidth="11" />
      <path d="M38 6H162C164 84 142 136 100 138C58 136 36 84 38 6Z" fill={BG} />
      <path d="M30 6H170" strokeWidth="11" />
      <path d="M58 58H92C90 72 62 72 58 58ZM108 58H142C138 72 110 72 108 58Z" fill={LINE} />
      <path d="M56 44C66 36 80 38 90 46M110 46C120 38 134 36 144 44" fill="none" strokeWidth="6" />
      <path d="M80 98C92 108 112 104 122 90" fill="none" strokeWidth="6" />
      <path d="M100 138V164" strokeWidth="13" />
      <path d="M62 164H138L148 206H52Z" fill={LINE} />
      <text x="100" y="198" textAnchor="middle" fontSize="34" fontWeight="800" fill={BG} stroke="none">10</text>
    </>
  ),
  // Coruja de óculos.
  'quem-sabe-mais': (
    <>
      <path d="M28 58C20 30 22 6 32 -10C46 10 66 18 100 18C134 18 154 10 168 -10C178 6 180 30 172 58C190 120 164 200 100 200C36 200 10 120 28 58Z" fill={BG} />
      {eye(62, 76, 34, 5)}{eye(138, 76, 34, -5)}
      <path d="M88 96L100 124L112 96Z" fill={LINE} />
      <path d="M26 44C44 30 72 34 90 48M174 44C156 30 128 34 110 48" fill="none" strokeWidth="8" />
      <path d="M72 146C76 154 84 154 88 146M92 146C96 154 104 154 108 146M112 146C116 154 124 154 128 146M82 166C86 174 94 174 98 166M102 166C106 174 114 174 118 166" fill="none" strokeWidth="5" />
      <path d="M22 104C6 130 12 158 34 170M178 104C194 130 188 158 166 170" fill="none" strokeWidth="7" />
      <path d="M78 200V212M122 200V212" strokeWidth="9" />
    </>
  ),
  // Duas cabeças dividindo o mesmo olho.
  'who-knows-you': (
    <>
      <circle cx="58" cy="100" r="76" fill={BG} /><circle cx="142" cy="100" r="76" fill={BG} />
      <path d="M100 37A76 76 0 0 1 100 163" fill="none" strokeWidth="5" strokeDasharray="1 12" />
      {eye(28, 88, 18, 6)}{eye(100, 88, 21, 0)}{eye(172, 88, 18, -6)}
      <path d="M34 128C44 146 72 146 82 130M118 130C128 146 156 146 166 128" fill="none" strokeWidth="7" />
      <path d="M40 24C36 2 52 -14 66 -8M56 22C58 6 70 0 80 4M160 24C166 2 150 -14 136 -8" fill="none" strokeWidth="7" />
    </>
  ),
  // Carta na testa, sem saber o que está escrito.
  'who-am-i': (
    <>
      <path d="M100 30C150 30 180 66 178 116C176 168 146 202 100 202C54 202 24 168 22 116C20 66 50 30 100 30Z" fill={BG} />
      <path d="M22 112C2 108 2 146 26 146M178 112C198 108 198 146 174 146" fill={BG} />
      {eye(64, 126, 19, 0)}{eye(136, 126, 19, 0)}
      <circle cx="68" cy="118" r="6" fill={BG} stroke="none" />
      <path d="M78 176C86 164 114 164 122 176" fill="none" strokeWidth="7" />
      <path d="M44 -34H146L154 84H52Z" fill={LINE} stroke={BG} strokeWidth="6" />
      <text x="99" y="56" textAnchor="middle" fontSize="88" fontWeight="800" fill={BG} stroke="none">?</text>
    </>
  ),
  // Martelo de leilão que está adorando a briga.
  'quem-da-menos': (
    <>
      <path d="M30 222V196H170V222Z" fill={LINE} strokeWidth="6" />
      <path d="M88 124H112L118 190H82Z" fill={LINE} strokeWidth="6" />
      <path d="M22 26H178C188 26 192 34 192 44V112C192 122 188 130 178 130H22C12 130 8 122 8 112V44C8 34 12 26 22 26Z" fill={LINE} />
      <path d="M40 28V128M160 28V128" fill="none" strokeWidth="6" />
      {eye(76, 66, 17, 4)}{eye(124, 66, 17, -4)}
      <path d="M70 94C86 106 114 106 130 94C128 116 114 122 100 122C86 122 72 116 70 94Z" fill={BG} strokeWidth="5" />
      <path d="M-6 158L14 146M206 158L186 146M-2 186H20M202 186H180" fill="none" strokeWidth="7" />
    </>
  ),
  // Macaco doido em cima do pódio.
  stop: (
    <>
      <path d="M66 222V164H134V222Z" fill={LINE} strokeWidth="6" />
      <path d="M58 98V42C58 28 78 28 78 42V20C78 5 99 5 99 20V14C99 -1 120 -1 120 14V24C120 11 141 11 141 24V88L152 76C164 64 180 76 170 92L142 146C134 162 122 170 104 170H94C70 170 58 154 58 132Z" fill={LINE} />
      <path d="M78 42V82M99 20V80M120 24V82" fill="none" strokeWidth="5" />
      {eye(88, 108, 13, 0)}{eye(122, 108, 13, 0)}
      <path d="M90 142C100 134 112 134 122 142" fill="none" strokeWidth="6" />
    </>
  ),
  'ranking-maluco': (
    <>
      <path d="M-8 222V178H56V152H144V194H208V222Z" fill={LINE} strokeWidth="6" />
      <text x="100" y="206" textAnchor="middle" fontSize="50" fontWeight="800" fill={BG} stroke="none">1</text>
      <text x="24" y="213" textAnchor="middle" fontSize="32" fontWeight="800" fill={BG} stroke="none">2</text>
      <text x="176" y="217" textAnchor="middle" fontSize="24" fontWeight="800" fill={BG} stroke="none">3</text>
      <circle cx="26" cy="72" r="24" fill={BG} /><circle cx="174" cy="72" r="24" fill={BG} />
      <path d="M100 2C142 2 166 30 164 70C163 118 136 150 100 150C64 150 37 118 36 70C34 30 58 2 100 2Z" fill={LINE} />
      <path d="M100 48C112 30 148 34 148 66C148 80 142 88 136 94C142 122 124 138 100 138C76 138 58 122 64 94C58 88 52 80 52 66C52 34 88 30 100 48Z" fill={BG} strokeWidth="5" />
      {eye(78, 68, 15, 5)}{eye(124, 68, 19, -6)}
      <path d="M94 92L90 98M106 92L110 98" fill="none" strokeWidth="5" />
      <path d="M76 108C90 114 110 114 126 106C124 126 112 132 100 131C88 131 78 124 76 108Z" fill={LINE} strokeWidth="5" />
      <path d="M88 -2C84 -18 94 -26 104 -24M106 0C108 -12 118 -18 126 -14" fill="none" strokeWidth="7" />
    </>
  ),
  'amigo-da-onca': <OncaHead />,
}

/** O bicho como <symbol>, pra ser usado dentro de outro desenho. */
export function ModeArtSymbol({ modeId, id }: { modeId: string; id: string }) {
  return <symbol id={id} viewBox="-20 -42 240 276" stroke={LINE} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">{ART[modeId]}</symbol>
}

export function ModeArt({ modeId }: { modeId: string }) {
  return (
    <svg className="onca-face" viewBox="-20 -42 240 276" aria-hidden stroke={LINE} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
      {ART[modeId] ?? ART['word-hint']}
    </svg>
  )
}
