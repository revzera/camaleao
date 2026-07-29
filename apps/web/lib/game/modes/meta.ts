export interface HostCustomField {
  key: string
  label: string
  placeholder: string
  multiline?: boolean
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
  /** Cor de destaque no carrossel de modos — nome de um token --color-X do design system. */
  color: 'tomato' | 'marigold' | 'teal' | 'indigo' | 'plum'
  phases: string[]
  hostCustomFields: HostCustomField[]
  supportedWinRules: string[]
  categories?: { value: string; label: string }[]
  /** false para modos sem conceito de impostor (ex.: top10-duvido) — esconde o stepper de impostores. */
  usesImpostors?: boolean
  /** Modos sem impostor podem ter vidas configuráveis por jogador em vez disso. */
  livesConfig?: { min: number; max: number; defaultValue: number }
  /** Modos em times fixos — host escolhe quantos times e (se houver playersPerTeamOptions) o tamanho de cada um. */
  teamsConfig?: {
    min: number
    max: number
    defaultValue: number
    playersPerTeam: number
    /** Tamanhos de time que o host pode escolher (além do playersPerTeam padrão). */
    playersPerTeamOptions?: number[]
  }
}

export const modesMeta: ModeMeta[] = [
  {
    id: 'word-hint',
    name: 'Camaleão',
    description: 'Civis recebem o lugar. O impostor, só uma dica.',
    fullDescription:
      'Cada civil recebe um lugar secreto (ex: "Batcaverna"). O impostor recebe apenas uma dica sobre ele (ex: "esconderijo de operações secretas"). A cada rodada, o servidor sorteia uma pergunta coringa (ex: "o que você levaria no bolso?") e todo mundo responde por escrito, incluindo o impostor — que tenta se virar com base nas respostas dos outros. A ordem de quem responde primeiro gira a cada rodada. Depois discutem e votam em quem acham que é o impostor.',
    minPlayers: 3,
    maxPlayers: 12,
    defaultImpostors: 1,
    tags: ['popular', 'rápido'],
    icon: '🔤',
    color: 'marigold',
    phases: ['Perguntas', 'Discussão', 'Votação', 'Reveal'],
    hostCustomFields: [
      { key: 'customWord', label: 'Lugar secreto (civis verão)', placeholder: 'ex: Batcaverna' },
      { key: 'customHint', label: 'Dica (impostor verá)', placeholder: 'ex: esconderijo de operações secretas' },
      {
        key: 'customQuestions',
        label: 'Perguntas coringa (uma por linha, opcional)',
        placeholder: 'O que você levaria no bolso?\nQue animal encontraria aí?\n...',
        multiline: true,
      },
    ],
    supportedWinRules: [
      'IMPOSTOR_VOTED_LOSES',
      'IMPOSTOR_VOTED_BUT_GUESSES_WINS',
      'IMPOSTOR_NOT_VOTED_WINS',
      'TIE_NO_ELIMINATION',
    ],
    categories: [
      { value: 'lugar', label: 'Lugar' },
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
    color: 'tomato',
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
  {
    id: 'top10-duvido',
    name: 'Top 10 & Duvido',
    description: 'Uma lista secreta de 10 itens. Blefe ou duvide.',
    fullDescription:
      'Existe uma lista secreta de 10 itens (ex: "10 cidades mais populosas do mundo") que só o servidor conhece. Em turnos, cada jogador diz um item que acha que está na lista. Qualquer outro pode duvidar — quem errar perde uma vida. Se ninguém duvidar, ninguém descobre se era verdade. Último de pé vence.',
    minPlayers: 3,
    maxPlayers: 12,
    defaultImpostors: 0,
    tags: ['blefe', 'raciocínio'],
    icon: '🔟',
    color: 'indigo',
    phases: ['Respostas', 'Reveal'],
    hostCustomFields: [
      { key: 'customItems', label: 'Os 10 itens da lista (um por linha)', placeholder: 'Item 1\nItem 2\n...', multiline: true },
    ],
    supportedWinRules: [],
    usesImpostors: false,
    livesConfig: { min: 1, max: 5, defaultValue: 1 },
    categories: [
      { value: '', label: 'Aleatória' },
      { value: 'geografia', label: 'Geografia' },
      { value: 'esporte', label: 'Esporte' },
      { value: 'cinema', label: 'Cinema' },
      { value: 'brasil', label: 'Brasil' },
      { value: 'animal', label: 'Animal' },
      { value: 'tech', label: 'Tecnologia' },
      { value: 'anime', label: 'Anime' },
      { value: 'carros', label: 'Carros' },
      { value: 'series', label: 'Séries' },
      { value: 'games', label: 'Games' },
      { value: 'idiomas', label: 'Idiomas' },
      { value: 'comida', label: 'Comida' },
      { value: 'moda', label: 'Moda' },
      { value: 'musica', label: 'Música' },
      { value: 'quadrinhos', label: 'Quadrinhos' },
      { value: 'bebidas', label: 'Bebidas' },
      { value: 'tv', label: 'TV & Novelas' },
    ],
  },
  {
    id: 'who-knows-you',
    name: 'Bronexão',
    description: 'Times de 2 ou 3. Quem te conhece de verdade?',
    fullDescription:
      'Jogadores divididos em times fixos (2 ou 3 por time, à escolha do host). A cada rodada, uma pergunta (ex.: "quem do time é o mais inteligente?") — cada jogador responde citando um colega do próprio time. Se as respostas do time baterem, pontua. O host revela um time por vez, alternando a ordem a cada rodada. No final, o time com mais pontos vence.',
    minPlayers: 4,
    maxPlayers: 36,
    defaultImpostors: 0,
    tags: ['times', 'conhecimento'],
    icon: '🧠',
    color: 'teal',
    phases: ['Respostas', 'Revelação', 'Reveal'],
    hostCustomFields: [],
    supportedWinRules: [],
    usesImpostors: false,
    teamsConfig: { min: 2, max: 12, defaultValue: 2, playersPerTeam: 3, playersPerTeamOptions: [2, 3] },
  },
  {
    id: 'who-am-i',
    name: 'Quem Sou Eu?',
    description: 'Todo mundo vê seu personagem secreto — menos você.',
    fullDescription:
      'Cada jogador recebe um personagem que só os outros veem — nunca ele mesmo. O host escolhe como distribuir: os próprios jogadores escrevem o personagem de um colega (sorteio de ciclo surpresa) ou o sistema sugere 3 opções por vez e o grupo vota. Depois, todo mundo faz perguntas de sim/não em voz alta pros colegas pra descobrir quem é — o app não participa disso. Cada jogador pode ir anotando, só pra si mesmo, o que descobre. Sem placar, sem votação final: o host encerra quando quiser e todo mundo descobre quem era quem.',
    minPlayers: 3,
    maxPlayers: 20,
    defaultImpostors: 0,
    tags: ['festa', 'dedução'],
    icon: '🎭',
    color: 'plum',
    phases: ['Distribuição', 'Perguntas', 'Reveal'],
    hostCustomFields: [],
    supportedWinRules: [],
    usesImpostors: false,
  },
  {
    id: 'quem-sabe-mais',
    name: 'Quem Sabe Mais?',
    description: 'Palpite o valor certo sem estourar. Aposte tudo na rodada final.',
    fullDescription:
      'Inspirado no "Preço Certo": o servidor faz uma pergunta numérica (ex: "qual a altura do Cristiano Ronaldo?") e todo mundo envia um palpite. Quem chega mais perto sem estourar o valor real vence a rodada e ganha moedas — os 3 primeiros colocados pontuam. Na última rodada, antes do resultado sair, cada jogador aposta moedas em quem acha que vai vencer (pode apostar em si mesmo) — acertar dobra a aposta, errar perde o valor. Quem termina com mais moedas vence a partida.',
    minPlayers: 2,
    maxPlayers: 20,
    defaultImpostors: 0,
    tags: ['raciocínio', 'aposta'],
    icon: '🪙',
    color: 'marigold',
    phases: ['Palpite', 'Aposta', 'Revelação'],
    hostCustomFields: [],
    supportedWinRules: [],
    usesImpostors: false,
    categories: [
      { value: '', label: 'Aleatória' },
      { value: 'história', label: 'História' },
      { value: 'ciência', label: 'Ciência' },
      { value: 'esporte', label: 'Esporte' },
      { value: 'animais', label: 'Animais' },
      { value: 'brasil', label: 'Brasil' },
      { value: 'música', label: 'Música' },
      { value: 'cinema', label: 'Cinema' },
      { value: 'geografia', label: 'Geografia' },
      { value: 'games', label: 'Games' },
      { value: 'séries', label: 'Séries' },
      { value: 'natureza', label: 'Natureza' },
      { value: 'dinheiro', label: 'Dinheiro' },
      { value: 'tecnologia', label: 'Tecnologia' },
      { value: 'pessoas', label: 'Pessoas' },
      { value: 'monumentos', label: 'Monumentos' },
      { value: 'recordes', label: 'Recordes' },
      { value: 'internet', label: 'Internet' },
      { value: 'livros', label: 'Livros' },
      { value: 'corpo-humano', label: 'Corpo Humano' },
      { value: 'espaço', label: 'Espaço' },
      { value: 'comida', label: 'Comida' },
    ],
  },
]

export function getModeMeta(id: string): ModeMeta | undefined {
  return modesMeta.find((m) => m.id === id)
}
