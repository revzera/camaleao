export interface WordHintEntry {
  word: string
  hint: string
  category: string
}

export const wordHintLibrary: WordHintEntry[] = [
  // Personalidades
  { word: 'Neymar',           hint: 'atleta',              category: 'personalidade' },
  { word: 'Pelé',             hint: 'ídolo nacional',      category: 'personalidade' },
  { word: 'Anitta',           hint: 'cantora',             category: 'personalidade' },
  { word: 'Xuxa',             hint: 'apresentadora',       category: 'personalidade' },
  { word: 'Lula',             hint: 'político',            category: 'personalidade' },
  { word: 'Taylor Swift',     hint: 'cantora',             category: 'personalidade' },
  { word: 'Elon Musk',        hint: 'empresário',          category: 'personalidade' },
  { word: 'Ronaldo Fenômeno', hint: 'atleta',              category: 'personalidade' },
  { word: 'Sabrina Carpenter',hint: 'artista',             category: 'personalidade' },
  { word: 'Beyoncé',          hint: 'cantora',             category: 'personalidade' },
  { word: 'Zuckerberg',       hint: 'empresário',          category: 'personalidade' },
  { word: 'Bolsonaro',        hint: 'político',            category: 'personalidade' },

  // Lugares
  { word: 'Cristo Redentor',         hint: 'monumento',           category: 'lugar' },
  { word: 'Praia de Copacabana',     hint: 'praia famosa',        category: 'lugar' },
  { word: 'Floresta Amazônica',      hint: 'área natural',        category: 'lugar' },
  { word: 'Maracanã',                hint: 'estádio',             category: 'lugar' },
  { word: 'Pantanal',                hint: 'ecossistema',         category: 'lugar' },
  { word: 'Torres Gêmeas',           hint: 'marco histórico',     category: 'lugar' },
  { word: 'Grande Barreira de Coral',hint: 'maravilha natural',   category: 'lugar' },
  { word: 'Machu Picchu',            hint: 'ruína histórica',     category: 'lugar' },

  // Objetos
  { word: 'Violão',       hint: 'instrumento musical', category: 'objeto' },
  { word: 'Geladeira',    hint: 'eletrodoméstico',     category: 'objeto' },
  { word: 'Bicicleta',    hint: 'veículo',             category: 'objeto' },
  { word: 'Passaporte',   hint: 'documento oficial',   category: 'objeto' },
  { word: 'Microscópio',  hint: 'equipamento',         category: 'objeto' },
  { word: 'Guarda-chuva', hint: 'acessório',           category: 'objeto' },

  // Animais
  { word: 'Onça-pintada',   hint: 'felino selvagem',  category: 'animal' },
  { word: 'Tucano',         hint: 'ave tropical',     category: 'animal' },
  { word: 'Boto-cor-de-rosa',hint: 'mamífero aquático',category: 'animal' },
  { word: 'Capivara',       hint: 'roedor',           category: 'animal' },
  { word: 'Arara',          hint: 'ave colorida',     category: 'animal' },
  { word: 'Pinguim',        hint: 'ave aquática',     category: 'animal' },

  // Comidas
  { word: 'Feijoada',    hint: 'prato típico', category: 'comida' },
  { word: 'Brigadeiro',  hint: 'doce',         category: 'comida' },
  { word: 'Pão de queijo',hint: 'lanche',      category: 'comida' },
  { word: 'Açaí',        hint: 'fruta',        category: 'comida' },
  { word: 'Coxinha',     hint: 'salgado',      category: 'comida' },
  { word: 'Tapioca',     hint: 'prato leve',   category: 'comida' },

  // Esportes
  { word: 'Capoeira',       hint: 'arte marcial',    category: 'esporte' },
  { word: 'Vôlei de praia', hint: 'esporte olímpico',category: 'esporte' },
  { word: 'Jiu-jítsu',      hint: 'arte marcial',    category: 'esporte' },
  { word: 'Futsal',         hint: 'esporte de quadra',category: 'esporte' },
  { word: 'Surf',           hint: 'esporte aquático', category: 'esporte' },

  // ── Ampliação ──────────────────────────────────────────────────────────────
  // Regra das dicas: categoria AMPLA que serve pra muitas palavras — nunca algo
  // que deixe a palavra óbvia pro impostor.

  // Personalidades
  { word: 'Messi',              hint: 'atleta',        category: 'personalidade' },
  { word: 'Cristiano Ronaldo',  hint: 'atleta',        category: 'personalidade' },
  { word: 'Gisele Bündchen',    hint: 'modelo',        category: 'personalidade' },
  { word: 'Ivete Sangalo',      hint: 'cantora',       category: 'personalidade' },
  { word: 'Roberto Carlos',     hint: 'cantor',        category: 'personalidade' },
  { word: 'Silvio Santos',      hint: 'apresentador',  category: 'personalidade' },
  { word: 'Ayrton Senna',       hint: 'piloto',        category: 'personalidade' },
  { word: 'Machado de Assis',   hint: 'escritor',      category: 'personalidade' },
  { word: 'Albert Einstein',    hint: 'cientista',     category: 'personalidade' },
  { word: 'Steve Jobs',         hint: 'empresário',    category: 'personalidade' },
  { word: 'Whindersson Nunes',  hint: 'humorista',     category: 'personalidade' },
  { word: 'Felipe Neto',        hint: 'youtuber',      category: 'personalidade' },
  { word: 'Michael Jackson',    hint: 'cantor',        category: 'personalidade' },
  { word: 'Leonardo DiCaprio',  hint: 'ator',          category: 'personalidade' },
  { word: 'Fernanda Montenegro',hint: 'atriz',         category: 'personalidade' },
  { word: 'Gusttavo Lima',      hint: 'cantor',        category: 'personalidade' },
  { word: 'Marília Mendonça',   hint: 'cantora',       category: 'personalidade' },
  { word: 'Will Smith',         hint: 'ator',          category: 'personalidade' },

  // Lugares
  { word: 'Torre Eiffel',        hint: 'monumento',        category: 'lugar' },
  { word: 'Estátua da Liberdade',hint: 'monumento',        category: 'lugar' },
  { word: 'Muralha da China',    hint: 'construção antiga', category: 'lugar' },
  { word: 'Coliseu',             hint: 'ruína histórica',  category: 'lugar' },
  { word: 'Cataratas do Iguaçu', hint: 'maravilha natural', category: 'lugar' },
  { word: 'Fernando de Noronha', hint: 'ilha',             category: 'lugar' },
  { word: 'Pão de Açúcar',       hint: 'ponto turístico',  category: 'lugar' },
  { word: 'Times Square',        hint: 'ponto turístico',  category: 'lugar' },
  { word: 'Big Ben',             hint: 'monumento',        category: 'lugar' },
  { word: 'Monte Everest',       hint: 'montanha',         category: 'lugar' },
  { word: 'Deserto do Saara',    hint: 'área natural',     category: 'lugar' },
  { word: 'Torre de Pisa',       hint: 'monumento',        category: 'lugar' },

  // Objetos
  { word: 'Ventilador',      hint: 'eletrodoméstico',   category: 'objeto' },
  { word: 'Micro-ondas',     hint: 'eletrodoméstico',   category: 'objeto' },
  { word: 'Guitarra',        hint: 'instrumento musical', category: 'objeto' },
  { word: 'Martelo',         hint: 'ferramenta',        category: 'objeto' },
  { word: 'Tesoura',         hint: 'utensílio',         category: 'objeto' },
  { word: 'Óculos',          hint: 'acessório',         category: 'objeto' },
  { word: 'Relógio',         hint: 'acessório',         category: 'objeto' },
  { word: 'Notebook',        hint: 'eletrônico',        category: 'objeto' },
  { word: 'Controle remoto', hint: 'eletrônico',        category: 'objeto' },
  { word: 'Sofá',            hint: 'móvel',             category: 'objeto' },
  { word: 'Mochila',         hint: 'acessório',         category: 'objeto' },
  { word: 'Espelho',         hint: 'objeto do dia a dia', category: 'objeto' },
  { word: 'Chave',           hint: 'objeto do dia a dia', category: 'objeto' },
  { word: 'Vassoura',        hint: 'utensílio',         category: 'objeto' },

  // Animais
  { word: 'Leão',       hint: 'felino',          category: 'animal' },
  { word: 'Tigre',      hint: 'felino',          category: 'animal' },
  { word: 'Elefante',   hint: 'mamífero',        category: 'animal' },
  { word: 'Girafa',     hint: 'mamífero',        category: 'animal' },
  { word: 'Cobra',      hint: 'réptil',          category: 'animal' },
  { word: 'Jacaré',     hint: 'réptil',          category: 'animal' },
  { word: 'Tubarão',    hint: 'animal marinho',  category: 'animal' },
  { word: 'Golfinho',   hint: 'animal marinho',  category: 'animal' },
  { word: 'Águia',      hint: 'ave',             category: 'animal' },
  { word: 'Coruja',     hint: 'ave',             category: 'animal' },
  { word: 'Abelha',     hint: 'inseto',          category: 'animal' },
  { word: 'Borboleta',  hint: 'inseto',          category: 'animal' },
  { word: 'Sapo',       hint: 'anfíbio',         category: 'animal' },
  { word: 'Lobo',       hint: 'mamífero',        category: 'animal' },

  // Comidas
  { word: 'Lasanha',       hint: 'massa',       category: 'comida' },
  { word: 'Hambúrguer',    hint: 'lanche',      category: 'comida' },
  { word: 'Pastel',        hint: 'salgado',     category: 'comida' },
  { word: 'Sushi',         hint: 'prato típico', category: 'comida' },
  { word: 'Pudim',         hint: 'sobremesa',   category: 'comida' },
  { word: 'Sorvete',       hint: 'sobremesa',   category: 'comida' },
  { word: 'Churrasco',     hint: 'prato típico', category: 'comida' },
  { word: 'Escondidinho',  hint: 'prato típico', category: 'comida' },
  { word: 'Beijinho',      hint: 'doce',        category: 'comida' },
  { word: 'Empada',        hint: 'salgado',     category: 'comida' },
  { word: 'Guaraná',       hint: 'bebida',      category: 'comida' },
  { word: 'Banana',        hint: 'fruta',       category: 'comida' },
  { word: 'Espaguete',     hint: 'massa',       category: 'comida' },
  { word: 'Mousse',        hint: 'sobremesa',   category: 'comida' },

  // Esportes
  { word: 'Basquete',      hint: 'esporte com bola',    category: 'esporte' },
  { word: 'Tênis',         hint: 'esporte com raquete', category: 'esporte' },
  { word: 'Natação',       hint: 'esporte aquático',    category: 'esporte' },
  { word: 'Boxe',          hint: 'esporte de luta',     category: 'esporte' },
  { word: 'Skate',         hint: 'esporte radical',     category: 'esporte' },
  { word: 'Ginástica',     hint: 'esporte olímpico',    category: 'esporte' },
  { word: 'Handebol',      hint: 'esporte de quadra',   category: 'esporte' },
  { word: 'Vôlei',         hint: 'esporte de quadra',   category: 'esporte' },
  { word: 'Judô',          hint: 'arte marcial',        category: 'esporte' },
  { word: 'Automobilismo', hint: 'esporte a motor',     category: 'esporte' },
  { word: 'Escalada',      hint: 'esporte radical',     category: 'esporte' },
  { word: 'Golfe',         hint: 'esporte com taco',    category: 'esporte' },

  // ── Lugares (padrão repaginado — dica descreve função/papel, nunca sinônimo) ──
  { word: 'Trono de Ferro',                          hint: 'sede de poder',                             category: 'lugar' },
  { word: 'Laboratório do Breaking Bad',              hint: 'ambiente de produção clandestina',          category: 'lugar' },
  { word: 'Vila de Konoha',                           hint: 'comunidade com treinamento especial',       category: 'lugar' },
  { word: 'Castelo da Cinderela',                     hint: 'point de entretenimento temático',          category: 'lugar' },
  { word: 'Delegacia do Brooklyn 99',                 hint: 'órgão de segurança pública',                category: 'lugar' },
  { word: 'Batcaverna',                               hint: 'esconderijo de operações secretas',         category: 'lugar' },
  { word: 'Toca do Coelho Branco',                    hint: 'passagem para outro mundo',                 category: 'lugar' },
  { word: 'Krusty Krab',                              hint: 'point de fast-food concorrido',             category: 'lugar' },
  { word: 'Coliseu Romano',                           hint: 'arena de espetáculos públicos',             category: 'lugar' },
  { word: 'Call center',                              hint: 'ambiente de trabalho repetitivo sob pressão', category: 'lugar' },
  { word: 'Palco do Rock in Rio',                     hint: 'point de grandes apresentações ao vivo',    category: 'lugar' },
  { word: 'Fábrica de Chocolate do Willy Wonka',      hint: 'linha de produção de um produto muito cobiçado', category: 'lugar' },
  { word: 'Mordor',                                   hint: 'território sob o domínio de um tirano',     category: 'lugar' },
  { word: 'Confessionário de igreja',                 hint: 'cabine de conversas reservadas',            category: 'lugar' },
  { word: 'Divã do psicólogo',                        hint: 'lugar pra colocar as coisas pra fora',       category: 'lugar' },
  { word: 'Farol',                                    hint: 'ponto solitário de observação',              category: 'lugar' },
  { word: 'Estúdio de Hollywood',                     hint: 'lugar onde histórias ganham vida',           category: 'lugar' },
  { word: 'Wakanda',                                  hint: 'reino próspero e fechado pro mundo',         category: 'lugar' },
  { word: 'Quartel dos Caça-Fantasmas',                hint: 'base de uma equipe que atende chamados',    category: 'lugar' },
  { word: 'Templo Shaolin',                           hint: 'refúgio de disciplina e treino',             category: 'lugar' },
  { word: 'Bunker presidencial',                      hint: 'abrigo pra hora do desespero',               category: 'lugar' },
  { word: 'Ilha do Tesouro',                          hint: 'esconderijo de algo muito procurado',        category: 'lugar' },
  { word: 'Camarote de festival',                     hint: 'área vip de um grande evento',               category: 'lugar' },
  { word: 'Sala de guerra',                           hint: 'centro de decisões estratégicas',            category: 'lugar' },
  { word: 'Programa de auditório',                    hint: 'point de entretenimento com plateia',        category: 'lugar' },
  { word: 'Padaria da esquina',                       hint: 'ponto de encontro matinal do bairro',        category: 'lugar' },
]

export const categories = [...new Set(wordHintLibrary.map((e) => e.category))]

/** Id estável derivado da palavra (não há campo `id` na biblioteca — evita
 *  reescrever centenas de entradas só pra rastrear repetição). */
export function wordHintEntryId(entry: WordHintEntry): string {
  return entry.word
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function getRandomEntry(category?: string): WordHintEntry {
  const pool = category
    ? wordHintLibrary.filter((e) => e.category === category)
    : wordHintLibrary
  if (pool.length === 0) throw new Error(`Categoria sem entradas: ${category}`)
  return pool[Math.floor(Math.random() * pool.length)]
}

/**
 * Sorteio ponderado: exclui `excludeIds` (repetição recente na mesma sala,
 * ver `roomConfig.whUsedWordIds`) e, dentro do que sobra, prefere entradas
 * menos usadas GLOBALMENTE (`usageCounts`, peso = 1/(timesUsed+1)) sem nunca
 * excluir de vez as mais usadas — mesmo padrão de quem-sabe-mais/drawQuestions.
 */
export function drawEntry(
  category: string | undefined,
  excludeIds: string[] = [],
  usageCounts: Record<string, number> = {},
): WordHintEntry {
  const byCategory = category ? wordHintLibrary.filter((e) => e.category === category) : wordHintLibrary
  const pool = byCategory.filter((e) => !excludeIds.includes(wordHintEntryId(e)))
  const finalPool = pool.length > 0 ? pool : byCategory
  if (finalPool.length === 0) throw new Error(`Categoria sem entradas: ${category}`)

  const weights = finalPool.map((e) => 1 / ((usageCounts[wordHintEntryId(e)] ?? 0) + 1))
  const totalWeight = weights.reduce((sum, w) => sum + w, 0)
  let roll = Math.random() * totalWeight
  let idx = finalPool.length - 1
  for (let i = 0; i < weights.length; i++) {
    roll -= weights[i]
    if (roll <= 0) {
      idx = i
      break
    }
  }
  return finalPool[idx]
}
