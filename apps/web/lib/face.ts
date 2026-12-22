import { createAvatar } from '@dicebear/core'
import * as funEmoji from '@dicebear/fun-emoji'

// Rostos: "Fun Emoji Set", de Davis Uche (CC BY 4.0), montados pelo DiceBear.
// A licença pede crédito: ele aparece no lobby, em "Visual e som".
const cache = new Map<string, string>()

/** Mesmo nome, mesmo rosto em todos os celulares: nada vai pro banco.
 *  Fundo transparente, porque a cor é a da pessoa. */
export function faceFor(nick: string): string {
  const cached = cache.get(nick)
  if (cached) return cached
  const uri = createAvatar(funEmoji, {
    seed: nick.trim().toLowerCase(),
    backgroundColor: ['transparent'],
    eyes: ['cute', 'wink', 'wink2', 'plain', 'glasses', 'closed', 'closed2', 'love', 'stars', 'shades'],
    mouth: ['lilSmile', 'cute', 'wideSmile', 'smileTeeth', 'smileLol', 'tongueOut', 'plain'],
  }).toDataUri()
  cache.set(nick, uri)
  return uri
}
