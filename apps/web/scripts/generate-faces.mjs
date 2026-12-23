// Gera public/faces/*.svg: os 48 rostos que a pessoa pode escolher.
// Rodar com `pnpm faces` depois de mexer nas listas abaixo. O app só usa os
// arquivos prontos; o DiceBear não vai pro celular de ninguém.
//
// Desenhos (todos CC BY 4.0, crédito no lobby em "Visual e som"):
//   emoji  Fun Emoji Set, Davis Uche
//   micah  Avatar Illustration System, Micah Lanier
//   adv    Adventurer, Lisa Wischofsky
//   smile  Custom Avatar, Ashley Seo
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { createAvatar } from '@dicebear/core'
import * as adventurer from '@dicebear/adventurer'
import * as bigSmile from '@dicebear/big-smile'
import * as funEmoji from '@dicebear/fun-emoji'
import * as micahStyle from '@dicebear/micah'

const C = { adventurer, bigSmile, funEmoji, micah: micahStyle }
const mk = (s, o) =>
  createAvatar(C[s], { seed: 'x', backgroundColor: ['transparent'], ...o }).toString()
const K = '241a14',
  B = '6b3f24',
  L = 'e8b64c',
  R = 'b8482a',
  A = '4a67d6',
  PK = 'e86fa8',
  G = '3aa67a'
const S1 = 'f6d3b0',
  S2 = 'e2a877',
  S3 = 'a8683c',
  S4 = '6e3f22'
const micah = [
  ['fonze', K, S1, 'laughing', 'smiling', 'open', 'E14B33'],
  ['full', R, S1, 'smile', 'round', 'crew', 'F4B53F'],
  ['mrT', PK, S3, 'laughing', 'round', 'collared', 'F6EDDC'],
  ['pixie', K, S2, 'smirk', 'eyes', 'crew', 'E14B33', 'round'],
  ['dannyPhantom', A, S1, 'laughing', 'round', 'open', '211B14'],
  ['full', K, S4, 'laughing', 'smiling', 'collared', 'F4B53F'],
  ['turban', L, S3, 'smile', 'round', 'open', 'F6EDDC', null, 'beard'],
  ['mrClean', K, S4, 'laughing', 'round', 'crew', 'E14B33', 'square'],
  ['fonze', L, S2, 'smirk', 'round', 'collared', '3A47A6'],
  ['pixie', G, S1, 'surprised', 'round', 'open', 'F6EDDC'],
  ['dannyPhantom', B, S3, 'pucker', 'smiling', 'crew', 'F4B53F'],
  ['fonze', B, S4, 'laughing', 'eyes', 'open', 'F6EDDC', null, 'scruff'],
].map(([h, hc, b, m, e, s, sc, g, f]) =>
  mk('micah', {
    hair: [h],
    hairColor: [hc],
    baseColor: [b],
    mouth: [m],
    eyes: [e],
    shirt: [s],
    shirtColor: [sc],
    hairProbability: 100,
    nose: ['curve'],
    eyebrows: ['up'],
    eyebrowsColor: ['000000'],
    mouthColor: ['000000'],
    eyesColor: ['000000'],
    earringsProbability: 0,
    glassesProbability: g ? 100 : 0,
    glasses: [g ?? 'round'],
    glassesColor: ['211b14'],
    facialHairProbability: f ? 100 : 0,
    facialHair: [f ?? 'beard'],
    facialHairColor: ['241a14'],
  }),
)
const ad = [
  ['short01', K, S2, '26', '26'],
  ['long07', K, S1, '23', '25'],
  ['short03', B, S3, '24', '05'],
  ['long15', PK, S1, '23', '16'],
  ['short16', L, S1, '26', '27'],
  ['long06', R, S1, '04', '01'],
  ['short18', K, S4, '26', '23'],
  ['long18', K, S3, '24', '26'],
  ['short09', A, S1, '21', '22', '02'],
  ['long23', K, S2, '23', '28'],
  ['short07', B, S1, '01', '12'],
  ['long16', L, S2, '22', '25'],
].map(([h, hc, sk, e, m, g], i) =>
  mk('adventurer', {
    hair: [h],
    hairColor: [hc],
    skinColor: [sk],
    eyes: ['variant' + e],
    mouth: ['variant' + m],
    eyebrows: [
      'variant' + ['10', '09', '08', '07', '06', '05', '04', '03', '02', '11', '12', '13'][i],
    ],
    hairProbability: 100,
    featuresProbability: 0,
    earringsProbability: 0,
    glassesProbability: g ? 100 : 0,
    glasses: ['variant' + (g ?? '01')],
  }),
)
const bs = [
  ['shortHair', K, S1, 'cheery', 'openedSmile'],
  ['wavyBob', R, S1, 'winking', 'teethSmile'],
  ['curlyShortHair', K, S3, 'cheery', 'openedSmile', 'sunglasses'],
  ['bangs', PK, S1, 'starstruck', 'openedSmile'],
  ['bowlCutHair', L, S2, 'cheery', 'gapSmile'],
  ['braids', K, S4, 'cheery', 'teethSmile'],
  ['mohawk', G, S2, 'winking', 'openedSmile'],
  ['bunHair', B, S2, 'cheery', 'openedSmile', 'glasses'],
  ['shavedHead', K, S4, 'cheery', 'teethSmile', 'mustache'],
  ['curlyBob', A, S1, 'cheery', 'openedSmile'],
  ['shortHair', L, S1, 'cheery', 'openedSmile', 'clownNose'],
  ['froBun', K, S3, 'starstruck', 'teethSmile'],
].map(([h, hc, sk, e, m, a]) =>
  mk('bigSmile', {
    hair: [h],
    hairColor: [hc],
    skinColor: [sk],
    eyes: [e],
    mouth: [m],
    accessoriesProbability: a ? 100 : 0,
    accessories: [a ?? 'glasses'],
  }),
)
const E = [
  ['stars', 'wideSmile'],
  ['shades', 'lilSmile'],
  ['wink2', 'tongueOut'],
  ['love', 'smileLol'],
  ['glasses', 'smileTeeth'],
  ['closed2', 'cute'],
  ['cute', 'smileLol'],
  ['plain', 'tongueOut'],
  ['shades', 'smileTeeth'],
  ['wink', 'wideSmile'],
  ['stars', 'cute'],
  ['closed', 'smileLol'],
].map(([e, m]) => mk('funEmoji', { eyes: [e], mouth: [m] }))

const OUT = new URL('../public/faces/', import.meta.url)
rmSync(OUT, { recursive: true, force: true })
mkdirSync(OUT, { recursive: true })

/** Aproxima o rosto: cada estilo deixa uma sobra diferente em volta. */
function crop(svg, zoom, shiftY = 0) {
  return svg.replace(/viewBox="0 0 (\d+) (\d+)"/, (_, w) => {
    const size = w / zoom
    const edge = (w - size) / 2
    return `viewBox="${edge.toFixed(1)} ${(edge - shiftY * w).toFixed(1)} ${size.toFixed(1)} ${size.toFixed(1)}"`
  })
}

const SETS = { emoji: [E, 1], micah: [micah, 1.12, 0.04], adv: [ad, 1.18], smile: [bs, 1.08] }
for (const [name, [svgs, zoom, shiftY]] of Object.entries(SETS)) {
  svgs.forEach((svg, i) => {
    writeFileSync(
      new URL(`${name}-${String(i + 1).padStart(2, '0')}.svg`, OUT),
      crop(svg, zoom, shiftY),
    )
  })
}
