import { slugId } from '../draw'

/** Dois opostos: `left` é o 0 da régua e `right` é o 100. `idea` ajuda só o Medidor, se ele travar. */
export interface MedidaPair { id: string; left: string; right: string; idea?: string }

// No jeito "quão bom é isso", a régua é sempre a mesma: quão ruim ou quão boa é a situação que o Medidor
// inventa. O que muda é onde o ponto cai, e o assunto sugerido.
export const MEDIDA_SIDES = { left: 'Péssimo', right: 'Perfeito' } as const

// Bom assunto rende tanto desastre quanto dia de sorte. Nada de aparência,
// corpo, origem ou crença.
const IDEAS = [
  // Amor
  'um date', 'a ex ou o ex', 'grupo da família do par', 'conhecer a sogra', 'mensagem de madrugada', 'pedido de namoro', 'crush', 'aplicativo de namoro',
  // Rolê
  'fim de festa', 'karaokê', 'churrasco', 'carona', 'show lotado', 'bar com a galera', 'aniversário surpresa', 'amigo secreto', 'casamento dos outros', 'carnaval', 'festa da firma', 'réveillon',
  // Comida
  'comida de ontem', 'delivery', 'rodízio', 'marmita', 'comida de avião', 'cozinhar pra visita', 'café da manhã', 'lanche de madrugada', 'restaurante chique',
  // Dinheiro e trabalho
  'fim do mês', 'reunião', 'primeiro dia no emprego', 'chefe', 'Pix', 'achar dinheiro', 'promoção na internet', 'entrevista de emprego', 'folga',
  // Casa e família
  'vizinho', 'almoço de família', 'faxina', 'banho', 'visita sem avisar', 'dormir no sofá', 'mudança', 'falta de luz', 'cachorro', 'criança no mercado',
  // Rua e viagem
  'ônibus', 'trânsito', 'fila', 'praia', 'aeroporto', 'hotel', 'banheiro público', 'elevador', 'chuva', 'viagem com amigos', 'acampamento', 'Uber',
  // Celular e tela
  'grupo do zap', 'mensagem no grupo errado', 'bateria acabando', 'áudio de cinco minutos', 'foto marcada', 'final de série', 'ligação desconhecida', 'internet caindo',
  // Escola, saúde e azar
  'prova', 'trabalho em grupo', 'apresentar na frente de todos', 'dentista', 'academia', 'corte de cabelo novo', 'roupa branca', 'segunda-feira', 'domingo à noite', 'presente de aniversário', 'futebol', 'encontrar alguém da escola',
]

export const medidaIdeas: MedidaPair[] = IDEAS.map((idea) => ({ id: `situacao--${slugId(idea)}`, ...MEDIDA_SIDES, idea }))

// O outro jeito: cada rodada tem os seus opostos. Cada lado cabe em 24 letras. Bom par é o que dá briga: tem muita coisa no
// meio, e cada um poria num lugar. Nada de aparência, corpo, origem ou crença.
const PAIRS: [left: string, right: string][] = [
  // Vergonha e coragem
  ['Dá vergonha', 'Dá orgulho'],
  ['Mico leve', 'Mudar de cidade'],
  ['Faço na frente da sogra', 'Só trancado no quarto'],
  ['Conto no primeiro dia', 'Levo pro túmulo'],
  ['Medo bobo', 'Medo com razão'],
  ['Coragem', 'Falta de juízo'],
  ['Faria de graça', 'Nem por um milhão'],
  ['Faria sóbrio', 'Só depois de três'],
  ['Pedir desculpa resolve', 'Só nascendo de novo'],
  ['Elogio', 'Ofensa disfarçada'],
  ['Ninguém reparou', 'Virou lenda na família'],
  ['Segredinho', 'Bomba'],
  ['Mentirinha do bem', 'Mentira cabeluda'],
  ['Desculpa esfarrapada', 'Desculpa perfeita'],
  ['Conto rindo', 'Conto chorando'],

  // Comida
  ['Comida de verdade', 'É só um lanche'],
  ['Come com a mão', 'Exige garfo e faca'],
  ['Melhor frio', 'Melhor pelando'],
  ['Café da manhã', 'Janta'],
  ['Comida de criança', 'Comida de adulto'],
  ['Comeria todo dia', 'Uma vez na vida basta'],
  ['Fica bom com banana', 'Estraga com banana'],
  ['Combina com arroz', 'Crime com arroz'],
  ['Sobremesa', 'Prato principal'],
  ['Receita fácil', 'Só a vó sabe fazer'],
  ['Barato e gostoso', 'Caro e sem graça'],
  ['Pouco tempero', 'Tempero demais'],
  ['Divido com todo mundo', 'Escondo no fundo'],
  ['Mata a fome', 'Só engana a barriga'],
  ['Comida de festa', 'Comida de ressaca'],
  ['Fruta sem graça', 'Melhor fruta que existe'],
  ['Some da geladeira', 'Mora na geladeira'],
  ['Bom puro', 'Só com acompanhamento'],
  ['Bebida de calor', 'Bebida de frio'],
  ['Limpa os dentes', 'Gruda nos dentes'],

  // Casa e família
  ['Coisa de vó', 'Coisa de neto'],
  ['Todo mundo tem em casa', 'Ninguém tem em casa'],
  ['Presente que emociona', 'Presente pra repassar'],
  ['Limpeza rápida', 'Faxina de mudança'],
  ['Barulho gostoso', 'Barulho insuportável'],
  ['Cheiro bom', 'Abre a janela'],
  ['Lugar pra guardar', 'Lugar pra perder'],
  ['Uso todo dia', 'Só junta poeira'],
  ['Conserto com fita', 'Chama o técnico'],
  ['Cabe na gaveta', 'Não passa na porta'],
  ['Visita rápida', 'Visita que não vai'],
  ['Regra da casa', 'Cada um faz do seu'],
  ['Briga de irmão', 'Briga de herança'],
  ['Assunto de almoço', 'Encerra o almoço'],
  ['Vizinho dos sonhos', 'Vizinho dos pesadelos'],
  ['Sobrevive sem água', 'Morre só de olhar'],

  // Trabalho e escola
  ['Trabalho dos sonhos', 'Nem pagando bem'],
  ['Trabalho leve', 'Trabalho que esgota'],
  ['Motivo pra faltar', 'Vai trabalhar mesmo'],
  ['Era só um recado', 'Merece reunião'],
  ['Chefe gente boa', 'Chefe assombração'],
  ['Aprende sozinho', 'Precisa de diploma'],
  ['Matéria fácil', 'Matéria do terror'],
  ['Talento', 'Treino'],
  ['Profissão tranquila', 'Vive no perigo'],
  ['Ganha pouco', 'Ganha demais'],
  ['Deixa pra amanhã', 'Tem que ser agora'],
  ['Serve pra vida', 'Só caiu na prova'],
  ['Sexta à tarde', 'Segunda cedo'],

  // Dinheiro
  ['Baratinho', 'Vende um rim'],
  ['Vale cada centavo', 'Dinheiro jogado fora'],
  ['Compra por impulso', 'Pesquisa por um mês'],
  ['Luxo', 'Necessidade'],
  ['Pechincho', 'Pago calado'],
  ['Parcela sem culpa', 'Só à vista'],
  ['Coisa de rico', 'Coisa de quem tá duro'],
  ['Pego emprestado', 'Compro o meu'],
  ['Valor de mercado', 'Valor sentimental'],

  // Amor e amizade
  ['Romântico', 'Brega'],
  ['Primeiro encontro', 'Só depois de casar'],
  ['Defeito fofo', 'Fim de namoro'],
  ['Amigo faz', 'Só amor de mãe faz'],
  ['Ciúme bobo', 'Ciúme com motivo'],
  ['Sinal de interesse', 'Só educação'],
  ['Perdoo na hora', 'Guardo por dez anos'],
  ['Papo de elevador', 'Papo de madrugada'],
  ['Pedido pequeno', 'Só pra melhor amigo'],
  ['Apelido carinhoso', 'Apelido pra processo'],
  ['Melhor a dois', 'Melhor sozinho'],
  ['Termina por mensagem', 'Merece conversa séria'],

  // Internet e celular
  ['Só nos amigos próximos', 'Posta pro mundo ver'],
  ['Mando mensagem', 'Tem que ligar'],
  ['Áudio de 5 segundos', 'Áudio que é podcast'],
  ['Respondo na hora', 'Esqueci de responder'],
  ['Foto espontânea', 'Foto muito armada'],
  ['Notícia', 'Fofoca'],
  ['Aplicativo inútil', 'Não vivo sem'],
  ['Senha fraca', 'Cofre de banco'],
  ['Vale um curtir', 'Vale um textão'],
  ['Ninguém clicaria', 'Isca perfeita'],

  // Cultura e diversão
  ['Clássico', 'Só moda'],
  ['Superestimado', 'Subestimado'],
  ['Filme pra chorar', 'Filme pra rir'],
  ['Vilão', 'Herói'],
  ['Vilão com razão', 'Vilão sem desculpa'],
  ['Música pra dormir', 'Música pra pular'],
  ['Hino de karaokê', 'Esvazia o karaokê'],
  ['Todo mundo conhece', 'Só eu conheço'],
  ['Arte', 'Bagunça'],
  ['Hobby', 'Esporte'],
  ['Esporte chato de ver', 'Final de Copa'],
  ['Brincadeira de criança', 'Diversão de adulto'],
  ['Dança de tiozão', 'Dança de profissional'],
  ['Envelheceu bem', 'Envelheceu mal'],
  ['Spoiler inofensivo', 'Spoiler imperdoável'],
  ['Famoso de bairro', 'Famoso no planeta'],
  ['Nome de banda', 'Nome de remédio'],
  ['Nome de cachorro', 'Nome de gente'],
  ['Nome de novela', 'Nome de filme de terror'],

  // Festa e viagem
  ['Festa parada', 'Festa que dá polícia'],
  ['Roupa de casamento', 'Roupa de feira'],
  ['Bom pra um dia', 'Moraria lá'],
  ['Mala de mão', 'Três malas e um baú'],
  ['Viagem de descanso', 'Volta mais cansado'],
  ['Praia vazia', 'Praia no feriado'],
  ['Passeio de casal', 'Passeio da galera'],
  ['Fantasia de improviso', 'Fantasia de campeão'],
  ['Vou a pé', 'Só de avião'],
  ['Programa de domingo', 'Programa de sábado'],
  ['Chego cedo', 'Chego quando acabou'],
  ['Lembrancinha', 'Lembrança pra sempre'],

  // Bichos e natureza
  ['Fofo', 'Assustador'],
  ['Bicho de apartamento', 'Bicho de documentário'],
  ['Eu ganharia na briga', 'Eu sairia correndo'],
  ['Bicho burrinho', 'Bicho gênio'],
  ['Inofensivo', 'Mortal'],
  ['Lento', 'Rápido'],
  ['Macio', 'Áspero'],
  ['Natural', 'Fabricado'],
  ['Silencioso', 'Barulhento'],

  // Medidas da vida
  ['Dura um segundo', 'Dura pra sempre'],
  ['Leve como pena', 'Pesa na coluna'],
  ['Cabe no bolso', 'Precisa de caminhão'],
  ['Coisa de verão', 'Coisa de inverno'],
  ['Coisa de manhã', 'Coisa de madrugada'],
  ['Antigo', 'Moderno'],
  ['Simples', 'Complicado'],
  ['Sorte', 'Mérito'],
  ['Comum', 'Raríssimo'],
  ['Relaxante', 'Estressante'],
  ['Seguro', 'Perigoso'],
  ['Inútil', 'Indispensável'],
  ['Problema pequeno', 'Problema de verdade'],
  ['Aperto de botão', 'Precisa de manual'],
  ['Frágil', 'Aguenta tombo'],
  ['Chato e importante', 'Legal e inútil'],
  ['Normal', 'Esquisito'],
  ['Dá pra viver sem', 'Morro sem'],
  ['Dá preguiça', 'Dá energia'],
  ['Esqueço em um dia', 'Lembro aos 90 anos'],

  // Manias e opiniões
  ['Mania normal', 'Mania preocupante'],
  ['Opinião aceita', 'Opinião que dá briga'],
  ['Frescura', 'Tem toda razão'],
  ['Exagero', 'Pouco caso'],
  ['Superstição', 'Vai que é verdade'],
  ['Regra pra seguir', 'Regra pra quebrar'],
  ['Educado', 'Sem noção'],
  ['Bronca de leve', 'Caso de polícia'],
  ['Deslize', 'Sem perdão'],
  ['Bom conselho', 'Conselho furado'],
  ['Irrita um pouco', 'Tira do sério'],
  ['Coisa de gente calma', 'Coisa de apressado'],
  ['Elegante', 'Cafona'],
  ['Maduro', 'Infantil'],
  ['Hora certa', 'Pior hora possível'],
  ['Dá pra confiar', 'Fica de olho'],
  ['Poder sem graça', 'Superpoder dos sonhos'],
  ['Ajuda no apocalipse', 'Atrapalha no apocalipse'],
  ['Plano genial', 'Plano que dá errado'],
  ['Surpresa boa', 'Surpresa ruim'],
]

export const medidaPairs: MedidaPair[] = PAIRS.map(([left, right]) => ({ id: `${slugId(left)}--${slugId(right)}`, left, right }))
