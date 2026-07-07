'use client'

import { useEffect, useState } from 'react'
import type { BackgroundVariant } from '@/components/ui/background'

const STORAGE_KEY = 'camaleao:bg-variant'

function isValidVariant(value: string | null): value is BackgroundVariant {
  return value === 'halftone-corners' || value === 'dot-grid'
}

export function useBackgroundVariant(): [BackgroundVariant, (variant: BackgroundVariant) => void] {
  const [variant, setVariant] = useState<BackgroundVariant>('halftone-corners')

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (isValidVariant(stored)) setTimeout(() => setVariant(stored), 0)
  }, [])

  function updateVariant(next: BackgroundVariant) {
    setVariant(next)
    localStorage.setItem(STORAGE_KEY, next)
  }

  return [variant, updateVariant]
}
