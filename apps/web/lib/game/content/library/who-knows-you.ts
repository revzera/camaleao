export type WhoKnowsQuestionType = 'player' | 'free' | 'freeAboutMember'

/** Intensidade da pergunta: leve (divertida, sem risco), acida (cutuca defeito/mania),
 * dark (deslealdade, confiança, mexe de verdade) ou adult (pegação, ciúme, traição afetiva). */
export type WhoKnowsIntensity = 'leve' | 'acida' | 'dark' | 'adult'

export interface WhoKnowsQuestion {
  id: string
  type: WhoKnowsQuestionType
  intensity: WhoKnowsIntensity
  /** Para freeAboutMember, usa "{target}" como placeholder do nick do colega-alvo. */
  text: string
}

export const whoKnowsYouLibrary: WhoKnowsQuestion[] = [
  // tipo player — sobre um colega do time, sempre falando "o time" (nunca cita nomes)
  { id: 'mais-inteligente', type: 'player', intensity: 'leve', text: 'Quem do time é o mais inteligente?' },
  { id: 'venceria-xadrez', type: 'player', intensity: 'leve', text: 'Quem do time venceria uma partida de xadrez contra o resto?' },
  { id: 'melhor-de-cama', type: 'player', intensity: 'adult', text: 'Quem do time parece ser o melhor de cama?' },
  { id: 'piores-notas', type: 'player', intensity: 'leve', text: 'Quem do time tinha as piores notas na escola?' },
  { id: 'ultimo-interclasse', type: 'player', intensity: 'leve', text: 'Quem do time seria o último escolhido num time de interclasse?' },
  { id: 'mais-preguicoso', type: 'player', intensity: 'leve', text: 'Quem do time é o mais preguiçoso?' },
  { id: 'mais-vaidoso', type: 'player', intensity: 'leve', text: 'Quem do time é o mais vaidoso?' },
  { id: 'sobreviveria-zumbi', type: 'player', intensity: 'leve', text: 'Quem do time sobreviveria mais tempo num apocalipse zumbi?' },
  { id: 'mais-exagera', type: 'player', intensity: 'acida', text: 'Quem do time mais exagera/mente nas histórias?' },
  { id: 'ultimo-ilha', type: 'player', intensity: 'leve', text: 'Se o time fosse pra uma ilha deserta, quem vocês levariam por último?' },

  // tipo player — importadas/reescritas do lote "ácido" (situação concreta > traço genérico)
  { id: 'pior-gosto-musical', type: 'player', intensity: 'leve', text: 'Quem tem o gosto musical mais duvidoso da história do grupo?' },
  { id: 'corpo-mole', type: 'player', intensity: 'acida', text: 'Quem enrola até a última hora pra não ter que ajudar em nada?' },
  { id: 'enfeita-historia', type: 'player', intensity: 'acida', text: 'Quem enfeita tanto uma história que ninguém mais sabe separar o real do inventado?' },
  { id: 'rico-trapaceando', type: 'player', intensity: 'acida', text: 'Quem tem cara de quem vai ficar rico passando a perna nos outros?' },
  { id: 'amigo-por-interesse', type: 'player', intensity: 'dark', text: 'Quem já puxou papo com segunda intenção só pra conseguir alguma coisa?' },
  { id: 'traiu-sem-ser-pego', type: 'player', intensity: 'dark', text: 'Quem tem mais cara de quem já traiu e nunca foi pego?' },
  { id: 'judas-do-grupo', type: 'player', intensity: 'dark', text: 'Quem é o Judas oficial do grupo, aquele que entrega todo mundo?' },
  { id: 'ilegalidade-escondida', type: 'player', intensity: 'dark', text: 'Quem provavelmente já aprontou uma ilegalidade e levou pro túmulo?' },
  { id: 'ficou-escondido', type: 'player', intensity: 'adult', text: 'Quem já ficou com alguém do grupo escondido e nunca contou pra ninguém?' },
  { id: 'venderia-o-grupo', type: 'player', intensity: 'dark', text: 'Quem venderia todo mundo aqui por uma vantagem boba?' },
  { id: 'mentiu-pra-sumir', type: 'player', intensity: 'acida', text: 'Quem provavelmente já mentiu pra sair de um compromisso chato?' },
  { id: 'sumiria-da-conta', type: 'player', intensity: 'acida', text: 'Quem seria o primeiro a sumir quando a conta chegasse cara demais?' },
  { id: 'aproveitou-bebado', type: 'player', intensity: 'adult', text: 'Quem já se aproveitou de alguém bêbado pra tirar vantagem?' },
  { id: 'fala-pelas-costas', type: 'player', intensity: 'dark', text: 'Quem já falou mal de alguém do grupo pelas costas e sorriu na cara depois?' },
  { id: 'ficou-com-crush-alheio', type: 'player', intensity: 'adult', text: 'Quem provavelmente já ficou com o crush de alguém do grupo sem avisar?' },
  { id: 'alibi-perfeito', type: 'player', intensity: 'acida', text: 'Quem é capaz de inventar um álibi perfeito na hora?' },
  { id: 'sumiria-do-zap', type: 'player', intensity: 'leve', text: 'Quem tem mais chance de sumir do grupo do zap sem dar satisfação?' },

  // tipo player — 2ª ampliação
  { id: 'desculpa-emprestada', type: 'player', intensity: 'acida', text: 'Quem já usou uma desculpa emprestada de outro amigo pra sair de uma cilada?' },
  { id: 'ignorou-perigo', type: 'player', intensity: 'dark', text: 'Quem já deixou de avisar um perigo pra não estragar a própria diversão?' },
  { id: 'likes-escondidos', type: 'player', intensity: 'adult', text: 'Quem tem mais likes escondidos que não deveria estar dando?' },
  { id: 'fingiu-nao-ver-call', type: 'player', intensity: 'leve', text: 'Quem já fingiu não ver a chamada de vídeo de propósito?' },
  { id: 'colou-na-prova', type: 'player', intensity: 'acida', text: 'Quem provavelmente já colou numa prova e nunca contou pra ninguém?' },
  { id: 'sumiu-da-mudanca', type: 'player', intensity: 'leve', text: 'Quem é o primeiro a sumir quando alguém pede ajuda numa mudança?' },
  { id: 'fingiria-causa', type: 'player', intensity: 'acida', text: 'Quem provavelmente fingiria interesse numa causa só pra postar sobre?' },
  { id: 'economiza-escondido', type: 'player', intensity: 'acida', text: 'Quem tem mais cara de estar economizando escondido pra fugir de uma promessa?' },
  { id: 'bloqueou-reconciliou', type: 'player', intensity: 'dark', text: 'Quem já bloqueou alguém e reconciliou fingindo que nunca bloqueou?' },
  { id: 'espiou-celular', type: 'player', intensity: 'dark', text: 'Quem certamente já espiou o celular de alguém sem pedir?' },

  // tipo free — sobre o time como bloco, resposta curta
  { id: 'filme-assistir', type: 'free', intensity: 'leve', text: 'Se o time fosse escolher um filme pra assistir juntos agora, qual seria?' },
  { id: 'comida-pedida', type: 'free', intensity: 'leve', text: 'Se o time pedisse comida agora, o que vocês pediriam?' },
  { id: 'app-abandonar', type: 'free', intensity: 'leve', text: 'Se o time tivesse que abandonar um aplicativo pra sempre, qual seria o mais difícil de largar?' },
  { id: 'destino-viagem', type: 'free', intensity: 'leve', text: 'Se o time ganhasse uma viagem, pra onde vocês iriam?' },
  { id: 'musica-festa', type: 'free', intensity: 'leve', text: 'Qual música tocaria na festa perfeita do time?' },
  { id: 'zap-secreto', type: 'free', intensity: 'leve', text: 'Se o time tivesse um grupo de zap secreto, qual seria o nome?' },
  { id: 'banido-de-onde', type: 'free', intensity: 'leve', text: 'Se o time fosse banido de algum lugar, qual seria?' },
  { id: 'hino-do-time', type: 'free', intensity: 'leve', text: 'Qual seria o hino oficial do time?' },
  { id: 'podcast-do-time', type: 'free', intensity: 'leve', text: 'Se o time abrisse um podcast, sobre o que falaria?' },
  { id: 'desculpa-coletiva', type: 'free', intensity: 'leve', text: 'Qual seria a desculpa coletiva do time pra chegar atrasado numa festa?' },
  { id: 'trofeu-do-time', type: 'free', intensity: 'leve', text: 'Se o time ganhasse um troféu, seria de quê?' },
  { id: 'apelido-gangue', type: 'free', intensity: 'leve', text: 'Qual seria o apelido do time se vocês fossem uma gangue?' },
  { id: 'bandeira-do-time', type: 'free', intensity: 'leve', text: 'Se o time tivesse que escolher uma bandeira, o que ela teria estampado?' },

  // tipo free — escolha/hipotética pessoal (cada um responde por si; o time
  // pontua se as respostas baterem). Cenário concreto e visual > pergunta
  // factual/óbvia — variar entre leve, ácida e adulta.
  { id: 'apagar-materia', type: 'free', intensity: 'leve', text: 'Se você pudesse apagar uma matéria da escola da existência, qual escolheria?' },
  { id: 'dormir-famoso', type: 'free', intensity: 'adult', text: 'Escolha um famoso pra dormir com você essa noite.' },
  { id: 'defesa-invasor', type: 'free', intensity: 'leve', text: 'Um invasor acabou de entrar no seu quarto. Escolha um objeto do quarto pra se defender.' },
  { id: 'maior-defeito-humano', type: 'free', intensity: 'acida', text: 'Na sua opinião, qual é o maior defeito do ser humano?' },
  { id: 'filme-pra-chorar', type: 'free', intensity: 'leve', text: 'Se bater vontade de chorar agora, qual filme você assistiria?' },
  { id: 'pior-dia-semana', type: 'free', intensity: 'leve', text: 'Qual é o pior dia da semana, sem dúvida nenhuma?' },
  { id: 'trocar-nome', type: 'free', intensity: 'leve', text: 'Se fossem te obrigar a trocar de nome amanhã, qual você escolheria?' },
  { id: 'nome-nunca-escolheria', type: 'free', intensity: 'leve', text: 'E qual nome você jamais escolheria, nem sob ameaça?' },
  { id: 'idioma-dominar', type: 'free', intensity: 'leve', text: 'Escolha um idioma pra dominar instantaneamente, sem precisar estudar.' },
  { id: 'superpoder-sem-graca', type: 'free', intensity: 'leve', text: 'Se você ganhasse um superpoder completamente sem graça agora, qual seria?' },
  { id: 'ultima-refeicao', type: 'free', intensity: 'leve', text: 'Se essa fosse sua última refeição na Terra, o que você pediria?' },
  { id: 'mentira-pra-sair-agora', type: 'free', intensity: 'acida', text: 'Escolha uma mentira que você contaria agora mesmo pra sair dessa sala.' },
  { id: 'arqui-inimigo-famoso', type: 'free', intensity: 'leve', text: 'Escolha uma celebridade pra ser sua arqui-inimiga declarada a partir de hoje.' },
  { id: 'trocar-de-vida', type: 'free', intensity: 'leve', text: 'Se pudesse trocar de vida com alguém famoso por só um dia, quem seria?' },
  { id: 'animal-estimacao-estranho', type: 'free', intensity: 'leve', text: 'Escolha o animal mais estranho possível pra ter de estimação.' },
  { id: 'supersticao-boba', type: 'free', intensity: 'acida', text: 'Qual superstição boba você segue mesmo sabendo que não faz o menor sentido?' },
  { id: 'desculpa-nao-ir-trabalho', type: 'free', intensity: 'leve', text: 'Escolha a desculpa mais absurda pra não ir trabalhar amanhã.' },
  { id: 'figura-historica-jantar', type: 'free', intensity: 'leve', text: 'Escolha uma figura histórica pra convidar pro jantar de hoje.' },
  { id: 'arrependimento-bobo', type: 'free', intensity: 'acida', text: 'Qual é o arrependimento mais bobo que você carrega até hoje?' },
  { id: 'medo-irracional', type: 'free', intensity: 'acida', text: 'Qual é o medo mais irracional que você tem e não admite fácil?' },
  { id: 'objeto-ilha-deserta', type: 'free', intensity: 'leve', text: 'Escolha um único objeto pra levar com você pra uma ilha deserta.' },

  // tipo freeAboutMember — sobre um colega sorteado, ele também responde sobre si mesmo
  { id: 'lugar-sumiu', type: 'freeAboutMember', intensity: 'leve', text: 'Se {target} sumisse agora, qual o lugar mais provável dele(a) estar?' },
  { id: 'desculpa-atraso', type: 'freeAboutMember', intensity: 'leve', text: 'Qual seria a desculpa de {target} pra chegar atrasado?' },
  { id: 'presente-aniversario', type: 'freeAboutMember', intensity: 'leve', text: 'O que {target} pediria de presente de aniversário?' },
  { id: 'emprego-sonho', type: 'freeAboutMember', intensity: 'leve', text: 'Qual seria o primeiro emprego dos sonhos de {target}?' },
  { id: 'materia-odiava', type: 'freeAboutMember', intensity: 'leve', text: 'Qual matéria da escola {target} mais odiava?' },
  { id: 'crime-sobrevivencia', type: 'freeAboutMember', intensity: 'acida', text: 'Qual seria o crime que {target} cometeria se precisasse sobreviver?' },
  { id: 'app-vergonha', type: 'freeAboutMember', intensity: 'leve', text: 'Que aplicativo {target} provavelmente teria vergonha de admitir que usa?' },
  { id: 'superpoder-inutil', type: 'freeAboutMember', intensity: 'leve', text: 'Qual seria o superpoder mais inútil de {target}?' },
  { id: 'motivo-prisao', type: 'freeAboutMember', intensity: 'acida', text: 'Se {target} fosse preso, qual seria o motivo mais provável?' },
  { id: 'primeira-coisa-loteria', type: 'freeAboutMember', intensity: 'leve', text: 'Qual seria a primeira coisa que {target} faria se ganhasse na loteria?' },
  { id: 'mentira-pros-pais', type: 'freeAboutMember', intensity: 'acida', text: 'Que mentira {target} provavelmente já contou pros pais?' },
  { id: 'horario-estranho-msg', type: 'freeAboutMember', intensity: 'leve', text: 'Qual seria o horário mais estranho pra {target} mandar mensagem?' },
  { id: 'podcast-do-target', type: 'freeAboutMember', intensity: 'leve', text: 'Se {target} tivesse um podcast, sobre o que ele(a) falaria sem parar?' },
]

/**
 * Sorteio ponderado: exclui `excludeIds` (repetição recente na mesma sala,
 * ver `roomConfig.wkyUsedQuestionIds`) e, dentro do que sobra, prefere
 * perguntas menos usadas GLOBALMENTE (`usageCounts`, peso = 1/(timesUsed+1))
 * sem nunca excluir de vez as mais usadas — mesmo padrão de word-hint/top10.
 * Se a exclusão zerar o pool antes de preencher `count`, completa com o que
 * sobrou do pool completo (repete só o estritamente necessário).
 */
export function drawQuestions(
  count: number,
  allowedIntensities?: WhoKnowsIntensity[],
  excludeIds: string[] = [],
  usageCounts: Record<string, number> = {},
): WhoKnowsQuestion[] {
  const pool = allowedIntensities
    ? whoKnowsYouLibrary.filter((q) => allowedIntensities.includes(q.intensity))
    : whoKnowsYouLibrary
  if (count > pool.length) {
    throw new Error(`Não há perguntas suficientes: pedidas ${count}, disponíveis ${pool.length}`)
  }

  const fresh = pool.filter((q) => !excludeIds.includes(q.id))
  const weightedPick = (from: WhoKnowsQuestion[]): WhoKnowsQuestion => {
    const weights = from.map((q) => 1 / ((usageCounts[q.id] ?? 0) + 1))
    const totalWeight = weights.reduce((sum, w) => sum + w, 0)
    let roll = Math.random() * totalWeight
    let idx = from.length - 1
    for (let i = 0; i < weights.length; i++) {
      roll -= weights[i]
      if (roll <= 0) {
        idx = i
        break
      }
    }
    return from[idx]
  }

  const picked: WhoKnowsQuestion[] = []
  const remainingFresh = [...fresh]
  while (picked.length < count && remainingFresh.length > 0) {
    const q = weightedPick(remainingFresh)
    picked.push(q)
    remainingFresh.splice(remainingFresh.indexOf(q), 1)
  }

  if (picked.length < count) {
    const pickedIds = new Set(picked.map((q) => q.id))
    const fallback = pool.filter((q) => !pickedIds.has(q.id))
    const shuffledFallback = [...fallback].sort(() => Math.random() - 0.5)
    picked.push(...shuffledFallback.slice(0, count - picked.length))
  }

  return [...picked].sort(() => Math.random() - 0.5)
}
