import { createAvatar } from '@dicebear/core'
import * as openPeeps from '@dicebear/open-peeps'

// Desenhos: Open Peeps, de Pablo Stanley (CC0), montados pelo DiceBear (MIT).
const cache = new Map<string, string>()

/** Mesmo nome, mesmo personagem em todos os celulares: nada vai pro banco. */
export function peepFor(nick: string): string {
  const cached = cache.get(nick)
  if (cached) return cached
  const uri = createAvatar(openPeeps, {
    seed: nick.trim().toLowerCase(),
    backgroundColor: ['transparent'],
    face: ['awe', 'calm', 'cheeky', 'cute', 'driven', 'eatingHappy', 'explaining', 'lovingGrin1', 'lovingGrin2', 'smile', 'smileBig', 'smileLOL', 'smileTeethGap', 'suspicious'],
    facialHairProbability: 0,
    maskProbability: 0,
    accessoriesProbability: 25,
    clothingColor: ['F6EDDC'],
  }).toDataUri()
  cache.set(nick, uri)
  return uri
}
