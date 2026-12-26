import { defaultFace } from '@/lib/game/content/player-faces'
import { useChosenFace } from '@/components/ui/player-faces'

export interface FacePoints {
  eyes: [number, number]
  nose: [number, number]
  mouth: [number, number]
  /** Cor da pele. Nos emojis não tem: o rosto é da cor da pessoa. */
  skin?: string
}

const [A, B, C, D] = ['#F6D3B0', '#E2A877', '#A8683C', '#6E3F22']
/** Meio dos olhos, nariz e boca em cada coleção de rostos, em % do rosto, e a
 *  pele de cada um dos 12. */
const SETS: Record<string, Omit<FacePoints, 'skin'> & { skins?: string[] }> = {
  smile: { eyes: [69, 48], nose: [70, 53], mouth: [80, 70], skins: [A, A, C, A, B, D, B, B, D, A, A, C] },
  emoji: { eyes: [50, 41], nose: [50, 53], mouth: [52, 70] },
  micah: { eyes: [53, 43], nose: [54, 51], mouth: [57, 65], skins: [A, A, C, B, A, D, C, D, B, A, C, D] },
  adv: { eyes: [48, 54], nose: [42, 59.5], mouth: [42, 71], skins: [B, A, C, A, A, A, D, C, A, B, A, B] },
}

export function facePoints(face: string): FacePoints {
  const [set, number] = face.split('-')
  const { skins, ...points } = SETS[set] ?? SETS.emoji
  return { ...points, skin: skins?.[Number(number) - 1] }
}

/** Onde pôr nariz, óculos e chapéu no rosto que a pessoa escolheu. */
export function useFacePoints({ nick, color }: { nick: string; color: string }): FacePoints {
  return facePoints(useChosenFace(nick, color) ?? defaultFace(nick))
}
