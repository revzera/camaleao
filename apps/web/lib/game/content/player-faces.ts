// Arquivos em public/faces, gerados por scripts/generate-faces.mjs.
const ids = (set: string) => Array.from({ length: 12 }, (_, i) => `${set}-${String(i + 1).padStart(2, '0')}`)

export const FACE_GROUPS = [
  { name: 'Emojis', faces: ids('emoji') },
  { name: 'Retratos', faces: ids('micah') },
  { name: 'Desenho animado', faces: ids('adv') },
  { name: 'Sorrisões', faces: ids('smile') },
]

export const PLAYER_FACES = FACE_GROUPS.flatMap((g) => g.faces)

export const faceUrl = (face: string) => `/faces/${face}.svg`

/** Quem não escolheu ganha um emoji pelo nome: igual em todos os celulares. */
export function defaultFace(nick: string): string {
  let hash = 0
  for (const ch of nick.trim().toLowerCase()) hash = (hash * 31 + ch.codePointAt(0)!) >>> 0
  const emojis = FACE_GROUPS[0].faces
  return emojis[hash % emojis.length]
}
