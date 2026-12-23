/** Cada tema tem cor e desenho próprios (components/game/modes/amigo-da-onca). */
export type OncaTheme =
  | 'falsidade' | 'ego' | 'amor' | 'dinheiro' | 'vergonha' | 'trabalho'
  | 'festa' | 'redes' | 'caos' | 'futuro' | 'adulto'

export type OncaDeck = 'normal' | 'adulto'

export interface OncaCard {
  id: string
  deck: OncaDeck
  theme: OncaTheme
  text: string
}

// Texto original deste projeto. Jogos de carta parecidos inspiram o tom, nunca
// o conteúdo (ver docs/amigo-da-onca.md). O tom é ácido: a carta tem que doer um
// pouco em quem leva. O alvo é sempre o comportamento, nunca aparência, corpo,
// origem ou crença de ninguém. Até uns 65 caracteres, pra caber na carta.
// O id entra na memória da sala: pode mudar o texto, nunca reaproveitar o id.
const NORMAL: Record<Exclude<OncaTheme, 'adulto'>, [id: string, text: string][]> = {
  falsidade: [
    ['falsidade-01', 'Quem fala "amo você" e te detona no grupo em que você não está?'],
    ['falsidade-02', 'Quem elogia sua roupa e ri dela no carro?'],
    ['falsidade-03', 'Quem já falou mal de cada pessoa desta roda?'],
    ['falsidade-04', 'Quem atravessa a rua pra não ter que cumprimentar?'],
    ['falsidade-05', 'Quem pede desculpa sem se arrepender de nada?'],
    ['falsidade-06', 'Quem conta seu segredo começando com "não fala que fui eu"?'],
    ['falsidade-07', 'Quem só te procura quando precisa de alguma coisa?'],
    ['falsidade-08', 'Quem torce contra você com um sorriso no rosto?'],
    ['falsidade-09', 'Quem vai ao seu aniversário só pra ter assunto depois?'],
    ['falsidade-10', 'Quem trocaria esta roda inteira por amigos mais bonitos?'],
  ],
  ego: [
    ['ego-01', 'Quem se acha protagonista e é, no máximo, figurante?'],
    ['ego-02', 'Quem escuta o seu problema e responde com um maior?'],
    ['ego-03', 'Quem acha que todo mundo aqui está a fim, e ninguém está?'],
    ['ego-04', 'Quem se diz "sincero" só pra ter licença de ser babaca?'],
    ['ego-05', 'Quem daria palestra sobre uma vida que não deu certo?'],
    ['ego-06', 'Quem tem certeza de que tem bom gosto, coitado?'],
    ['ego-07', 'Quem continua discutindo mesmo sabendo que está errado?'],
    ['ego-08', 'Quem fala com você olhando o próprio reflexo?'],
    ['ego-09', 'Quem viu três vídeos e agora dá diagnóstico pra todo mundo?'],
    ['ego-10', 'Quem vai achar um absurdo se perder esta votação?'],
  ],
  amor: [
    ['amor-01', 'Quem trai e ainda consegue sair de vítima?'],
    ['amor-02', 'Quem volta pro ex que jurou odiar na frente de todos nós?'],
    ['amor-03', 'Quem chama de "intenso" o que os outros chamam de perseguição?'],
    ['amor-04', 'Quem é o ex maluco nas histórias dos outros?'],
    ['amor-05', 'Quem namora qualquer traste só pra não ficar sozinho?'],
    ['amor-06', 'Quem termina por mensagem e bloqueia antes da resposta?'],
    ['amor-07', 'Quem tem um dedo podre que devia ser estudado?'],
    ['amor-08', 'Quem seria corno e ainda pediria desculpa?'],
    ['amor-09', 'Quem já tem o próximo engatilhado antes de terminar?'],
    ['amor-10', 'Quem ignora dez sinais de alerta por um rosto bonito?'],
  ],
  dinheiro: [
    ['dinheiro-01', 'Quem te deve dinheiro e posta foto na praia?'],
    ['dinheiro-02', 'Quem some na hora da conta e volta na da sobremesa?'],
    ['dinheiro-03', 'Quem casaria por dinheiro sem nem perguntar o nome?'],
    ['dinheiro-04', 'Quem venderia esta roda inteira por cinquenta reais?'],
    ['dinheiro-05', 'Quem tem vida de rico na foto e de miojo na cozinha?'],
    ['dinheiro-06', 'Quem cairia numa pirâmide e ainda chamaria a família?'],
    ['dinheiro-07', 'Quem já fez as contas da herança com o parente vivo?'],
    ['dinheiro-08', 'Quem cobra dois reais e esquece os duzentos que deve?'],
    ['dinheiro-09', 'Quem ficaria rico e esqueceria o nome de todo mundo aqui?'],
    ['dinheiro-10', 'Quem chega de mãos vazias e vai embora com a marmita?'],
  ],
  vergonha: [
    ['vergonha-01', 'Quem passa mais vergonha sóbrio do que os outros bêbados?'],
    ['vergonha-02', 'Quem repete a mesma história achando que ainda tem graça?'],
    ['vergonha-03', 'Quem a família esconde quando chega visita?'],
    ['vergonha-04', 'Quem tem posts antigos que acabariam com a carreira?'],
    ['vergonha-05', 'Quem chora numa briga que começou sozinho?'],
    ['vergonha-06', 'Quem leva um fora e tenta de novo na semana seguinte?'],
    ['vergonha-07', 'Quem solta um pum e encara um inocente?'],
    ['vergonha-08', 'Quem a gente finge que não conhece em público?'],
    ['vergonha-09', 'Quem fala uma frase e mata a conversa da mesa inteira?'],
    ['vergonha-10', 'Quem é o motivo de o grupo não ser mais convidado?'],
  ],
  trabalho: [
    ['trabalho-01', 'Quem trabalha dez minutos e reclama por oito horas?'],
    ['trabalho-02', 'Quem rouba sua ideia na reunião e ainda explica pra você?'],
    ['trabalho-03', 'Quem puxa tanto saco que merecia adicional de insalubridade?'],
    ['trabalho-04', 'Quem só tem emprego porque alguém da família pediu?'],
    ['trabalho-05', 'Quem mentiu no currículo e até hoje ninguém descobriu?'],
    ['trabalho-06', 'Quem ganha um cargo e vira um monstro na mesma tarde?'],
    ['trabalho-07', 'Quem entrega você pro chefe pra salvar a própria pele?'],
    ['trabalho-08', 'Quem já matou a mesma avó três vezes pra faltar?'],
    ['trabalho-09', 'Quem seria trocado por uma planilha sem ninguém notar?'],
    ['trabalho-10', 'Quem põe o nome no trabalho e pergunta o tema no dia?'],
  ],
  festa: [
    ['festa-01', 'Quem vira problema de todo mundo depois do terceiro copo?'],
    ['festa-02', 'Quem bebe, briga, chora e pede lanche, nessa ordem?'],
    ['festa-03', 'Quem estraga a festa e pergunta no dia seguinte se foi legal?'],
    ['festa-04', 'Quem já está chorando pelo ex antes da meia-noite?'],
    ['festa-05', 'Quem ninguém quer levar pra casa, mas alguém tem que levar?'],
    ['festa-06', 'Quem dá em cima de alguém na frente do namorado?'],
    ['festa-07', 'Quem diz "não lembro de nada" e lembra de tudo?'],
    ['festa-08', 'Quem foi convidado por educação e não percebeu?'],
    ['festa-09', 'Quem vomita no carro dos outros e culpa o motorista?'],
    ['festa-10', 'Quem conta o segredo de alguém no primeiro brinde?'],
  ],
  redes: [
    ['redes-01', 'Quem posta frase de superação sem ter superado nada?'],
    ['redes-02', 'Quem parece feliz na foto e tinha brigado um minuto antes?'],
    ['redes-03', 'Quem vigia tanto o ex que já sabe o nome da tia dele?'],
    ['redes-04', 'Quem posta indireta e torce pra alguém perguntar?'],
    ['redes-05', 'Quem usa tanto filtro que ninguém reconhece ao vivo?'],
    ['redes-06', 'Quem tem print de todos nós guardado pro dia certo?'],
    ['redes-07', 'Quem seria cancelado se vazasse uma única conversa?'],
    ['redes-08', 'Quem te ignora e posta foto um minuto depois?'],
    ['redes-09', 'Quem dá lição de moral na internet e não segue nenhuma?'],
    ['redes-10', 'Quem filma a caridade antes de terminar de fazer?'],
  ],
  caos: [
    ['caos-01', 'Quem ajudaria a esconder o corpo e contaria no mesmo dia?'],
    ['caos-02', 'Quem entregaria todos nós antes de a polícia perguntar?'],
    ['caos-03', 'Quem espalha a fofoca e depois pede paz?'],
    ['caos-04', 'Quem fundaria uma seita e convenceria metade desta roda?'],
    ['caos-05', 'Quem seria preso pelo crime mais burro do ano?'],
    ['caos-06', 'Quem a gente comeria primeiro se ficasse preso numa ilha?'],
    ['caos-07', 'Quem provoca a briga e assiste de longe, comendo?'],
    ['caos-08', 'Quem empurraria um amigo pra fugir do zumbi?'],
    ['caos-09', 'Quem já nasceu pronto pra ser o vilão da história?'],
    ['caos-10', 'Quem tem cara de que já fez coisa pior do que contou?'],
  ],
  futuro: [
    ['futuro-01', 'Quem vai repetir aos quarenta os erros desta semana?'],
    ['futuro-02', 'Quem vai ter três divórcios e nenhuma lição aprendida?'],
    ['futuro-03', 'Quem vai virar o parente que estraga o Natal?'],
    ['futuro-04', 'Quem vai morar com a mãe até ela fugir de casa?'],
    ['futuro-05', 'Quem vai ficar famoso pelo pior motivo possível?'],
    ['futuro-06', 'Quem vai vender curso de uma coisa que nunca fez?'],
    ['futuro-07', 'Quem vai sumir assim que arranjar amigos melhores?'],
    ['futuro-08', 'Quem vai abrir um negócio em que só a mãe compra?'],
    ['futuro-09', 'Quem vai lotar o próprio enterro de gente conferindo?'],
    ['futuro-10', 'Quem vai dizer "eu avisei" até no leito de morte?'],
  ],
}

const ADULTO: [id: string, text: string][] = [
  ['adulto-01', 'Quem já ficou com alguém desta roda e finge que não?'],
  ['adulto-02', 'Quem ficaria com o ex de alguém daqui sem pensar duas vezes?'],
  ['adulto-03', 'Quem já mandou nude errado e disse que foi hackeado?'],
  ['adulto-04', 'Quem tem mais fama na cama do que talento?'],
  ['adulto-05', 'Quem promete a noite inteira e entrega quatro minutos?'],
  ['adulto-06', 'Quem já gemeu o nome errado e seguiu em frente?'],
  ['adulto-07', 'Quem já fingiu tão bem que merecia um prêmio?'],
  ['adulto-08', 'Quem acorda do lado de um erro uma vez por mês?'],
  ['adulto-09', 'Quem manda "tá acordado?" pra cinco pessoas de uma vez?'],
  ['adulto-10', 'Quem tem o histórico de busca que acabaria com esta amizade?'],
  ['adulto-11', 'Quem já foi "só amigo" de alguém, sem roupa?'],
  ['adulto-12', 'Quem já foi amante sem saber, e depois sabendo?'],
  ['adulto-13', 'Quem mente a quantidade porque a verdade assusta?'],
  ['adulto-14', 'Quem salva o contatinho no celular como "Dentista"?'],
  ['adulto-15', 'Quem já usou a cama de um amigo e não trocou o lençol?'],
  ['adulto-16', 'Quem pegaria o chefe por um aumento bem pequeno?'],
  ['adulto-17', 'Quem some depois de conseguir o que queria?'],
  ['adulto-18', 'Quem já ficou com dois melhores amigos na mesma semana?'],
  ['adulto-19', 'Quem cai na cama de qualquer um que mande "oi, sumida"?'],
  ['adulto-20', 'Quem ganharia mais vendendo foto do pé do que trabalhando?'],
  ['adulto-21', 'Quem perde a roupa de baixo e manda mensagem cobrando?'],
  ['adulto-22', 'Quem topa um ménage no grupo e treme na porta do motel?'],
  ['adulto-23', 'Quem já dormiu no meio e botou a culpa no trabalho?'],
  ['adulto-24', 'Quem já foi pego no flagra e disse que era massagem?'],
  ['adulto-25', 'Quem tem uma gaveta que a mãe não pode abrir nunca?'],
  ['adulto-26', 'Quem já acabou com um namoro que não era o seu?'],
  ['adulto-27', 'Quem dá nota pros contatinhos e mostra pros amigos?'],
  ['adulto-28', 'Quem já ficou com alguém só pela carona?'],
  ['adulto-29', 'Quem se gaba do beijo e beija mal?'],
  ['adulto-30', 'Quem leva alguém pra casa e esquece o nome no elevador?'],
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
