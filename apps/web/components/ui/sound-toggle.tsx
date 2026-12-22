'use client'

import { Volume2, VolumeX } from 'lucide-react'
import { useSoundEnabled } from '@/lib/hooks/use-game-sounds'
import { Button } from './button'

export function SoundToggle() {
  const [on, setOn] = useSoundEnabled()
  return (
    <Button variant="secondary" size="md" fullWidth aria-pressed={on} onClick={() => setOn(!on)}>
      {on ? <Volume2 size={18} /> : <VolumeX size={18} />} {on ? 'Som ligado' : 'Som desligado'}
    </Button>
  )
}
