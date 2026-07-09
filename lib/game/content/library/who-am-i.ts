// Personagens/personalidades do modo Quem Sou Eu — usados só na fonte
// "sistema + votação" (o servidor sugere 3, o grupo vota). Mistura real e
// ficção, tudo amplamente reconhecível — mesma régua do resto do app.
export const whoAmICharacters: string[] = [
  'Cristiano Ronaldo',
  'Neymar',
  'Anitta',
  'Xuxa',
  'Silvio Santos',
  'Ivete Sangalo',
  'Michael Jackson',
  'Beyoncé',
  'Taylor Swift',
  'Elon Musk',
  'Albert Einstein',
  'Steve Jobs',
  'Ayrton Senna',
  'Pelé',
  'Frida Kahlo',
  'Cleópatra',
  'Napoleão Bonaparte',
  'Charles Chaplin',
  'Michael Jordan',
  'Roberto Carlos',
  'Gisele Bündchen',
  'Whindersson Nunes',
  'Felipe Neto',
  'Larissa Manoela',
  'Sabrina Carpenter',
  'Harry Potter',
  'Batman',
  'Sherlock Holmes',
  'Homer Simpson',
  'Mickey Mouse',
  'Shrek',
  'Darth Vader',
  'Chapolin Colorado',
  'Chaves',
  'Pantera Negra',
  'Wonder Woman',
  'James Bond',
  'Homem-Aranha',
  'Woody (Toy Story)',
  'Naruto Uzumaki',
  'Goku',
  'Luffy',
  'Papai Noel',
  'Zorro',
  'Sr. Frodo Bolseiro',
  'Rei Leão (Simba)',
  'Barack Obama',
  'Rainha Elizabeth II',
  'Madre Teresa de Calcutá',
  'Leonardo da Vinci',
]

export function drawCandidates(count: number, exclude: string[] = []): string[] {
  const pool = whoAmICharacters.filter((c) => !exclude.includes(c))
  if (count > pool.length) {
    throw new Error(`Não há personagens suficientes: pedidos ${count}, disponíveis ${pool.length}`)
  }
  const shuffled = [...pool].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}
