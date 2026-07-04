export interface Top10Item {
  name: string
  /** Sinônimos legítimos (abreviação, nome em outro idioma) — fuzzy match não resolve isso sozinho. */
  aliases?: string[]
  /** Valor de exibição (população, faturamento etc.) — só aparece no reveal final, nunca durante o jogo. */
  value?: string
}

export interface Top10List {
  id: string
  title: string
  category: string
  /** Unidade do valor, mostrada no reveal (ex.: "população", "faturamento"). */
  valueLabel?: string
  items: Top10Item[]
}

export const top10Library: Top10List[] = [
  {
    id: 'cidades-populosas',
    title: 'cidades mais populosas do mundo',
    category: 'geografia',
    valueLabel: 'população',
    items: [
      { name: 'Tóquio', aliases: ['tokyo', 'tokio'], value: '37,4 milhões' },
      { name: 'Deli', aliases: ['nova deli', 'nova delhi', 'delhi', 'new delhi'], value: '32,9 milhões' },
      { name: 'Xangai', aliases: ['shanghai'], value: '29,2 milhões' },
      { name: 'São Paulo', aliases: ['sp'], value: '22,6 milhões' },
      { name: 'Cidade do México', aliases: ['mexico city', 'cdmx'], value: '22,3 milhões' },
      { name: 'Cairo', aliases: ['cairo'], value: '21,3 milhões' },
      { name: 'Mumbai', aliases: ['bombaim', 'bombay'], value: '21,3 milhões' },
      { name: 'Pequim', aliases: ['beijing'], value: '21,2 milhões' },
      { name: 'Daca', aliases: ['dhaka'], value: '21,0 milhões' },
      { name: 'Osaka', aliases: ['osaka'], value: '19,3 milhões' },
    ],
  },
  {
    id: 'paises-populosos',
    title: 'países mais populosos do mundo',
    category: 'geografia',
    valueLabel: 'população',
    items: [
      { name: 'Índia', value: '1,44 bilhão' },
      { name: 'China', value: '1,42 bilhão' },
      { name: 'Estados Unidos', aliases: ['eua', 'usa', 'estados unidos da america'], value: '341 milhões' },
      { name: 'Indonésia', value: '283 milhões' },
      { name: 'Paquistão', value: '251 milhões' },
      { name: 'Nigéria', value: '232 milhões' },
      { name: 'Brasil', value: '217 milhões' },
      { name: 'Bangladesh', value: '173 milhões' },
      { name: 'Rússia', value: '144 milhões' },
      { name: 'México', value: '130 milhões' },
    ],
  },
  {
    id: 'rios-longos',
    title: 'rios mais longos do mundo',
    category: 'geografia',
    valueLabel: 'comprimento',
    items: [
      { name: 'Nilo', value: '6.650 km' },
      { name: 'Amazonas', value: '6.400 km' },
      { name: 'Yangtzé', aliases: ['yangtze', 'rio azul'], value: '6.300 km' },
      { name: 'Mississippi', value: '6.275 km' },
      { name: 'Yenisei', aliases: ['ienissei'], value: '5.539 km' },
      { name: 'Rio Amarelo', aliases: ['huang he', 'amarelo'], value: '5.464 km' },
      { name: 'Obi', aliases: ['ob'], value: '5.410 km' },
      { name: 'Paraná', value: '4.880 km' },
      { name: 'Congo', value: '4.700 km' },
      { name: 'Amur', value: '4.444 km' },
    ],
  },
  {
    id: 'artilheiros-copa',
    title: 'maiores artilheiros da história das Copas do Mundo',
    category: 'esporte',
    valueLabel: 'gols',
    items: [
      { name: 'Miroslav Klose', aliases: ['klose'], value: '16 gols' },
      { name: 'Ronaldo Nazário', aliases: ['ronaldo', 'ronaldo fenomeno'], value: '15 gols' },
      { name: 'Gerd Müller', aliases: ['gerd muller', 'muller'], value: '14 gols' },
      { name: 'Just Fontaine', aliases: ['fontaine'], value: '13 gols' },
      { name: 'Lionel Messi', aliases: ['messi'], value: '13 gols' },
      { name: 'Pelé', aliases: ['pele'], value: '12 gols' },
      { name: 'Jürgen Klinsmann', aliases: ['klinsmann'], value: '11 gols' },
      { name: 'Sándor Kocsis', aliases: ['kocsis'], value: '11 gols' },
      { name: 'Gabriel Batistuta', aliases: ['batistuta'], value: '10 gols' },
      { name: 'Thomas Müller', aliases: ['thomas muller'], value: '10 gols' },
    ],
  },
  {
    id: 'filmes-bilheteria',
    title: 'filmes com maior bilheteria da história',
    category: 'cinema',
    valueLabel: 'bilheteria',
    items: [
      { name: 'Avatar', value: 'US$ 2,92 bi' },
      { name: 'Vingadores: Ultimato', aliases: ['avengers endgame', 'ultimato'], value: 'US$ 2,80 bi' },
      { name: 'Avatar: O Caminho da Água', aliases: ['caminho da agua'], value: 'US$ 2,32 bi' },
      { name: 'Titanic', value: 'US$ 2,26 bi' },
      { name: 'Star Wars: O Despertar da Força', aliases: ['despertar da forca', 'force awakens'], value: 'US$ 2,07 bi' },
      { name: 'Vingadores: Guerra Infinita', aliases: ['infinity war', 'guerra infinita'], value: 'US$ 2,05 bi' },
      { name: 'Homem-Aranha: Sem Volta Para Casa', aliases: ['no way home', 'sem volta para casa'], value: 'US$ 1,92 bi' },
      { name: 'Jurassic World', value: 'US$ 1,67 bi' },
      { name: 'O Rei Leão', aliases: ['rei leao', 'lion king'], value: 'US$ 1,66 bi' },
      { name: 'Vingadores: Era de Ultron', aliases: ['age of ultron', 'era de ultron'], value: 'US$ 1,40 bi' },
    ],
  },
  {
    id: 'estados-populosos',
    title: 'estados brasileiros mais populosos',
    category: 'brasil',
    valueLabel: 'população',
    items: [
      { name: 'São Paulo', aliases: ['sp'], value: '44,4 milhões' },
      { name: 'Minas Gerais', aliases: ['mg'], value: '20,5 milhões' },
      { name: 'Rio de Janeiro', aliases: ['rj'], value: '16,1 milhões' },
      { name: 'Bahia', aliases: ['ba'], value: '14,1 milhões' },
      { name: 'Paraná', aliases: ['pr'], value: '11,4 milhões' },
      { name: 'Rio Grande do Sul', aliases: ['rs'], value: '10,9 milhões' },
      { name: 'Pernambuco', aliases: ['pe'], value: '9,0 milhões' },
      { name: 'Ceará', aliases: ['ce'], value: '8,8 milhões' },
      { name: 'Pará', aliases: ['pa'], value: '8,1 milhões' },
      { name: 'Santa Catarina', aliases: ['sc'], value: '7,6 milhões' },
    ],
  },
  {
    id: 'animais-rapidos',
    title: 'animais terrestres mais rápidos do mundo',
    category: 'animal',
    valueLabel: 'velocidade máxima',
    items: [
      { name: 'Guepardo', value: '110 km/h' },
      { name: 'Antílope-americano', aliases: ['pronghorn', 'antilope americano'], value: '98 km/h' },
      { name: 'Springbok', value: '88 km/h' },
      { name: 'Gnu', value: '80 km/h' },
      { name: 'Leão', aliases: ['leao'], value: '80 km/h' },
      { name: 'Cavalo', aliases: ['cavalo selvagem'], value: '77 km/h' },
      { name: 'Cão-selvagem-africano', aliases: ['cao selvagem africano', 'licaon'], value: '71 km/h' },
      { name: 'Coiote', value: '69 km/h' },
      { name: 'Hiena', value: '64 km/h' },
      { name: 'Raposa', value: '50 km/h' },
    ],
  },
  {
    id: 'empresas-tech',
    title: 'empresas de tecnologia mais valiosas do mundo',
    category: 'tech',
    valueLabel: 'valor de mercado',
    items: [
      { name: 'Apple', value: 'US$ 3,5 tri' },
      { name: 'Microsoft', value: 'US$ 3,2 tri' },
      { name: 'Nvidia', value: 'US$ 3,0 tri' },
      { name: 'Alphabet', aliases: ['google'], value: 'US$ 2,1 tri' },
      { name: 'Amazon', value: 'US$ 2,0 tri' },
      { name: 'Saudi Aramco', aliases: ['aramco'], value: 'US$ 1,8 tri' },
      { name: 'Meta', aliases: ['facebook'], value: 'US$ 1,3 tri' },
      { name: 'Berkshire Hathaway', aliases: ['berkshire'], value: 'US$ 900 bi' },
      { name: 'TSMC', value: 'US$ 850 bi' },
      { name: 'Broadcom', value: 'US$ 800 bi' },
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
