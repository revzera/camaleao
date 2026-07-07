export type WhoKnowsQuestionType = 'player' | 'free' | 'freeAboutMember'

export interface WhoKnowsQuestion {
  id: string
  type: WhoKnowsQuestionType
  /** Para freeAboutMember, usa "{target}" como placeholder do nick do colega-alvo. */
  text: string
}

export const whoKnowsYouLibrary: WhoKnowsQuestion[] = [
  // tipo player — sobre um colega do time, sempre falando "o time" (nunca cita nomes)
  { id: 'mais-inteligente', type: 'player', text: 'Quem do time é o mais inteligente?' },
  { id: 'venceria-xadrez', type: 'player', text: 'Quem do time venceria uma partida de xadrez contra o resto?' },
  { id: 'melhor-de-cama', type: 'player', text: 'Quem do time parece ser o melhor de cama?' },
  { id: 'piores-notas', type: 'player', text: 'Quem do time tinha as piores notas na escola?' },
  { id: 'ultimo-interclasse', type: 'player', text: 'Quem do time seria o último escolhido num time de interclasse?' },
  { id: 'mais-preguicoso', type: 'player', text: 'Quem do time é o mais preguiçoso?' },
  { id: 'mais-vaidoso', type: 'player', text: 'Quem do time é o mais vaidoso?' },
  { id: 'sobreviveria-zumbi', type: 'player', text: 'Quem do time sobreviveria mais tempo num apocalipse zumbi?' },
  { id: 'mais-exagera', type: 'player', text: 'Quem do time mais exagera/mente nas histórias?' },
  { id: 'ultimo-ilha', type: 'player', text: 'Se o time fosse pra uma ilha deserta, quem vocês levariam por último?' },

  // tipo free — sobre o time como bloco, resposta curta
  { id: 'filme-assistir', type: 'free', text: 'Se o time fosse escolher um filme pra assistir juntos agora, qual seria?' },
  { id: 'comida-pedida', type: 'free', text: 'Se o time pedisse comida agora, o que vocês pediriam?' },
  { id: 'app-mais-usado', type: 'free', text: 'Qual é o aplicativo que o time mais usa no celular?' },
  { id: 'destino-viagem', type: 'free', text: 'Se o time ganhasse uma viagem, pra onde vocês iriam?' },
  { id: 'musica-festa', type: 'free', text: 'Qual música tocaria na festa perfeita do time?' },

  // tipo freeAboutMember — sobre um colega sorteado, ele também responde sobre si mesmo
  { id: 'lugar-sumiu', type: 'freeAboutMember', text: 'Se {target} sumisse agora, qual o lugar mais provável dele(a) estar?' },
  { id: 'desculpa-atraso', type: 'freeAboutMember', text: 'Qual seria a desculpa de {target} pra chegar atrasado?' },
  { id: 'presente-aniversario', type: 'freeAboutMember', text: 'O que {target} pediria de presente de aniversário?' },
  { id: 'emprego-sonho', type: 'freeAboutMember', text: 'Qual seria o primeiro emprego dos sonhos de {target}?' },
  { id: 'materia-odiava', type: 'freeAboutMember', text: 'Qual matéria da escola {target} mais odiava?' },
]

export function drawQuestions(count: number): WhoKnowsQuestion[] {
  if (count > whoKnowsYouLibrary.length) {
    throw new Error(`Não há perguntas suficientes: pedidas ${count}, disponíveis ${whoKnowsYouLibrary.length}`)
  }
  const shuffled = [...whoKnowsYouLibrary].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}
