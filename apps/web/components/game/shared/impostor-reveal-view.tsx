'use client'

import { useEffect, useState, type ComponentProps } from 'react'
import { RotateCcw } from 'lucide-react'
import confetti from 'canvas-confetti'
import { ReplayBar } from '@/components/ui/action-bar'
import { GameCard } from '@/components/table/game-card'
import { CardText } from '@/components/table/card-text'
import { Avatar } from '@/components/ui/avatar'
import type { GameState, Player, Clue } from '@/components/game/game-types'
import { PhoneUnmask, phoneBeats } from '@/components/game/shared/unmask'
import type { GameSound } from '@/lib/hooks/use-game-sounds'
import { ClueList } from '@/components/game/shared/clue-turn-ui'

/** Sem TV, o celular conta quem era antes de mostrar o resultado. */
export function ImpostorRevealView({ fresh = false, guesserId = null, currentPlayerId, onSound, ...rest }: ComponentProps<typeof Result> & {
  /** A pessoa viu a votação acabar. Quem abriu a tela depois vai direto pro resultado. */
  fresh?: boolean
  guesserId?: string | null
  currentPlayerId?: string
  onSound?: (sound: GameSound) => void
}) {
  const { result, players, modeId, settled } = rest
  const [beats] = useState(() => (fresh && !settled ? phoneBeats({ result, guesserId }) : []))
  const [told, setTold] = useState(beats.length === 0)
  useEffect(() => { if (told && fresh && !settled) onSound?.('fim') }, [told, fresh, settled, onSound])
  if (told) return <Result {...rest} />
  return (
    <PhoneUnmask
      modeId={modeId} beats={beats}
      suspect={players.find((p) => p.id === result.eliminatedId)}
      impostors={players.filter((p) => result.impostorIds.includes(p.id))}
      otherName={modeId === 'hidden-name' ? String(result.revealSecrets?.impostor?.name ?? '') : undefined}
      mine={result.eliminatedId === currentPlayerId}
      onSound={onSound} onDone={() => setTold(true)}
    />
  )
}

function Result({
  result,
  players,
  clues,
  modeId,
  turnOrder,
  clueRoundQuestions,
  isHost,
  onReset,
  loading,
  hostNick,
  settled = false,
}: {
  result: NonNullable<GameState['result']>
  players: Player[]
  clues: Clue[]
  modeId: string
  turnOrder: string[]
  clueRoundQuestions: string[] | null
  isHost: boolean
  onReset: () => void
  loading: boolean
  hostNick?: string
  /** A TV já fez a festa. */
  settled?: boolean
}) {
  const civ = result.winner === 'civilian'
  // Partida anulada: o impostor saiu ou sobrou pouca gente.
  const voided = result.winner === 'none'
  const impostorPlayer = result.impostorIds.length > 0
    ? players.find((p) => p.id === result.impostorIds[0])
    : null
  const impostorNicks = result.impostorIds
    .map((id) => players.find((p) => p.id === id)?.nick ?? id)
    .join(', ')

  const civilianSecret = result.revealSecrets?.civilian as Record<string, unknown> | undefined
  const impostorSecret = result.revealSecrets?.impostor as Record<string, unknown> | undefined

  // Agrupa por quem recebeu voto — cada "alvo" vira um card com quem votou
  // nele. Mais visual que um log linha-a-linha, e deixa claro de cara quem
  // quase foi pego (ou passou batido).
  const votersByTarget = new Map<string, Player[]>()
  for (const v of result.voteLog ?? []) {
    const voter = players.find((p) => p.id === v.voterId)
    if (!voter) continue
    const list = votersByTarget.get(v.targetId) ?? []
    list.push(voter)
    votersByTarget.set(v.targetId, list)
  }
  const voteRows = [...votersByTarget.entries()]
    .map(([targetId, voters]) => ({ target: players.find((p) => p.id === targetId), voters }))
    .filter((r): r is { target: Player; voters: Player[] } => !!r.target)
    .sort((a, b) => b.voters.length - a.voters.length)

  // Confetti on reveal
  useEffect(() => {
    const burst = (opts: Parameters<typeof confetti>[0]) =>
      confetti({ disableForReducedMotion: true, ...opts })

    if (voided || settled) return
    if (civ) {
      burst({ particleCount: 90, spread: 65, origin: { y: 0.55 }, colors: ['#1E8F76', '#F4B53F', '#FFFFFF', '#3A47A6'] })
      setTimeout(() => {
        burst({ particleCount: 45, angle: 60,  spread: 52, origin: { x: 0 }, colors: ['#1E8F76', '#F4B53F'] })
        burst({ particleCount: 45, angle: 120, spread: 52, origin: { x: 1 }, colors: ['#1E8F76', '#F4B53F'] })
      }, 280)
    } else {
      burst({ particleCount: 60, spread: 55, origin: { y: 0.55 }, colors: ['#E14B33', '#7A4FB5', '#C0418A', '#141414'] })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const secrets = modeId === 'word-hint'
    ? [['Palavra', civilianSecret?.word], ['Dica do impostor', impostorSecret?.hint]] as const
    : [['Todo mundo tinha', civilianSecret?.name], ['Impostor tinha', impostorSecret?.name]] as const

  return (
    <div className="phase phase--center">
      <div>
        <h1 className="phase-title phase-title--big">
          {voided ? 'Partida anulada' : civ ? 'Civis venceram!' : 'Impostor venceu!'}
        </h1>
        <p className="phase-lead">{result.reason}</p>
      </div>

      <div className="culprit">
        {impostorPlayer && (
          <span className="culprit-face">
            <Avatar nick={impostorPlayer.nick} color={impostorPlayer.color} size={164} />
            <GameCard art dark modeId={modeId} className="culprit-card">Impostor</GameCard>
          </span>
        )}
        <p><small>O impostor era</small><strong>{voided && !impostorPlayer ? 'Quem saiu da sala' : impostorNicks}</strong></p>
      </div>

      {civilianSecret && (
        <div className="secrets">
          {secrets.map(([label, value], i) => value ? (
            <GameCard key={label} modeId={modeId} dark={i === 1} label={label} style={{ animationDelay: `${0.5 + i * 0.35}s` }}>
              <CardText>{String(value)}</CardText>
            </GameCard>
          ) : null)}
        </div>
      )}
      {modeId === 'hidden-name' && !!civilianSecret?.theme && <p className="phase-lead">Tema: {String(civilianSecret.theme)}</p>}

      {voteRows.length > 0 && (
        <section>
          <h3 className="cml-label">Como foi a votação</h3>
          <ul className="tally">
            {voteRows.map(({ target, voters }) => (
              <li key={target.id} className={result.impostorIds.includes(target.id) ? 'is-culprit' : undefined}>
                <Avatar nick={target.nick} color={target.color} size={54} shadow={false} />
                <span className="tally-name">
                  <strong>{target.nick}</strong>
                  <small>levou {voters.length} {voters.length === 1 ? 'voto' : 'votos'}</small>
                </span>
                <span className="tally-voters">
                  {voters.map((v) => <span key={v.id} title={v.nick}><Avatar nick={v.nick} color={v.color} size={34} shadow={false} disc /></span>)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <ClueList
        clues={clues}
        players={players}
        questions={modeId === 'word-hint' ? clueRoundQuestions : null}
        uniquePlayerCount={new Set(turnOrder).size || players.length}
      />

      <ReplayBar isHost={isHost} hostNick={hostNick} onReset={onReset} loading={loading}>
        <RotateCcw size={19} /> Jogar de novo
      </ReplayBar>
    </div>
  )
}
