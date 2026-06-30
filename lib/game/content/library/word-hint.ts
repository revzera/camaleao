export interface WordHintEntry {
  word: string
  hint: string
  category: string
}

export const wordHintLibrary: WordHintEntry[] = [
  // Personalidades
  { word: 'Neymar', hint: 'jogador de futebol famoso', category: 'personalidade' },
  { word: 'Pelé', hint: 'ídolo do futebol brasileiro', category: 'personalidade' },
  { word: 'Anitta', hint: 'cantora pop brasileira', category: 'personalidade' },
  { word: 'Xuxa', hint: 'apresentadora icônica brasileira', category: 'personalidade' },
  { word: 'Lula', hint: 'político brasileiro influente', category: 'personalidade' },
  { word: 'Taylor Swift', hint: 'cantora pop americana muito famosa', category: 'personalidade' },
  { word: 'Elon Musk', hint: 'bilionário do setor tecnológico', category: 'personalidade' },
  { word: 'Ronaldo Fenômeno', hint: 'craque do futebol mundial', category: 'personalidade' },
  { word: 'Sabrina Carpenter', hint: 'artista pop jovem', category: 'personalidade' },
  { word: 'Beyoncé', hint: 'diva pop e rainha do R&B', category: 'personalidade' },
  { word: 'Zuckerberg', hint: 'fundador de rede social gigante', category: 'personalidade' },
  { word: 'Bolsonaro', hint: 'ex-presidente do Brasil', category: 'personalidade' },

  // Lugares
  { word: 'Cristo Redentor', hint: 'monumento famoso no Brasil', category: 'lugar' },
  { word: 'Praia de Copacabana', hint: 'praia famosa no Rio de Janeiro', category: 'lugar' },
  { word: 'Floresta Amazônica', hint: 'maior floresta tropical do mundo', category: 'lugar' },
  { word: 'Maracanã', hint: 'famoso estádio de futebol', category: 'lugar' },
  { word: 'Pantanal', hint: 'maior área úmida do mundo', category: 'lugar' },
  { word: 'Torres Gêmeas', hint: 'arranha-céus destruídos em atentado', category: 'lugar' },
  { word: 'Grande Barreira de Coral', hint: 'recife famoso na Austrália', category: 'lugar' },
  { word: 'Machu Picchu', hint: 'cidade inca nas montanhas', category: 'lugar' },

  // Objetos
  { word: 'Violão', hint: 'instrumento musical de cordas', category: 'objeto' },
  { word: 'Geladeira', hint: 'eletrodoméstico para conservar alimentos', category: 'objeto' },
  { word: 'Bicicleta', hint: 'veículo de pedal com duas rodas', category: 'objeto' },
  { word: 'Passaporte', hint: 'documento para viagens internacionais', category: 'objeto' },
  { word: 'Microscópio', hint: 'instrumento ótico científico', category: 'objeto' },
  { word: 'Guarda-chuva', hint: 'acessório para dias de chuva', category: 'objeto' },

  // Animais
  { word: 'Onça-pintada', hint: 'felino selvagem brasileiro', category: 'animal' },
  { word: 'Tucano', hint: 'pássaro de bico colorido', category: 'animal' },
  { word: 'Boto-cor-de-rosa', hint: 'golfinho de rio amazônico', category: 'animal' },
  { word: 'Capivara', hint: 'maior roedor do mundo', category: 'animal' },
  { word: 'Arara', hint: 'ave tropical colorida', category: 'animal' },
  { word: 'Pinguim', hint: 'ave que não voa e vive no gelo', category: 'animal' },

  // Comidas
  { word: 'Feijoada', hint: 'prato típico brasileiro com feijão preto', category: 'comida' },
  { word: 'Brigadeiro', hint: 'doce brasileiro de chocolate', category: 'comida' },
  { word: 'Pão de queijo', hint: 'lanche mineiro tradicional', category: 'comida' },
  { word: 'Açaí', hint: 'fruta amazônica muito popular', category: 'comida' },
  { word: 'Coxinha', hint: 'salgado brasileiro recheado de frango', category: 'comida' },
  { word: 'Tapioca', hint: 'crepe nordestino feito de mandioca', category: 'comida' },

  // Esportes
  { word: 'Capoeira', hint: 'arte marcial brasileira com música', category: 'esporte' },
  { word: 'Vôlei de praia', hint: 'esporte olímpico jogado na areia', category: 'esporte' },
  { word: 'Jiu-jítsu', hint: 'arte marcial de luta no chão', category: 'esporte' },
  { word: 'Futsal', hint: 'futebol jogado em quadra fechada', category: 'esporte' },
  { word: 'Surf', hint: 'esporte praticado em cima de ondas', category: 'esporte' },
]

export const categories = [...new Set(wordHintLibrary.map((e) => e.category))]

export function getRandomEntry(category?: string): WordHintEntry {
  const pool = category
    ? wordHintLibrary.filter((e) => e.category === category)
    : wordHintLibrary
  if (pool.length === 0) throw new Error(`Categoria sem entradas: ${category}`)
  return pool[Math.floor(Math.random() * pool.length)]
}
