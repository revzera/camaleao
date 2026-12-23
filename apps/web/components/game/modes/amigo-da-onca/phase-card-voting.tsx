'use client'

import { useEffect, useState } from 'react'
import { ActionBar } from '@/components/ui/action-bar'
import { Avatar } from '@/components/ui/avatar'
import { VoteOption } from '@/components/ui/vote-option'
import type { OncaState, Player } from '@/components/game/game-types'
import type { GameSound } from '@/lib/hooks/use-game-sounds'
import { OncaCardBack, OncaCardDeal, OncaCardFace } from './parts'

function useSecondsLeft(expiresAt: number | null): number | null {
  const [left, setLeft] = useState<number | null>(null)
  useEffect(() => {
    if (!expiresAt) return
    const tick = () => setLeft(Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000)))
    const first = setTimeout(tick, 0)
    const id = setInterval(tick, 250)
    return () => { clearTimeout(first); clearInterval(id) }
  }, [expiresAt])
  return expiresAt ? left : null
}

export function PhaseCardVoting({
  gameId, onca, players, expiresAt, currentPlayerId, isHost, loading, onVote, onClose, onSound,
}: {
  gameId: string
  onca: OncaState
  players: Player[]
  expiresAt: number | null
  currentPlayerId: string
  isHost: boolean
  loading: boolean
  onVote: (targetId: string, ballot: string) => Promise<boolean>
  onClose: () => void
  onSound: (sound: GameSound) => void
}) {
  const [vote, setVote] = useState<string | null>(null)
  const seconds = useSecondsLeft(expiresAt)
  // O componente remonta a cada votação (key no ballot).
  const isRevote = !!onca.revoteCandidates
  useEffect(() => { onSound(isRevote ? 'revota' : 'carta') }, [isRevote, onSound])
  useEffect(() => { if (isRevote && seconds && seconds < 10) onSound('tique') }, [isRevote, seconds, onSound])

  const voted = onca.votedPlayerIds.includes(currentPlayerId)
  const iRead = onca.readerId === currentPlayerId
  const reader = players.find((p) => p.id === onca.readerId)
  const [readerCard, setReaderCard] = useState<OncaState['card']>(null)
  const card = onca.card ?? (iRead ? readerCard : null)

  // Duas coisas não vêm no estado que a sala toda recebe: a carta, quando só o
  // leitor a vê, e o próprio voto, pra quem recarregou a página. O servidor é
  // quem diz se o voto ainda vale (o alvo pode ter saído da sala).
  const needsCard = iRead && !card
  useEffect(() => {
    if (!voted && !needsCard) return
    let cancelled = false
    let timer: ReturnType<typeof setTimeout>
    async function load() {
      const res = await fetch(`/api/games/${gameId}/card-vote`).catch(() => null)
      const data = res?.ok ? await res.json().catch(() => null) : null
      if (cancelled) return
      if (data?.vote) setVote((v) => v ?? data.vote)
      if (data?.card) setReaderCard(data.card)
      else if (needsCard) timer = setTimeout(load, 1500)
    }
    load()
    return () => { cancelled = true; clearTimeout(timer) }
  }, [gameId, voted, needsCard])


  const options = onca.revoteCandidates ?? onca.activePlayerIds
  const canVote = onca.activePlayerIds.includes(currentPlayerId)
  const total = onca.activePlayerIds.length
  const count = onca.votedPlayerIds.length
  const target = vote && options.includes(vote) ? vote : null

  async function choose(id: string) {
    if (id === target) return
    const previous = vote
    setVote(id)
    if (!(await onVote(id, onca.ballot))) setVote(previous)
  }

  return (
    <>
      {onca.revoteCandidates ? (
        <div className="onca-revote cml-fill-marigold" role="status">
          <strong>Empatou! Revota relâmpago</strong>
          <span className="onca-revote-clock">{seconds ?? 10}s</span>
        </div>
      ) : (
        <p className="onca-eyebrow">Carta {onca.roundNumber}</p>
      )}

      {card ? (
        isRevote
          ? <OncaCardFace {...card} number={onca.roundNumber} />
          : <OncaCardDeal {...card} number={onca.roundNumber} />
      ) : iRead ? (
        <p className="onca-note" role="status">Pegando a carta...</p>
      ) : (
        <div className="onca-back">
          <OncaCardBack />
          {reader && <Avatar nick={reader.nick} color={reader.color} size={52} shadow={false} />}
          <p>{reader?.nick ?? 'O host'} lê a carta em voz alta</p>
        </div>
      )}
      {iRead && <p className="onca-note">Leia em voz alta: só você vê a carta.</p>}

      <div className="onca-grid">
        {options.map((id, i) => {
          const p = players.find((x) => x.id === id)
          if (!p) return null
          return (
            <VoteOption
              key={id}
              nick={id === currentPlayerId ? `${p.nick} (você)` : p.nick}
              color={p.color}
              selected={target === id}
              dimmed={!!target && target !== id}
              onSelect={() => choose(id)}
              tilt={i % 2 ? 4 : -4}
              // Sem travar durante o envio: trocar de voto faz parte do jogo, e
              // na revota são só 10 segundos.
              disabled={!canVote}
            />
          )
        })}
      </div>

      <ActionBar>
        <p className="cml-bar-note" role="status">
          {count} de {total} votaram{target ? '. Dá pra trocar até fechar.' : ''}
        </p>
        {isHost && !onca.revoteCandidates && count > 0 && (
          <button type="button" className="cml-btn cml-btn--outline cml-btn--big" onClick={onClose} disabled={loading}>
            Fechar sem esperar os outros
          </button>
        )}
      </ActionBar>
    </>
  )
}
