import dynamic from 'next/dynamic'

// Cada jogo é um pedaço à parte: o celular só baixa o que a mesa vai jogar.
// O `import()` fica escrito dentro de cada `dynamic` porque é assim que o Next
// descobre o que mandar junto com a página.
export const PhaseCardVoting = dynamic(() => import('@/components/game/modes/amigo-da-onca/screens').then((m) => m.PhaseCardVoting))
export const PhaseCardReveal = dynamic(() => import('@/components/game/modes/amigo-da-onca/screens').then((m) => m.PhaseCardReveal))
export const OncaRevealView = dynamic(() => import('@/components/game/modes/amigo-da-onca/screens').then((m) => m.OncaRevealView))
export const PhasePistas = dynamic(() => import('@/components/game/modes/pistas/screens').then((m) => m.PhasePistas))
export const PistasRevealView = dynamic(() => import('@/components/game/modes/pistas/screens').then((m) => m.PistasRevealView))
export const PhaseFiada = dynamic(() => import('@/components/game/modes/conversa-fiada/screens').then((m) => m.PhaseFiada))
export const FiadaRevealView = dynamic(() => import('@/components/game/modes/conversa-fiada/screens').then((m) => m.FiadaRevealView))
export const PhaseMedida = dynamic(() => import('@/components/game/modes/na-medida/screens').then((m) => m.PhaseMedida))
export const MedidaRevealView = dynamic(() => import('@/components/game/modes/na-medida/screens').then((m) => m.MedidaRevealView))
export const PhaseRank = dynamic(() => import('@/components/game/modes/ranking-maluco/screens').then((m) => m.PhaseRank))
export const PhaseStop = dynamic(() => import('@/components/game/modes/stop/screens').then((m) => m.PhaseStop))
export const PhaseLeilao = dynamic(() => import('@/components/game/modes/quem-da-menos/screens').then((m) => m.PhaseLeilao))
export const LeilaoRevealView = dynamic(() => import('@/components/game/modes/quem-da-menos/screens').then((m) => m.LeilaoRevealView))
export const StopRevealView = dynamic(() => import('@/components/game/modes/stop/screens').then((m) => m.StopRevealView))
export const RankRevealView = dynamic(() => import('@/components/game/modes/ranking-maluco/screens').then((m) => m.RankRevealView))
export const PhaseAnswering = dynamic(() => import('@/components/game/modes/top10-duvido/screens').then((m) => m.PhaseAnswering))
export const Top10RevealView = dynamic(() => import('@/components/game/modes/top10-duvido/screens').then((m) => m.Top10RevealView))
export const PhaseTeamAssign = dynamic(() => import('@/components/game/modes/who-knows-you/screens').then((m) => m.PhaseTeamAssign))
export const PhaseTeamAnswering = dynamic(() => import('@/components/game/modes/who-knows-you/screens').then((m) => m.PhaseTeamAnswering))
export const PhaseRoundReveal = dynamic(() => import('@/components/game/modes/who-knows-you/screens').then((m) => m.PhaseRoundReveal))
export const WhoKnowsYouRevealView = dynamic(() => import('@/components/game/modes/who-knows-you/screens').then((m) => m.WhoKnowsYouRevealView))
export const PhaseGuessing = dynamic(() => import('@/components/game/modes/quem-sabe-mais/screens').then((m) => m.PhaseGuessing))
export const PhaseBetting = dynamic(() => import('@/components/game/modes/quem-sabe-mais/screens').then((m) => m.PhaseBetting))
export const PhaseQsmRoundReveal = dynamic(() => import('@/components/game/modes/quem-sabe-mais/screens').then((m) => m.PhaseRoundReveal))
export const QuemSabeMaisRevealView = dynamic(() => import('@/components/game/modes/quem-sabe-mais/screens').then((m) => m.QuemSabeMaisRevealView))
export const PhaseVoting = dynamic(() => import('@/components/game/shared/screens').then((m) => m.PhaseVoting))
export const PhaseGuess = dynamic(() => import('@/components/game/shared/screens').then((m) => m.PhaseGuess))
export const PhaseClue = dynamic(() => import('@/components/game/shared/screens').then((m) => m.PhaseClue))
export const PhaseDiscussion = dynamic(() => import('@/components/game/shared/screens').then((m) => m.PhaseDiscussion))
export const ImpostorRevealView = dynamic(() => import('@/components/game/shared/screens').then((m) => m.ImpostorRevealView))
export const PhaseCharacterAssign = dynamic(() => import('@/components/game/who-am-i-panel').then((m) => m.PhaseCharacterAssign))
export const WhoAmIMainScreen = dynamic(() => import('@/components/game/who-am-i-panel').then((m) => m.WhoAmIMainScreen))
export const WhoAmIRevealView = dynamic(() => import('@/components/game/who-am-i-panel').then((m) => m.WhoAmIRevealView))

const LOAD: Record<string, () => Promise<unknown>> = {
  'amigo-da-onca': () => import('@/components/game/modes/amigo-da-onca/screens'),
  'pistas': () => import('@/components/game/modes/pistas/screens'),
  'conversa-fiada': () => import('@/components/game/modes/conversa-fiada/screens'),
  'na-medida': () => import('@/components/game/modes/na-medida/screens'),
  stop: () => import('@/components/game/modes/stop/screens'),
  'quem-da-menos': () => import('@/components/game/modes/quem-da-menos/screens'),
  'ranking-maluco': () => import('@/components/game/modes/ranking-maluco/screens'),
  'top10-duvido': () => import('@/components/game/modes/top10-duvido/screens'),
  'who-knows-you': () => import('@/components/game/modes/who-knows-you/screens'),
  'quem-sabe-mais': () => import('@/components/game/modes/quem-sabe-mais/screens'),
  'word-hint': () => import('@/components/game/shared/screens'),
  'hidden-name': () => import('@/components/game/shared/screens'),
  'who-am-i': () => import('@/components/game/who-am-i-panel'),
}

/** Traz as telas do jogo antes da hora: ninguém espera download no meio da partida. */
export function preloadMode(modeId: string) {
  LOAD[modeId]?.().catch(() => { /* sem internet agora: baixa quando a tela pedir */ })
}
