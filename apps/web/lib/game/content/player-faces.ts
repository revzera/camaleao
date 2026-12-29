import { PAWNS, PAWN_IDS } from './pistas-pawns'

// O avatar é um dos personagens do jogo. Arquivos em public/faces, gerados por
// scripts/generate-personagens.mjs junto com o boneco do Pistas.
export const PLAYER_FACES: readonly string[] = PAWN_IDS

export const isFace = (face: string | null | undefined): face is keyof typeof PAWNS => !!face && Object.hasOwn(PAWNS, face)
export const faceName = (face: string) => (isFace(face) ? PAWNS[face] : '')
export const faceUrl = (face: string) => `/faces/${face}.svg`

/** Quem não escolheu ganha um pelo nome: igual em todos os celulares. */
export function defaultFace(nick: string) {
  let hash = 0
  for (const ch of nick.trim().toLowerCase()) hash = (hash * 31 + ch.codePointAt(0)!) >>> 0
  return PAWN_IDS[hash % PAWN_IDS.length]
}

/** O rosto de verdade de alguém. Sala antiga pode ter um que saiu da galeria. */
export const faceOf = (p: { nick: string; face?: string | null }) => (isFace(p.face) ? p.face : defaultFace(p.nick))
