'use client'

import { useEffect } from 'react'
import { RotateCcw } from 'lucide-react'
import confetti from 'canvas-confetti'
import { ReplayBar } from '@/components/ui/action-bar'
import { Avatar } from '@/components/ui/avatar'
import { top10Reason } from '@/lib/game/modes/top10-reason'
import { WinnerHero } from '@/components/table/winner-hero'
import type { GameState, Player } from '@/components/game/game-types'

export function Top10RevealView({
  result,
  players,
  isHost,
  onReset,
  loading,
  hostNick,
}: {
  result: NonNullable<GameState['result']>
  players: Player[]
  isHost: boolean
  onReset: () => void
  loading: boolean
  hostNick?: string
}) {
  const winners = players.filter((p) => result.winnerPlayerIds?.includes(p.id))
  const names = new Intl.ListFormat('pt-BR').format(winners.map((w) => w.nick))
  const reveal = result.top10Reveal

  useEffect(() => {
    confetti({
      disableForReducedMotion: true,
      particleCount: 90, spread: 65, origin: { y: 0.55 },
      colors: ['#1E8F76', '#F4B53F', '#FFFFFF', '#3A47A6'],
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="phase phase--center">
      <WinnerHero winners={winners} title={winners.length === 0 ? 'Empate!' : `${names} ${winners.length > 1 ? 'venceram' : 'venceu'}!`}>
        <p className="phase-lead">{top10Reason(result.reason, winners)}</p>
      </WinnerHero>

      {/* A lista em ordem, do 1º ao 10º; o que alguém acertou fica aceso. */}
      {reveal && (
        <section>
          <h3 className="cml-label">A lista era: {reveal.title}</h3>
          <ol className="ranks">
            {[...reveal.targets].sort((a, b) => a.rank - b.rank).map((t) => {
              const foundBy = reveal.log.find((a) => a.matchedItem === t.id && a.valid)
              const foundNick = foundBy ? players.find((p) => p.id === foundBy.playerId)?.nick : null
              return (
                <li key={t.id} className={foundNick ? 'is-found' : undefined}>
                  <b>{t.rank}</b>
                  <span><strong>{t.names[0]}</strong>{foundNick && <small>— {foundNick}</small>}</span>
                  {t.value && <em>{t.value}</em>}
                </li>
              )
            })}
          </ol>
          {reveal.valueLabel && <p className="phase-note">Valor: {reveal.valueLabel}</p>}
          {!!reveal.finishedTitles?.length && <p className="phase-note">Completas antes desta: {reveal.finishedTitles.join('; ')}</p>}
        </section>
      )}

      {reveal && reveal.log.length > 0 && (
        <section>
          <h3 className="cml-label">Quem disse o quê</h3>
          <ul className="tally">
            {reveal.log.map((a) => {
              const p = players.find((x) => x.id === a.playerId)
              const challenger = a.challengedBy ? players.find((x) => x.id === a.challengedBy)?.nick : null
              return (
                <li key={`${a.playerId}-${a.order}`}>
                  {p && <Avatar nick={p.nick} color={p.color} size={40} shadow={false} />}
                  <span className="tally-name">
                    <strong className={a.valid ? undefined : 'is-struck'}>{a.text}</strong>
                    <small>{p?.nick ?? a.nick}</small>
                    {challenger && <small className="tally-extra">duvidado por {challenger}</small>}
                  </span>
                  <b className="clue-tag">{a.valid ? 'verdade' : 'blefe'}</b>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      <ReplayBar isHost={isHost} hostNick={hostNick} onReset={onReset} loading={loading}>
        <RotateCcw size={19} /> Jogar de novo
      </ReplayBar>
    </div>
  )
}
