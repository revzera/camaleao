export function phaseLabel(phase: string, modeId?: string): string {
  if (phase === 'clueGiving') return modeId === 'word-hint' ? 'Perguntas' : 'Dicas'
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
    reveal:          'Resultado',
  }
  return labels[phase] ?? phase
}

export function phaseTitleShort(phase: string, modeId?: string): string {
  if (phase === 'clueGiving') return modeId === 'word-hint' ? 'Fase de perguntas' : 'Fase de dicas'
  if (phase === 'answering' && modeId === 'quem-sabe-mais') return 'Quem Sabe Mais?'
  if (phase === 'roundReveal' && modeId === 'quem-sabe-mais') return 'Revelação'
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
    reveal:          'Resultado',
  }
  return labels[phase] ?? phase
}
