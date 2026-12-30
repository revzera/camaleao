export interface HostCustomField {
  key: string
  label: string
  placeholder: string
  multiline?: boolean
  optional?: boolean
}

export type ModeGroupId = 'impostor' | 'sabe-mais' | 'se-conhecem'

/** Grupos por tipo de diversão, na ordem em que aparecem na escolha. */
export const MODE_GROUPS: { id: ModeGroupId; name: string }[] = [
  { id: 'impostor', name: 'Caça ao impostor' },
  { id: 'sabe-mais', name: 'Quem sabe mais' },
  { id: 'se-conhecem', name: 'Quanto vocês se conhecem' },
]

export interface ModeMeta {
  id: string
  name: string
  description: string
  /** Uma frase do que rola, pra escolher o jogo batendo o olho. */
  hook: string
  /** Duração típica, em minutos (estimativa). */
  minutes: string
  group: ModeGroupId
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
  /** `count`: quantos itens o tema tem, pro lobby avisar quando não enchem a partida. */
  categories?: { value: string; label: string; count?: number }[]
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
    hook: 'Alguém aqui não sabe a palavra e tá fingindo.',
    minutes: '10 a 15',
    group: 'impostor',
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
        optional: true,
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
    hook: 'Um nome é diferente. Pode ser o seu.',
    minutes: '8 a 12',
    group: 'impostor',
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
    hook: 'Diga um item da lista ou duvide de quem blefou.',
    minutes: '5 a 15',
    group: 'sabe-mais',
    fullDescription:
      'Existe uma lista secreta de 10 itens (ex: "10 cidades mais populosas do mundo") que só o servidor conhece. Em turnos, cada jogador diz um item que acha que está na lista. Qualquer outro pode duvidar — quem errar perde uma vida. Estourar o tempo também custa uma. Se ninguém duvidar, ninguém descobre se era verdade. O host escolhe quando acaba: quando sobrar um só, ou quando saírem os 10 itens (ganha quem tiver mais vidas).',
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
    hook: 'Pense igual ao seu time pra pontuar.',
    minutes: '10 a 20',
    group: 'se-conhecem',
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
    teamsConfig: { min: 2, max: 12, defaultValue: 2, playersPerTeam: 3 },
  },
  {
    id: 'who-am-i',
    name: 'Quem Sou Eu?',
    description: 'Todo mundo vê seu personagem secreto — menos você.',
    hook: 'Todo mundo sabe quem você é, menos você.',
    minutes: '15 a 25',
    group: 'se-conhecem',
    fullDescription:
      'Cada jogador recebe um personagem que só os outros veem — nunca ele mesmo. O host escolhe como distribuir: os próprios jogadores escrevem o personagem de um colega (sorteio de ciclo surpresa) ou o sistema sugere 3 opções por vez e o grupo vota. Depois, todo mundo faz perguntas de sim/não em voz alta pros colegas pra descobrir quem é — o app não participa disso. Cada jogador pode ir anotando, só pra si mesmo, o que descobre. Os três primeiros a acertar fazem 3, 2 e 1 pontos. A partida acaba quando todo mundo acertar ou quando o host encerrar.',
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
    hook: 'Chute o número mais perto e aposte tudo no fim.',
    minutes: '8 a 12',
    group: 'sabe-mais',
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
      { value: 'história', label: 'História', count: 81 },
      { value: 'ciência', label: 'Ciência', count: 35 },
      { value: 'esporte', label: 'Esporte', count: 32 },
      { value: 'animais', label: 'Animais', count: 40 },
      { value: 'brasil', label: 'Brasil', count: 30 },
      { value: 'música', label: 'Música', count: 21 },
      { value: 'cinema', label: 'Cinema', count: 24 },
      { value: 'geografia', label: 'Geografia', count: 23 },
      { value: 'games', label: 'Games', count: 16 },
      { value: 'séries', label: 'Séries', count: 14 },
      { value: 'natureza', label: 'Natureza', count: 13 },
      { value: 'dinheiro', label: 'Dinheiro', count: 9 },
      { value: 'tecnologia', label: 'Tecnologia', count: 6 },
      { value: 'pessoas', label: 'Pessoas', count: 5 },
      { value: 'monumentos', label: 'Monumentos', count: 6 },
      { value: 'recordes', label: 'Recordes', count: 13 },
      { value: 'internet', label: 'Internet', count: 8 },
      { value: 'livros', label: 'Livros', count: 4 },
      { value: 'corpo-humano', label: 'Corpo Humano', count: 7 },
      { value: 'espaço', label: 'Espaço', count: 2 },
      { value: 'comida', label: 'Comida', count: 8 },
    ],
  },
  {
    id: 'amigo-da-onca',
    name: 'Amigo da Onça',
    description: 'A carta pergunta quem faria aquilo. O mais votado leva.',
    hook: 'Vote em quem é a cara da pergunta. O mais votado leva a carta.',
    minutes: '10 a 20',
    group: 'se-conhecem',
    fullDescription:
      'Cada carta pergunta quem da roda faria uma coisa. Todo mundo vota em segredo, e pode votar em si mesmo. Os votos se abrem e o mais votado leva a carta. Empatou, tem revota de 10 segundos só entre os empatados; empatou de novo, a carta rasga e cada um leva meia. Quem juntar as cartas primeiro é coroado o Amigo da Onça. No fim, ainda tem prêmio pra quem votou mais em si mesmo, perseguiu alguém ou não decidia nunca.',
    minPlayers: 3,
    maxPlayers: 20,
    defaultImpostors: 0,
    tags: ['festa', 'votação'],
    icon: '🐆',
    color: 'tomato',
    phases: ['Carta', 'Voto', 'Revelação'],
    hostCustomFields: [],
    supportedWinRules: [],
    usesImpostors: false,
  },
  {
    id: 'pistas',
    name: 'Pistas',
    description: 'Abra pistas e descubra a resposta antes da galera.',
    hook: 'Abra uma pista e chute. Menos pistas, mais casas.',
    minutes: '20 a 40',
    group: 'sabe-mais',
    fullDescription:
      'Uma carta esconde uma resposta: pessoa, lugar, objeto, acontecimento, filme ou comida. Na sua vez você escolhe um número de 1 a 10, a pista abre pra todo mundo e dá pra chutar. Acertou na primeira pista, anda 9 casas; na segunda, 8; e vai caindo. Dá pra jogar com um mediador, que lê as pistas e ganha casas quando a galera demora, ou deixar o app conferir os chutes. Cartas de poder trocam a carta, congelam alguém ou dobram seus pontos. Quem chegar primeiro no fim do tabuleiro ganha.',
    minPlayers: 3,
    maxPlayers: 20,
    defaultImpostors: 0,
    tags: ['adivinhação', 'tabuleiro'],
    icon: '🔎',
    color: 'marigold',
    phases: ['Pista', 'Chute', 'Tabuleiro'],
    hostCustomFields: [],
    supportedWinRules: [],
    usesImpostors: false,
  },
  {
    id: 'conversa-fiada',
    name: 'Conversa Fiada',
    description: 'Invente a definição de uma palavra rara e engane a galera.',
    hook: 'Invente a definição. Uma delas é a verdadeira.',
    minutes: '15 a 25',
    group: 'sabe-mais',
    fullDescription:
      'Sai uma palavra rara e verdadeira do português, e cada um inventa no celular uma definição com cara de dicionário. A verdadeira entra embaralhada no meio das inventadas, sem nome de ninguém, e todo mundo vota na que acha certa. Achou a verdadeira, 2 pontos. Enganou alguém com a sua, 1 ponto por pessoa. Depois as definições se abrem uma por uma, mostrando quem inventou e quem caiu.',
    minPlayers: 3,
    maxPlayers: 12,
    defaultImpostors: 0,
    tags: ['blefe', 'palavras'],
    icon: '📖',
    color: 'plum',
    phases: ['Invenção', 'Voto', 'Revelação'],
    hostCustomFields: [],
    supportedWinRules: [],
    usesImpostors: false,
  },
  {
    id: 'na-medida',
    name: 'Na Medida',
    description: 'Quão bom é isso? A galera acerta o ponteiro.',
    hook: 'O ponto é secreto. Descubra quão boa ou ruim é a situação.',
    minutes: '10 a 25',
    group: 'se-conhecem',
    fullDescription:
      'A cada rodada, uma pessoa é o Medidor. O ponteiro gira e cai num ponto secreto entre péssimo e perfeito, que só ela vê. Ela escreve uma situação daquele nível, como "comer pizza de ontem" se caiu no meio, e os outros param o ponteiro onde acham que está. Quanto mais perto, mais pontos: até 4 pra quem acerta na mosca. O Medidor ganha a média da galera, então vale ser claro. Todo mundo passa pela vez, e quem somar mais ganha.',
    minPlayers: 3,
    maxPlayers: 16,
    defaultImpostors: 0,
    tags: ['festa', 'opinião'],
    icon: '🎯',
    color: 'teal',
    phases: ['Dica', 'Ponteiro', 'Revelação'],
    hostCustomFields: [],
    supportedWinRules: [],
    usesImpostors: false,
  },
  {
    id: 'ranking-maluco',
    name: 'Ranking Maluco',
    description: 'Adivinhe a ordem que a pessoa faria.',
    hook: 'Cinco coisas, uma ordem. Você conhece mesmo essa pessoa?',
    minutes: '10 a 25',
    group: 'se-conhecem',
    fullDescription:
      'A cada rodada, uma pessoa vai pra berlinda. Sai uma pergunta sobre ela, como "Pelo que Léo compraria briga?", e cinco coisas. Ela põe em ordem do 1º ao 5º, e ao mesmo tempo a galera tenta adivinhar essa ordem. Em algumas rodadas são vocês que escrevem as cinco coisas. A resposta abre do 5º ao 1º: cada posição certa vale 1 ponto, e quem acerta todas ganha 2 a mais. Quem está na berlinda ganha a média da galera. Quem somar mais ganha.',
    minPlayers: 3,
    maxPlayers: 16,
    defaultImpostors: 0,
    tags: ['festa', 'opinião'],
    icon: '🏅',
    color: 'plum',
    phases: ['Ordem', 'Revelação'],
    hostCustomFields: [],
    supportedWinRules: [],
    usesImpostors: false,
  },
  {
    id: 'stop',
    name: 'Stop',
    description: 'Uma letra, vários temas e pouco tempo.',
    hook: 'A letra saiu. Quem preencher tudo primeiro para todo mundo!',
    minutes: '10 a 25',
    group: 'sabe-mais',
    fullDescription:
      'Uma letra é sorteada, e todo mundo corre pra preencher os temas com palavras que começam com ela. Quem completa tudo grita STOP e para a galera. Depois vocês conferem tema por tema e derrubam as respostas roubadas. Resposta que só você deu vale 10, repetida vale 5. O host escolhe os temas e pode inventar os dele. Quem somar mais em todas as letras ganha.',
    minPlayers: 2,
    maxPlayers: 16,
    defaultImpostors: 0,
    tags: ['rapidez', 'palavras'],
    icon: '✋',
    color: 'tomato',
    phases: ['Escrita', 'Conferência'],
    hostCustomFields: [],
    supportedWinRules: [],
    usesImpostors: false,
  },
  {
    id: 'quem-da-menos',
    name: 'Quem Dá Menos',
    description: 'Dois times leiloam: quem precisa de menos dicas?',
    hook: 'Com quantas dicas seu time acerta? Prometeu, tem que cumprir!',
    minutes: '15 a 25',
    group: 'sabe-mais',
    fullDescription:
      'Dois times, e cada um escolhe um pivô, que fica sem ver a lista de 7 palavras. A cada palavra, os times disputam quem consegue fazer o próprio pivô acertar com menos dicas: "A gente faz em 4!", "Em 3!", "Duvido!". Quem prometeu menos fala as dicas em voz alta, uma palavra cada. Se o pivô acertar, o ponto é do time. Se não, é do outro. Quem fizer 4 pontos primeiro ganha.',
    minPlayers: 4,
    maxPlayers: 16,
    defaultImpostors: 0,
    tags: ['times', 'dicas'],
    icon: '🔨',
    color: 'indigo',
    phases: ['Lances', 'Dicas'],
    hostCustomFields: [],
    supportedWinRules: [],
    usesImpostors: false,
  },
]

export function getModeMeta(id: string): ModeMeta | undefined {
  return modesMeta.find((m) => m.id === id)
}
