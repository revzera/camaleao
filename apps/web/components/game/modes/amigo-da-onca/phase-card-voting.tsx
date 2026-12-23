'use client'

import { useEffect, useState } from 'react'
import { Check, Volume2 } from 'lucide-react'
import { ActionBar } from '@/components/ui/action-bar'
import { TableRing } from '@/components/table/table-ring'
import { TimeBar } from '@/components/game/shared/answer-countdown-bar'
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
    <div className="phase phase--fill">
      {isRevote ? (
        <TimeBar pct={(seconds ?? 10) * 10} urgent>Empatou! Revota relâmpago: {seconds ?? 10}s</TimeBar>
      ) : (
        <p className="phase-round">Carta {onca.roundNumber}</p>
      )}
      {card ? (
        <h2 className="phase-question">{card.text}</h2>
      ) : (
        <h2 className="phase-question" role={iRead ? 'status' : undefined}>
          {iRead ? 'Pegando a carta...' : `${reader?.nick ?? 'O host'} lê a carta em voz alta`}
        </h2>
      )}
      {iRead && <p className="phase-note">Leia em voz alta: só você vê a carta.</p>}

      <TableRing
        people={players.filter((p) => onca.activePlayerIds.includes(p.id))}
        meId={currentPlayerId}
        // Trocar de voto faz parte do jogo, e na revota são só 10 segundos:
        // nada trava durante o envio.
        canPick={(p) => canVote && options.includes(p.id)}
        onSeat={(p) => choose(p.id)}
        faded={(p) => !options.includes(p.id)}
        lit={(p) => p.id === target}
        badge={(p) => onca.votedPlayerIds.includes(p.id) ? (
          <span className="seat-check" title="Já votou"><Check size={15} strokeWidth={4} /></span>
        ) : p.id === onca.readerId ? (
          <span className="seat-check" title="Lê a carta"><Volume2 size={15} strokeWidth={3} /></span>
        ) : null}
        toss={{ givenTo: target, disabled: !canVote, onAim: () => { try { navigator.vibrate?.(12) } catch { /* sem suporte */ } } }}
      >
        {card
          ? <OncaCardFace theme={card.theme} number={onca.roundNumber} className="toss-card" />
          : <OncaCardBack className="toss-card" />}
      </TableRing>
      {card && !isRevote && <OncaCardDeal {...card} number={onca.roundNumber} />}

      <p className="phase-status" role="status">
        <span>{count} de {total} votaram</span>
        <small>{target ? 'Dá pra trocar até fechar.' : canVote ? 'Jogue a carta em quem merece.' : 'Você está só assistindo.'}</small>
      </p>
      {isHost && !isRevote && count > 0 && (
        <ActionBar>
          <button type="button" className="cml-btn cml-btn--ghost cml-btn--big" onClick={onClose} disabled={loading}>
            Fechar sem esperar os outros
          </button>
        </ActionBar>
      )}
    </div>
  )
}
