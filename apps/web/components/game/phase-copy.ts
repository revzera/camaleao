/** Fases que a Conversa Fiada divide com outros jogos: [etiqueta, título]. */
const FIADA: Record<string, [string, string]> = {
  answering: ['Invenção', 'Invente aí'],
  cardVoting: ['Votação', 'Qual é a verdadeira?'],
  roundReveal: ['Revelação', 'Quem caiu?'],
}

export function phaseLabel(phase: string, modeId?: string): string {
  if (phase === 'clueGiving') return modeId === 'word-hint' ? 'Perguntas' : 'Dicas'
  if (modeId === 'conversa-fiada' && phase in FIADA) return FIADA[phase][0]
  const labels: Record<string, string> = {
    teamAssign:      'Times',
    characterAssign: 'Personagens',
    discussion:      'Discussão',
    voting:          'Votação',
    impostorGuess:   'Palpite',
    answering:       'Respostas',
    teamAnswering:   'Respostas',
    roundReveal:     'Revelação',
    betting:         'Aposta',
    cardVoting:      'Voto secreto',
    cluePicking:     'Escolha da pista',
    clueGuessing:    'Chute',
    clueMarked:      'Acertou',
    clueContest:     'Contestação',
    clueBoard:       'Tabuleiro',
    medidaClue:      'Dica',
    medidaGuess:     'Ponteiro',
    stopReady:       'Sorteio',
    stopWrite:       'Escrita',
    stopCollect:     'Stop!',
    stopCheck:       'Conferência',
    leilaoTeams:     'Times',
    leilaoBid:       'Lances',
    leilaoClue:      'Dicas',
    rankWrite:       'Escrita',
    rankOrder:       'Ordem',
    reveal:          'Resultado',
  }
  return labels[phase] ?? phase
}

export function phaseTitleShort(phase: string, modeId?: string): string {
  if (phase === 'clueGiving') return modeId === 'word-hint' ? 'Perguntas' : 'Dicas'
  if (phase === 'answering' && modeId === 'quem-sabe-mais') return 'Quem Sabe Mais?'
  if (phase === 'roundReveal' && modeId === 'quem-sabe-mais') return 'Os palpites'
  if (modeId === 'conversa-fiada' && phase in FIADA) return FIADA[phase][1]
  const labels: Record<string, string> = {
    teamAssign:      'Montar times',
    characterAssign: 'Votar personagens',
    discussion:      'Discussão',
    voting:          'Votação',
    impostorGuess:   'Última chance',
    answering:       'Top 10 & Duvido',
    teamAnswering:   'Bronexão',
    roundReveal:     'Revelação',
    betting:         'Aposta',
    cardVoting:      'Quem faria isso?',
    cluePicking:     'Pistas',
    clueGuessing:    'Pistas',
    clueMarked:      'Pistas',
    clueContest:     'Valeu ou não?',
    clueBoard:       'Tabuleiro',
    medidaClue:      'Na Medida',
    medidaGuess:     'Na Medida',
    stopReady:       'Stop',
    stopWrite:       'Stop',
    stopCollect:     'Stop',
    stopCheck:       'Stop',
    leilaoTeams:     'Quem Dá Menos',
    leilaoBid:       'Quem Dá Menos',
    leilaoClue:      'Quem Dá Menos',
    rankWrite:       'Ranking Maluco',
    rankOrder:       'Ranking Maluco',
    reveal:          'Resultado',
  }
  return labels[phase] ?? phase
}
