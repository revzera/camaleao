'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, Pencil } from 'lucide-react'
import { ActionBar } from '@/components/ui/action-bar'
import { closeLabel, HostConfirm } from '@/components/ui/host-confirm'
import { TableRing } from '@/components/table/table-ring'
import { GameCardBack } from '@/components/table/game-card'
import { AnswerCountdownBar } from '@/components/game/shared/answer-countdown-bar'
import { LookAtTv } from '@/components/game/tv-watch'
import type { GameState } from '@/components/game/game-types'
import type { FiadaState } from '@/lib/game/modes/conversa-fiada'
import { MAX_TEXT, fitDraft } from '@/lib/game/modes/conversa-fiada-rules'
import { useSecondsLeft } from '@/lib/hooks/use-seconds-left'
import { FiadaWord, type SendFiada } from './parts'
import { useMyFiada } from './use-my-fiada'

const HINTS: Record<FiadaState['kind'], string> = {
  substantivo: 'Uma coisa, um lugar, um tipo de gente...',
  adjetivo: 'Um jeito de ser: “Que não para quieto”...',
  verbo: 'Uma ação: “Andar de costas”...',
}
/** Quanto antes do fim o rascunho vai sozinho. */
const LAST_CALL_SEC = 2

export function PhaseFiadaWrite({ gameId, game, fiada, currentPlayerId, isHost, loading, onMove, onTv }: {
  gameId: string
  game: GameState
  fiada: FiadaState
  currentPlayerId: string
  isHost: boolean
  loading: boolean
  onMove: SendFiada
  onTv: boolean
}) {
  const sent = fiada.doneIds.includes(currentPlayerId)
  const saved = useMyFiada(gameId, String(sent))
  const [draft, setDraft] = useState('')
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState<string | null>(null)
  const mine = text ?? saved?.text ?? null
  const playing = fiada.activePlayerIds.includes(currentPlayerId)
  const writing = playing && (editing || !sent)
  const ready = /[\p{L}\p{N}]/u.test(draft)

  async function send() {
    if (!ready) return
    if (await onMove({ move: 'write', moment: fiada.moment, text: draft })) { setText(draft.trim()); setEditing(false) }
  }

  // O tempo acabando com texto na tela: manda o que tem, em vez de perder.
  const seconds = useSecondsLeft(game.turnExpiresAt)
  const lastCall = writing && ready && !loading && seconds !== null && seconds > 0 && seconds <= LAST_CALL_SEC
  const sendRef = useRef(send)
  useEffect(() => { sendRef.current = send })
  useEffect(() => { if (lastCall) sendRef.current() }, [lastCall])

  const countdown = !!game.turnExpiresAt && !!game.answerTimeSec && (
    <AnswerCountdownBar key={game.turnExpiresAt} expiresAt={game.turnExpiresAt} totalSec={game.answerTimeSec} />
  )
  const missing = fiada.expectedIds.length - fiada.doneIds.length
  const status = `${fiada.doneIds.length} de ${fiada.expectedIds.length} escreveram`
  // Só depois da dele: antes disso o botão compete com o de mandar.
  const close = isHost && (sent || !playing) && missing > 0 && (
    <HostConfirm key={fiada.moment} label={closeLabel(missing)} confirm="Fechar" loading={loading} onConfirm={() => onMove({ move: 'close', moment: fiada.moment })} />
  )

  if (writing) {
    return (
      <div className="phase phase--fill">
        <p className="phase-round">Palavra {fiada.roundNumber} de {fiada.roundCount}</p>
        <FiadaWord word={fiada.word} kind={fiada.kind} />
        {countdown}
        <form className="fia-form" onSubmit={(e) => { e.preventDefault(); send() }}>
          <textarea
            className="cml-input" rows={3} value={draft} placeholder={HINTS[fiada.kind]}
            aria-label={`Sua definição de ${fiada.word}`} enterKeyHint="send" autoComplete="off"
            onChange={(e) => setDraft(fitDraft(draft, e.target.value.replace(/\n/g, ' ')))}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); if (!loading) send() } }}
          />
          <small aria-hidden className={draft.length >= MAX_TEXT ? 'is-full' : undefined}>{draft.length}/{MAX_TEXT}</small>
          <button type="submit" className="cml-btn cml-btn--accent cml-btn--big" disabled={!ready || loading}>Mandar definição</button>
        </form>
        <p className="phase-note">Escreva como um dicionário, curto e sério. Se souber a certa, escreva ela.</p>
        <p className="phase-status" role="status">{status}</p>
      </div>
    )
  }

  return (
    <div className="phase phase--fill">
      <FiadaWord word={fiada.word} kind={fiada.kind} small />
      {playing && mine && (
        <div className="fia-mine">
          <p><small>Sua definição</small>{mine}</p>
          <button type="button" className="cml-btn cml-btn--ghost" onClick={() => { setDraft(mine); setEditing(true) }}><Pencil size={17} /> Mudar</button>
        </div>
      )}
      {countdown}
      {onTv ? <LookAtTv>Esperando o resto escrever.</LookAtTv> : (
        <TableRing
          people={game.players.filter((p) => fiada.activePlayerIds.includes(p.id))}
          meId={currentPlayerId}
          faded={(p) => !fiada.doneIds.includes(p.id)}
          badge={(p) => (fiada.doneIds.includes(p.id) ? <span className="seat-check" title="Já escreveu"><Check size={15} strokeWidth={4} /></span> : null)}
        >
          <GameCardBack modeId="conversa-fiada" className="toss-card" />
        </TableRing>
      )}
      <p className="phase-status" role="status">{status}{!playing && <small>Você está só assistindo.</small>}</p>
      {close && <ActionBar>{close}</ActionBar>}
    </div>
  )
}
