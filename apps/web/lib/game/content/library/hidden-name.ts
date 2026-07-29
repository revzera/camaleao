export interface HiddenNameSet {
  common: string   // palavra que os civis recebem
  outlier: string  // palavra que o impostor recebe (parece similar, mas destoa)
  theme: string    // revelado só no reveal — categoria dos civis
  category: string
}

export const hiddenNameLibrary: HiddenNameSet[] = [
  // Esporte
  { common: 'Messi',       outlier: 'LeBron James',        theme: 'jogador de futebol',         category: 'esporte' },
  { common: 'Pelé',        outlier: 'Muhammad Ali',         theme: 'jogador de futebol',         category: 'esporte' },
  { common: 'Neymar',      outlier: 'Cristiano Ronaldo',    theme: 'jogador brasileiro',         category: 'esporte' },
  { common: 'Vinicius Jr', outlier: 'Kylian Mbappé',        theme: 'jogador brasileiro',         category: 'esporte' },
  { common: 'Ayrton Senna',outlier: 'Michael Schumacher',   theme: 'piloto de F1',               category: 'esporte' },

  // Super-heróis / Quadrinhos
  { common: 'Homem-Aranha',outlier: 'Batman',               theme: 'herói Marvel',               category: 'quadrinhos' },
  { common: 'Thor',        outlier: 'Superman',             theme: 'herói Marvel',               category: 'quadrinhos' },
  { common: 'Thanos',      outlier: 'Coringa',              theme: 'vilão Marvel',               category: 'quadrinhos' },
  { common: 'Viúva Negra', outlier: 'Mulher-Maravilha',     theme: 'heroína Marvel',             category: 'quadrinhos' },

  // Cinema / Fantasia
  { common: 'Harry Potter',   outlier: 'Frodo Bolseiro',   theme: 'bruxo famoso',               category: 'cinema' },
  { common: 'Simba',          outlier: 'Shrek',             theme: 'personagem Disney',          category: 'cinema' },
  { common: 'Darth Vader',    outlier: 'Voldemort',         theme: 'vilão Star Wars',            category: 'cinema' },
  { common: 'James Bond',     outlier: 'Ethan Hunt',        theme: 'agente secreto britânico',   category: 'cinema' },
  { common: 'Buzz Lightyear', outlier: 'Po (Kung Fu Panda)',theme: 'personagem Pixar',           category: 'cinema' },

  // Séries
  { common: 'Jon Snow',    outlier: 'Walter White',         theme: 'protagonista de Game of Thrones', category: 'series' },
  { common: 'Eleven',      outlier: 'Hermione Granger',     theme: 'personagem de Stranger Things',   category: 'series' },
  { common: 'Tony Soprano',outlier: 'Don Corleone',         theme: 'chefão de série',            category: 'series' },

  // Música
  { common: 'Anitta',         outlier: 'Beyoncé',           theme: 'cantora pop brasileira',     category: 'musica' },
  { common: 'Michael Jackson',outlier: 'Elvis Presley',     theme: 'rei do pop',                 category: 'musica' },
  { common: 'Eminem',         outlier: 'Jay-Z',             theme: 'rapper branco',              category: 'musica' },

  // Anime
  { common: 'Naruto',  outlier: 'Goku',    theme: 'personagem de Naruto',   category: 'anime' },
  { common: 'Luffy',   outlier: 'Ichigo',  theme: 'personagem de One Piece',category: 'anime' },
  { common: 'Pikachu', outlier: 'Totoro',  theme: 'personagem Pokémon',     category: 'anime' },

  // Tech / Negócios
  { common: 'Elon Musk', outlier: 'Bill Gates',     theme: 'dono da Tesla',          category: 'tech' },
  { common: 'Steve Jobs', outlier: 'Zuckerberg',    theme: 'fundador da Apple',      category: 'tech' },

  // Brasil
  { common: 'Xuxa',         outlier: 'Eliana',        theme: 'apresentadora do SBT',   category: 'brasil' },
  { common: 'Chico Buarque',outlier: 'Roberto Carlos',theme: 'compositor brasileiro',   category: 'brasil' },
  { common: 'Sílvio Santos',outlier: 'Faustão',       theme: 'apresentador do SBT',    category: 'brasil' },

  // ── Ampliação ──────────────────────────────────────────────────────────────

  // Esporte
  { common: 'Serena Williams', outlier: 'Simone Biles',    theme: 'tenista',              category: 'esporte' },
  { common: 'Usain Bolt',      outlier: 'Michael Phelps',  theme: 'velocista',            category: 'esporte' },
  { common: 'Gabriel Medina',  outlier: 'Neymar',          theme: 'surfista',             category: 'esporte' },
  { common: 'Anderson Silva',  outlier: 'Mike Tyson',      theme: 'lutador de MMA',       category: 'esporte' },
  { common: 'Rebeca Andrade',  outlier: 'Marta',           theme: 'ginasta',              category: 'esporte' },

  // Quadrinhos
  { common: 'Homem de Ferro',  outlier: 'Batman',          theme: 'herói da Marvel',      category: 'quadrinhos' },
  { common: 'Capitão América', outlier: 'Aquaman',         theme: 'herói da Marvel',      category: 'quadrinhos' },
  { common: 'Hulk',            outlier: 'Flash',           theme: 'herói da Marvel',      category: 'quadrinhos' },
  { common: 'Coringa',         outlier: 'Thanos',          theme: 'vilão da DC',          category: 'quadrinhos' },
  { common: 'Deadpool',        outlier: 'Superman',        theme: 'herói da Marvel',      category: 'quadrinhos' },

  // Cinema
  { common: 'Woody',           outlier: 'Simba',           theme: 'personagem da Pixar',  category: 'cinema' },
  { common: 'Neo',             outlier: 'John Wick',       theme: 'personagem de Matrix', category: 'cinema' },
  { common: 'Jack Sparrow',    outlier: 'Indiana Jones',   theme: 'pirata do cinema',     category: 'cinema' },
  { common: 'Rocky Balboa',    outlier: 'Rambo',           theme: 'boxeador do cinema',   category: 'cinema' },
  { common: 'Gandalf',         outlier: 'Dumbledore',      theme: 'mago do Senhor dos Anéis', category: 'cinema' },
  { common: 'Mulan',           outlier: 'Fiona',           theme: 'princesa da Disney',   category: 'cinema' },

  // Séries
  { common: 'Ross',            outlier: 'Sheldon',         theme: 'personagem de Friends', category: 'series' },
  { common: 'Michael Scott',   outlier: 'Barney Stinson',  theme: 'personagem de The Office', category: 'series' },
  { common: 'Dexter',          outlier: 'Sherlock',        theme: 'assassino de série',   category: 'series' },
  { common: 'Daenerys',        outlier: 'Galadriel',       theme: 'rainha de Game of Thrones', category: 'series' },
  { common: 'Joey',            outlier: 'Chandler',        theme: 'personagem de Friends', category: 'series' },

  // Música
  { common: 'Drake',           outlier: 'Eminem',          theme: 'rapper canadense',     category: 'musica' },
  { common: 'Freddie Mercury', outlier: 'Mick Jagger',     theme: 'vocalista do Queen',   category: 'musica' },
  { common: 'Bob Marley',      outlier: 'Jimi Hendrix',    theme: 'lenda do reggae',      category: 'musica' },
  { common: 'Beyoncé',         outlier: 'Shakira',         theme: 'cantora americana',    category: 'musica' },
  { common: 'Ludmilla',        outlier: 'Marília Mendonça',theme: 'cantora de funk',      category: 'musica' },

  // Anime
  { common: 'Goku',            outlier: 'Superman',        theme: 'personagem de Dragon Ball', category: 'anime' },
  { common: 'Sasuke',          outlier: 'Vegeta',          theme: 'ninja de Naruto',      category: 'anime' },
  { common: 'Zoro',            outlier: 'Inuyasha',        theme: 'espadachim de One Piece', category: 'anime' },
  { common: 'Levi',            outlier: 'Kaneki',          theme: 'personagem de Attack on Titan', category: 'anime' },
  { common: 'Saitama',         outlier: 'All Might',       theme: 'herói de One Punch Man', category: 'anime' },

  // Tech / Negócios
  { common: 'Bill Gates',      outlier: 'Steve Jobs',      theme: 'fundador da Microsoft', category: 'tech' },
  { common: 'Jeff Bezos',      outlier: 'Elon Musk',       theme: 'dono da Amazon',       category: 'tech' },
  { common: 'Mark Zuckerberg', outlier: 'Larry Page',      theme: 'dono do Facebook',     category: 'tech' },

  // Brasil
  { common: 'Tiago Leifert',   outlier: 'Galvão Bueno',    theme: 'apresentador do BBB',  category: 'brasil' },
  { common: 'Gisele Bündchen', outlier: 'Xuxa',            theme: 'modelo brasileira',    category: 'brasil' },
  { common: 'Renato Aragão',   outlier: 'Chaves',          theme: 'humorista dos Trapalhões', category: 'brasil' },
  { common: 'Zico',            outlier: 'Pelé',            theme: 'ídolo do Flamengo',    category: 'brasil' },
  { common: 'Ivete Sangalo',   outlier: 'Anitta',          theme: 'cantora de axé',       category: 'brasil' },

  // Games
  { common: 'Mario',           outlier: 'Sonic',           theme: 'mascote da Nintendo',  category: 'games' },
  { common: 'Master Chief',    outlier: 'Kratos',          theme: 'personagem de Halo',   category: 'games' },
  { common: 'Lara Croft',      outlier: 'Nathan Drake',    theme: 'exploradora de Tomb Raider', category: 'games' },
  { common: 'Link',            outlier: 'Cloud',           theme: 'herói da Nintendo',    category: 'games' },

  // Geografia
  { common: 'Paris',           outlier: 'Roma',            theme: 'capital da França',    category: 'geografia' },
  { common: 'Tóquio',          outlier: 'Pequim',          theme: 'capital do Japão',     category: 'geografia' },
  { common: 'Cristo Redentor', outlier: 'Torre Eiffel',    theme: 'ponto turístico do Rio', category: 'geografia' },
]

export const hiddenNameCategories = [...new Set(hiddenNameLibrary.map((e) => e.category))]

/** Id estável derivado do par comum/destoante (não há campo `id` na
 *  biblioteca — evita reescrever dezenas de entradas só pra rastrear
 *  repetição). */
export function hiddenNameSetId(set: HiddenNameSet): string {
  const slug = (s: string) =>
    s
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
  return `${slug(set.common)}-vs-${slug(set.outlier)}`
}

/**
 * Sorteio ponderado: exclui `excludeIds` (repetição recente na mesma sala) e,
 * dentro do que sobra, prefere sets menos usados GLOBALMENTE (`usageCounts`,
 * peso = 1/(timesUsed+1)) sem nunca excluir de vez os mais usados — mesmo
 * padrão de quem-sabe-mais/drawQuestions.
 */
export function drawSet(
  category: string | undefined,
  excludeIds: string[] = [],
  usageCounts: Record<string, number> = {},
): HiddenNameSet {
  const byCategory = category ? hiddenNameLibrary.filter((e) => e.category === category) : hiddenNameLibrary
  const pool = byCategory.filter((e) => !excludeIds.includes(hiddenNameSetId(e)))
  const finalPool = pool.length > 0 ? pool : byCategory
  if (finalPool.length === 0) throw new Error(`Categoria sem entradas: ${category}`)

  const weights = finalPool.map((e) => 1 / ((usageCounts[hiddenNameSetId(e)] ?? 0) + 1))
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

export function getRandomSet(category?: string): HiddenNameSet {
  const pool = category
    ? hiddenNameLibrary.filter((e) => e.category === category)
    : hiddenNameLibrary
  if (pool.length === 0) throw new Error(`Categoria sem entradas: ${category}`)
  return pool[Math.floor(Math.random() * pool.length)]
}
