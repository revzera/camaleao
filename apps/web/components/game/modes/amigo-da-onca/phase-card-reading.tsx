'use client'

import { useEffect, useState } from 'react'
import { ActionBar } from '@/components/ui/action-bar'
import { Avatar } from '@/components/ui/avatar'
import type { OncaState, Player } from '@/components/game/game-types'
import { OncaCardFace, OncaScoreboard } from './parts'

type Card = { text: string; theme: string }

/** A carta sai primeiro só pra quem lê. Ela NÃO vem no estado da partida, que
 *  todo mundo recebe: o leitor busca a dele numa rota própria. */
export function PhaseCardReading({
  gameId, onca, players, currentPlayerId, isHost, loading, onRelease,
}: {
  gameId: string
  onca: OncaState
  players: Player[]
  currentPlayerId: string
  isHost: boolean
  loading: boolean
  onRelease: () => void
}) {
  const iRead = onca.readerId === currentPlayerId
  const reader = players.find((p) => p.id === onca.readerId)
  const [fetched, setFetched] = useState<{ round: number; card: Card } | null>(null)
  const card = fetched?.round === onca.roundNumber ? fetched.card : null

  useEffect(() => {
    if (!iRead || card) return
    let cancelled = false
    let timer: ReturnType<typeof setTimeout>
    const round = onca.roundNumber
    async function load() {
      const res = await fetch(`/api/games/${gameId}/card-vote`).catch(() => null)
      const data = res?.ok ? await res.json().catch(() => null) : null
      if (cancelled) return
      if (data?.card) setFetched({ round, card: data.card })
      else timer = setTimeout(load, 1500)
    }
    load()
    return () => { cancelled = true; clearTimeout(timer) }
  }, [iRead, card, gameId, onca.roundNumber])

  return (
    <>
      <p className="onca-eyebrow">Carta {onca.roundNumber}</p>
      {iRead ? (
        card
          ? <div className="onca-deal"><div className="onca-sway"><OncaCardFace {...card} /></div></div>
          : <p className="onca-note" role="status">Pegando a carta...</p>
      ) : (
        <div className="onca-back">
          {reader && <Avatar nick={reader.nick} color={reader.color} size={84} tilt={-4} />}
          <p className="onca-title">{reader?.nick ?? 'Alguém'} vai ler a carta</p>
          <p className="onca-note">Preste atenção: a votação abre logo depois.</p>
        </div>
      )}
      <OncaScoreboard onca={onca} players={players} />
      <ActionBar>
        {iRead ? (
          <button type="button" className="cml-btn cml-btn--accent cml-btn--big" onClick={onRelease} disabled={loading || !card}>
            Já li, abrir votação
          </button>
        ) : isHost ? (
          <button type="button" className="cml-btn cml-btn--outline cml-btn--big" onClick={onRelease} disabled={loading}>
            Abrir sem esperar {reader?.nick ?? 'quem lê'}
          </button>
        ) : (
          <p className="cml-bar-note">Só {reader?.nick ?? 'quem lê'} está vendo a carta</p>
        )}
      </ActionBar>
    </>
  )
}
