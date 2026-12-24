'use client'

import { useEffect, useState } from 'react'

/** Desenhos já guardados na memória da página: aparecem mesmo se a internet cair depois. */
const ready = new Map<string, string>()
const loading = new Map<string, Promise<string>>()
const RETRY_MS = 2000

async function download(url: string): Promise<string> {
  for (;;) {
    try {
      const res = await fetch(url)
      if (res.ok) {
        const local = URL.createObjectURL(await res.blob())
        ready.set(url, local)
        return local
      }
    } catch { /* sem internet: tenta de novo */ }
    await new Promise((r) => setTimeout(r, RETRY_MS))
  }
}

/** O desenho pronto pra usar, ou null enquanto ele não chega. Serve também pra baixar antes da hora. */
export function useBoardImage(url: string | null): string | null {
  const [, refresh] = useState(0)
  useEffect(() => {
    if (!url || ready.has(url)) return
    let alive = true
    if (!loading.has(url)) loading.set(url, download(url))
    loading.get(url)!.then(() => { if (alive) refresh((n) => n + 1) })
    return () => { alive = false }
  }, [url])
  return url ? ready.get(url) ?? null : null
}
