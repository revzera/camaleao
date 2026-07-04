export interface Top10Item {
  name: string
  /** Sinônimos legítimos (abreviação, nome em outro idioma) — fuzzy match não resolve isso sozinho. */
  aliases?: string[]
}

export interface Top10List {
  id: string
  title: string
  category: string
  items: Top10Item[]
}

export const top10Library: Top10List[] = [
  {
    id: 'cidades-populosas',
    title: 'cidades mais populosas do mundo',
    category: 'geografia',
    items: [
      { name: 'Tóquio', aliases: ['tokyo', 'tokio'] },
      { name: 'Deli', aliases: ['nova deli', 'nova delhi', 'delhi', 'new delhi'] },
      { name: 'Xangai', aliases: ['shanghai'] },
      { name: 'São Paulo', aliases: ['sp'] },
      { name: 'Cidade do México', aliases: ['mexico city', 'cdmx'] },
      { name: 'Cairo', aliases: ['cairo'] },
      { name: 'Mumbai', aliases: ['bombaim', 'bombay'] },
      { name: 'Pequim', aliases: ['beijing'] },
      { name: 'Daca', aliases: ['dhaka'] },
      { name: 'Osaka', aliases: ['osaka'] },
    ],
  },
  {
    id: 'paises-populosos',
    title: 'países mais populosos do mundo',
    category: 'geografia',
    items: [
      { name: 'Índia' },
      { name: 'China' },
      { name: 'Estados Unidos', aliases: ['eua', 'usa', 'estados unidos da america'] },
      { name: 'Indonésia' },
      { name: 'Paquistão' },
      { name: 'Nigéria' },
      { name: 'Brasil' },
      { name: 'Bangladesh' },
      { name: 'Rússia' },
      { name: 'México' },
    ],
  },
  {
    id: 'rios-longos',
    title: 'rios mais longos do mundo',
    category: 'geografia',
    items: [
      { name: 'Nilo' },
      { name: 'Amazonas' },
      { name: 'Yangtzé', aliases: ['yangtze', 'rio azul'] },
      { name: 'Mississippi' },
      { name: 'Yenisei', aliases: ['ienissei'] },
      { name: 'Rio Amarelo', aliases: ['huang he', 'amarelo'] },
      { name: 'Obi', aliases: ['ob'] },
      { name: 'Paraná' },
      { name: 'Congo' },
      { name: 'Amur' },
    ],
  },
  {
    id: 'artilheiros-copa',
    title: 'maiores artilheiros da história das Copas do Mundo',
    category: 'esporte',
    items: [
      { name: 'Miroslav Klose', aliases: ['klose'] },
      { name: 'Ronaldo Nazário', aliases: ['ronaldo', 'ronaldo fenomeno'] },
      { name: 'Gerd Müller', aliases: ['gerd muller', 'muller'] },
      { name: 'Just Fontaine', aliases: ['fontaine'] },
      { name: 'Lionel Messi', aliases: ['messi'] },
      { name: 'Pelé', aliases: ['pele'] },
      { name: 'Jürgen Klinsmann', aliases: ['klinsmann'] },
      { name: 'Sándor Kocsis', aliases: ['kocsis'] },
      { name: 'Gabriel Batistuta', aliases: ['batistuta'] },
      { name: 'Thomas Müller', aliases: ['thomas muller'] },
    ],
  },
  {
    id: 'filmes-bilheteria',
    title: 'filmes com maior bilheteria da história',
    category: 'cinema',
    items: [
      { name: 'Avatar' },
      { name: 'Vingadores: Ultimato', aliases: ['avengers endgame', 'ultimato'] },
      { name: 'Avatar: O Caminho da Água', aliases: ['caminho da agua'] },
      { name: 'Titanic' },
      { name: 'Star Wars: O Despertar da Força', aliases: ['despertar da forca', 'force awakens'] },
      { name: 'Vingadores: Guerra Infinita', aliases: ['infinity war', 'guerra infinita'] },
      { name: 'Homem-Aranha: Sem Volta Para Casa', aliases: ['no way home', 'sem volta para casa'] },
      { name: 'Jurassic World' },
      { name: 'O Rei Leão', aliases: ['rei leao', 'lion king'] },
      { name: 'Vingadores: Era de Ultron', aliases: ['age of ultron', 'era de ultron'] },
    ],
  },
  {
    id: 'estados-populosos',
    title: 'estados brasileiros mais populosos',
    category: 'brasil',
    items: [
      { name: 'São Paulo', aliases: ['sp'] },
      { name: 'Minas Gerais', aliases: ['mg'] },
      { name: 'Rio de Janeiro', aliases: ['rj'] },
      { name: 'Bahia', aliases: ['ba'] },
      { name: 'Paraná', aliases: ['pr'] },
      { name: 'Rio Grande do Sul', aliases: ['rs'] },
      { name: 'Pernambuco', aliases: ['pe'] },
      { name: 'Ceará', aliases: ['ce'] },
      { name: 'Pará', aliases: ['pa'] },
      { name: 'Santa Catarina', aliases: ['sc'] },
    ],
  },
  {
    id: 'animais-rapidos',
    title: 'animais terrestres mais rápidos do mundo',
    category: 'animal',
    items: [
      { name: 'Guepardo' },
      { name: 'Antílope-americano', aliases: ['pronghorn', 'antilope americano'] },
      { name: 'Springbok' },
      { name: 'Leão', aliases: ['leao'] },
      { name: 'Gnu' },
      { name: 'Cavalo', aliases: ['cavalo selvagem'] },
      { name: 'Coiote' },
      { name: 'Hiena' },
      { name: 'Raposa' },
      { name: 'Cão-selvagem-africano', aliases: ['cao selvagem africano', 'licaon'] },
    ],
  },
  {
    id: 'empresas-tech',
    title: 'empresas de tecnologia mais valiosas do mundo',
    category: 'tech',
    items: [
      { name: 'Apple' },
      { name: 'Microsoft' },
      { name: 'Nvidia' },
      { name: 'Alphabet', aliases: ['google'] },
      { name: 'Amazon' },
      { name: 'Saudi Aramco', aliases: ['aramco'] },
      { name: 'Meta', aliases: ['facebook'] },
      { name: 'Berkshire Hathaway', aliases: ['berkshire'] },
      { name: 'TSMC' },
      { name: 'Broadcom' },
    ],
  },
]

export const top10Categories = [...new Set(top10Library.map((l) => l.category))]

export function getRandomTop10List(category?: string): Top10List {
  const pool = category
    ? top10Library.filter((l) => l.category === category)
    : top10Library
  if (pool.length === 0) throw new Error(`Categoria sem listas: ${category}`)
  return pool[Math.floor(Math.random() * pool.length)]
}

export function getTop10ListById(id: string): Top10List | undefined {
  return top10Library.find((l) => l.id === id)
}
