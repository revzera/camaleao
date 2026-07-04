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
]

export const hiddenNameCategories = [...new Set(hiddenNameLibrary.map((e) => e.category))]

export function getRandomSet(category?: string): HiddenNameSet {
  const pool = category
    ? hiddenNameLibrary.filter((e) => e.category === category)
    : hiddenNameLibrary
  if (pool.length === 0) throw new Error(`Categoria sem entradas: ${category}`)
  return pool[Math.floor(Math.random() * pool.length)]
}
