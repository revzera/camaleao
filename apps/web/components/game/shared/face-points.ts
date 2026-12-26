import { defaultFace } from '@/lib/game/content/player-faces'
import { useChosenFace } from '@/components/ui/player-faces'

export interface FacePoints { eyes: [number, number]; nose: [number, number]; mouth: [number, number] }

/** Meio dos olhos, nariz e boca em cada coleção de rostos, em % do rosto. */
const POINTS: Record<string, FacePoints> = {
  smile: { eyes: [67, 47], nose: [81, 57], mouth: [80, 70] },
  emoji: { eyes: [50, 43], nose: [50, 57], mouth: [52, 68] },
  micah: { eyes: [52, 44], nose: [58, 55], mouth: [57, 66] },
  adv: { eyes: [48, 56], nose: [46, 64], mouth: [44, 73] },
}

export const facePoints = (face: string): FacePoints => POINTS[face.split('-')[0]] ?? POINTS.emoji

/** Onde pôr nariz, óculos e chapéu no rosto que a pessoa escolheu. */
export function useFacePoints({ nick, color }: { nick: string; color: string }): FacePoints {
  return facePoints(useChosenFace(nick, color) ?? defaultFace(nick))
}
