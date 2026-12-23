import type { PistasCard } from './card'
import { personalidade } from './personalidade'
import { lugar } from './lugar'
import { objeto } from './objeto'
import { historia } from './historia'
import { tela } from './tela'
import { comida } from './comida'

export const pistasCards: PistasCard[] = [...personalidade, ...lugar, ...objeto, ...historia, ...tela, ...comida]
