import type { PistasCard } from './card'
import { personalidade } from './personalidade'
import { lugar } from './lugar'
import { historia } from './historia'

export const pistasCards: PistasCard[] = [...personalidade, ...lugar, ...historia]
