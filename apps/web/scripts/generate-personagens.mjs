// Gera public/personagens/*.svg (carta do Quem Sou Eu?),
// public/personagens/peca/*.svg (boneco e topo da base, fundo transparente) e
// public/faces/*.svg (o avatar: do peito pra cima, fundo transparente).
// Os três saem do mesmo desenho: mexa aqui e rode
// `node scripts/generate-personagens.mjs` em apps/web, nunca nos SVGs.
//
// Medidas da peça, iguais nas 24: viewBox 0 0 200 224; o topo da base é uma
// elipse com centro (100, 182) e raios 62 x 14. A peça vem SEM a borda: quem usa
// desenha atrás dela o anel na cor da pessoa (na carta, a borda desce 12).
// Cor do topo: um lugar só, `fill="var(--peca-base, #cor)"`. Com o SVG embutido
// na página, defina `--peca-base` em volta. Numa <img> o CSS da página não
// entra: troque a cor reserva no texto do arquivo.
//
// Direito autoral: tudo parte da lenda ou do livro antigo, nunca da versão de
// estúdio, série ou quadrinho. As notas "livro:" dizem de onde veio a roupa.
import { mkdirSync, writeFileSync } from 'node:fs'

const OUT = new URL('../public/personagens/', import.meta.url)
const FACES = new URL('../public/faces/', import.meta.url)
const INK = '#1B1230'

// Cada cor é um par [luz, sombra].
const CLARA = ['#F8D3B0', '#DBA277']
const MORENA = ['#C27A46', '#8E4F27']
const NEGRA = ['#8A5030', '#5F331B']
const PALIDA = ['#FFE9DC', '#E3B8A6']
const VERMELHO = ['#F23A22', '#B51F10']
const VERDE = ['#4FA068', '#2F6B43']
const OURO = ['#FFC93C', '#D48F00']
const BRANCO = ['#FFFFFF', '#CBD6E4']
const PRETO = ['#33305A', '#1B1834']
const MARROM = ['#8A5530', '#573219']
const PRATA = ['#D5DEEA', '#8F9DB3']
const MADEIRA = ['#E8B070', '#B87B3D']

let slug = ''
let n = 0

/** Forma com volume: a cor de luz deslocada por cima da sombra. */
function vol(d, [light, dark], dx = -7, dy = -3) {
  const id = `${slug}-${++n}`
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path d="${d}" fill="${dark}"/><path d="${d}" fill="${light}" transform="translate(${dx} ${dy})"/></g>`
}
const oval = (x, y, rx, ry = rx) => `M${x - rx} ${y}A${rx} ${ry} 0 1 1 ${x + rx} ${y}A${rx} ${ry} 0 1 1 ${x - rx} ${y}Z`
const ball = (x, y, r, c, dx = -3, dy = -2) => vol(oval(x, y, r), c, dx, dy)
const line = (d, color, w = 3, extra = '') => `<path d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"${extra}/>`
const fill = (d, color, extra = '') => `<path d="${d}" fill="${color}"${extra}/>`
const dot = (x, y, r, color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`
const at = (x, y, s, body, r = 0) => `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ''} scale(${s})">${body}</g>`

/** Braço, cauda ou trança: um traço grosso com sombra embaixo. */
const limb = (d, [light, dark], w = 13) => line(d, dark, w) + `<g transform="translate(-1.5 -1.5)">${line(d, light, w - 4)}</g>`
const legs = (c, shoe) =>
  vol('M83 150H97V178H83ZM103 150H117V178H103Z', c, -4, 0) +
  vol('M97 174V186H75C72 178 78 174 84 174ZM103 174V186H125C128 178 122 174 116 174Z', shoe, -3, -3)

const head = (skin, y = 78, r = 45, ears = true) =>
  (ears ? ball(100 - r, y + 7, 9, skin) + ball(100 + r, y + 7, 9, skin) : '') + ball(100, y, r, skin, -8, -4)

const MOUTH = {
  riso: '<path d="M-15 0C-5 5 9 4 16 -4C16 11 6 16 -3 15C-11 14 -15 9 -15 0Z" fill="#fff"/>',
  aberta: '<path d="M-10 0C-4 -3 4 -3 10 0C10 14 -10 14 -10 0Z" fill="#7A1230"/><path d="M-6 8C-3 5 3 5 6 8C3 11 -3 11 -6 8Z" fill="#FF7D9C"/>',
  sorriso: line('M-11 0C-5 6 5 6 11 0', '#8F3A2C', 4),
  torto: line('M-10 3C-2 6 7 4 12 -4', '#8F3A2C', 4),
  presas: `<path d="M-14 0C-5 3 5 3 14 0C12 11 -12 11 -14 0Z" fill="#7A1230"/><path d="M-10 1L-7 10L-3 2ZM10 1L7 10L3 2Z" fill="#fff"/>`,
  serio: line('M-10 3C-4 0 4 0 10 3', '#8F3A2C', 4),
}
const BROW = {
  alegre: 'M-26 -15C-22 -20 -15 -20 -11 -16M11 -16C15 -20 22 -20 26 -15',
  bravo: 'M-28 -18L-10 -11M28 -18L10 -11',
  triste: 'M-27 -11C-22 -16 -16 -19 -11 -19M27 -11C22 -16 16 -19 11 -19',
  arteiro: 'M-27 -12L-10 -12M10 -17C15 -23 22 -22 26 -17',
}
/** Rosto em volta de (x, y): x fora de 100 faz a cabeça olhar pro lado. */
function face(skin, { x = 100, y = 84, mouth = 'sorriso', brow = 'alegre', browColor = INK, look = 0, lash = false, cheeks = false, nose = true, eye = INK, lid = 0 } = {}) {
  const one = (ex) =>
    `<ellipse cx="${ex}" cy="0" rx="6.5" ry="9" fill="${eye}"/>` + dot(ex - 2 + look, -4, 2.6, '#fff') +
    (lid ? `<path d="M${ex - 8} ${-10 + lid}V-11H${ex + 8}V${-10 + lid}Z" fill="${skin[0]}"/>` + line(`M${ex - 8} ${-10 + lid}H${ex + 8}`, INK, 3) : '')
  return `<g transform="translate(${x} ${y})">${one(-17)}${one(17)}` +
    (lash ? line('M-24 -2L-30 -5M24 -2L30 -5M-23 3L-28 3M23 3L28 3', INK, 2.6) : '') +
    (brow ? line(BROW[brow], browColor, 4) : '') +
    (cheeks ? '<g fill="#F0705C" opacity=".5"><circle cx="-28" cy="12" r="6"/><circle cx="28" cy="12" r="6"/></g>' : '') +
    (nose ? line('M-4 7C-6 12 2 13 4 10', skin[1], 3.5) : '') +
    `<g transform="translate(0 18)">${MOUTH[mouth] ?? ''}</g></g>`
}
const shine = (d) => line(d, '#fff', 5, ' opacity=".5"')
const flower = (x, y, s = 1, petal = '#fff', mid = '#FFC21F') =>
  at(x, y, s, `<g fill="${petal}"><circle cy="-10" r="7"/><circle cx="10" cy="-3" r="7"/><circle cx="6" cy="8" r="7"/><circle cx="-6" cy="8" r="7"/><circle cx="-10" cy="-3" r="7"/></g>` + dot(0, 0, 6, mid))
const STAR = 'M0 -9L2 -2L9 0L2 2L0 9L-2 2L-9 0L-2 -2Z'
const star = (x, y, s = 1, c = '#FFE27A') => at(x, y, s, fill(STAR, c))
const waves = (c = '#BFE8FF') => line('M48 184C58 178 64 189 75 184M120 189C130 184 138 193 150 186M54 192C62 189 68 196 78 193', c, 3.5)
const BAT = 'M0 4C-4 -4 -6 -4 -7 -8C-9 -2 -20 -6 -26 2C-18 0 -16 6 -12 4C-8 6 -4 12 0 14C4 12 8 6 12 4C16 6 18 0 26 2C20 -6 9 -2 7 -8C6 -4 4 -4 0 4Z'
const FLAME = 'M0 40C-30 38 -40 12 -28 -8C-26 2 -20 4 -17 2C-24 -20 -8 -34 4 -48C2 -34 10 -28 14 -20C18 -24 18 -30 17 -36C34 -18 42 8 32 24C26 36 14 40 0 40Z'
const flame = (x, y, s, r = 0) =>
  at(x, y, s, vol(FLAME, ['#FF7A1F', '#E0370F'], -5, -2) + `<g transform="translate(1 11) scale(.68)">${fill(FLAME, '#FFC21F')}</g><g transform="translate(2 22) scale(.36)">${fill(FLAME, '#FFF3B0')}</g>`, r)

const FOLK = {
  saci: {
    bg: '#FFC21F', base: '#12B5C9',
    baseArt: line('M50 184C66 197 134 197 150 183M64 178C78 188 122 188 136 177', '#D8F6FF', 6),
    art: () =>
      line('M62 168C80 178 124 178 142 164', '#9BE3FF', 7) +
      vol('M92 146H112V176C112 183 108 186 103 186H82C74 186 74 177 84 175L92 173Z', NEGRA, -5) +
      limb('M78 124C62 128 58 140 74 148', NEGRA) + limb('M122 124C140 130 152 122 156 104', NEGRA) +
      // Cachimbo na mão e apagado: o nosso Saci tem cara de criança.
      line('M150 100C160 104 168 103 174 97', '#D9A05B', 5) + vol('M167 78H187L185 96C184 104 171 104 169 96Z', ['#9A5B30', '#5C3218'], -4, -2) + `<ellipse cx="177" cy="78" rx="10" ry="3.500" fill="#2A1712"/>` +
      ball(157, 101, 8, NEGRA) +
      vol('M76 116H124L122 146H78Z', NEGRA) +
      vol('M75 137H125L124 158C116 164 108 164 102 160C94 164 84 164 76 158Z', VERMELHO) +
      line('M70 158C92 168 128 164 146 150', '#fff', 6) +
      dot(56, 66, 9, '#2A1712') + dot(144, 66, 9, '#2A1712') + dot(54, 76, 7, '#2A1712') + dot(146, 76, 7, '#2A1712') + head(NEGRA) +
      vol('M54 62C50 28 72 8 106 8C142 8 164 24 170 50C172 62 158 64 154 55C151 48 146 45 141 46C146 52 147 57 147 63Z', VERMELHO) +
      vol('M56 49H144C157 49 157 67 144 67H56C43 67 43 49 56 49Z', ['#FF5A41', '#C92A18'], -4, -4) + shine('M68 28C73 21 82 17 91 15') +
      face(NEGRA, { y: 86, mouth: 'riso', brow: null, look: 1 }),
  },
  curupira: {
    bg: '#2FA866', base: '#FFC21F',
    baseArt: fill('M50 188C54 180 66 180 70 187C64 193 54 193 50 188ZM134 191C138 184 148 184 152 189C148 195 138 196 134 191Z', '#2FA866'),
    // Olha pra esquerda e os dois pés apontam pra direita.
    art: () =>
      vol('M104 3C98 14 90 20 84 22C82 14 78 10 70 6C70 20 64 28 56 32C52 26 46 24 36 24C44 34 44 44 42 54C36 52 30 54 22 60C34 64 38 74 40 84C34 86 30 90 28 98C42 96 52 104 62 112H140C150 104 160 98 174 98C170 90 166 86 160 84C162 74 168 64 180 58C172 52 164 52 158 54C158 44 160 34 168 24C156 24 148 28 144 34C138 26 136 18 136 6C128 10 122 16 120 24C112 18 108 12 104 3Z', ['#FF6A1F', '#D6300F']) +
      vol('M106 146H120V164H138C150 164 151 179 139 179H106Z', MORENA, -4, -2) + vol('M80 146H94V171H112C124 171 125 188 113 188H76C72 180 76 174 80 172Z', MORENA, -4, -2) +
      line('M110 178V186M115 178V186M137 169V177M142 170V177', MORENA[1], 2.5) +
      limb('M78 124C60 126 50 118 46 108', MORENA) + ball(45, 105, 8, MORENA) + limb('M122 124C138 130 140 142 126 148', MORENA) +
      vol('M76 116H124L122 148H78Z', MORENA) +
      vol('M74 138H126L130 154L120 150L114 162L104 152L96 163L88 152L78 160L70 152Z', ['#4CC46F', '#227A40']) +
      head(MORENA, 80, 44) +
      vol('M56 74C60 44 80 32 102 32C126 32 142 48 145 74C136 70 132 62 130 54C124 62 114 64 108 56C100 66 88 66 82 58C76 68 66 74 56 74Z', ['#FF8A2B', '#E0470F'], -4, -2) +
      face(MORENA, { x: 93, y: 88, mouth: 'riso', brow: 'arteiro', browColor: '#A32508', look: -1 }),
  },
  iara: {
    bg: '#FF9BD2', base: '#3AA7FF', baseArt: waves(),
    art: () =>
      vol('M100 10C54 8 42 42 46 78C48 108 36 128 42 160C58 172 142 172 158 160C164 128 152 108 154 78C158 42 146 8 100 10Z', ['#177A64', '#0B4B3D'], -9, -2) +
      vol('M78 142C70 162 78 184 106 186C138 188 164 176 168 150C170 140 168 132 164 126L151 130C153 144 148 158 134 160C124 160 124 150 124 142Z', ['#27CFA0', '#118765'], -6, -4) +
      vol('M160 132C144 130 132 118 133 100C144 100 154 106 158 116C160 102 170 92 183 90C187 110 178 128 160 132Z', ['#5FE8BF', '#1BA37D'], -5, -3) +
      line('M86 158C90 162 94 162 98 158M100 158C104 162 108 162 112 158M94 169C98 173 102 173 106 169M108 170C112 174 116 174 120 170', '#118765') +
      vol('M82 114H118L124 146C112 152 90 152 78 146Z', MORENA) +
      vol('M80 128C90 136 110 136 120 128L124 147C112 153 90 153 78 147Z', OURO) +
      limb('M80 124C66 128 62 138 64 148', MORENA, 12) + limb('M120 124C132 126 138 134 136 146', MORENA, 12) +
      head(MORENA, 74, 44, false) +
      vol('M102 20C70 18 52 44 56 86C76 80 98 64 104 42C110 64 128 78 146 86C150 44 132 20 102 20Z', ['#177A64', '#0B4B3D'], -6, -3) +
      line('M68 42C73 33 82 28 91 27', '#5FE8BF', 5) +
      face(MORENA, { y: 86, mouth: 'aberta', brow: null, lash: true, cheeks: true }) + flower(60, 46, 1.05),
  },
  boto: {
    bg: '#2456E6', base: '#5CC4FF', baseArt: waves('#fff'),
    // Lenda: de noite ele vira moço de terno branco e chapéu, que não tira nunca.
    art: () =>
      vol('M100 176C84 172 64 176 56 188C74 194 90 192 100 186C110 192 126 194 144 188C136 176 116 172 100 176Z', ['#FF8FC4', '#D4558F']) +
      vol('M74 118H126C134 138 128 164 112 182H88C72 164 66 138 74 118Z', ['#FF8FC4', '#D4558F']) +
      vol('M72 118H128C136 136 134 152 126 164L104 156L100 150L96 156L74 164C66 152 64 136 72 118Z', BRANCO) +
      fill('M86 116H114L100 150Z', '#FF5A41') + fill('M95 122H105L107 140L100 148L93 140Z', '#1B1834') +
      limb('M74 126C54 130 48 142 52 152', BRANCO, 15) + ball(52, 154, 8, ['#FF8FC4', '#D4558F']) +
      limb('M126 126C146 130 156 120 158 106', BRANCO, 15) + ball(159, 102, 8, ['#FF8FC4', '#D4558F']) +
      ball(104, 78, 44, ['#FF8FC4', '#D4558F'], -8, -4) +
      vol('M78 90C56 90 34 96 26 104C22 112 30 118 42 117C64 116 90 116 106 108Z', ['#FFB0D6', '#D4558F'], -2, -5) +
      line('M30 109C50 108 78 110 98 100', '#A8366E', 3.5) +
      `<ellipse cx="82" cy="78" rx="6.5" ry="9" fill="${INK}"/><ellipse cx="118" cy="78" rx="6.5" ry="9" fill="${INK}"/>` + dot(80, 74, 2.6, '#fff') + dot(116, 74, 2.6, '#fff') +
      '<circle cx="126" cy="96" r="7" fill="#F2408F" opacity=".5"/>' + line('M110 62C115 57 122 58 126 63', '#A8366E', 4) +
      vol('M64 52C62 20 76 10 88 14C98 18 108 18 118 14C134 10 146 24 146 52Z', BRANCO) + fill('M64 42H146V54H64Z', '#FF5A41') +
      vol('M48 48C70 56 140 56 164 46C172 54 164 64 150 65C120 69 86 69 60 65C46 64 40 54 48 48Z', BRANCO, -4, -4),
  },
  lobisomem: {
    bg: '#3B2F8F', base: '#8C7BFF', bgArt: dot(152, 46, 38, '#FFE27A') + dot(166, 38, 7, '#F2C94C') + dot(140, 62, 5, '#F2C94C'),
    art: () => {
      const pelo = ['#8D7A86', '#574858']
      return limb('M126 160C150 168 164 156 162 138', pelo, 15) +
        vol('M80 150H97V178H80ZM103 150H120V178H103Z', pelo, -4, 0) + vol('M97 174V187H72C68 178 76 173 84 174ZM103 174V187H128C132 178 124 173 116 174Z', pelo, -3, -3) +
        vol('M76 144H124L126 170L119 164L113 172L107 163H102L97 172L90 164L82 171L74 166Z', ['#3F7FD9', '#234F96']) +
        vol('M70 118H130C136 130 134 142 126 150H74C66 142 64 130 70 118Z', ['#F2E3C6', '#C7AE86']) +
        fill('M86 118H114L108 142L102 134L96 146Z', pelo[0]) +
        limb('M72 126C54 132 50 142 48 150', pelo, 15) + limb('M128 126C146 130 154 118 152 104', pelo, 15) +
        fill('M42 150L41 160L46 156L49 162L52 156L57 159L55 150ZM145 104L143 93L148 98L152 91L155 98L161 94L159 105Z', '#fff') +
        vol('M58 60L48 14L84 36ZM142 60L152 14L116 36Z', pelo) + fill('M60 48L55 26L73 38ZM140 48L145 26L127 38Z', '#E58FA0') +
        vol('M100 28C132 28 146 50 147 74L160 84L148 92L154 104L138 106C128 122 114 126 100 126C86 126 72 122 62 106L46 104L52 92L40 84L53 74C54 50 68 28 100 28Z', pelo) +
        fill('M100 78C118 78 130 90 130 104C130 118 116 124 100 124C84 124 70 118 70 104C70 90 82 78 100 78Z', '#CBBBC2') +
        `<ellipse cx="80" cy="72" rx="8" ry="9" fill="#FFD84A"/><ellipse cx="120" cy="72" rx="8" ry="9" fill="#FFD84A"/>` + dot(81, 73, 4.5, INK) + dot(119, 73, 4.5, INK) +
        line('M66 60L90 66M134 60L110 66', '#3A2C3C', 5) +
        fill('M88 86C92 81 108 81 112 86C112 94 104 98 100 98C96 98 88 94 88 86Z', INK) +
        fill('M78 102C90 108 110 108 122 102C120 120 80 120 78 102Z', '#7A1230') + fill('M83 104L87 114L92 106ZM117 104L113 114L108 106Z', '#fff') + fill('M92 115C96 110 104 110 108 115C104 118 96 118 92 115Z', '#FF7D9C')
    },
  },
  'mula-sem-cabeca': {
    bg: '#5B2A86', base: '#3FBF75',
    bgArt: star(30, 40, 1) + star(172, 104, 0.8) + star(26, 112, 0.6),
    baseArt: line('M56 186L59 179L62 186M136 192L139 185L142 192', '#1F7A46', 3),
    art: () =>
      limb('M150 118C170 116 176 136 168 156', ['#3A2A3F', '#1F1526'], 14) +
      vol('M84 142H98V174H84ZM138 138H152V172H138Z', ['#6E4022', '#4A2813'], -3, 0) + fill('M83 170H99V179H82ZM137 168H153V177H136Z', '#1F1526') +
      vol('M66 104C62 84 66 74 78 72C92 70 100 82 106 96C128 92 154 96 160 114C166 134 154 150 134 152H92C74 152 68 136 66 104Z', ['#A5632F', '#6E3C1A']) +
      vol('M72 140H88V180H72ZM122 144H137V182H122Z', ['#A5632F', '#6E3C1A'], -3, 0) + fill('M70 176H90V187H69ZM120 178H139V189H119Z', '#1F1526') +
      line('M66 104C76 110 94 106 104 96', OURO[0], 6) + dot(84, 110, 6, OURO[0]) + dot(84, 111, 2.5, OURO[1]) +
      vol('M112 92C124 88 142 90 150 96C152 110 146 122 132 122C118 122 110 108 112 92Z', VERMELHO) + line('M114 112C122 120 140 122 149 108', OURO[0], 3.5) +
      flame(82, 54, 0.98, -6),
  },
  boitata: {
    bg: '#0F5B4A', base: '#7A3FD0',
    bgArt: star(26, 60, 0.7, '#FFB02E') + star(176, 44, 0.9, '#FFB02E') + star(170, 120, 0.6, '#FFB02E'),
    art: () => {
      const cobra = ['#FF8A1F', '#D6410F']
      return flame(48, 138, 0.62, -24) + flame(154, 138, 0.62, 24) + flame(66, 60, 0.7, -34) + flame(136, 60, 0.7, 34) + flame(101, 42, 0.86) +
        limb('M150 160C172 158 178 142 168 130', cobra, 13) +
        vol(oval(100, 172, 58, 17), cobra) + vol(oval(98, 154, 46, 15), ['#FFA62E', '#E0560F']) +
        vol('M76 152C72 136 78 116 82 106H120C122 122 128 138 122 152C108 160 90 160 76 152Z', cobra) +
        line('M88 124C94 128 106 128 112 124M86 136C94 141 108 141 114 136M85 148C94 153 108 153 116 148', '#FFE27A', 4) +
        vol('M100 36C130 36 150 54 150 80C150 106 128 120 100 120C72 120 50 106 50 80C50 54 70 36 100 36Z', cobra, -8, -4) +
        // Os olhos que brilham são a marca da lenda.
        dot(77, 78, 20, '#FFF3B0') + dot(123, 78, 20, '#FFF3B0') + dot(77, 78, 15, '#6FF0FF') + dot(123, 78, 15, '#6FF0FF') +
        `<ellipse cx="78" cy="79" rx="5" ry="11" fill="${INK}"/><ellipse cx="122" cy="79" rx="5" ry="11" fill="${INK}"/>` + dot(75, 73, 3.4, '#fff') + dot(119, 73, 3.4, '#fff') +
        line('M56 58L88 62M144 58L112 62', '#9E2A08', 5) + line('M80 105C92 112 108 112 120 105', '#7A1230', 4) +
        line('M100 110V121M100 121L94 128M100 121L106 128', '#F2285A', 4)
    },
  },
}

const CLASSIC = {
  'sherlock-holmes': {
    bg: '#7B4DFF', base: '#FFC21F',
    // livro: boné de caça das ilustrações de 1891, uma aba na frente e outra atrás.
    art: () => {
      const la = ['#E8AC55', '#B27726']
      return legs(['#6B4A35', '#452C1D'], ['#4A2A1A', '#2C150B']) +
        vol('M82 116H118C130 132 136 150 138 168C116 176 84 176 62 168C64 150 70 132 82 116Z', VERDE, -10, -2) +
        vol('M80 114H120C136 122 144 134 146 146C118 156 82 156 54 146C56 134 64 122 80 114Z', ['#64BA7E', '#3B8053'], -10, -3) +
        line('M100 122V170', '#2F6B43') + line('M78 122L72 150M122 122L128 150M60 138C84 146 116 146 140 138', '#3B8053', 2.5) +
        vol('M78 114H122C128 120 124 128 116 128H84C76 128 72 120 78 114Z', VERMELHO, -5, -3) +
        ball(143, 86, 9, CLARA) + vol('M57 56H143V78C143 104 126 122 100 122C74 122 57 104 57 78Z', CLARA) +
        fill('M128 58H144V92C133 86 128 74 128 58Z', '#4A2A1A') +
        // abas: duas línguas separadas, sem roda em volta
        vol('M70 48C48 46 28 56 20 74C24 80 34 80 44 77C58 72 74 68 92 66Z', la, -3, -4) + vol('M132 48C152 48 166 58 172 72C168 78 160 78 152 75C140 71 128 68 112 66Z', ['#CF8F38', '#96601B'], -3, -4) +
        vol('M57 64C54 30 74 14 100 14C126 14 146 30 143 64C116 58 84 58 57 64Z', la) +
        line('M64 34C86 28 114 28 136 34M58 48C84 42 116 42 142 48M88 17L85 58M112 17L115 58M72 24L70 60M128 24L130 60', '#9C5F1E', 2.6) +
        vol('M100 13C80 12 58 26 55 58C62 66 74 66 80 58C80 38 86 24 100 13ZM102 13C122 12 142 26 145 58C138 66 126 66 120 58C120 38 116 24 102 13Z', ['#CF8F38', '#96601B'], -3, -2) +
        vol('M100 15C86 -1 72 4 77 13C82 20 92 18 100 15C114 -1 128 4 123 13C118 20 108 18 100 15Z', VERMELHO, -3, -2) +
        `<ellipse cx="116" cy="86" rx="6.500" ry="9" fill="${INK}"/>` + dot(114, 82, 2.6, '#fff') + line('M108 74C114 69 122 70 126 75', '#4A2A1A', 4) +
        vol('M96 82C102 92 108 98 103 103C96 107 88 104 89 99C92 94 95 90 96 82Z', ['#F0BE94', '#D0905F'], -3, -1) + line('M92 112C101 115 110 113 115 107', '#8F3A2C', 4) +
        line('M58 108L44 140', '#7C3F14', 9) + dot(68, 86, 26, '#D48F00') + dot(67, 85, 24.5, '#FFC21F') + dot(68, 86, 19.5, '#D9F6FF') +
        `<ellipse cx="69" cy="87" rx="10.500" ry="14" fill="${INK}"/>` + dot(65, 80, 4.5, '#fff') +
        limb('M72 132C62 140 54 142 48 138', ['#64BA7E', '#3B8053'], 14) + ball(46, 136, 9, CLARA)
    },
  },
  dracula: {
    bg: '#5A4A94', base: '#A9B0C6',
    bgArt: dot(160, 38, 22, '#F3E7B8') + dot(153, 32, 4, '#DCCB8C') + dot(166, 46, 5.5, '#DCCB8C') + at(34, 44, 0.9, fill(BAT, '#251A45')) + at(172, 62, 0.6, fill(BAT, '#251A45')),
    // livro: pálido, orelha pontuda, unha comprida, todo de preto. Capa vermelha por dentro.
    art: () => {
      const pele = ['#F1E3DC', '#BFA3AE'], cabelo = ['#2E2A4A', '#120E24'], capa = ['#EE2F24', '#A3121C']
      const mao = (x, y, r) => at(x, y, 1, line('M-7 -4L-12 -14M-2 -7L-3 -18M4 -6L7 -16M8 1L16 -4', pele[1], 6.5) + line('M-7 -4L-12 -14M-2 -7L-3 -18M4 -6L7 -16M8 1L16 -4', pele[0], 4.5) + line('M-12 -14L-13 -18M-3 -18L-3 -22M7 -16L9 -20M16 -4L20 -6', '#5B3A55', 3) + ball(0, 0, 9, pele), r)
      return fill('M72 112L24 122C18 142 16 162 20 180C30 172 38 174 46 184C58 176 70 178 78 186H122C130 178 142 176 154 184C162 174 170 172 180 180C184 162 182 142 176 122L128 112Z', '#120E24') +
        vol('M74 114L29 126C24 142 22 158 25 172C33 168 41 170 48 178C58 171 70 173 80 181H120C130 173 142 171 152 178C159 170 167 168 175 172C178 158 176 142 171 126L126 114Z', capa, 0, -5) +
        line('M42 128C38 142 37 154 39 166M58 124C54 140 53 156 55 170M158 128C162 142 163 154 161 166M142 124C146 140 147 156 145 170', capa[1], 5) +
        legs(['#6A6E8C', '#444763'], PRETO) +
        vol('M80 114H120C128 130 130 148 128 164L108 156L100 166L92 156L72 164C70 148 72 130 80 114Z', PRETO, -5, -2) + fill('M89 114H111L103 150H97Z', '#fff') + dot(100, 134, 2, INK) + dot(100, 142, 2, INK) +
        limb('M78 124C62 130 50 126 43 114', PRETO, 15) + limb('M122 124C138 130 150 126 157 114', PRETO, 15) + line('M39 112L48 107', '#fff', 6) + line('M161 112L152 107', '#fff', 6) + mao(39, 101, -10) + `<g transform="translate(200 0) scale(-1 1)">${mao(39, 101, -10)}</g>` +
        // gola alta, atrás da cabeça
        fill('M100 128L62 116C46 100 38 82 36 62C50 72 60 78 70 80H130C140 78 150 72 164 62C162 82 154 100 138 116Z', '#120E24') + vol('M100 124L65 112C52 98 45 84 42 72C52 79 62 84 72 86H128C138 84 148 79 158 72C155 84 148 98 135 112Z', capa, -3, -2) +
        vol('M62 70L46 50C44 66 50 82 62 88ZM138 70L154 50C156 66 150 82 138 88Z', pele, -2, -2) +
        vol('M58 66C58 40 76 26 100 26C124 26 142 40 142 66C142 92 124 120 100 122C76 120 58 92 58 66Z', pele, -6, -3) +
        vol('M56 72C50 34 70 12 102 12C134 12 150 36 144 72C140 62 138 54 132 46C118 38 84 36 68 46C62 54 60 62 56 72Z', cabelo, -4, -3) + line('M78 38C80 28 88 21 98 19M96 36C98 28 106 22 116 22M114 37C118 31 124 29 130 31', '#6E6BA0', 3) +
        line('M61 60C62 54 64 50 67 47M139 60C138 54 136 50 133 47', '#D9DCEC', 4) +
        fill(oval(82, 70, 13, 12), '#8C6C86') + fill(oval(118, 70, 13, 12), '#8C6C86') +
        dot(82, 71, 9, '#FFE45C') + dot(118, 71, 9, '#FFE45C') + dot(84, 72, 3.6, INK) + dot(116, 72, 3.6, INK) + dot(81, 68, 2, '#fff') + dot(113, 68, 2, '#fff') +
        line('M66 56L92 65M134 56L108 65', cabelo[1], 6) +
        line('M98 78C95 86 96 89 102 89', pele[1], 4) +
        fill('M74 92C90 100 110 100 126 92C124 108 112 114 100 114C88 114 76 108 74 92Z', '#4A0A1C') + fill('M78 95C92 101 108 101 122 95L120 101C108 106 92 106 80 101Z', '#fff') + fill('M81 98L85 111L90 101ZM119 98L115 111L110 101Z', '#fff') +
        fill('M100 123L82 115V133ZM100 123L118 115V133Z', capa[1]) + fill('M100 122L84 117V129ZM100 122L116 117V129Z', capa[0]) + dot(100, 123, 4, '#7A0D16')
    },
  },
  frankenstein: {
    bg: '#127C8A', base: '#A9B4C8',
    bgArt: fill('M172 6L150 48H166L152 84L188 38H171L186 6ZM22 10L34 40H22L34 68L6 32H18L8 10Z', '#FFE27A'),
    // livro: pele amarelada, cabelo preto comprido, dentes brancos, lábio escuro.
    art: () => {
      const pele = ['#F0D476', '#C79A3C'], cabelo = ['#2F2A4A', '#17132B']
      return legs(['#5A6178', '#393F52'], ['#4A2A1A', '#2C150B']) +
        vol('M100 16C52 14 40 50 46 90C48 108 44 120 42 128H158C156 120 152 108 154 90C160 50 148 14 100 16Z', cabelo) +
        vol('M66 116H134C146 128 148 150 142 170L132 164L124 173L112 165L100 174L88 165L76 173L68 164L58 170C52 150 54 128 66 116Z', ['#A86238', '#6E3A1C']) +
        fill('M84 116H116L108 148H92Z', '#EADFC6') + fill('M118 146H134V160H118Z', '#D98A3D') + line('M118 142V150M126 142V150M134 142V150M114 154H122', '#4A2413', 2.4) +
        limb('M64 126C46 134 42 146 42 156', ['#A86238', '#6E3A1C'], 17) + ball(42, 160, 10, pele) + limb('M136 126C154 134 158 146 158 156', ['#A86238', '#6E3A1C'], 17) + ball(158, 160, 10, pele) +
        line('M34 152H50M150 152H166', '#4A2413', 2.6) +
        head(pele, 76, 45) +
        vol('M100 20C66 18 50 42 54 84C62 76 66 64 68 54C74 62 82 62 88 54C92 62 102 64 108 54C114 62 126 62 130 52C134 64 138 76 146 84C150 42 134 18 100 20Z', cabelo, -4, -3) + line('M66 38C70 32 76 28 83 26', '#5F578C', 4) +
        face(pele, { y: 84, brow: 'triste', mouth: null }) +
        line('M84 104C94 110 108 110 118 102', '#2A1030', 8) + line('M88 105C96 108 106 108 114 104', '#fff', 3.4) +
        line('M126 94L138 108M126 104L135 97M131 109L140 102M64 68L80 74M68 76L71 66M74 78L77 69', '#7A5A1E', 2.8)
    },
  },
  alice: {
    bg: '#5FD0A5', base: '#FF5A7A',
    baseArt: `<g fill="#fff" opacity=".9"><path d="M52 180L62 176L72 180L62 184ZM130 190L140 186L150 190L140 194Z"/></g>`,
    // livro: o coelho atrasado, a carta de copas. Vestido e cabelo são nossos.
    art: () => {
      const vest = ['#FF8A2B', '#C9560F'], cab = ['#6B3A1E', '#42210F']
      return vol('M100 18C54 16 42 54 48 88C50 102 48 108 46 114H154C152 108 150 102 152 88C158 54 146 16 100 18Z', cab) +
        vol('M85 160H96V178H85ZM104 160H115V178H104Z', ['#FFFFFF', '#CBD6E4'], -3, 0) + line('M85 168H96M104 168H115', '#FF5A7A', 4) + vol('M97 176V186H77C75 180 80 176 86 176ZM103 176V186H123C125 180 120 176 114 176Z', PRETO, -3, -3) +
        vol('M82 116H118C122 136 132 152 136 164C116 172 84 172 64 164C68 152 78 136 82 116Z', vest) + line('M66 159C86 167 114 167 134 159', '#FFE27A', 5) + line('M80 138C92 142 108 142 120 138', '#fff', 5) +
        limb('M80 124C64 128 56 124 50 116', vest, 13) +
        at(43, 108, 1, vol('M-15 -21H9V13H-15Z', BRANCO, -3, -2) + fill('M-3 5C-13 -3 -11 -11 -6 -11C-4 -11 -3 -9 -3 -8C-3 -9 -2 -11 0 -11C5 -11 7 -3 -3 5Z', '#F23A22'), -14) + ball(50, 118, 7, CLARA) +
        // coelho
        vol('M146 126C140 108 142 98 148 98C154 98 154 112 153 126ZM158 126C158 110 164 98 169 101C174 104 170 118 164 129Z', BRANCO, -2, -1) + vol('M144 158H168C176 172 174 184 168 188H144C138 184 136 172 144 158Z', ['#3F7FD9', '#234F96'], -4, -2) + ball(156, 142, 18, BRANCO, -4, -2) +
        dot(150, 140, 3, INK) + dot(162, 140, 3, INK) + fill('M153 146H159L156 150Z', '#FF7D9C') + dot(150, 170, 9, OURO[1]) + dot(149, 169, 7.4, '#fff') + line('M149 165V169L152 171', INK, 2) +
        limb('M120 124C132 130 136 138 138 148', vest, 13) + ball(139, 150, 7, CLARA) +
        head(CLARA, 74, 44, false) +
        vol('M100 18C64 16 50 42 54 90C62 86 66 76 67 64H133C134 76 138 86 146 90C150 42 136 16 100 18Z', cab, -5, -3) + line('M80 42V60M94 40V60M108 40V60M121 43V60', cab[1], 2.6) + shine('M70 40C74 33 80 29 87 27') +
        face(CLARA, { y: 86, mouth: 'aberta', brow: null, cheeks: true, look: 3 })
    },
  },
  pinoquio: {
    bg: '#3AA7FF', base: '#FF7F50',
    // livro: roupa de papel florido, sapato de casca de árvore, gorro de miolo de pão.
    art: () => {
      const papel = ['#FFF3D6', '#D9BE8C']
      return vol('M84 150H95V176H84ZM105 150H116V176H105Z', MADEIRA, -3, 0) + dot(89.5, 163, 4.5, MADEIRA[1]) + dot(110.5, 163, 4.5, MADEIRA[1]) + vol('M97 173V186H75C72 178 78 173 84 173ZM103 173V186H125C128 178 122 173 116 173Z', MARROM, -3, -3) +
        limb('M78 126L58 134L50 116', MADEIRA, 11) + dot(58, 134, 6.5, MADEIRA[1]) + ball(49, 112, 8, MADEIRA) + limb('M122 126L142 136L138 152', MADEIRA, 11) + dot(142, 136, 6.5, MADEIRA[1]) + ball(138, 155, 8, MADEIRA) +
        vol('M78 116H122L128 158C112 164 88 164 72 158Z', papel) +
        flower(88, 134, 0.42, '#F23A22') + flower(108, 146, 0.42, '#7B4DFF') + flower(112, 127, 0.42, '#17A398') + flower(88, 153, 0.42, '#17A398') +
        vol('M80 114H120C126 122 120 128 114 126C106 132 94 132 86 126C80 128 74 122 80 114Z', ['#17B8A6', '#0E7C70'], -4, -2) +
        head(MADEIRA, 80, 43) + line('M124 48C134 58 137 72 135 88M116 46C127 58 130 72 128 92M66 104C72 112 80 116 88 118', '#CF9250', 3) +
        fill('M58 66C60 50 72 40 86 38L80 54L92 46L96 58L106 44L114 58L122 46C134 50 141 58 142 68Z', '#4A2A1A') +
        vol('M100 -2C92 16 76 34 60 50C80 58 120 58 140 50C124 36 108 18 100 -2Z', ['#F2CF94', '#C08A45']) + line('M62 50C82 58 118 58 138 50', '#A9682A', 5) + dot(98, 26, 2.5, '#C08A45') + dot(88, 40, 2.5, '#C08A45') + dot(108, 42, 2.5, '#C08A45') +
        face(MADEIRA, { x: 102, y: 80, mouth: null, brow: 'arteiro', nose: false, look: -1 }) + line('M90 112C99 117 112 115 119 107', '#7A3A16', 4) +
        vol('M103 92C76 91 42 90 14 91C5 93 5 103 14 104C44 107 76 108 104 106C112 103 112 94 103 92Z', ['#F6C88A', '#B87B3D'], -1, -4) + line('M46 96V101M68 96V102', '#B87B3D', 2.6)
    },
  },
  'peter-pan': {
    bg: '#22378F', base: '#5FE3B4',
    bgArt: star(28, 44, 1.1) + star(176, 60, 0.9) + star(22, 126, 0.6) + star(170, 22, 0.6),
    baseArt: '<ellipse cx="102" cy="183" rx="30" ry="5" fill="#000" opacity=".3"/>',
    // livro: vestido de folha seca, dente de leite, flauta de Pã. Voa sobre a base.
    art: () => {
      const f = ['#F08A24', '#B5520E'], cab = ['#D9722B', '#9A430F']
      return limb('M92 146C88 158 78 164 66 162', CLARA, 13) + limb('M110 146C114 158 110 166 104 174', CLARA, 13) +
        limb('M122 122C136 128 142 138 132 146', CLARA, 12) +
        vol('M78 114H122L128 140L134 152L122 150L116 162L107 152L98 164L90 152L78 158L76 146L66 146L74 134Z', f) + line('M86 122L92 140M88 130L82 134M112 122L108 142M110 130L117 134M100 126V150', '#FFD27A', 3) +
        vol('M80 112L90 128L100 116L110 128L120 112Z', ['#C9342A', '#8A1C14'], -3, -1) +
        head(CLARA, 72, 44) +
        vol('M56 68C44 62 44 48 54 46C46 34 56 24 66 28C66 14 82 10 90 18C96 6 114 8 116 18C128 10 142 20 138 32C152 32 154 48 146 54C152 60 150 66 144 70C138 66 134 58 132 50C124 58 114 58 108 48C100 60 88 60 82 52C76 62 66 68 56 68Z', cab) +
        fill('M120 22C126 10 138 6 148 10C144 20 134 28 120 22Z', '#C9342A') + fill('M118 24C110 14 110 6 114 0C122 6 124 14 118 24Z', '#F2B02E') +
        face(CLARA, { y: 80, mouth: 'riso', brow: 'arteiro', browColor: '#9A430F' }) + line('M92 99V108M101 100V110', '#D5DEEA', 2) +
        // flauta de Pã
        at(49, 124, 1, vol('M-15 -10H-8V16H-15ZM-7 -10H0V12H-7ZM1 -10H8V8H1ZM9 -10H16V4H9Z', ['#F2CF94', '#A9682A'], -2, 0) + line('M-16 -3H17', '#C9342A', 4), -14) + limb('M78 122C68 130 62 132 56 130', CLARA, 12) + ball(55, 130, 7, CLARA) +
        dot(164, 100, 13, '#FFF3B0') + star(164, 100, 1.5, '#fff')
    },
  },
  'capitao-gancho': {
    bg: '#12B5C9', base: '#B5652B', baseArt: line('M46 178H154M42 186H158M80 171V178M118 178V186M72 186V194M130 186V193', '#7C3F14', 2.6),
    // livro: cachos pretos feito velas, olho azul, roupa de rei antigo.
    art: () => {
      const cas = ['#3A4BA8', '#232C6E'], cab = ['#2F2A4A', '#17132B']
      return vol('M83 156H97V174H83ZM103 156H117V174H103Z', BRANCO, -3, 0) + vol('M98 170V187H72C70 179 76 176 83 176V170ZM102 170V187H128C130 179 124 176 117 176V170Z', cab, -3, -3) +
        [[50, 84], [48, 100], [51, 116], [150, 84], [152, 100], [149, 116]].map(([x, y]) => ball(x, y, 11, cab)).join('') +
        vol('M74 114H126C138 130 142 150 142 166C130 172 122 170 116 164H84C78 170 70 172 58 166C58 150 62 130 74 114Z', cas) + fill('M88 114H112L108 162H92Z', '#FFF3D6') + line('M88 116L92 162M112 116L108 162', OURO[0], 4) + dot(100, 138, 2.8, OURO[1]) + dot(100, 150, 2.8, OURO[1]) +
        vol('M86 112H114L110 126L100 134L90 126Z', BRANCO, -3, -2) +
        limb('M72 124C54 130 48 124 46 116', cas, 16) + vol('M36 104H56V116H36Z', BRANCO, -3, -2) + vol('M40 98H52V106H40Z', MARROM, -2, 0) + line('M46 98V80C46 56 18 58 20 80', '#6E7C94', 11) + line('M45 97V80C45 59 19 60 20 79', '#F4F8FD', 6) +
        limb('M128 124C146 130 148 142 134 150', cas, 16) + ball(131, 151, 8, CLARA) +
        head(CLARA, 80, 43, false) + dot(146, 96, 4, OURO[0]) +
        vol('M88 116C94 112 106 112 112 116L100 134Z', cab, -2, -1) +
        fill('M56 74C58 54 74 46 100 46C126 46 142 54 144 74C134 66 122 62 100 62C78 62 66 66 56 74Z', cab[1]) +
        // chapéu sem pluma
        vol('M100 8C76 8 66 24 64 44H136C134 24 124 8 100 8Z', cab) + vol('M28 42C44 34 52 48 72 50C92 40 108 40 128 50C148 48 156 34 172 42C168 62 144 70 100 66C56 70 32 62 28 42Z', cab, -4, -4) + line('M32 46C46 40 54 53 73 55C92 46 108 46 127 55C146 53 154 40 168 46', OURO[0], 4) +
        fill('M100 20C108 20 112 25 111 31C110 34 107 35 106 38H94C93 35 90 34 89 31C88 25 92 20 100 20Z', '#fff') + dot(96, 29, 2.4, INK) + dot(104, 29, 2.4, INK) +
        face(CLARA, { y: 85, mouth: null, brow: 'bravo', eye: '#2F6FE0' }) + line('M88 105C96 101 106 101 114 107', '#8F3A2C', 4)
    },
  },
  'chapeuzinho-vermelho': {
    bg: '#A8DB5A', base: '#8A5530',
    bgArt: `<g fill="#6FAE34"><path d="M22 186V120H34V186ZM166 186V110H180V186Z"/><circle cx="28" cy="100" r="34"/><circle cx="174" cy="86" r="38"/></g><g fill="#2B4A17"><circle cx="172" cy="90" r="0"/><path d="M160 84L172 88L160 92ZM190 84L178 88L190 92Z"/></g>`,
    art: () =>
      legs(BRANCO, MARROM) +
      vol('M76 112H124C140 128 148 150 148 168C120 178 80 178 52 168C52 150 60 128 76 112Z', VERMELHO, -9, -2) +
      vol('M88 120H112L120 168H80Z', ['#FFF3D6', '#D9BE8C'], -4, -1) + line('M84 146C94 150 106 150 116 146', '#17A398', 4) +
      vol('M100 6C62 12 44 44 46 80C48 106 66 126 100 126C134 126 152 106 154 80C156 44 138 12 100 6Z', VERMELHO) + shine('M66 42C70 32 77 25 86 20') +
      fill('M100 34C72 34 58 56 58 82C58 104 74 120 100 120C126 120 142 104 142 82C142 56 128 34 100 34Z', '#8A1509') +
      vol('M100 40C76 40 62 58 62 82C62 104 78 119 100 119C122 119 138 104 138 82C138 58 124 40 100 40Z', MORENA) +
      vol('M100 39C76 39 62 56 62 82C80 80 98 68 104 52C110 66 124 78 138 82C138 56 124 39 100 39Z', ['#4A2A1A', '#2C150B'], -4, -2) +
      face(MORENA, { y: 86, mouth: 'torto', brow: null, cheeks: true, look: 4, lash: true }) +
      limb('M72 118C62 128 62 138 66 146', ['#4A2A1A', '#2C150B'], 11) + limb('M128 118C138 128 138 138 134 146', ['#4A2A1A', '#2C150B'], 11) + dot(66, 146, 5, '#FFC21F') + dot(134, 146, 5, '#FFC21F') +
      vol('M90 120H110L106 130H94Z', ['#FF5A41', '#C92A18'], -3, -1) +
      // cesta
      line('M128 158C128 134 162 134 162 158', '#7C3F14', 6) + ball(138, 154, 9, ['#E8AC55', '#B27726']) + ball(152, 153, 9, ['#E8AC55', '#B27726']) + vol('M122 156H168L162 182H128Z', ['#D98A3D', '#96541A']) + line('M126 165H165M128 174H163M138 158V180M152 158V180', '#96541A', 2.4) +
      limb('M124 128C138 132 146 134 146 140', VERMELHO, 14) + ball(146, 142, 7, MORENA),
  },
  cinderela: {
    bg: '#8B5CF6', base: '#FF9BD2',
    bgArt: dot(30, 34, 24, '#FFF3D6') + line('M30 34V18M30 34L24 23', '#5B2A86', 4) + dot(30, 34, 3, '#5B2A86'),
    // livro: vestido de ouro, abóbora, sapato de vidro. Cabelo cacheado é nosso.
    art: () => {
      const cab = ['#4A2A2A', '#2A1416']
      return [[60, 44, 17], [80, 28, 18], [104, 23, 19], [128, 32, 18], [143, 52, 17], [149, 76, 16], [148, 98, 15], [52, 66, 16], [50, 88, 16], [54, 106, 13]].map(([x, y, r]) => ball(x, y, r, cab)).join('') +
        vol('M108 160H119V180H108Z', NEGRA, -3, 0) + vol('M108 176H122C132 180 130 187 124 187H106Z', NEGRA, -3, -2) +
        vol('M84 118H116C120 136 142 154 146 174C116 184 80 184 52 174C58 154 80 136 84 118Z', OURO) + line('M56 168C84 178 114 178 142 168', '#FFF3B0', 5) + star(84, 156, 0.7, '#fff') + star(112, 150, 0.6, '#fff') + star(100, 167, 0.5, '#fff') +
        fill('M76 160L90 158L92 170L78 172Z', '#E07A2B') + line('M76 156V163M84 155V162M92 166H86', '#7C3F14', 2) +
        limb('M82 124C64 128 58 138 66 148', NEGRA, 11) + limb('M118 124C138 132 156 130 164 118', NEGRA, 11) +
        at(167, 97, 1.45, fill('M-16 -4C-16 -14 -8 -18 -4 -12C2 -4 10 2 18 3C22 4 21 10 16 10H-4L-10 2V10H-15Z', '#A9E6FF') + line('M-12 -8C-8 -10 -6 -6 -2 -2', '#fff', 3.5) + fill('M-4 10L-10 2L-15 10V2C-6 4 6 6 20 6C20 9 18 10 16 10Z', '#3FA7E0')) + star(186, 72, 0.9, '#fff') + ball(165, 114, 7, NEGRA) +
        head(NEGRA, 78, 42) +
        vol('M100 34C74 32 58 50 58 76C70 72 78 64 82 56C98 66 124 68 142 76C142 50 126 34 100 34Z', cab, -4, -2) + line('M62 58C76 44 122 42 138 58', '#FFC93C', 7) +
        face(NEGRA, { y: 86, mouth: 'riso', brow: null, lash: true }) + line('M70 100L78 104M71 106L77 109', '#B9A9B4', 3.5, ' opacity=".7"') +
        // abóbora
        vol('M34 178C34 164 46 160 54 162C62 160 74 164 74 178C74 190 64 193 54 192C44 193 34 190 34 178Z', ['#FF8A1F', '#C9560F'], -4, -2) + line('M48 164C44 172 44 184 48 190M60 164C64 172 64 184 60 190', '#C9560F', 2.6) + line('M54 162C54 156 57 154 60 154', '#2F6B43', 5)
    },
  },
  'branca-de-neve': {
    bg: '#17938A', base: '#F4FAFF',
    bgArt: `<g fill="#fff">${[[24, 30], [48, 96], [20, 140], [176, 26], [160, 78], [182, 120], [150, 14], [40, 58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/>`).join('')}</g>`,
    // livro: branca como a neve, vermelha como o sangue, cabelo preto. Roupa nossa.
    art: () => {
      const cab = ['#2F2A4A', '#15112A'], v = ['#D8243C', '#8F1028']
      return vol('M100 20C54 18 44 50 48 84C50 108 42 130 48 150H152C158 130 150 108 152 84C156 50 146 18 100 20Z', cab) +
        legs(BRANCO, cab) + vol('M80 116H120C126 136 138 154 142 170C118 178 82 178 58 170C62 154 74 136 80 116Z', v) + line('M61 166C84 174 116 174 139 166', '#fff', 8) + line('M100 128V164', '#FF7D8E', 3) +
        limb('M80 124C64 130 60 140 68 150', v, 14) + limb('M120 124C138 130 146 126 148 118', v, 14) +
        vol('M76 112H124C132 120 126 130 118 128C106 134 94 134 82 128C74 130 68 120 76 112Z', BRANCO, -3, -3) +
        head(PALIDA, 74, 44, false) +
        vol('M100 20C66 18 50 42 54 88C70 82 84 66 90 48C104 66 128 78 146 88C150 42 134 18 100 20Z', cab, -5, -3) + line('M68 42C73 33 81 28 89 27', '#6A62A0', 5) +
        face(PALIDA, { y: 86, mouth: null, brow: null, lash: true, cheeks: true, look: 3 }) + fill('M90 104C94 100 98 101 100 103C102 101 106 100 110 104C106 112 94 112 90 104Z', '#D8102E') +
        limb('M50 104C40 122 46 140 56 152', cab, 13) + ball(149, 116, 7, PALIDA) +
        // maçã mordida
        vol('M150 92C142 84 128 90 130 106C132 120 142 126 150 122C158 126 168 120 170 106L163 104L165 97L158 96C160 90 154 89 150 92Z', ['#F2283C', '#A80F28'], -4, -2) + line('M150 92C150 84 154 81 158 80', '#5B2B16', 4) + fill('M152 86C158 76 168 78 172 84C166 90 158 91 152 86Z', '#5FC24A') + shine('M137 102C138 98 140 96 143 95') + ball(142, 122, 7, PALIDA)
    },
  },
  rapunzel: {
    bg: '#17A398', base: '#D7DCE6',
    bgArt: `<path d="M150 186V76H190V186Z" fill="#0F7A72"/><path d="M144 78L170 34L196 78Z" fill="#0B5F59"/><path d="M162 116V104A8 8 0 0 1 178 104V116Z" fill="#FFE27A"/>`,
    // conto: a trança de ouro que serve de corda. Aqui ela dá a volta na base.
    art: () => {
      const cab = ['#FFD24A', '#D99A10'], v = ['#FF6A4A', '#C23A1C']
      return vol('M100 18C56 16 44 48 48 82C50 100 48 112 52 122H148C152 112 150 100 152 82C156 48 144 16 100 18Z', cab) +
        legs(BRANCO, ['#2F6BD9', '#1C4596']) + vol('M80 116H120C126 136 134 154 138 168C116 176 84 176 62 168C66 154 74 136 80 116Z', v) + fill('M90 118H110L106 146H94Z', '#FFF3D6') + line('M92 124L108 131M108 124L92 131M94 137L107 143M107 137L94 143', '#8A2A12', 2.4) + line('M65 163C84 171 116 171 135 163', '#FFE27A', 4) +
        limb('M80 124C66 130 62 140 70 146', v, 13) + ball(73, 148, 7, CLARA) +
        head(CLARA, 74, 44, false) +
        vol('M100 18C66 16 50 40 54 86C72 80 104 68 116 46C120 62 132 78 146 86C150 40 134 16 100 18Z', cab, -5, -3) + shine('M70 40C75 32 82 27 90 26') +
        face(CLARA, { y: 86, mouth: 'riso', brow: null, lash: true, cheeks: true }) +
        // trança
        limb('M142 92C158 112 154 136 150 152C146 172 128 182 100 184C70 186 46 180 42 192C40 204 52 210 62 206', cab, 20) +
        line('M140 104L156 102M145 116L160 116M145 129L159 131M142 142L156 146M136 154L150 162M126 163L136 175M112 168L116 182M96 170L96 185M80 172L76 186M62 174L54 188', '#C2850A', 3) + line('M52 208L56 198', '#F23A22', 8) +
        limb('M120 124C132 128 140 128 146 124', v, 13) + ball(149, 122, 8, CLARA)
    },
  },
  'robin-hood': {
    bg: '#FF9A3D', base: '#7A4A24', baseArt: dot(56, 187, 5, '#FFC93C') + dot(66, 191, 5, '#FFC93C') + dot(144, 188, 5, '#FFC93C'),
    // balada antiga: capuz (hood) verde, arco e flecha. Sem chapéu de pena.
    art: () => {
      const g = ['#3FA35B', '#22693A'], barba = ['#C2652A', '#8A3D10']
      return line('M138 122L156 74', '#7C3F14', 12) + line('M146 82L152 58M152 86L162 62', '#D9BE8C', 3) + fill('M148 60L148 48L156 46L156 62ZM158 64L160 50L168 52L165 66Z', '#fff') +
        legs(['#A9793F', '#6F4A1E'], MARROM) +
        vol('M78 114H122L130 164L118 158L110 166L100 158L90 166L82 158L70 164Z', g) + line('M74 142C90 147 110 147 126 142', '#6B3A17', 7) + fill('M94 139H106V150H94Z', '#FFC93C') + line('M84 118L118 142', '#6B3A17', 5) +
        limb('M122 124C138 130 142 142 130 148', g, 14) + ball(127, 149, 7, CLARA) +
        vol('M100 2C88 14 50 32 46 78C44 104 60 128 100 128C140 128 156 104 154 78C150 40 122 22 100 2Z', g) +
        fill('M100 32C72 34 58 54 58 82C58 104 74 120 100 120C126 120 142 104 142 82C142 54 128 34 100 32Z', '#174C28') +
        vol('M100 40C76 40 63 58 63 82C63 104 78 120 100 120C122 120 137 104 137 82C137 58 124 40 100 40Z', CLARA) +
        vol('M63 84C68 96 80 98 100 96C120 98 132 96 137 84C139 108 122 124 100 124C78 124 61 108 63 84Z', barba, -4, -2) + fill('M70 58C80 46 92 44 100 50C108 44 122 46 130 58C120 58 108 60 100 58C92 60 80 60 70 58Z', barba[0]) +
        face(CLARA, { y: 80, mouth: null, brow: 'arteiro', browColor: '#8A3D10' }) + `<g transform="translate(100 102)">${MOUTH.riso}</g>` +
        line('M44 90C18 104 18 160 44 174', '#7C3F14', 7) + line('M44 90L44 174', '#FFF3D6', 2) + line('M22 132H72', '#D9BE8C', 4) + fill('M10 132L24 125V139Z', '#8F9DB3') +
        limb('M78 124C62 130 52 134 34 132', g, 14) + ball(30, 132, 8, CLARA)
    },
  },
  'rei-arthur': {
    bg: '#E0354B', base: '#AEB8C9', baseArt: line('M58 178L66 184L60 191M138 180L132 187L140 193', '#6E7A90', 3),
    // lenda: o menino que tirou a espada da pedra, já rei.
    art: () => {
      const capa = ['#3566E0', '#1D3C96'], barba = ['#A8703A', '#6E431B']
      return vol('M72 114H128C146 130 154 158 156 180C132 188 68 188 44 180C46 158 54 130 72 114Z', capa, -9, -2) +
        legs(PRATA, PRATA) + vol('M78 116H122L128 160C112 166 88 166 72 160Z', PRATA) + vol('M84 124H116V150L100 164L84 150Z', OURO, -4, -2) + fill('M100 130L104 140H114L106 146L109 156L100 150L91 156L94 146L86 140H96Z', '#C9243C') +
        limb('M76 122C58 132 58 148 74 154', PRATA, 14) + limb('M124 124C142 134 158 134 166 122', PRATA, 14) +
        vol('M70 112H130C138 122 130 130 120 128C108 134 92 134 80 128C70 130 62 122 70 112Z', BRANCO, -3, -3) + `<g fill="${INK}"><circle cx="80" cy="121" r="2"/><circle cx="120" cy="121" r="2"/></g>` +
        vol('M54 74C48 92 52 108 58 114H142C148 108 152 92 146 74Z', barba) +
        head(CLARA, 78, 43, false) +
        vol('M57 80C64 96 78 98 100 94C122 98 136 96 143 80C148 110 128 132 100 134C72 132 52 110 57 80Z', barba) + line('M88 122L91 128M100 122V130M112 122L109 128', barba[1], 2.6) +
        fill('M57 70C58 52 74 44 100 44C126 44 142 52 143 70C130 60 118 58 100 58C82 58 70 60 57 70Z', barba[0]) +
        face(CLARA, { y: 80, mouth: null, brow: 'alegre', browColor: barba[1] }) + line('M88 104C96 110 106 110 113 102', '#fff', 5) +
        vol('M54 52L48 12L72 30L84 6L100 26L116 6L128 30L152 12L146 52C120 44 80 44 54 52Z', OURO) + dot(100, 38, 5, '#F23A22') + dot(76, 41, 4, '#3FA7FF') + dot(124, 41, 4, '#3FA7FF') + dot(48, 12, 4, '#FFE27A') + dot(84, 6, 4, '#FFE27A') + dot(116, 6, 4, '#FFE27A') + dot(152, 12, 4, '#FFE27A') +
        // espada fincada, com as duas mãos no cabo
        vol('M160 104V34L168 20L176 34V104Z', ['#F4F8FD', '#9DABBF'], -7, 0) + line('M152 105H184', '#B87800', 9) + line('M152 104H183', '#FFC93C', 5) + line('M168 108V126', '#5B2B16', 7) + dot(168, 130, 5.5, '#FFC93C') + ball(167, 117, 9, PRATA)
    },
  },
  'dom-quixote': {
    bg: '#F6B545', base: '#C4532B',
    bgArt: `<path d="M20 186L28 92H60L68 186Z" fill="#FFF3D6"/><path d="M24 94L44 68L64 94Z" fill="#C4532B"/><g stroke="#8A4A1C" stroke-width="5" stroke-linecap="round"><path d="M44 96L16 62M44 96L74 66M44 96L18 128M44 96L72 128"/></g><circle cx="44" cy="96" r="5" fill="#8A4A1C"/>`,
    // livro: magro, armadura velha e uma bacia de barbeiro no lugar do elmo.
    art: () => {
      const barba = ['#E9E3DA', '#A89E94']
      return line('M164 26V186', '#6B3A17', 10) + line('M162.500 26V186', '#A5632F', 5) + vol('M164 0L177 28H151Z', ['#E4EBF5', '#7E8CA3'], -5, 0) + fill('M160 32H128L138 43L128 54H160Z', '#C9243C') +
        vol('M87 148H96V178H87ZM104 148H113V178H104Z', PRATA, -3, 0) + dot(91.5, 162, 6, PRATA[1]) + dot(108.5, 162, 6, PRATA[1]) + vol('M97 175V187H76C73 179 80 175 86 175ZM103 175V187H124C127 179 120 175 114 175Z', PRATA, -3, -3) +
        vol('M82 116H118L116 152H84Z', PRATA) + line('M100 122V150M86 136H114', '#6E7A90', 2.6) + dot(92, 128, 2, '#6E7A90') + dot(108, 128, 2, '#6E7A90') +
        limb('M82 124C68 130 64 142 74 150', PRATA, 11) + limb('M118 124C138 132 150 130 160 126', PRATA, 11) + dot(138, 131, 6, PRATA[1]) + ball(163, 126, 8, CLARA) +
        ball(66, 82, 8, CLARA) + ball(134, 82, 8, CLARA) + vol('M66 52H134V84C134 108 120 122 100 122C80 122 66 108 66 84Z', CLARA) +
        fill('M66 56H76V84C70 80 66 72 66 56ZM134 56H124V84C130 80 134 72 134 56Z', barba[1]) +
        vol('M86 108H114C116 122 108 138 100 152C92 138 84 122 86 108Z', barba, -3, -2) +
        face(CLARA, { y: 80, mouth: null, brow: 'triste', browColor: '#A89E94', nose: false }) + vol('M100 78C105 88 109 96 105 100C99 103 92 101 93 96C96 90 99 86 100 78Z', ['#F0BE94', '#D0905F'], -3, -1) +
        vol('M100 102C92 96 80 100 68 94C70 108 86 114 100 108C114 114 130 108 132 94C120 100 108 96 100 102Z', barba, -3, -2) +
        vol('M66 48C66 30 80 22 100 22C120 22 134 30 134 48Z', ['#E8B93A', '#A8740C']) + vol('M66 44C84 40 116 40 134 44C148 47 157 54 160 62C158 69 146 70 134 67C124 64 120 56 100 56C80 56 76 64 66 67C54 70 42 69 40 62C43 54 52 47 66 44Z', OURO, -3, -4) + shine('M76 38C79 32 85 29 92 28') + dot(54, 59, 2.4, '#A8740C') + dot(74, 53, 2.4, '#A8740C') + dot(126, 53, 2.4, '#A8740C') + dot(146, 59, 2.4, '#A8740C') + line('M114 29L119 35L114 39', '#A8740C', 3)
    },
  },
  dorothy: {
    bg: '#2FB36B', base: '#FFC93C',
    bgArt: '<g fill="#7BE3A2"><path d="M8 186V96L20 72L32 96V186ZM36 186V60L46 34L56 60V186ZM146 186V70L157 42L168 70V186ZM172 186V104L183 82L194 104V186Z"/></g>',
    baseArt: line('M44 176H156M38 184H162M66 170V176M100 168V176M134 170V176M54 176V184M84 176V184M118 176V184M148 176V184M70 184V193M102 184V195M134 184V193', '#C98A00', 2.4),
    // livro: sapato de PRATA, touca cor-de-rosa contra o sol, e o Totó.
    art: () => {
      const touca = ['#FFA8CF', '#D9649B'], cab = ['#A5602B', '#6E3C1A'], v = ['#FFF8EC', '#CFC2AE']
      return vol('M84 156H96V178H84ZM104 156H116V178H104Z', CLARA, -3, 0) + vol('M98 172V187H72C69 178 76 175 84 176V172ZM102 172V187H128C131 178 124 175 116 176V172Z', ['#EDF3FA', '#8C9BB2'], -3, -3) + star(76, 178, 0.6, '#fff') + star(124, 178, 0.6, '#fff') +
        vol('M80 116H120C126 136 134 150 138 162C116 170 84 170 62 162C66 150 74 136 80 116Z', v) + line('M76 132C92 137 108 137 124 132M70 146C90 153 110 153 130 146M88 118L80 164M100 118V167M112 118L120 164', '#2E9C62', 3) +
        limb('M80 124C64 130 62 142 72 148', v, 13) + ball(74, 150, 7, CLARA) +
        [[62, 29], [80, 19], [100, 16], [120, 19], [138, 29], [150, 43], [156, 62], [156, 82], [50, 43], [44, 62], [44, 82], [49, 99], [151, 99]].map(([x, y]) => ball(x, y, 12, touca)).join('') + fill('M100 14C58 14 44 48 46 84C50 108 64 116 76 118H124C136 116 150 108 154 84C156 48 142 14 100 14Z', touca[0]) + 
        fill('M100 28C70 28 56 52 58 82C60 106 76 120 100 120C124 120 140 106 142 82C144 52 130 28 100 28Z', '#B84A80') +
        vol('M100 36C76 36 62 56 62 82C62 104 78 119 100 119C122 119 138 104 138 82C138 56 124 36 100 36Z', CLARA) +
        vol('M100 35C74 35 60 56 62 88C70 84 74 76 76 66C92 70 108 66 116 56C122 68 128 80 138 88C140 56 126 35 100 35Z', cab, -4, -2) +
        face(CLARA, { y: 88, mouth: 'riso', brow: null, cheeks: true }) + dot(84, 100, 1.6, '#C9764A') + dot(78, 98, 1.6, '#C9764A') + dot(118, 100, 1.6, '#C9764A') + dot(123, 98, 1.6, '#C9764A') +
        fill('M100 122L82 114V132ZM100 122L118 114V132Z', '#F2408F') + dot(100, 123, 5, '#B8206A') +
        limb('M64 108C58 118 60 130 62 140', cab, 13) + line('M57 118L67 120M57 129L67 130', cab[1], 2.6) + line('M58 142H67', '#2E9C62', 7) + limb('M136 108C142 114 142 120 141 126', cab, 13) +
        // Totó no braço
        limb('M120 124C138 132 142 146 130 154', v, 13) +
        vol('M132 142C124 132 128 124 134 126C140 122 158 122 164 126C170 124 174 132 166 142C172 156 170 172 162 178H136C128 172 126 156 132 142Z', ['#4B4458', '#26202F']) + dot(142, 142, 3.4, '#fff') + dot(156, 142, 3.4, '#fff') + dot(142, 143, 2, INK) + dot(156, 143, 2, INK) + `<ellipse cx="149" cy="151" rx="5" ry="3.500" fill="${INK}"/>` + line('M149 155V159', '#FF7D9C', 5) + ball(132, 158, 8, CLARA)
    },
  },
  medusa: {
    bg: '#8A3FB0', base: '#C4CBD6', baseArt: line('M54 180L62 185L58 191M146 182L138 187', '#7E899B', 3),
    // mito: cobra no lugar do cabelo, quem olha vira pedra.
    art: () => {
      const cobra = ['#3FBF6B', '#1F7A40'], pele = ['#BFD98A', '#84A34E']
      const s = (d, x, y, r) => limb(d, cobra, 14) + at(x, y, 1, fill(oval(0, 0, 11, 9), cobra[1]) + fill(oval(-1, -1.5, 10, 7.5), cobra[0]) + dot(-4, -3, 2.6, '#FFE27A') + dot(4, -3, 2.6, '#FFE27A') + dot(-4, -3, 1.2, INK) + dot(4, -3, 1.2, INK) + line('M0 8V14M0 14L-3 17M0 14L3 17', '#F2285A', 2.2), r)
      return '<g transform="translate(0 6)">' + s('M70 60C44 66 30 82 38 102', 36, 106, 14) + s('M130 60C156 66 170 82 162 102', 164, 106, -14) + s('M64 52C42 46 28 52 22 66', 21, 68, 30) + s('M136 52C158 46 172 52 178 66', 179, 68, -30) +
        s('M74 44C62 30 52 22 42 26', 40, 27, 60) + s('M126 44C138 30 148 22 158 26', 160, 27, -60) + '</g>' +
        legs(pele, OURO) + vol('M80 116H120C124 138 132 158 136 174C114 182 86 182 64 174C68 158 76 138 80 116Z', BRANCO) + line('M78 146C92 151 108 151 122 146', '#FFC93C', 6) + line('M90 152L84 176M106 152L112 177', '#CBD6E4', 3) + line('M84 118C92 128 108 128 116 118', '#FFC93C', 5) +
        limb('M80 124C62 130 56 142 68 150', pele, 12) + limb('M120 124C138 130 144 142 132 150', pele, 12) + line('M59 138L68 141M141 138L132 141', '#FFC93C', 5) +
        s('M90 44C86 34 80 28 78 24', 77, 24, 150) + s('M112 44C114 34 120 28 122 24', 123, 24, 210) +
        head(pele, 76, 43) +
        vol('M57 72C50 58 58 44 70 46C72 32 88 30 94 38C102 28 118 32 120 42C134 40 146 52 143 72C134 72 128 64 126 56C116 64 106 62 102 54C92 64 80 62 76 56C72 66 66 72 57 72Z', cobra, -4, -2) +
        `<g transform="translate(100 84)">${dot(-17, 0, 11, '#FFF3B0')}${dot(17, 0, 11, '#FFF3B0')}${dot(-17, 0, 8, '#FFB02E')}${dot(17, 0, 8, '#FFB02E')}<ellipse cx="-17" cy="0" rx="2.600" ry="7" fill="${INK}"/><ellipse cx="17" cy="0" rx="2.600" ry="7" fill="${INK}"/>${line('M-30 -10L-8 -10M30 -10L8 -10', INK, 5)}${line('M-28 -4L-34 -7M28 -4L34 -7', INK, 3)}</g>` +
        line('M96 94C94 98 102 99 104 96', pele[1], 3.4) + fill('M88 105C94 101 98 103 100 104C102 103 106 101 112 105C108 114 92 114 88 105Z', '#8F1D5A')
    },
  },
  'papai-noel': {
    bg: '#1F8A5B', base: '#F4FAFF',
    bgArt: `<g fill="#fff">${[[22, 30], [44, 76], [18, 116], [178, 40], [186, 96], [156, 12], [26, 160]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.500"/>`).join('')}</g>`,
    art: () =>
      vol('M128 88C150 84 176 100 180 134C182 160 172 180 150 184H122Z', ['#B5763A', '#7A4718']) + line('M134 92C140 98 150 98 156 92', '#FFC93C', 5) +
      vol('M80 160H98V180H80ZM102 160H120V180H102Z', VERMELHO, -3, 0) + vol('M99 172V188H70C67 179 75 175 82 175V172ZM101 172V188H130C133 179 125 175 118 175V172Z', PRETO, -3, -3) +
      vol('M74 114H126C146 126 150 154 138 170C116 178 84 178 62 170C50 154 54 126 74 114Z', VERMELHO, -9, -2) + line('M59 164C84 174 116 174 141 164', '#fff', 9) + line('M56 150C84 158 116 158 144 150', '#26202F', 8) + fill('M91 147H109V163H91Z', '#FFC93C') + fill('M95 151H105V159H95Z', '#26202F') +
      limb('M70 126C52 128 44 120 42 110', VERMELHO, 17) + line('M35 112L50 108', '#fff', 8) + ball(41, 100, 9, ['#3FA35B', '#22693A']) + limb('M130 126C148 130 152 118 150 108', VERMELHO, 17) + line('M142 107L158 109', '#fff', 8) + ball(151, 99, 9, ['#3FA35B', '#22693A']) +
      head(CLARA, 78, 43) +
      vol('M54 78C56 92 70 92 100 90C130 92 144 92 146 78C156 104 146 124 132 128C128 140 114 138 110 146C104 154 96 154 90 146C86 138 72 140 68 128C54 124 44 104 54 78Z', BRANCO, -5, -3) +
      vol('M56 58C54 30 78 8 112 10C146 12 166 34 168 60L158 62C152 52 144 46 136 46C142 50 143 54 144 58Z', VERMELHO) + ball(164, 68, 11, BRANCO) + vol('M54 48H146C159 48 159 66 146 66H54C41 66 41 48 54 48Z', BRANCO, -4, -4) + shine('M74 28C80 21 88 18 96 17') +
      face(CLARA, { y: 82, mouth: null, brow: null, cheeks: true, nose: false }) + ball(100, 92, 7, ['#F59A7A', '#D0684A']) +
      vol('M100 99C92 94 80 98 74 106C84 112 94 110 100 106C106 110 116 112 126 106C120 98 108 94 100 99Z', ['#FFFFFF', '#B9C6D8'], -2, -3) + fill('M91 111C96 113 104 113 109 111C108 121 92 121 91 111Z', '#7A1230'),
  },
}

const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 224">${body}</svg>\n`
const SIDE = 'M38 182A62 14 0 0 0 162 182V194A62 14 0 0 1 38 194Z'

/** Recorte do avatar: [x, y, lado]. Se mudar, confira components/game/shared/face-points.ts. */
const CROP = {
  boitata: [28, -4, 144], boto: [18, 0, 150], 'capitao-gancho': [27, 2, 146], curupira: [20, 0, 150], 'dom-quixote': [27, 10, 140],
  lobisomem: [24, 6, 144], medusa: [18, 0, 164], 'mula-sem-cabeca': [22, 2, 150], 'papai-noel': [28, 2, 144], pinoquio: [8, -4, 158],
  'rei-arthur': [27, -2, 146], saci: [27, 0, 146], 'sherlock-holmes': [22, 0, 152], 'peter-pan': [30, 0, 140],
}
/** Têm coisa na mão que sobraria cortada do lado de fora do círculo. */
const INSIDE = ['alice', 'dom-quixote', 'peter-pan', 'rei-arthur', 'robin-hood', 'saci']
/** Embaixo o corte acompanha o círculo do avatar; em cima, chapéu e cabelo podem passar dele. */
const bust = (name, body) => {
  const [x, y, side] = CROP[name] ?? [30, 4, 140]
  const r = side / 2
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${side} ${side}"><clipPath id="${name}-busto"><path d="${INSIDE.includes(name) ? `M${x} ${y + r}A${r} ${r} 0 0 1 ${x + side} ${y + r}` : `M${x} ${y}H${x + side}V${y + r}`}A${r} ${r} 0 0 1 ${x} ${y + r}Z"/></clipPath><g clip-path="url(#${name}-busto)">${body}</g></svg>\n`
}

mkdirSync(new URL('peca/', OUT), { recursive: true })
mkdirSync(FACES, { recursive: true })
for (const [name, p] of Object.entries({ ...FOLK, ...CLASSIC })) {
  slug = name
  n = 0
  const fundo = `<g data-parte="fundo"><rect width="200" height="224" fill="${p.bg}"/>${p.bgArt ?? ''}<path d="M0 186H200V224H0Z" fill="${p.bg}"/><path d="M0 186H200V224H0Z" opacity=".14"/><ellipse cx="113" cy="203" rx="74" ry="12" opacity=".22"/></g>`
  const topo = (fill) => `<ellipse cx="100" cy="182" rx="62" ry="14" fill="${fill}"/>`
  const cor = `var(--peca-base, ${p.base})`
  const base = `<g data-parte="base"><path d="${SIDE}" fill="${p.base}"/><path d="${SIDE}" opacity=".26"/>${topo(p.base)}${topo('#fff" opacity=".18')}${p.baseArt ?? ''}</g>`
  // Na peça o enfeite não pode passar do topo: ali começa o anel da pessoa.
  const baseDaPeca = `<g data-parte="base"><clipPath id="${name}-topo">${topo('#000')}</clipPath>${topo(cor)}${topo('#fff" opacity=".18')}${p.baseArt ? `<g clip-path="url(#${name}-topo)">${p.baseArt}</g>` : ''}</g>`
  const boneco = `<g data-parte="boneco">${p.art()}</g>`
  writeFileSync(new URL(`${name}.svg`, OUT), svg(fundo + base + boneco))
  writeFileSync(new URL(`peca/${name}.svg`, OUT), svg(baseDaPeca + boneco))
  writeFileSync(new URL(`${name}.svg`, FACES), bust(name, boneco))
}
