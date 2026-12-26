// Gera public/cartas/pistas/*.svg: os 5 globos das cartas de poder e o desenho
// dos 6 temas. Mexa aqui e rode `node scripts/generate-pistas-cards.mjs` em
// apps/web, nunca nos SVGs. O nome da carta não vai no desenho: quem escreve é
// o app, com a fonte dele.
import { mkdirSync, writeFileSync } from 'node:fs'

const OUT = new URL('../public/cartas/pistas/', import.meta.url)
const INK = '#160F2B'
const GOLD = ['#FFD23F', '#E58F00']

let id = 0
const n = (v) => +v.toFixed(1)
const oval = (x, y, a, b = a) => `M${n(x - a)} ${n(y)}A${n(a)} ${n(b)} 0 1 1 ${n(x + a)} ${n(y)}A${n(a)} ${n(b)} 0 1 1 ${n(x - a)} ${n(y)}Z`
const poly = (points) => `M${points.map((p) => p.map(n).join(' ')).join('L')}Z`
const around = (count, f) => Array.from({ length: count }, (_, i) => f(i, (i / count) * Math.PI * 2 - Math.PI / 2))
const starPath = (R, r) => poly(around(10, (i, t) => { const q = i % 2 ? r : R; return [Math.cos(t) * q, Math.sin(t) * q] }))

/** Forma com volume: a cor de luz deslocada por cima da sombra. */
function vol(d, light, dark, dx = -5, dy = -3) {
  const clip = `c${++id}`
  return `<clipPath id="${clip}"><path d="${d}"/></clipPath><g clip-path="url(#${clip})"><path d="${d}" fill="${dark}"/><path d="${d}" fill="${light}" transform="translate(${dx} ${dy})"/></g>`
}
const flat = (d, color, extra = '') => `<path d="${d}" fill="${color}"${extra}/>`
const line = (d, color, w = 4, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`
const at = (x, y, s, body, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`
const spark = (x, y, r, c = '#fff') => flat(`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`, c)
const dot = (x, y, r, c = '#fff') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const dots = (list, r, c) => list.map(([x, y]) => dot(x, y, r, c)).join('')
const flake = (x, y, s, r = 0) => at(x, y, s, [0, 60, 120].map((a) => at(0, 0, 1, line('M0 -20V20M-6 -15L0 -9L6 -15M-6 15L0 9L6 15', '#fff', 4.4), a)).join(''), r)
const question = (c) => line('M-9 -10C-9 -22 10 -22 10 -9C10 0 0 -1 0 8', c, 7) + dot(0, 19, 4.6, c)
const miniCard = (x, y, body, light, dark, r) => at(x, y, 1.02, vol('M-22 -31H22Q28 -31 28 -25V25Q28 31 22 31H-22Q-28 31 -28 25V-25Q-28 -31 -22 -31Z', light, dark, -4, -4) + body, r)
const coin = (x, y, s, r) => at(x, y, s, vol(oval(0, 0, 27), '#FFD23F', '#E08A00', -4, -4) + flat(oval(0, 0, 20), '#FFE27A')
  + line('M-15 -6C-15 -15 -2 -15 -2 -6C-2 0 -14 6 -15 11H-1M5 -1L15 11M15 -1L5 11', '#A34A00', 5), r)
const BOLT = 'M18 -62L-34 10H-4L-20 62L36 -14H5L28 -62Z'

function ball(x, y, r) {
  const clip = `c${++id}`
  const penta = (px, py, q, a) => poly(around(5, (_, t) => [px + Math.cos(t + a) * q, py + Math.sin(t + a) * q]))
  const cx = x - 3, cy = y - 3
  return vol(oval(x, y, r), '#FFFFFF', '#C3CBE0', -6, -5) + `<clipPath id="${clip}"><path d="${oval(x, y, r)}"/></clipPath><g clip-path="url(#${clip})">${flat(penta(cx, cy, 15, 0.15), INK)}${around(5, (_, t0) => {
    const t = t0 + 0.15
    return line(`M${n(cx + Math.cos(t) * 15)} ${n(cy + Math.sin(t) * 15)}L${n(cx + 2 + Math.cos(t) * 32)} ${n(cy + 2 + Math.sin(t) * 32)}`, INK, 3.5) + flat(penta(cx + 2 + Math.cos(t) * 41, cy + 2 + Math.sin(t) * 41, 13, t + Math.PI / 2), INK)
  }).join('')}</g>`
}

// ─── Poderes: um globo mágico cada, 250x300 ─────────────────────────────────

const POWERS = {
  congela: {
    bg: '#1E63D8', ray: '#2F7BEE', deep: '#0C2F78', gem: '#8FDCFF',
    out: () => flake(27, 46, 0.62, 15) + flake(222, 60, 0.75) + flake(30, 214, 0.42) + dots([[60, 28], [196, 24], [20, 120], [232, 130], [226, 206], [104, 18]], 3.4),
    // O boneco preso no bloco.
    in: () => vol('M30 188C60 168 92 184 125 176C160 168 190 176 222 190V240H28Z', '#FFFFFF', '#BFE3F7', 0, -7)
      + vol('M62 176L74 132L84 178ZM178 178L186 120L200 180Z', '#C9F2FF', '#5FBCEB', -5, 0)
      + flat('M88 94L104 80H170L158 94Z', '#F4FDFF') + vol('M158 94L170 80V166L158 184Z', '#5DB6EC', '#4AA0DA') + vol('M88 94H158V184H88Z', '#A9E2FB', '#8ACFF3', -8, -6)
      + vol('M123 134L142 180H104Z', '#FF8A2B', '#D95B0C') + vol(oval(123, 124, 21), '#FF9A3D', '#E06A14')
      + dots([[115, 121], [131, 121]], 7, '#fff') + dots([[117, 122], [129, 122]], 3, INK) + line('M113 134L117 131L121 135L125 131L129 135L133 132', INK, 3)
      + line('M97 104V136M97 146V150', '#fff', 5) + line('M148 160L138 170', '#fff')
      + vol('M82 95C80 82 92 84 97 80C104 72 114 78 121 77C130 70 142 76 150 74C162 70 176 76 173 88C168 98 160 90 154 100C148 108 142 96 134 98C126 108 118 100 112 99C104 112 98 100 92 101C86 104 83 100 82 95Z', '#FFFFFF', '#CDEBFA', 0, -4)
      + flake(75, 112, 0.42, 10) + flake(190, 102, 0.42, 30) + dots([[94, 74], [128, 62], [162, 66], [56, 126], [194, 122], [74, 152]], 3.2),
    over: () => vol('M60 222C70 212 84 222 98 215C116 208 132 220 150 214C168 210 180 214 192 224C190 232 184 228 180 240C176 230 170 228 166 246C160 230 150 230 146 238C140 230 128 230 122 250C116 230 104 230 98 240C92 230 84 230 80 248C74 230 62 234 60 222Z', '#FFFFFF', '#BFE3F7', 0, -5),
  },
  trocar: {
    bg: '#0C8F80', ray: '#12A896', deep: '#055048', gem: '#8FF0DC',
    out: () => spark(28, 50, 13) + spark(222, 44, 10) + spark(226, 206, 9) + spark(24, 204, 8) + dots([[60, 26], [192, 22]], 3),
    in: () => line('M125 62C190 70 204 150 150 190C100 214 50 176 62 122C72 84 120 78 140 104C158 130 134 160 112 148', '#fff', 15, ' stroke-opacity=".16"')
      + miniCard(103, 146, question('#D8331F'), '#FFF6E0', '#E8CFA4', -15) + miniCard(149, 135, flat(starPath(19, 8), '#FFD23F'), '#6A3FE0', '#4522A6', 14)
      + vol('M60 126C62 88 92 64 128 64L127 51L158 73L131 95L129 82C102 82 80 100 77 128Z', '#FFD23F', '#F09A00')
      + vol('M192 152C190 190 160 214 122 213L124 226L92 205L119 182L121 195C148 196 172 180 175 150Z', '#FF8A2B', '#D9480F')
      + spark(188, 104, 9) + spark(64, 172, 8) + spark(170, 68, 6) + dots([[84, 70], [180, 188]], 3),
  },
  extra: {
    bg: '#E2481C', ray: '#F2602E', deep: '#6E1A08', gem: '#FFC08A',
    out: () => spark(26, 56, 11, '#FFE59A') + spark(222, 48, 14, '#FFE59A') + line('M20 120L30 124M232 118L220 122M196 22L190 34M60 24L66 36', '#FFE59A', 6),
    in: () => vol('M146 162C108 158 70 128 52 74C74 92 86 92 92 88C84 76 84 66 88 56C102 80 116 82 126 80C124 70 128 62 134 58C142 88 184 104 188 142Z', '#FF6A1F', '#D93A0B')
      + vol('M146 156C120 146 98 128 84 104C98 110 106 108 112 104C112 96 114 92 116 88C130 108 168 116 176 140Z', '#FFD23F', '#FF9E1F')
      + ball(148, 154, 41) + at(160, 92, 0.86, line('M-16 0H8M-4 -12V12M18 -10L27 -17V15', '#fff', 9), 6)
      + spark(70, 150, 9, '#FFE59A') + spark(98, 190, 7, '#FFE59A') + dots([[60, 112], [118, 206]], 3, '#FFE59A'),
  },
  secreta: {
    bg: '#5628A8', ray: '#6A38C2', deep: '#26105A', gem: '#D2B0FF',
    out: () => flat('M34 34a18 18 0 1 0 18 26a15 15 0 1 1-18-26Z', '#FFE59A') + spark(220, 46, 12, '#FFE59A') + spark(230, 200, 8, '#FFE59A') + spark(22, 206, 9, '#FFE59A') + dots([[194, 22], [74, 20]], 3),
    in: () => line('M46 172C80 156 96 192 130 180S184 160 204 176M58 104C82 92 96 104 112 92M150 84C168 76 180 92 196 88', '#fff', 13, ' stroke-opacity=".18"')
      + [-2, -1, 0, 1, 2].map((i) => at(125, 140, 1, vol('M-6 -52Q0 -76 0 -80Q0 -76 6 -52Z', ...GOLD), i * 25)).join('')
      + vol('M50 142C74 92 176 92 200 142C176 192 74 192 50 142Z', '#FFFFFF', '#CDBDF0', 0, 6)
      + vol(oval(125, 142, 34), '#3FE08F', '#119A5B') + around(14, (i) => at(125, 142, 1, line('M0 -31V-20', '#0B7A46', 3), n(i * 360 / 14))).join('')
      + dot(125, 142, 19, INK) + flat('M125 131a7.500 7.500 0 0 1 4 13.500L132 154H118L121 144.500A7.500 7.500 0 0 1 125 131Z', '#FFD23F') + dot(113, 129, 6.5)
      + vol('M48 142C70 84 180 84 202 142C176 114 74 114 48 142Z', '#9A63EE', '#6B35C4', 0, -5) + line('M62 164C88 190 162 190 188 164', '#6B35C4', 5)
      + spark(74, 196, 8, '#FFE59A') + spark(182, 196, 10, '#FFE59A') + spark(125, 205, 6, '#FFE59A') + dots([[56, 120], [196, 116]], 3),
  },
  dobro: {
    bg: '#C81B55', ray: '#E02F6A', deep: '#5E0828', gem: '#FFC2D6',
    out: () => at(27, 52, 0.3, vol(BOLT, '#FFF27A', '#FFB81F'), 18) + at(224, 52, 0.3, vol(BOLT, '#FFF27A', '#FFB81F'), -14) + spark(24, 204, 9) + spark(228, 204, 10) + dots([[196, 22], [62, 22]], 3),
    in: () => around(12, (i) => at(125, 136, 1, flat('M-9 -30L0 -86L9 -30Z', '#fff', ' fill-opacity=".16"'), i * 30)).join('')
      + at(125, 132, 1.14, vol(BOLT, '#FFF27A', '#FFB81F', -5, -2)) + coin(78, 178, 0.98, -14) + coin(174, 172, 0.98, 12)
      + line('M58 110L70 118L62 128L76 138M194 98L180 106L190 116L176 126', '#fff', 5) + spark(92, 84, 8) + spark(172, 76, 7) + dots([[84, 66], [120, 208]], 3),
  },
}

function globe({ bg, ray, deep, gem, ...art }) {
  const rays = around(16, (i) => flat('M0 0L-24 -330L24 -330Z', ray, ` transform="translate(125 138) rotate(${i * 22.5})"`)).join('')
  const glass = dot(125, 138, 104, '#fff" opacity=".14') + dot(125, 138, 90, deep) + dot(119, 130, 78, `${bg}" opacity=".6`)
  const shine = flat('M50 118C56 84 78 62 106 56C88 70 70 88 62 120C58 128 49 126 50 118Z', '#fff', ' opacity=".85"') + dot(55, 142, 5, '#fff" opacity=".85')
    + flat('M125 48A90 90 0 0 1 125 228A98 98 0 0 0 125 48Z', '#fff', ' opacity=".13"') + line(oval(125, 138, 88.5), '#fff', 3, ' stroke-opacity=".5"')
  const arm = 'M66 230C92 224 104 196 100 168C98 156 84 156 84 166C84 172 90 174 92 170C92 194 80 212 60 218Z'
  const base = flat(oval(125, 291, 98, 10), deep, ' opacity=".55"') + vol('M66 268C64 252 84 250 88 236H162C166 250 186 252 184 268Z', ...GOLD)
    + vol('M52 268H198Q206 268 206 276V282Q206 290 198 290H52Q44 290 44 282V276Q44 268 52 268Z', ...GOLD, -4, -5)
    + vol('M66 218H184Q194 218 194 228Q194 238 184 238H66Q56 238 56 228Q56 218 66 218Z', '#FFE27A', '#E58F00', -4, -5)
    + dot(92, 253, 6.5, gem) + vol(oval(125, 253, 9), '#fff', gem, -3, -3) + dot(158, 253, 6.5, gem)
    + [-1, 1].map((d) => `<g transform="translate(125 0) scale(${d} 1)">${vol(arm, ...GOLD, d * -3, -3)}</g>`).join('')
  return `<rect width="250" height="300" fill="${bg}"/>${rays}${art.out()}${glass}<clipPath id="vidro"><circle cx="125" cy="138" r="88"/></clipPath><g clip-path="url(#vidro)">${art.in()}</g>${shine}${base}${art.over?.() ?? ''}`
}

// ─── Temas das cartas de pistas, 200x200, fundo transparente ────────────────

const THEMES = {
  // Uma estrela da fama, de óculos escuros, no palco.
  personalidade: () => vol('M24 160C24 146 176 146 176 160V174C176 190 24 190 24 174Z', '#8E3BE0', '#5E1FA6', 0, -10) + flat(oval(100, 159, 74, 11), '#A85BF2')
    + `<g transform="translate(100 88)">${vol('M0 -78L22 -28L76 -22L36 14L47 68L0 41L-47 68L-36 14L-76 -22L-22 -28Z', '#FFD23F', '#EE9A00', -7, -4)}</g>`
    + flat('M52 72H148C150 96 140 106 125 106C112 106 106 98 103 86H97C94 98 88 106 75 106C60 106 50 96 52 72Z', INK) + line('M62 80L70 96M112 80L120 96', '#fff', 5, ' opacity=".7"')
    + line('M84 118C93 127 107 127 116 118', '#8A4B00', 6) + spark(26, 44, 14) + spark(176, 38, 11) + spark(178, 128, 8) + dot(20, 104, 4),
  // O mundo com um alfinete.
  lugar: () => vol(oval(94, 116, 72), '#2F86F2', '#1557B8', -9, -6)
    + `<clipPath id="mundo"><path d="${oval(94, 116, 72)}"/></clipPath><g clip-path="url(#mundo)">${vol('M24 76C44 56 70 60 80 74C92 88 74 100 66 112C60 126 48 120 38 128C24 132 14 100 24 76Z', '#4CC46F', '#227A40')}${vol('M72 136C90 126 112 136 110 152C106 172 90 190 80 182C70 170 60 146 72 136Z', '#4CC46F', '#227A40')}${vol('M130 100C146 92 168 100 170 120C170 144 146 152 136 140C124 130 118 108 130 100Z', '#4CC46F', '#227A40')}</g>`
    + line('M38 92C44 78 54 68 68 62', '#fff', 7, ' opacity=".75"') + flat(oval(126, 113, 15, 5), INK, ' opacity=".35"')
    + vol('M126 112C100 78 90 66 90 46C90 24 106 10 126 10S162 24 162 46C162 66 152 78 126 112Z', '#FF4B3A', '#BE1F16', -6, -3) + dot(126, 46, 14)
    + spark(178, 78, 10) + spark(28, 32, 12) + dot(56, 24, 4) + dot(184, 164, 4),
  // Caixa misteriosa, com coisas pulando pra fora.
  objeto: () => at(70, 62, 1, line('M0 40V-8', '#B87B3D', 9) + vol(oval(0, -24, 21), '#F2F6FF', '#A9B7D6') + vol(oval(0, -24, 14), '#7FD6FF', '#3AA0E0'), -24)
    + at(136, 62, 1, vol(oval(0, -26, 18), '#FF5FA8', '#C42A72') + dot(0, -26, 7, '#FFC845') + vol('M-5 -10H5V36H20V44H5V50H-5Z', '#FF5FA8', '#C42A72', -2, 0), 22)
    + at(102, 40, 0.95, question('#fff'), 0) + vol('M26 98L6 74L58 62L78 88ZM174 98L194 74L142 62L122 88Z', '#A66BF2', '#6B35C4')
    + vol('M26 96H174V172Q174 184 162 184H38Q26 184 26 172Z', '#8A4BE8', '#5A25B0', -10, -6) + flat('M88 96H112V184H88Z', '#FFD23F') + flat('M26 96H174V108H26Z', INK, ' opacity=".18"')
    + spark(24, 40, 12) + spark(178, 34, 10) + dot(182, 130, 4) + dot(16, 128, 4),
  // Pergaminho com lacre e pena.
  historia: () => vol('M36 34H150V160H36Z', '#FFF6E0', '#E3C48E', -8, 0) + vol('M24 22H150Q166 22 166 38T150 54H24Q10 54 10 38T24 22Z', '#FFE9BE', '#CE9C54', -3, -8) + dot(24, 38, 8, '#B87B3D')
    + vol('M50 146H176Q190 146 190 162T176 178H50Q34 178 34 162T50 146Z', '#FFE9BE', '#CE9C54', -3, -8) + dot(176, 162, 8, '#B87B3D')
    + line('M54 74H122M54 92H132M54 110H104', '#9A6B34', 7) + vol(oval(66, 146, 19), '#F03A2A', '#A81A10', -3, -3) + `<g transform="translate(66 145)">${flat(starPath(10, 4.4), '#FFD23F')}</g>`
    + at(150, 92, 1, vol('M0 44C-26 10 -20 -50 26 -80C40 -40 34 14 6 44Z', '#3D7BF2', '#1C49B0', -6, 0) + line('M2 62C2 30 8 -20 24 -70', '#fff', 4) + line('M2 48L0 66', INK, 6), 14),
  // Claquete e pipoca.
  tela: () => vol('M22 84H138V168Q138 178 128 178H32Q22 178 22 168Z', '#3A3460', '#1D1938', -7, -5) + vol('M18 78L10 52L126 20L134 46Z', '#FFFFFF', '#C9C4E6', 0, -5)
    + flat('M36 47L54 42L60 66L42 71ZM74 36L92 31L98 56L80 61ZM112 25L126 21L133 45L118 50Z', '#1D1938') + flat('M66 104L104 128L66 152Z', '#FFD23F')
    + vol('M116 108H190L178 184H128Z', '#FFFFFF', '#E3D8F5', -4, 0) + flat('M128 108H142L146 184H138ZM160 108H175L168 184H158Z', '#F03A2A')
    + [[124, 98, 14], [146, 90, 17], [170, 94, 15], [184, 104, 10], [134, 82, 11], [158, 76, 13]].map(([x, y, r]) => vol(oval(x, y, r), '#FFF3C4', '#F0C04A', -2, -3)).join('')
    + spark(178, 42, 13) + spark(16, 26, 8) + dot(152, 52, 4),
  // Hambúrguer com bandeirinha.
  comida: () => line('M100 14V50', '#8A5530', 6) + vol('M102 12L140 23L102 36Z', '#3FA0F2', '#1B63B0', -3, -2)
    + vol('M24 96C24 34 176 34 176 96Q176 104 168 104H32Q24 104 24 96Z', '#F7B04A', '#C8701A', -8, -6) + [[62, 66, -20], [94, 56, 10], [126, 64, 25], [80, 80, 5], [112, 82, -12], [144, 84, 20]].map(([x, y, r]) => at(x, y, 1, flat(oval(0, 0, 6, 3.6), '#FFF3D6'), r)).join('')
    + vol('M16 106C24 98 34 98 44 104S66 110 78 104S100 98 112 104S136 110 146 104S178 98 184 108C186 122 172 126 160 120S138 116 126 122S102 126 90 120S66 116 54 122S14 124 16 106Z', '#6FD04C', '#3A8F22', 0, -5)
    + flat('M28 116H172L150 136L132 122L108 142L88 122Z', '#FFD23F') + vol('M22 126H178Q186 126 186 138T178 152H22Q14 152 14 138T22 126Z', '#8A4526', '#552410', -4, -5) + flat('M40 118H96L68 140ZM112 118H160L138 136Z', '#FFD23F')
    + vol('M26 154H174V162C174 180 164 186 152 186H48C36 186 26 180 26 162Z', '#F7B04A', '#C8701A', -6, -6) + spark(22, 48, 11) + spark(180, 46, 12) + dot(166, 24, 4) + dot(44, 24, 4),
}

mkdirSync(OUT, { recursive: true })
const save = (name, w, h, body) => { writeFileSync(new URL(`${name}.svg`, OUT), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>\n`) }
for (const [name, power] of Object.entries(POWERS)) { id = 0; save(name, 250, 300, globe(power)) }
for (const [name, art] of Object.entries(THEMES)) { id = 0; save(name, 200, 200, art()) }
