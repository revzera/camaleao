import type {
  GameMode, RoleAssignment, SetupContext, SetupResult, OutcomeContext,
  ModeActionContext, ModePlayerLeftContext, ModePublicStateContext, ModeRuntimeHelpers,
} from '../types'
import { drawContent, type DrawMemory } from '../content/draw'
import { whoAmICharacters, type WhoAmICharacter } from '../content/library/who-am-i'
import { fuzzyMatch } from '../content/library/fuzzy-match'

// Assignment.secret e Player.nick/color não fazem parte dos helpers
// genéricos do engine (ModeRuntimeHelpers só cobre o shape RoleAssignment,
// sem join com Player) — as leituras que precisam disso usam prisma direto
// aqui, e as escritas de personagem (que não são configSnap, são
// Assignment.secret por jogador) também, pelo mesmo motivo. PlayerNote é
// tabela dedicada a este modo, mesma lógica do Answer no top10-duvido.

interface WhoAmIGuessRecord {
  attempts: number
  solved: boolean
  solvedOrder: number | null
  /** Só depois de acertar: até lá o personagem não sai do Assignment. */
  character?: string
  image?: string | null
}

/** `inGame` nunca sai de novo nesta partida; `usedInRoom` só volta quando o resto acabar. */
function drawCharacters(count: number, inGame: string[], usedInRoom: string[], memory: DrawMemory) {
  const left = whoAmICharacters.filter((c) => !inGame.includes(c.name))
  return drawContent({
    pool: left.length >= count ? left : whoAmICharacters, idOf: (c) => c.name, count, usedInRoom, memory,
  })
}

/** Sorteio no meio da partida: também grava a memória da sala. */
async function drawNext(ctx: ModeRuntimeHelpers, count = 3): Promise<WhoAmICharacter[]> {
  const inGame = (ctx.snap.usedCharacters as string[] | undefined) ?? []
  const { items, usedInRoom } = drawCharacters(
    count, inGame, (ctx.snap.waiUsedInRoom as string[] | undefined) ?? [], await ctx.drawMemory(),
  )
  await ctx.updateRoomConfig({ waiUsedCharacters: usedInRoom })
  await ctx.updateSnap({ waiUsedInRoom: usedInRoom, usedCharacters: [...inGame, ...items.map((c) => c.name)] })
  return items
}

/** Personagem de reserva pra quem ficou sem escritor. */
async function assignFallbacks(ctx: ModeRuntimeHelpers, playerIds: string[]): Promise<void> {
  const characters = await drawNext(ctx, playerIds.length)
  const waiFallbacks = { ...((ctx.snap.waiFallbacks as Record<string, string> | undefined) ?? {}) }
  for (const [i, playerId] of playerIds.entries()) {
    const { name, image } = characters[i]
    await ctx.updateAssignmentSecret(playerId, { character: name, image })
    waiFallbacks[playerId] = name
  }
  await ctx.updateSnap({ waiFallbacks })
}

const PODIUM_POINTS = [3, 2, 1]

/** Lugar de cada um que acertou (1º, 2º...). Quem saiu da sala não ocupa lugar. */
function podium(playerIds: string[], guesses: Record<string, WhoAmIGuessRecord>): Map<string, number> {
  const solved = playerIds
    .filter((id) => guesses[id]?.solved)
    .sort((a, b) => (guesses[a].solvedOrder ?? Infinity) - (guesses[b].solvedOrder ?? Infinity))
  return new Map(solved.map((id, i) => [id, i + 1]))
}

/**
 * Método "jogadores escrevem": writerId escreve o personagem de quem lhe
 * coube no ciclo sorteado no setup(). Quando todo mundo tiver personagem,
 * avança pra discussion.
 */
async function submitCharacterWrite(ctx: ModeActionContext): Promise<{ phaseChanged: 'discussion' | null }> {
  if (ctx.phase !== 'characterAssign') throw new Error('Não é fase de distribuição')
  const writerId = ctx.playerId
  const character = String(ctx.args.character ?? '')

  const writerOf = (ctx.snap.writerOf as Record<string, string>) ?? {}
  const targetId = Object.keys(writerOf).find((target) => writerOf[target] === writerId)
  if (!targetId) throw new Error('Você não tem ninguém pra escrever agora')

  const targetAssignment = await ctx.findAssignment(targetId)
  if (!targetAssignment) throw new Error('Jogador alvo não encontrado')
  if (targetAssignment.secret.character) {
    throw new Error('Esse personagem já foi escrito')
  }

  const text = character.trim()
  if (!text) throw new Error('Escreva um personagem')

  await ctx.updateAssignmentSecret(targetId, { character: text, image: null })
  await ctx.updateSnap({ waiWrittenIds: [...((ctx.snap.waiWrittenIds as string[] | undefined) ?? []), writerId] })

  const allAssignments = await ctx.listAssignments()
  const allDone = allAssignments.every((a) => (a.secret as Record<string, unknown>).character)
  if (allDone) {
    await ctx.updatePhase('discussion')
    return { phaseChanged: 'discussion' }
  }
  return { phaseChanged: null }
}

/**
 * Método "sistema + votação": todos exceto o alvo da vez (assignQueue[0])
 * votam numa das 3 opções sugeridas. Empate é resolvido por sorteio. Quando
 * a fila esvazia, avança pra discussion.
 */
async function submitCharacterVote(ctx: ModeActionContext): Promise<{ phaseChanged: 'discussion' | null }> {
  if (ctx.phase !== 'characterAssign') throw new Error('Não é fase de distribuição')
  const voterId = ctx.playerId
  const candidateIndex = Number(ctx.args.candidateIndex)

  // Sem isso, alguém de fora do jogo podia injetar um voto usando um
  // playerId qualquer, contando pra eligibleVoters e forçando a resolução.
  const voterAssignment = await ctx.findAssignment(voterId)
  if (!voterAssignment) throw new Error('Você não participa desta partida')

  const assignQueue = (ctx.snap.assignQueue as string[]) ?? []
  const targetId = assignQueue[0]
  if (!targetId) throw new Error('Distribuição já concluída')
  if (voterId === targetId) throw new Error('Você não pode votar no seu próprio personagem')

  const candidateOptions = (ctx.snap.candidateOptions as WhoAmICharacter[]) ?? []
  if (candidateIndex < 0 || candidateIndex >= candidateOptions.length) throw new Error('Opção inválida')

  const pendingVotes = { ...((ctx.snap.pendingVotes as Record<string, number>) ?? {}), [voterId]: candidateIndex }

  // Quem já saiu da sala nunca vai votar — sem excluir, o total de elegíveis
  // fica alto demais pra sempre e a rodada trava esperando um voto que nunca
  // vai chegar (ver onPlayerLeft, que é quem alimenta esta lista).
  const departed = new Set((ctx.snap.departedPlayerIds as string[] | undefined) ?? [])
  const totalPlayers = (await ctx.listAssignments()).filter((a) => !departed.has(a.playerId)).length
  const eligibleVoters = totalPlayers - 1
  if (Object.keys(pendingVotes).length < eligibleVoters) {
    await ctx.updateSnap({ pendingVotes })
    return { phaseChanged: null }
  }

  const tally = new Map<number, number>()
  for (const idx of Object.values(pendingVotes)) tally.set(idx, (tally.get(idx) ?? 0) + 1)
  const maxVotes = Math.max(...tally.values())
  const winners = [...tally.entries()].filter(([, count]) => count === maxVotes).map(([idx]) => idx)
  const winningIndex = winners[Math.floor(Math.random() * winners.length)]
  const winningCharacter = candidateOptions[winningIndex]

  await ctx.updateAssignmentSecret(targetId, { character: winningCharacter.name, image: winningCharacter.image })

  const nextQueue = assignQueue.slice(1)

  if (nextQueue.length === 0) {
    await ctx.updateSnap({ assignQueue: nextQueue, pendingVotes: {} })
    await ctx.updatePhase('discussion')
    return { phaseChanged: 'discussion' }
  }

  const nextCandidates = await drawNext(ctx)
  await ctx.updateSnap({
    assignQueue: nextQueue,
    candidateOptions: nextCandidates,
    pendingVotes: {},
  })
  return { phaseChanged: null }
}

/**
 * Host força a distribuição de personagens a avançar quando alguém trava a
 * fase (escritor sumido / voto que nunca fecha o quórum) — mesmo espírito de
 * `skipPendingAnswers` (top10-duvido/quem-sabe-mais) e `skipTeamAnswerPending`
 * (who-knows-you), adaptado ao shape de `characterAssign`.
 *
 * - `assignMethod: 'write'`: preenche TODOS os alvos ainda sem personagem
 *   com um personagem de reserva da biblioteca (mesmo fallback usado em
 *   onPlayerLeft quando o escritor sai) e avança pra discussion se, com
 *   isso, todo mundo já tiver personagem.
 * - `assignMethod: 'vote'`: fecha a rodada de votação do alvo atual com os
 *   votos que já chegaram (quem não votou é tratado como abstenção, igual
 *   ao empate normal de `submitCharacterVote`), e repete pra distribuição
 *   seguinte se ainda houver fila.
 */
async function skipPendingCharacterWrites(ctx: ModeActionContext): Promise<{ phaseChanged: 'discussion' | null }> {
  if (ctx.phase !== 'characterAssign') throw new Error('Não é fase de distribuição')
  const assignMethod = (ctx.snap.assignMethod as string) ?? 'vote'

  if (assignMethod === 'write') {
    const allAssignments = await ctx.listAssignments()
    const pending = allAssignments.filter((a) => !(a.secret as Record<string, unknown>).character)
    if (pending.length === 0) throw new Error('Ninguém está pendente')

    await assignFallbacks(ctx, pending.map((a) => a.playerId))

    await ctx.updatePhase('discussion')
    return { phaseChanged: 'discussion' }
  }

  // assignMethod === 'vote'
  const assignQueue = (ctx.snap.assignQueue as string[]) ?? []
  const targetId = assignQueue[0]
  if (!targetId) throw new Error('Ninguém está pendente')

  const candidateOptions = (ctx.snap.candidateOptions as WhoAmICharacter[]) ?? []
  const pendingVotes = { ...((ctx.snap.pendingVotes as Record<string, number>) ?? {}) }
  if (Object.keys(pendingVotes).length === 0) {
    // Sem nenhum voto ainda: não tem base pra decidir — sorteia direto entre
    // as opções sugeridas, em vez de travar esperando um voto que nunca chega.
    const idx = Math.floor(Math.random() * candidateOptions.length)
    pendingVotes.sorteio = idx // a apuração abaixo conta o VALOR (opção), não a chave
  }

  const tally = new Map<number, number>()
  for (const idx of Object.values(pendingVotes)) tally.set(idx, (tally.get(idx) ?? 0) + 1)
  const maxVotes = Math.max(...tally.values())
  const winners = [...tally.entries()].filter(([, count]) => count === maxVotes).map(([idx]) => idx)
  const winningIndex = winners[Math.floor(Math.random() * winners.length)]
  const winningCharacter = candidateOptions[winningIndex]

  await ctx.updateAssignmentSecret(targetId, { character: winningCharacter.name, image: winningCharacter.image })

  const nextQueue = assignQueue.slice(1)

  if (nextQueue.length === 0) {
    await ctx.updateSnap({ assignQueue: nextQueue, pendingVotes: {} })
    await ctx.updatePhase('discussion')
    return { phaseChanged: 'discussion' }
  }

  const nextCandidates = await drawNext(ctx)
  await ctx.updateSnap({
    assignQueue: nextQueue,
    candidateOptions: nextCandidates,
    pendingVotes: {},
  })
  return { phaseChanged: null }
}

/** Estado da distribuição de personagens, com visibilidade correta por jogador
 * (nunca revela candidatos pro próprio alvo, nem o mapa completo de quem
 * escreve pra quem). */
async function getWhoAmIState(ctx: ModeActionContext) {
  if (!(await ctx.findAssignment(ctx.playerId))) throw new Error('Você não participa desta partida')
  const game = await ctx.db.game.findUnique({ where: { id: ctx.gameId }, select: { roomId: true } })
  if (!game) throw new Error('Jogo não encontrado')
  const players = await ctx.db.player.findMany({ where: { roomId: game.roomId }, select: { id: true, nick: true } })
  const nickOf = new Map(players.map((p) => [p.id, p.nick]))
  const assignMethod = (ctx.snap.assignMethod as string) ?? 'vote'

  if (assignMethod === 'write') {
    const writerOf = (ctx.snap.writerOf as Record<string, string>) ?? {}
    const myTargetId = Object.keys(writerOf).find((target) => writerOf[target] === ctx.playerId) ?? null
    let myWriteTarget: { playerId: string; nick: string } | null = null
    if (myTargetId) {
      const targetAssignment = await ctx.findAssignment(myTargetId)
      const already = targetAssignment ? !!targetAssignment.secret.character : true
      if (!already) myWriteTarget = { playerId: myTargetId, nick: nickOf.get(myTargetId) ?? '' }
    }
    const allAssignments = await ctx.listAssignments()
    const pendingWriterCount = allAssignments.filter((a) => !a.secret.character).length
    return {
      assignMethod: 'write' as const,
      myWriteTarget,
      pendingWriterCount,
      totalToAssign: allAssignments.length,
    }
  }

  const assignQueue = (ctx.snap.assignQueue as string[]) ?? []
  const targetId = assignQueue[0] ?? null
  const isCurrentTarget = targetId === ctx.playerId
  const candidateOptions = (ctx.snap.candidateOptions as WhoAmICharacter[]) ?? []
  const pendingVotes = (ctx.snap.pendingVotes as Record<string, number>) ?? {}
  const departed = new Set((ctx.snap.departedPlayerIds as string[] | undefined) ?? [])
  const totalAssignments = (await ctx.listAssignments()).filter((a) => !departed.has(a.playerId)).length
  return {
    assignMethod: 'vote' as const,
    isCurrentTarget,
    currentTargetNick: targetId ? nickOf.get(targetId) ?? '' : null,
    candidateOptions: isCurrentTarget || !targetId ? null : candidateOptions,
    // Bug corrigido: candidateIndex 0 (primeiro card) é falsy em JS — usar
    // !!pendingVotes[playerId] fazia quem votasse no 1º card ver "alreadyVoted:
    // false" pra sempre, achando que o voto não computou.
    alreadyVoted: ctx.playerId in pendingVotes,
    votedCount: Object.keys(pendingVotes).length,
    totalVoters: Math.max(0, totalAssignments - 1),
  }
}

/** Personagens já atribuídos aos OUTROS jogadores — nunca inclui o do próprio
 * chamador (ver §5 do CLAUDE.md: cada um só vê o segredo dos outros aqui,
 * nunca o próprio). */
async function getOthersCharacters(ctx: ModeActionContext) {
  if (!(await ctx.findAssignment(ctx.playerId))) throw new Error('Você não participa desta partida')
  const guesses = (ctx.snap.guesses as Record<string, WhoAmIGuessRecord> | undefined) ?? {}

  const assignments = await ctx.db.assignment.findMany({
    where: { gameId: ctx.gameId, playerId: { not: ctx.playerId } },
    include: { player: { select: { nick: true, color: true } } },
  })
  return {
    others: assignments
      .map((a) => {
        const secret = a.secret as Record<string, unknown>
        return {
          playerId: a.playerId,
          nick: a.player.nick,
          color: a.player.color,
          character: secret.character as string | null,
          image: (secret.image as string | null | undefined) ?? null,
          solved: !!guesses[a.playerId]?.solved,
        }
      })
      .filter((a): a is { playerId: string; nick: string; color: string; character: string; image: string | null; solved: boolean } => !!a.character),
  }
}

/** Todos que ainda estão na sala acertaram? Quem saiu não conta dos dois lados:
 *  nem segura a partida, nem o acerto dele vale pelo de quem ainda joga. */
async function everyoneSolved(
  ctx: ModeRuntimeHelpers,
  guesses: Record<string, WhoAmIGuessRecord>,
  departedPlayerId?: string,
): Promise<boolean> {
  const departed = new Set([...((ctx.snap.departedPlayerIds as string[] | undefined) ?? []), departedPlayerId])
  const present = (await ctx.listAssignments()).filter((a) => !departed.has(a.playerId))
  return present.length > 0 && present.every((a) => guesses[a.playerId]?.solved)
}

async function submitCharacterGuess(ctx: ModeActionContext): Promise<{ correct: boolean; alreadySolved: boolean; attempts?: number; phaseChanged?: 'reveal' }> {
  if (ctx.phase !== 'discussion') throw new Error('Não é hora de palpitar')
  const guess = String(ctx.args.guess ?? '')

  const assignment = await ctx.findAssignment(ctx.playerId)
  const character = assignment ? (assignment.secret.character as string | null) : null
  if (!character) throw new Error('Seu personagem ainda não foi definido')

  const guesses = { ...(ctx.snap.guesses as Record<string, WhoAmIGuessRecord> | undefined) }
  const mine: WhoAmIGuessRecord = guesses[ctx.playerId] ?? { attempts: 0, solved: false, solvedOrder: null }

  if (mine.solved) return { correct: true, alreadySolved: true }

  const matched = fuzzyMatch(guess, [{ id: character, names: [character] }])
  const correct = matched === character

  mine.attempts += 1
  if (correct) {
    // Maior ordem + 1, não a contagem: alguém que acertou pode ter saído.
    mine.solved = true
    mine.solvedOrder = Math.max(0, ...Object.values(guesses).map((g) => g.solvedOrder ?? 0)) + 1
    mine.character = character
    mine.image = (assignment!.secret.image as string | null | undefined) ?? null
  }
  guesses[ctx.playerId] = mine

  await ctx.updateSnap({ guesses })

  // Todo mundo descobriu o próprio personagem: acaba a brincadeira sozinha,
  // sem esperar o host apertar "encerrar" — não tem mais graça continuar.
  // Quem já saiu da sala nunca vai palpitar, então não entra nessa conta
  // (ver onPlayerLeft) — senão o auto-encerramento nunca dispara.
  if (correct && (await everyoneSolved(ctx, guesses))) {
    await resolveReveal(ctx, guesses)
    return { correct, alreadySolved: false, attempts: mine.attempts, phaseChanged: 'reveal' }
  }

  return { correct, alreadySolved: false, attempts: mine.attempts }
}

async function getGuessStatus(ctx: ModeActionContext) {
  const guesses = (ctx.snap.guesses as Record<string, WhoAmIGuessRecord> | undefined) ?? {}
  const mine = guesses[ctx.playerId] ?? { attempts: 0, solved: false, solvedOrder: null }
  const solvedCount = Object.values(guesses).filter((g) => g.solved).length
  return { ...mine, solvedCount }
}

/** Encerra a partida: monta o "quem era quem" (personagem + nota de cada
 * jogador) e delega o resto (resolveOutcome + gravar phase/result) pro
 * helper genérico do engine. Chamado tanto pela rota de avançar fase quanto,
 * indiretamente, por qualquer lugar que precise forçar o fim da brincadeira.
 * `guesses` vem de quem chama porque `ctx.snap` é o retrato do início da ação:
 * sem isso, o último acerto aparecia na revelação como erro. */
async function resolveReveal(
  ctx: { gameId: string } & ModeRuntimeHelpers,
  latestGuesses?: Record<string, WhoAmIGuessRecord>,
) {
  const assignments = await ctx.db.assignment.findMany({
    where: { gameId: ctx.gameId },
    include: { player: { select: { nick: true, color: true } } },
  })
  const notes = await ctx.db.playerNote.findMany({ where: { gameId: ctx.gameId } })
  const noteByPlayer = new Map(notes.map((n) => [n.playerId, n.text]))
  const guesses = latestGuesses ?? (ctx.snap.guesses as Record<string, WhoAmIGuessRecord> | undefined) ?? {}

  const places = podium(assignments.map((a) => a.playerId), guesses)
  const characters = assignments.map((a) => {
    const secret = a.secret as Record<string, unknown>
    const place = places.get(a.playerId) ?? null
    return {
      playerId: a.playerId,
      nick: a.player.nick,
      color: a.player.color,
      character: secret.character as string | null,
      image: (secret.image as string | null | undefined) ?? null,
      note: noteByPlayer.get(a.playerId) ?? '',
      solved: place !== null,
      solvedOrder: place,
      points: place ? (PODIUM_POINTS[place - 1] ?? 0) : 0,
    }
  })

  return ctx.finalizeReveal({ extra: { characters } })
}

// who-am-i: distribuição de personagens — evita travar pra sempre esperando
// alguém que já saiu.
async function onPlayerLeft(ctx: ModePlayerLeftContext): Promise<void> {
  if (ctx.phase === 'discussion') {
    // Também guarda quem saiu durante os palpites — sem isso, o encerramento
    // automático quando "todo mundo acerta" (submitCharacterGuess) esperaria
    // pra sempre o palpite de alguém que já foi embora e nunca mais vai jogar.
    const departedPlayerIds = [...new Set([...((ctx.snap.departedPlayerIds as string[] | undefined) ?? []), ctx.departedPlayerId])]
    // Só faltava ele acertar: não há mais ninguém pra esperar. O palpite de quem
    // saiu sai junto, pra não ocupar lugar no pódio.
    const guesses = { ...((ctx.snap.guesses as Record<string, WhoAmIGuessRecord> | undefined) ?? {}) }
    delete guesses[ctx.departedPlayerId]
    await ctx.updateSnap({ departedPlayerIds, guesses })
    if (await everyoneSolved(ctx, guesses, ctx.departedPlayerId)) await resolveReveal(ctx, guesses)
    return
  }
  if (ctx.phase !== 'characterAssign') return
  const { gameId, departedPlayerId, snap } = ctx
  const assignMethod = snap.assignMethod as string | undefined

  if (assignMethod === 'write') {
    const writerOf = { ...((snap.writerOf as Record<string, string> | undefined) ?? {}) }
    const involved = departedPlayerId in writerOf || Object.values(writerOf).includes(departedPlayerId)
    if (!involved) return

    // Alguém tinha departedPlayerId como escritor — preenche com um
    // personagem aleatório da biblioteca pra não travar o alvo pra sempre.
    const targetIdOfDeparted = Object.keys(writerOf).find((t) => writerOf[t] === departedPlayerId)
    if (targetIdOfDeparted) {
      const targetAssignment = await ctx.db.assignment.findUnique({
        where: { gameId_playerId: { gameId, playerId: targetIdOfDeparted } },
      })
      const already = targetAssignment ? !!(targetAssignment.secret as Record<string, unknown>).character : true
      if (!already) {
        await assignFallbacks(ctx, [targetIdOfDeparted])
      }
    }
    // O que o próprio departedPlayerId ia receber não importa mais.
    delete writerOf[departedPlayerId]

    const allAssignments = await ctx.db.assignment.findMany({ where: { gameId } })
    const remaining = allAssignments.filter((a) => a.playerId !== departedPlayerId)
    const allDone = remaining.length > 0 && remaining.every((a) => (a.secret as Record<string, unknown>).character)
    const waiWrittenIds = [...((snap.waiWrittenIds as string[] | undefined) ?? []), departedPlayerId]
    await ctx.updateSnap({ writerOf, waiWrittenIds })
    if (allDone) await ctx.updatePhase('discussion')
    return
  }

  if (assignMethod === 'vote') {
    // Lista acumulada de quem já saiu durante a votação — sem acumular (só
    // considerando a saída atual), se DOIS jogadores saírem ao longo da
    // partida o segundo cálculo de "quantos faltam votar" não sabe do
    // primeiro, e a rodada trava esperando um voto de alguém que já foi
    // embora há muito tempo. Ver também submitCharacterVote, que lê esta
    // mesma lista pra saber quem excluir da contagem de elegíveis.
    const departedPlayerIds = [...new Set([...((snap.departedPlayerIds as string[] | undefined) ?? []), departedPlayerId])]

    const assignQueue = (snap.assignQueue as string[] | undefined) ?? []
    if (!assignQueue.includes(departedPlayerId)) {
      // Não estava mais na fila (já tinha personagem) — só limpa o voto pendente dele, se houver.
      const pendingVotes = { ...((snap.pendingVotes as Record<string, number> | undefined) ?? {}) }
      if (departedPlayerId in pendingVotes) delete pendingVotes[departedPlayerId]
      await ctx.updateSnap({ pendingVotes, departedPlayerIds })
      return
    }

    const wasCurrentTarget = assignQueue[0] === departedPlayerId
    const newQueue = assignQueue.filter((id) => id !== departedPlayerId)

    if (wasCurrentTarget) {
      // O alvo da vez saiu — descarta os votos dessa rodada e pula pro próximo.
      if (newQueue.length === 0) {
        await ctx.updateSnap({ assignQueue: newQueue, pendingVotes: {}, departedPlayerIds })
        await ctx.updatePhase('discussion')
        return
      }
      const nextCandidates = await drawNext(ctx)
      await ctx.updateSnap({
        assignQueue: newQueue,
        candidateOptions: nextCandidates,
        pendingVotes: {},
        departedPlayerIds,
      })
      return
    }

    // Não era o alvo — só remove da fila (ele não recebe mais personagem) e
    // do voto pendente; se com isso os elegíveis restantes já votaram todos,
    // apura a rodada na hora.
    const pendingVotes = { ...((snap.pendingVotes as Record<string, number> | undefined) ?? {}) }
    delete pendingVotes[departedPlayerId]

    const totalPlayers = await ctx.db.assignment.count({ where: { gameId } })
    const eligibleVoters = totalPlayers - departedPlayerIds.length - 1 // total menos todo mundo que já saiu menos o alvo atual
    if (Object.keys(pendingVotes).length < eligibleVoters || eligibleVoters <= 0) {
      await ctx.updateSnap({ assignQueue: newQueue, pendingVotes, departedPlayerIds })
      return
    }

    const candidateOptions = (snap.candidateOptions as WhoAmICharacter[]) ?? []
    const tally = new Map<number, number>()
    for (const idx of Object.values(pendingVotes)) tally.set(idx, (tally.get(idx) ?? 0) + 1)
    const maxVotes = Math.max(...tally.values())
    const winners = [...tally.entries()].filter(([, count]) => count === maxVotes).map(([idx]) => idx)
    const winningIndex = winners[Math.floor(Math.random() * winners.length)]
    const winningCharacter = candidateOptions[winningIndex]
    const currentTargetId = newQueue[0]

    await ctx.updateAssignmentSecret(currentTargetId, { character: winningCharacter.name, image: winningCharacter.image })

    const nextQueue = newQueue.slice(1)
    if (nextQueue.length === 0) {
      await ctx.updateSnap({ assignQueue: nextQueue, pendingVotes: {}, departedPlayerIds })
      await ctx.updatePhase('discussion')
      return
    }
    const nextCandidates = await drawNext(ctx)
    await ctx.updateSnap({
      assignQueue: nextQueue,
      candidateOptions: nextCandidates,
      pendingVotes: {},
      departedPlayerIds,
    })
    return
  }
}

/** Vai pra sala inteira e pra TV, então nem o dono pode descobrir nada aqui:
 *  personagem só de quem já acertou, e nunca as opções da votação nem quem
 *  escreve pra quem. */
function publicState({ snap, phase }: ModePublicStateContext) {
  const guesses = (snap.guesses as Record<string, WhoAmIGuessRecord> | undefined) ?? {}
  const queue = (snap.assignQueue as string[] | undefined) ?? []
  const written = (snap.waiWrittenIds as string[] | undefined) ?? []
  return {
    whoAmI: {
      /** null só em partida que começou antes deste campo existir. */
      playerIds: (snap.waiPlayerIds as string[] | undefined) ?? null,
      assign: phase !== 'characterAssign' ? null
        : snap.assignMethod === 'write'
          ? { method: 'write' as const, waitingIds: Object.values((snap.writerOf as Record<string, string>) ?? {}).filter((id) => !written.includes(id)).sort() }
          : { method: 'vote' as const, targetId: queue[0] ?? null, left: queue.length, votedIds: Object.keys((snap.pendingVotes as Record<string, number> | undefined) ?? {}) },
      solved: [...podium(Object.keys(guesses), guesses)].map(([playerId, place]) => ({
        playerId, place, character: guesses[playerId].character ?? null, image: guesses[playerId].image ?? null,
      })),
      attempts: Object.fromEntries(Object.entries(guesses).map(([id, g]) => [id, g.attempts])),
    },
  }
}
export type WhoAmIPublic = ReturnType<typeof publicState>['whoAmI']

export const whoAmIMode: GameMode = {
  id: 'who-am-i',
  name: 'Quem Sou Eu?',
  description: 'Todo mundo vê seu personagem secreto — menos você.',
  minPlayers: 3,
  maxPlayers: 20,
  defaultImpostors: 0,

  configSchema: [
    {
      key: 'contentSource',
      label: 'Como distribuir os personagens',
      type: 'select',
      options: [
        { value: 'library', label: 'Sistema sugere + grupo vota' },
        { value: 'hostCustom', label: 'Jogadores escrevem uns pros outros' },
      ],
      defaultValue: 'library',
      required: true,
    },
  ],

  supportedWinRules: [],
  contentSources: ['library', 'hostCustom'],
  dealerMode: 'none',
  phases: ['setup', 'characterAssign', 'discussion', 'reveal'],

  shownContent({ snap, phase }) {
    // As sugestões aparecem pra todo mundo, menos pra quem vai receber.
    const target = (snap.assignQueue as string[] | undefined)?.[0]
    const options = phase === 'characterAssign' && target ? ((snap.candidateOptions as WhoAmICharacter[] | undefined) ?? []) : []
    const fallbacks = Object.entries((snap.waiFallbacks as Record<string, string> | undefined) ?? {})
    return [
      ...options.map((c) => ({ id: c.name, hiddenFrom: target })),
      ...fallbacks.map(([playerId, name]) => ({ id: name, hiddenFrom: playerId })),
    ]
  },

  setup(ctx: SetupContext): SetupResult {
    const assignments: RoleAssignment[] = ctx.players.map((p) => ({
      playerId: p.id,
      role: 'player',
      isDealer: false,
      secret: { character: null, image: null },
    }))

    if (ctx.contentSource === 'hostCustom') {
      // Ciclo único aleatório: cada jogador escreve o personagem do próximo
      // do ciclo embaralhado (nunca o de si mesmo). Ex.: B escreve pro A,
      // A escreve pro D, D escreve pro C, C escreve pro B.
      const shuffled = [...ctx.players].sort(() => Math.random() - 0.5).map((p) => p.id)
      const writerOf: Record<string, string> = {} // targetPlayerId -> writerPlayerId
      for (let i = 0; i < shuffled.length; i++) {
        const writer = shuffled[i]
        const target = shuffled[(i + 1) % shuffled.length]
        writerOf[target] = writer
      }
      return {
        assignments,
        meta: { assignMethod: 'write', waiPlayerIds: ctx.players.map((p) => p.id), writerOf, waiUsedInRoom: ctx.roomConfig.waiUsedCharacters ?? [] },
      }
    }

    // library: fila aleatória de quem recebe personagem (assignQueue[0] é a
    // vez atual — vai sendo consumida da frente pra trás) + as 3 opções pro
    // primeiro da fila.
    const assignQueue = [...ctx.players].sort(() => Math.random() - 0.5).map((p) => p.id)
    const { items: candidateOptions, usedInRoom } = drawCharacters(
      3, [], (ctx.roomConfig.waiUsedCharacters as string[] | undefined) ?? [], ctx.memory,
    )
    return {
      assignments,
      meta: {
        assignMethod: 'vote',
        waiPlayerIds: ctx.players.map((p) => p.id),
        assignQueue,
        candidateOptions,
        waiUsedInRoom: usedInRoom,
        usedCharacters: candidateOptions.map((c) => c.name),
        pendingVotes: {},
      },
      roomConfigPatch: { waiUsedCharacters: usedInRoom },
    }
  },

  resolveOutcome(ctx: OutcomeContext) {
    const guesses = (ctx.config.guesses as Record<string, WhoAmIGuessRecord> | undefined) ?? {}
    const places = podium(ctx.assignments.map((a) => a.playerId), guesses)
    const winnerPlayerIds = [...places].filter(([, place]) => place === 1).map(([id]) => id)
    return {
      winner: winnerPlayerIds.length > 0 ? 'players' : 'none',
      impostorIds: [],
      eliminatedId: null,
      reason: winnerPlayerIds.length > 0 ? 'Primeiro a descobrir quem era' : 'Ninguém descobriu quem era',
      winnerPlayerIds,
    }
  },

  actions: {
    submitCharacterWrite,
    submitCharacterVote,
    skipPendingCharacterWrites,
    getWhoAmIState,
    getOthersCharacters,
    submitCharacterGuess,
    getGuessStatus,
    // Não é uma action chamada por rota — o engine despacha aqui (em vez de
    // importar uma função nomeada do modo) quando discussion precisa
    // encerrar direto pro reveal, sem passar por votação (ver advancePhase).
    resolveReveal: (ctx) => resolveReveal(ctx),
  },
  onPlayerLeft,
  publicState,
}
