import { describe, it, expect } from 'vitest'
import type { ModeActionContext } from '../types'
import { whoKnowsYouMode } from './who-knows-you'

type Snap = Record<string, unknown>

/** Fecha uma rodada em memória e devolve o resultado do time 1. */
async function round(type: string, answers: Record<string, string>, scoringMode = 'mamao') {
  const members = Object.keys(answers)
  let snap: Snap = {
    teamsCount: 2, teamMembers: { 'team-1': members, 'team-2': ['z'] }, scoringMode, currentRoundIndex: 0,
    roundQuestions: [{ id: 'q', type, text: 'Qual?' }],
    pendingRoundAnswers: Object.fromEntries(Object.entries(answers).filter(([, v]) => v)),
  }
  await whoKnowsYouMode.actions!.skipPendingAnswers({
    gameId: 'g', playerId: 'a', phase: 'teamAnswering', args: {}, snap,
    db: { player: { findMany: async () => [...members, 'z'].map((id) => ({ id, nick: id })) } },
    updateSnap: async (patch: Snap) => { snap = { ...snap, ...patch } },
    updatePhase: async () => {},
  } as unknown as ModeActionContext)
  const { teamResults } = snap.currentRoundResult as { teamResults: { matchCount: number; matchedIds: string[]; pointsAwarded: number }[] }
  return teamResults[0]
}

describe('who-knows-you: quem bateu com quem', () => {
  it('junta respostas parecidas e diz de quem são', async () => {
    expect(await round('free', { a: 'Sushi', b: 'Calabresa', c: 'calabreza' })).toMatchObject({ matchCount: 2, matchedIds: ['b', 'c'], pointsAwarded: 5 })
  })
  it('escolhendo um colega, vale a pessoa votada', async () => {
    expect(await round('player', { a: 'b', b: 'b', c: 'b' })).toMatchObject({ matchCount: 3, matchedIds: ['a', 'b', 'c'], pointsAwarded: 10 })
  })
  it('em branco não bate com em branco, e resposta sozinha não é batida', async () => {
    expect(await round('free', { a: '', b: '', c: 'Sushi' })).toMatchObject({ matchCount: 1, matchedIds: [], pointsAwarded: 0 })
    expect(await round('free', { a: '', b: '' })).toMatchObject({ matchCount: 0, matchedIds: [], pointsAwarded: 0 })
  })
  it('em Melhores amigos, parte do time bater não pontua', async () => {
    expect(await round('free', { a: 'Sushi', b: 'sushi', c: 'Pizza' }, 'melhores-amigos')).toMatchObject({ matchedIds: ['a', 'b'], pointsAwarded: 0 })
  })
})
