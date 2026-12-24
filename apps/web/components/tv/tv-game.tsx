'use client'

import type { ReactNode } from 'react'
import { Heart, Smartphone } from 'lucide-react'
import type { GameState } from '@/components/game/game-types'
import { phaseLabel } from '@/components/game/phase-copy'
import { modesMeta } from '@/lib/game/modes/meta'
import { TvCrowd } from './tv-person'

function roundOf(game: GameState): string | null {
  const of = (n: number, total?: number | null) => (total ? `Rodada ${Math.min(n, total)} de ${total}` : `Rodada ${n}`)
  if (game.modeId === 'quem-sabe-mais' && typeof game.qsmCurrentRoundIndex === 'number') return of(game.qsmCurrentRoundIndex + 1, game.qsmRoundCount)
  if (game.modeId === 'who-knows-you' && game.currentRound) return of(game.currentRound, game.roundCount)
  if (game.phase === 'clueGiving' && typeof game.clueRound === 'number') return of(game.clueRound + 1)
  return null
}

/** Pontos de cada pessoa. Durante a revelação ficam de fora: já viriam com o
 *  resultado que os celulares ainda estão abrindo. */
function scoreOf(game: GameState): ((id: string) => ReactNode) | null {
  if (game.phase === 'roundReveal') return null
  if (game.modeId === 'quem-sabe-mais' && game.qsmPlayerCoins) return (id) => game.qsmPlayerCoins?.[id] ?? 0
  const lives = game.modeId === 'top10-duvido' && game.livesByPlayer
  if (lives) return function Lives(id) { return <><Heart size={20} fill="currentColor" aria-label="vidas" /> {lives[id] ?? 0}</> }
  return null
}

/** Modo ainda sem cena própria: a TV acompanha e o jogo acontece nos celulares. */
export function TvPlainGame({ game }: { game: GameState }) {
  const mode = modesMeta.find((m) => m.id === game.modeId)
  const round = roundOf(game)
  const score = scoreOf(game)
  const teams = game.phase !== 'roundReveal' && game.teamScores ? Object.entries(game.teamScores) : []
  return (
    <>
      <header className="tv-top">
        <p>{phaseLabel(game.phase, game.modeId)}{round && ` · ${round}`}</p>
        <h1>{mode?.name}</h1>
      </header>
      <p className="tv-look"><Smartphone size={64} strokeWidth={2.2} aria-hidden /> Olhem pro celular</p>
      {teams.length > 0 && (
        <ul className="tv-teams">
          {teams.map(([id, points]) => <li key={id}>{game.teamNames?.[id] ?? 'Time'} <b>{points}</b></li>)}
        </ul>
      )}
      <div className="tv-bottom">
        <TvCrowd
          people={game.players} width={1184} height={teams.length ? 200 : 290} max={150}
          badge={score ? (p) => <span className="tv-score">{score(p.id)}</span> : undefined}
        />
      </div>
    </>
  )
}
