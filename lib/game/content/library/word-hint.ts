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
]

export const categories = [...new Set(wordHintLibrary.map((e) => e.category))]

export function getRandomEntry(category?: string): WordHintEntry {
  const pool = category
    ? wordHintLibrary.filter((e) => e.category === category)
    : wordHintLibrary
  if (pool.length === 0) throw new Error(`Categoria sem entradas: ${category}`)
  return pool[Math.floor(Math.random() * pool.length)]
}
