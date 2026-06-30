export interface HostCustomField {
  key: string
  label: string
  placeholder: string
}

export interface ModeMeta {
  id: string
  name: string
  description: string
  fullDescription: string
  minPlayers: number
  maxPlayers: number
  defaultImpostors: number
  tags: string[]
  icon: string
  phases: string[]
  hostCustomFields: [HostCustomField, HostCustomField]
  supportedWinRules: string[]
  categories?: { value: string; label: string }[]
}

export const modesMeta: ModeMeta[] = [
  {
    id: 'word-hint',
    name: 'Palavra & Dica',
    description: 'Civis recebem a palavra. O impostor, só uma dica.',
    fullDescription:
      'Cada civil recebe a palavra secreta (ex: "Capoeira"). O impostor recebe apenas uma dica/categoria (ex: "arte marcial brasileira"). Na fase de dicas, cada jogador diz uma palavra relacionada em voz alta. Depois discutem e votam em quem acham que é o impostor.',
    minPlayers: 3,
    maxPlayers: 12,
    defaultImpostors: 1,
    tags: ['popular', 'rápido'],
    icon: '🔤',
    phases: ['Dicas', 'Discussão', 'Votação', 'Reveal'],
    hostCustomFields: [
      { key: 'customWord', label: 'Palavra secreta (civis verão)', placeholder: 'ex: Sabrina Carpenter' },
      { key: 'customHint', label: 'Dica (impostor verá)', placeholder: 'ex: artista pop' },
    ],
    supportedWinRules: [
      'IMPOSTOR_VOTED_LOSES',
      'IMPOSTOR_VOTED_BUT_GUESSES_WINS',
      'IMPOSTOR_NOT_VOTED_WINS',
      'TIE_NO_ELIMINATION',
    ],
    categories: [
      { value: '', label: 'Aleatória' },
      { value: 'personalidade', label: 'Personalidade' },
      { value: 'lugar', label: 'Lugar' },
      { value: 'objeto', label: 'Objeto' },
      { value: 'animal', label: 'Animal' },
      { value: 'comida', label: 'Comida' },
      { value: 'esporte', label: 'Esporte' },
    ],
  },
  {
    id: 'hidden-name',
    name: 'Impostor Disfarçado',
    description: 'Todos recebem um nome. Um destoa — e nem sabe.',
    fullDescription:
      'Cada civil recebe o mesmo nome (ex: "Messi"). O impostor recebe um nome relacionado mas diferente (ex: "LeBron James") — e não sabe que é o impostor. Os jogadores fazem perguntas entre si ao vivo para descobrir quem tem o nome destoante.',
    minPlayers: 3,
    maxPlayers: 12,
    defaultImpostors: 1,
    tags: ['farofa', 'blefe'],
    icon: '🎭',
    phases: ['Dicas', 'Discussão', 'Votação', 'Reveal'],
    hostCustomFields: [
      { key: 'commonTerm', label: 'Termo comum (civis receberão)', placeholder: 'ex: Messi' },
      { key: 'outlierTerm', label: 'Termo destoante (impostor receberá)', placeholder: 'ex: LeBron James' },
    ],
    supportedWinRules: [
      'IMPOSTOR_VOTED_LOSES',
      'IMPOSTOR_NOT_VOTED_WINS',
      'TIE_NO_ELIMINATION',
    ],
  },
]

export function getModeMeta(id: string): ModeMeta | undefined {
  return modesMeta.find((m) => m.id === id)
}
