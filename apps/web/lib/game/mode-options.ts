import { z } from 'zod'

/** As escolhas do host em cada modo. O lobby guarda e o início da partida usa a
 *  mesma lista: opção nova entra aqui e vale nos dois. */
export const modeOptions = {
  teamsCount: z.number().int().min(2).max(12).optional(),
  playersPerTeam: z.number().int().min(2).max(3).optional(),
  scoringMode: z.enum(['mamao', 'melhores-amigos']).optional(),
  contentRating: z.enum(['family', 'roupa-suja']).optional(),
  answerTimeSec: z.number().int().min(0).max(120).optional(),
  qsmScoringMode: z.enum(['coins', 'closest-farthest']).optional(),
  // amigo-da-onca
  oncaReaderId: z.string().max(60).nullable().optional(),
  oncaAdult: z.boolean().optional(),
  oncaGoal: z.union([z.literal(4), z.literal(5), z.literal(7)]).optional(),
  // pistas
  pistasGuess: z.enum(['vez', 'livre']).optional(),
  pistasJudge: z.enum(['mediador', 'app']).optional(),
  pistasPowers: z.boolean().optional(),
  pistasGoal: z.union([z.literal(30), z.literal(50), z.literal(70)]).optional(),
  // na-medida
  medidaStyle: z.enum(['situacao', 'opostos']).optional(),
  medidaLength: z.enum(['uma', 'duas', 'oito']).optional(),
  // ranking-maluco
  rankStyle: z.enum(['misto', 'prontas', 'escritas']).optional(),
  rankLength: z.enum(['uma', 'duas', 'oito']).optional(),
}

const lap = modeOptions.medidaLength.nullable()
/** No rascunho do lobby, null é "o host ainda não escolheu". */
export const lobbyOptions = { ...modeOptions, pistasJudge: modeOptions.pistasJudge.nullable(), medidaLength: lap, rankLength: lap }
