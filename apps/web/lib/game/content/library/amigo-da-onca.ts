/** Cada tema tem uma ilustração (ver components/game/modes/amigo-da-onca/card.tsx). */
export type OncaTheme =
  | 'festa' | 'bebida' | 'amor' | 'vergonha' | 'dinheiro'
  | 'celular' | 'trabalho' | 'viagem' | 'casa' | 'caos' | 'adulto'

export type OncaDeck = 'normal' | 'adulto'

export interface OncaCard {
  id: string
  deck: OncaDeck
  theme: OncaTheme
  text: string
}

// Texto original deste projeto. Jogos de carta parecidos inspiram o tom, nunca
// o conteúdo (ver docs/amigo-da-onca.md). A pergunta sempre pede UMA pessoa da
// roda e descreve uma cena concreta, em vez de um traço genérico.
// O id entra na memória da sala: pode mudar o texto, nunca reaproveitar o id.
const NORMAL: Record<Exclude<OncaTheme, 'adulto'>, [id: string, text: string][]> = {
  festa: [
    ['festa-01', 'Quem chega na festa quando já estão varrendo o chão?'],
    ['festa-02', 'Quem some da festa sem se despedir de ninguém?'],
    ['festa-03', 'Quem toma conta da caixa de som e não devolve mais?'],
    ['festa-04', 'Quem inventa uma coreografia e obriga todo mundo a aprender?'],
    ['festa-05', 'Quem vai embora com um pote de comida sem ter levado nada?'],
    ['festa-06', 'Quem vira melhor amigo do segurança em cinco minutos?'],
    ['festa-07', 'Quem chora no parabéns de alguém que mal conhece?'],
    ['festa-08', 'Quem dorme no sofá com a música no último volume?'],
    ['festa-09', 'Quem leva um desconhecido pro aniversário dos outros?'],
    ['festa-10', 'Quem fica do lado da cozinha esperando o salgadinho sair?'],
  ],
  bebida: [
    ['bebida-01', 'Quem diz "só uma" e fecha o bar?'],
    ['bebida-02', 'Quem pede a bebida mais colorida só pela foto?'],
    ['bebida-03', 'Quem começa a falar inglês depois do segundo copo?'],
    ['bebida-04', 'Quem faz discurso de amizade às três da manhã?'],
    ['bebida-05', 'Quem jura que nunca mais vai beber e repete no sábado?'],
    ['bebida-06', 'Quem fica alegre com um bombom de licor?'],
    ['bebida-07', 'Quem finge entender de vinho olhando o preço?'],
    ['bebida-08', 'Quem perde o próprio copo cinco vezes na mesma noite?'],
    ['bebida-09', 'Quem abre a comanda no nome de outra pessoa?'],
    ['bebida-10', 'Quem puxa briga com o karaokê por causa da nota?'],
  ],
  amor: [
    ['amor-01', 'Quem planeja o casamento depois do primeiro encontro?'],
    ['amor-02', 'Quem volta com o ex e pede segredo pro grupo?'],
    ['amor-03', 'Quem descobre a vida inteira do crush em dez minutos de internet?'],
    ['amor-04', 'Quem manda mensagem errada justo pra pessoa de quem falava mal?'],
    ['amor-05', 'Quem termina um namoro por causa de um reality show?'],
    ['amor-06', 'Quem apresenta um namorado novo a cada churrasco?'],
    ['amor-07', 'Quem se apaixona pelo garçom só porque ele sorriu?'],
    ['amor-08', 'Quem dá o melhor conselho amoroso e faz tudo ao contrário?'],
    ['amor-09', 'Quem finge gostar de trilha pra impressionar alguém?'],
    ['amor-10', 'Quem desaparece do grupo assim que começa a namorar?'],
  ],
  vergonha: [
    ['vergonha-01', 'Quem acena de volta pra alguém que não estava acenando pra ele?'],
    ['vergonha-02', 'Quem empurra uma porta escrito "puxe" na frente de todo mundo?'],
    ['vergonha-03', 'Quem esquece o nome da pessoa no meio da conversa e disfarça?'],
    ['vergonha-04', 'Quem entra no carro errado e já coloca o cinto?'],
    ['vergonha-05', 'Quem tropeça e finge que estava começando a correr?'],
    ['vergonha-06', 'Quem ri alto em velório por puro nervoso?'],
    ['vergonha-07', 'Quem canta a letra errada com toda a confiança do mundo?'],
    ['vergonha-08', 'Quem responde "você também" quando o garçom deseja bom apetite?'],
    ['vergonha-09', 'Quem passa o dia com etiqueta na roupa e ninguém avisa?'],
    ['vergonha-10', 'Quem conta uma piada e precisa explicar por três minutos?'],
  ],
  dinheiro: [
    ['dinheiro-01', 'Quem vai ao banheiro bem na hora de dividir a conta?'],
    ['dinheiro-02', 'Quem compra uma coisa inútil só porque estava em promoção?'],
    ['dinheiro-03', 'Quem gasta o salário inteiro no primeiro fim de semana?'],
    ['dinheiro-04', 'Quem cobra um pix de dois reais no dia seguinte?'],
    ['dinheiro-05', 'Quem ganha na loteria e some do mapa?'],
    ['dinheiro-06', 'Quem pede dinheiro emprestado e aparece de tênis novo?'],
    ['dinheiro-07', 'Quem cai num golpe e ainda agradece o golpista?'],
    ['dinheiro-08', 'Quem assina dez serviços e não sabe cancelar nenhum?'],
    ['dinheiro-09', 'Quem leva marmita pra restaurante?'],
    ['dinheiro-10', 'Quem vende a própria avó por um bom desconto?'],
  ],
  celular: [
    ['celular-01', 'Quem manda áudio de sete minutos sem dizer nada?'],
    ['celular-02', 'Quem visualiza, não responde e posta foto logo depois?'],
    ['celular-03', 'Quem tira quarenta fotos e não gosta de nenhuma?'],
    ['celular-04', 'Quem curte sem querer uma foto de cinco anos atrás?'],
    ['celular-05', 'Quem está sempre com 2% de bateria e pedindo carregador?'],
    ['celular-06', 'Quem manda print da conversa pra própria pessoa da conversa?'],
    ['celular-07', 'Quem cria um grupo novo pra falar mal do grupo antigo?'],
    ['celular-08', 'Quem discute com desconhecido nos comentários até de madrugada?'],
    ['celular-09', 'Quem viraliza por um motivo péssimo?'],
    ['celular-10', 'Quem faz videochamada em lugar público sem fone?'],
  ],
  trabalho: [
    ['trabalho-01', 'Quem inventa uma gripe na segunda de manhã?'],
    ['trabalho-02', 'Quem dorme na reunião com a câmera ligada?'],
    ['trabalho-03', 'Quem vira chefe e fica insuportável em uma semana?'],
    ['trabalho-04', 'Quem responde "pode deixar" e esquece na mesma hora?'],
    ['trabalho-05', 'Quem faz o trabalho em grupo inteiro e reclama por um mês?'],
    ['trabalho-06', 'Quem põe o nome no trabalho sem ter lido uma linha?'],
    ['trabalho-07', 'Quem pede demissão com um textão emocionado?'],
    ['trabalho-08', 'Quem come o lanche dos outros na geladeira da firma?'],
    ['trabalho-09', 'Quem mente no currículo e é contratado mesmo assim?'],
    ['trabalho-10', 'Quem abre um negócio genial que dura só dois meses?'],
  ],
  viagem: [
    ['viagem-01', 'Quem leva três malas pra passar um fim de semana?'],
    ['viagem-02', 'Quem perde o voo dentro do próprio aeroporto?'],
    ['viagem-03', 'Quem esquece o documento e só percebe no embarque?'],
    ['viagem-04', 'Quem dorme no banco da frente e deixa o motorista sozinho?'],
    ['viagem-05', 'Quem se perde usando o GPS?'],
    ['viagem-06', 'Quem pede pra parar no banheiro dez minutos depois de sair?'],
    ['viagem-07', 'Quem traz o frigobar do hotel na mala?'],
    ['viagem-08', 'Quem monta uma planilha pra um passeio na praia?'],
    ['viagem-09', 'Quem volta de uma viagem de quatro dias com sotaque?'],
    ['viagem-10', 'Quem confirma a viagem do grupo e desiste na véspera?'],
  ],
  casa: [
    ['casa-01', 'Quem deixa a louça "de molho" até criar vida?'],
    ['casa-02', 'Quem põe fogo na cozinha fazendo miojo?'],
    ['casa-03', 'Quem conversa mais com as plantas do que com gente?'],
    ['casa-04', 'Quem tem uma cadeira que virou guarda-roupa?'],
    ['casa-05', 'Quem devolve a garrafa de água vazia pra geladeira?'],
    ['casa-06', 'Quem fica preso pra fora de casa só de toalha?'],
    ['casa-07', 'Quem usa o último rolo de papel e não avisa ninguém?'],
    ['casa-08', 'Quem acorda o prédio inteiro procurando a chave?'],
    ['casa-09', 'Quem adota um bicho de rua por semana?'],
    ['casa-10', 'Quem faz uma visita rápida e fica até o dia seguinte?'],
  ],
  caos: [
    ['caos-01', 'Quem é o primeiro a morrer num filme de terror?'],
    ['caos-02', 'Quem entrega o grupo inteiro no primeiro minuto de interrogatório?'],
    ['caos-03', 'Quem aperta o botão vermelho só pra ver o que acontece?'],
    ['caos-04', 'Quem entra numa seita por causa do lanche grátis?'],
    ['caos-05', 'Quem sai pra comprar pão e volta com uma tatuagem?'],
    ['caos-06', 'Quem é preso por um motivo tão bobo que vira notícia?'],
    ['caos-07', 'Quem sobrevive ao apocalipse sem perceber que ele aconteceu?'],
    ['caos-08', 'Quem começa a fofoca e jura que só ouviu falar?'],
    ['caos-09', 'Quem perde uma aposta ridícula e cumpre em público?'],
    ['caos-10', 'Quem briga com uma criança por causa de um jogo?'],
  ],
}

const ADULTO: [id: string, text: string][] = [
  ['adulto-01', 'Quem já mandou nude pra pessoa errada?'],
  ['adulto-02', 'Quem acorda sem lembrar o nome de quem está do lado?'],
  ['adulto-03', 'Quem some de casa por dois dias por causa de um contatinho?'],
  ['adulto-04', 'Quem já ficou com duas pessoas da mesma família?'],
  ['adulto-05', 'Quem tem uma gaveta que ninguém pode abrir?'],
  ['adulto-06', 'Quem faz barulho e finge que foi o vizinho?'],
  ['adulto-07', 'Quem já usou a cama de outra pessoa e não contou?'],
  ['adulto-08', 'Quem tem a lista de contatinhos organizada por cidade?'],
  ['adulto-09', 'Quem topa um ménage e desiste na porta?'],
  ['adulto-10', 'Quem já fugiu pela janela porque chegou alguém?'],
  ['adulto-11', 'Quem faria sucesso vendendo foto do pé?'],
  ['adulto-12', 'Quem já ficou com o ex de alguém desta roda?'],
  ['adulto-13', 'Quem tem o histórico de busca mais comprometedor?'],
  ['adulto-14', 'Quem dorme no meio da hora H?'],
  ['adulto-15', 'Quem já foi pego no flagra e fez de conta que era massagem?'],
  ['adulto-16', 'Quem beija três pessoas na mesma festa e esquece duas?'],
  ['adulto-17', 'Quem já transou no carro com medo de passar polícia?'],
  ['adulto-18', 'Quem mente a quantidade, pra mais ou pra menos?'],
  ['adulto-19', 'Quem manda "tá acordado?" às três da manhã?'],
  ['adulto-20', 'Quem já saiu de motel dividindo no pix?'],
  ['adulto-21', 'Quem tem uma fantasia que faria a roda ficar em silêncio?'],
  ['adulto-22', 'Quem já ficou com alguém só pra fazer ciúme em outro?'],
  ['adulto-23', 'Quem perde a roupa de baixo e nunca mais acha?'],
  ['adulto-24', 'Quem entra num app de namoro "só pra olhar" e marca três encontros?'],
  ['adulto-25', 'Quem já fingiu dormir pra não ter que fazer nada?'],
  ['adulto-26', 'Quem dá em cima da pessoa mais proibida da festa?'],
  ['adulto-27', 'Quem já gemeu o nome errado?'],
  ['adulto-28', 'Quem coloca playlist, vela e perfume pra um encontro de vinte minutos?'],
  ['adulto-29', 'Quem confunde o motorista do aplicativo com o contatinho?'],
  ['adulto-30', 'Quem conta os detalhes da noite sem ninguém ter perguntado?'],
]

export const oncaCards: OncaCard[] = [
  ...Object.entries(NORMAL).flatMap(([theme, cards]) =>
    cards.map(([id, text]) => ({ id, deck: 'normal' as const, theme: theme as OncaTheme, text })),
  ),
  ...ADULTO.map(([id, text]) => ({ id, deck: 'adulto' as const, theme: 'adulto' as const, text })),
]

/**
 * Sorteia a próxima carta. `usedIds` é a memória da SALA: só repete depois que
 * o baralho inteiro saiu, e aí a volta recomeça sem repetir a carta que acabou
 * de sair. Devolve a memória já atualizada.
 */
export function drawOncaCard(adult: boolean, usedIds: string[]): { card: OncaCard; usedIds: string[] } {
  const pool = oncaCards.filter((c) => adult || c.deck === 'normal')
  const used = new Set(usedIds)
  let fresh = pool.filter((c) => !used.has(c.id))
  let kept = usedIds
  if (fresh.length === 0) {
    const last = usedIds.at(-1)
    fresh = pool.filter((c) => c.id !== last)
    // Zera só este baralho: as cartas do outro continuam lembradas.
    const poolIds = new Set(pool.map((c) => c.id))
    kept = usedIds.filter((id) => !poolIds.has(id))
  }
  const card = fresh[Math.floor(Math.random() * fresh.length)]
  return { card, usedIds: [...kept, card.id] }
}
