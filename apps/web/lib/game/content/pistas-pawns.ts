/** Bonecos do tabuleiro do Pistas: folclore e clássicos em domínio público, no
 *  traço do jogo. O desenho fica em public/personagens/peca/<id>.svg. */
export const PAWNS = {
  saci: 'Saci', curupira: 'Curupira', iara: 'Iara', boto: 'Boto', lobisomem: 'Lobisomem', 'mula-sem-cabeca': 'Mula sem cabeça',
  boitata: 'Boitatá', 'sherlock-holmes': 'Sherlock', dracula: 'Drácula', frankenstein: 'Frankenstein', alice: 'Alice', pinoquio: 'Pinóquio',
  'peter-pan': 'Peter Pan', 'capitao-gancho': 'Capitão Gancho', 'chapeuzinho-vermelho': 'Chapeuzinho', cinderela: 'Cinderela',
  'branca-de-neve': 'Branca de Neve', rapunzel: 'Rapunzel', 'robin-hood': 'Robin Hood', 'rei-arthur': 'Rei Arthur',
  'dom-quixote': 'Dom Quixote', dorothy: 'Dorothy', medusa: 'Medusa', 'papai-noel': 'Papai Noel',
  mumia: 'Múmia', zeus: 'Zeus', thor: 'Thor', 'sun-wukong': 'Sun Wukong', 'gato-de-botas': 'Gato de Botas',
  'pequena-sereia': 'Pequena Sereia', genio: 'Gênio', bela: 'Bela', fera: 'Fera', 'chapeleiro-maluco': 'Chapeleiro Maluco', 'rainha-de-copas': 'Rainha de Copas',
} as const
export type PawnId = keyof typeof PAWNS
export const PAWN_IDS = Object.keys(PAWNS) as [PawnId, ...PawnId[]]
export const pawnUrl = (id: PawnId) => `/personagens/peca/${id}.svg`
