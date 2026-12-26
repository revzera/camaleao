import { useState } from 'react'

/** Foto do personagem que some se o arquivo não carregar, pra tela trocar pela
 *  carta com o nome. O `ref` pega a foto que falhou antes do React chegar. */
export function useCharacterImage(src?: string | null) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  if (!src || failedSrc === src) return null
  const fail = () => setFailedSrc(src)
  return {
    src,
    alt: '',
    onError: fail,
    ref: (el: HTMLImageElement | null) => { if (el?.complete && el.naturalWidth === 0) fail() },
  }
}
