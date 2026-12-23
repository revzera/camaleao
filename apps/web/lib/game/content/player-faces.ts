// Arquivos em public/faces, gerados por scripts/generate-faces.mjs.
const ids = (set: string) => Array.from({ length: 12 }, (_, i) => `${set}-${String(i + 1).padStart(2, '0')}`)

export const FACE_GROUPS = [
  { name: 'Sorrisões', faces: ids('smile') },
  { name: 'Emojis', faces: ids('emoji') },
  { name: 'Retratos', faces: ids('micah') },
  { name: 'Desenho animado', faces: ids('adv') },
]

export const PLAYER_FACES = FACE_GROUPS.flatMap((g) => g.faces)

/** Cabeças desenhadas inteiras ficam boas soltas; as outras precisam do círculo. */
export const isLooseHead = (face: string) => /^smile-/.test(face)

export const faceUrl = (face: string) => `/faces/${face}.svg`

/** Quem não escolheu ganha um sorrisão pelo nome: igual em todos os celulares. */
export function defaultFace(nick: string): string {
  let hash = 0
  for (const ch of nick.trim().toLowerCase()) hash = (hash * 31 + ch.codePointAt(0)!) >>> 0
  const heads = FACE_GROUPS[0].faces
  return heads[hash % heads.length]
}
