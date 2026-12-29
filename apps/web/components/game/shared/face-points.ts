import { faceOf } from '@/lib/game/content/player-faces'
import type { PawnId } from '@/lib/game/content/pistas-pawns'
import { useChosenFace } from '@/components/ui/player-faces'

type Point = [number, number]
export interface FacePoints {
  eyes: Point
  nose: Point
  mouth: Point
  skin: string
}

const [PALIDA, CLARA, MORENA, NEGRA] = ['#FFE9DC', '#F8D3B0', '#C27A46', '#8A5030']
const at = (skin: string, eyes: Point = [50, 59], nose: Point = [50, 66], mouth: Point = [50, 74]): FacePoints => ({ skin, eyes, nose, mouth })
/** Meio dos olhos, nariz e boca de cada personagem, em % do avatar, e a pele.
 *  Seguem o recorte (CROP) de scripts/generate-personagens.mjs. */
const POINTS: Record<PawnId, FacePoints> = {
  saci: at(NEGRA),
  curupira: at(MORENA, [49, 59], [49, 66], [49, 75]),
  iara: at(MORENA),
  boto: at('#FF8FC8', [54, 52], [30, 71], [32, 75]),
  lobisomem: at('#84788C', [51, 46], [51, 57], [51, 71]),
  'mula-sem-cabeca': at('#FFC21F', [42, 38], [42, 48], [42, 56]),
  boitata: at('#FF8A1F', [50, 57], [50, 68], [50, 77]),
  'sherlock-holmes': at(CLARA, [51, 57], [52, 65], [54, 74]),
  dracula: at('#F1E3DC', [50, 48], [50, 57], [50, 71]),
  frankenstein: at('#F0D470', [50, 57], [50, 64], [50, 73]),
  alice: at(CLARA),
  pinoquio: at('#E8B070', [60, 53], [36, 65], [66, 72]),
  'peter-pan': at(CLARA, [50, 57], [50, 65]),
  'capitao-gancho': at(CLARA, [50, 57], [50, 64], [50, 71]),
  'chapeuzinho-vermelho': at(MORENA),
  cinderela: at(NEGRA),
  'branca-de-neve': at(PALIDA),
  rapunzel: at(CLARA),
  'robin-hood': at(CLARA, [50, 54], [50, 61]),
  'rei-arthur': at(CLARA, [50, 56], [50, 63]),
  'dom-quixote': at(CLARA, [52, 50], [52, 57], [52, 68]),
  dorothy: at(CLARA, [50, 60], [50, 67], [50, 76]),
  medusa: at('#BFD98A', [50, 51], [50, 59], [50, 65]),
  'papai-noel': at(CLARA, [50, 55], [50, 62], [50, 78]),
  mumia: at('#F6EBD0', [50, 50], [50, 57], [50, 72]),
  zeus: at('#E3A06C', [50, 50], [50, 57], [50, 74]),
  thor: at(CLARA, [50, 53], [50, 60], [50, 76]),
  'sun-wukong': at('#FFD9B0', [51, 53], [51, 63], [51, 71]),
  'gato-de-botas': at('#FFFFFF', [51, 52], [51, 63], [51, 69]),
  'pequena-sereia': at(CLARA),
  genio: at('#F2559A', [50, 58], [50, 64], [50, 78]),
  bela: at('#F3BE94'),
  fera: at('#F0C690', [50, 46], [50, 58], [50, 68]),
  'chapeleiro-maluco': at(CLARA, [52, 54], [52, 61], [52, 70]),
  'rainha-de-copas': at(PALIDA, [50, 58], [50, 65], [50, 77]),
}

/** Onde pôr nariz, óculos e chapéu no personagem que a pessoa escolheu. */
export function useFacePoints({ nick, color }: { nick: string; color: string }): FacePoints {
  return POINTS[faceOf({ nick, face: useChosenFace(nick, color) })]
}
