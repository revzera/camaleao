export interface HiddenNameSet {
  common: string   // palavra que os civis recebem
  outlier: string  // palavra que o impostor recebe (parece similar, mas destoa)
  theme: string    // revelado só no reveal
  category: string
}

export const hiddenNameLibrary: HiddenNameSet[] = [
  // Esporte
  { common: 'Messi', outlier: 'LeBron James', theme: 'atletas mais famosos do mundo', category: 'esporte' },
  { common: 'Pelé', outlier: 'Muhammad Ali', theme: 'lendas do esporte', category: 'esporte' },
  { common: 'Neymar', outlier: 'Cristiano Ronaldo', theme: 'futebolistas famosos', category: 'esporte' },
  { common: 'Vinicius Jr', outlier: 'Kylian Mbappé', theme: 'craques do futebol atual', category: 'esporte' },
  { common: 'Ayrton Senna', outlier: 'Michael Schumacher', theme: 'pilotos lendários de F1', category: 'esporte' },

  // Super-heróis / Quadrinhos
  { common: 'Homem-Aranha', outlier: 'Batman', theme: 'super-heróis', category: 'quadrinhos' },
  { common: 'Thor', outlier: 'Superman', theme: 'heróis com superpoderes', category: 'quadrinhos' },
  { common: 'Thanos', outlier: 'Coringa', theme: 'vilões icônicos', category: 'quadrinhos' },
  { common: 'Viúva Negra', outlier: 'Mulher-Maravilha', theme: 'heroínas poderosas', category: 'quadrinhos' },

  // Cinema / Fantasia
  { common: 'Harry Potter', outlier: 'Frodo Bolseiro', theme: 'heróis de fantasia', category: 'cinema' },
  { common: 'Simba', outlier: 'Shrek', theme: 'personagens de animação', category: 'cinema' },
  { common: 'Darth Vader', outlier: 'Voldemort', theme: 'vilões icônicos do cinema', category: 'cinema' },
  { common: 'James Bond', outlier: 'Ethan Hunt', theme: 'agentes secretos do cinema', category: 'cinema' },
  { common: 'Buzz Lightyear', outlier: 'Po (Kung Fu Panda)', theme: 'personagens de animação 3D', category: 'cinema' },

  // Séries
  { common: 'Jon Snow', outlier: 'Walter White', theme: 'protagonistas de séries de drama', category: 'series' },
  { common: 'Eleven', outlier: 'Hermione Granger', theme: 'jovens com poderes sobrenaturais', category: 'series' },
  { common: 'Tony Soprano', outlier: 'Don Corleone', theme: 'chefões do crime', category: 'series' },

  // Música
  { common: 'Anitta', outlier: 'Beyoncé', theme: 'cantoras pop famosas', category: 'musica' },
  { common: 'Michael Jackson', outlier: 'Elvis Presley', theme: 'reis da música pop', category: 'musica' },
  { common: 'Eminem', outlier: 'Jay-Z', theme: 'rappers lendários', category: 'musica' },

  // Anime
  { common: 'Naruto', outlier: 'Goku', theme: 'protagonistas de anime de batalha', category: 'anime' },
  { common: 'Luffy', outlier: 'Ichigo', theme: 'protagonistas de anime shonen', category: 'anime' },
  { common: 'Pikachu', outlier: 'Totoro', theme: 'mascotes fofinhos de anime', category: 'anime' },

  // Tech / Negócios
  { common: 'Elon Musk', outlier: 'Bill Gates', theme: 'bilionários da tecnologia', category: 'tech' },
  { common: 'Steve Jobs', outlier: 'Mark Zuckerberg', theme: 'fundadores de empresas de tech', category: 'tech' },

  // Brasil
  { common: 'Xuxa', outlier: 'Eliana', theme: 'apresentadoras brasileiras icônicas', category: 'brasil' },
  { common: 'Chico Buarque', outlier: 'Roberto Carlos', theme: 'ícones da música brasileira', category: 'brasil' },
  { common: 'Sílvio Santos', outlier: 'Faustão', theme: 'apresentadores de TV brasileiros', category: 'brasil' },
]

export const hiddenNameCategories = [...new Set(hiddenNameLibrary.map((e) => e.category))]

export function getRandomSet(category?: string): HiddenNameSet {
  const pool = category
    ? hiddenNameLibrary.filter((e) => e.category === category)
    : hiddenNameLibrary
  if (pool.length === 0) throw new Error(`Categoria sem entradas: ${category}`)
  return pool[Math.floor(Math.random() * pool.length)]
}
