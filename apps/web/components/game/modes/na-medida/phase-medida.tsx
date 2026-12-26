'use client'

import { useState, type ReactNode } from 'react'
import { Check, EyeOff, Pencil, RefreshCw } from 'lucide-react'
import { ActionBar } from '@/components/ui/action-bar'
import { Avatar } from '@/components/ui/avatar'
import { LookAtTv, TvHold } from '@/components/game/tv-watch'
import { medidaRoundMs } from '@/components/tv/na-medida-timing'
import type { Player } from '@/components/game/game-types'
import type { MedidaPrivate, MedidaState } from '@/lib/game/modes/na-medida'
import { CLUE_MAX } from '@/lib/game/modes/na-medida-rules'
import type { GameSound } from '@/lib/hooks/use-game-sounds'
import { Dial, DialSlider, Opposites, SpinDial } from './dial'
import { MedidaRoundReveal } from './round-reveal'
import { useMyMedida } from './use-my-medida'

type Move = { move: 'swap' | 'close' | 'skip' | 'next' } | { move: 'clue'; text: string } | { move: 'place'; value: number }
type Ruler = { left: string; right: string; clue: string }
export type SendMedida = (move: Move) => Promise<boolean>

interface Shared {
  medida: MedidaState
  players: Player[]
  meId: string
  isHost: boolean
  loading: boolean
  send: SendMedida
  onTv: boolean
}

/** Todas as fases do Na Medida antes do resultado final. */
export function PhaseMedida({ gameId, phase, medida, players, currentPlayerId, isHost, loading, onMove, onSound, preview, onTv = false }: {
  gameId: string
  phase: string
  medida: MedidaState
  players: Player[]
  currentPlayerId: string
  isHost: boolean
  loading: boolean
  onMove: (move: Move & { moment: string }) => Promise<boolean>
  onSound: (sound: GameSound) => void
  preview?: MedidaPrivate
  /** O mostrador grande está na TV: aqui fica só o que a pessoa faz. */
  onTv?: boolean
}) {
  const mine = useMyMedida(gameId, medida.moment, phase, preview)
  // O momento vai junto: um toque atrasado não vale na rodada seguinte.
  const shared: Shared = { medida, players, meId: currentPlayerId, isHost, loading, onTv, send: (move) => onMove({ ...move, moment: medida.moment }) }
  const isMedidor = medida.medidorId === currentPlayerId

  if (phase === 'roundReveal' && medida.lastRound) {
    return (
      <TvHold key={medida.round} on={onTv} ms={medidaRoundMs(Object.keys(medida.lastRound.guesses).length)}>
        <MedidaRoundReveal {...shared} round={medida.lastRound} settled={onTv} onSound={onSound} />
      </TvHold>
    )
  }
  if (phase === 'medidaGuess' && medida.ruler) {
    const ruler = { ...medida.ruler, clue: medida.ruler.clue ?? '' }
    if (isMedidor) return <Watching {...shared} ruler={ruler} secret={mine?.secret ?? null} />
    if (!medida.activePlayerIds.includes(currentPlayerId)) return <Watching {...shared} ruler={ruler} secret={null} />
    // Remonta quando chega onde a pessoa já tinha marcado (ela pode ter recarregado a página).
    return <Guess key={`${medida.moment}:${mine ? 1 : 0}`} {...shared} loading={loading || !mine} ruler={ruler} confirmed={mine?.guess ?? null} />
  }
  if (phase === 'medidaClue') return isMedidor ? <WriteClue {...shared} secret={mine?.secret ?? null} /> : <WaitClue key={medida.round} {...shared} />
  return null
}

const nickOf = (players: Player[], id: string) => players.find((p) => p.id === id)?.nick ?? 'Quem saiu'

function RoundLine({ medida }: { medida: MedidaState }) {
  return <p className="phase-round">Rodada {medida.round} de {medida.totalRounds}</p>
}

/** O Medidor vê o ponto e escreve o exemplo. */
function WriteClue({ medida, secret, loading, send }: Shared & { secret: MedidaPrivate['secret'] }) {
  const [text, setText] = useState('')
  const situation = medida.style === 'situacao'
  const ready = text.trim().length > 0 && !loading && !!secret
  return (
    <form className="phase phase--fill med-phase" onSubmit={(e) => { e.preventDefault(); if (ready) send({ move: 'clue', text: text.trim() }) }}>
      <p className="med-secret"><EyeOff size={24} strokeWidth={2.6} aria-hidden /> Só você vê o ponto</p>
      <h2 className="phase-title med-title">{situation ? 'Que situação cabe aqui?' : 'O que cabe bem aqui?'}</h2>
      {secret ? (
        <>
          <SpinDial key={medida.moment} target={secret.target} className="med-dial--numbers" />
          <Opposites left={secret.left} right={secret.right} />
          <p className="sr-only">O ponto secreto está em {secret.target}, de 0 em {secret.left} a 100 em {secret.right}.</p>
        </>
      ) : <Dial target={null} lid="closed" />}
      <input
        className="cml-input med-input" value={text} maxLength={CLUE_MAX} onChange={(e) => setText(e.target.value)}
        aria-label={situation ? 'Sua situação' : 'Seu exemplo'} placeholder={situation ? 'Ex.: comer pizza de ontem' : 'Escreva um exemplo'} autoComplete="off" enterKeyHint="send"
      />
      {secret?.idea && <p className="med-idea">Travou? Pense em: {secret.idea}</p>}
      <p className="phase-note">Rodada {medida.round} de {medida.totalRounds}. Não vale dizer número.</p>
      <ActionBar>
        <div className="med-actions">
          {secret?.canSwap && (
            <button type="button" className="cml-btn cml-btn--ghost cml-btn--big" disabled={loading} onClick={() => send({ move: 'swap' })}>
              <RefreshCw size={19} strokeWidth={2.6} /> Girar de novo
            </button>
          )}
          <button type="submit" className="cml-btn cml-btn--gold cml-btn--big" disabled={!ready}>Mandar</button>
        </div>
      </ActionBar>
    </form>
  )
}

function WaitClue({ medida, players, isHost, loading, send, onTv }: Shared) {
  const [sure, setSure] = useState(false)
  const medidor = players.find((p) => p.id === medida.medidorId)
  const nick = medidor?.nick ?? 'O Medidor'
  return (
    <div className="phase phase--fill med-phase">
      {onTv ? <LookAtTv>{nick} está pensando {medida.style === 'situacao' ? 'numa situação' : 'num exemplo'}.</LookAtTv> : (
        <>
          <RoundLine medida={medida} />
          {medida.skipped && <p className="med-notice">{medida.skipped === 'saiu' ? 'O Medidor saiu. Aquela rodada não valeu.' : 'A vez passou. Aquela rodada não valeu.'}</p>}
          <div className="med-wait" role="status">
            {medidor && <span className="med-wait-face"><Avatar nick={medidor.nick} color={medidor.color} size={128} disc /><Pencil size={30} strokeWidth={2.6} aria-hidden /></span>}
            <h2 className="phase-title">{nick} é o Medidor</h2>
            <p className="phase-lead">{medida.style === 'situacao' ? 'Está pensando numa situação do nível do ponto secreto. Vai de' : 'Está pensando num exemplo que caiba no ponto secreto entre'}</p>
            {medida.ruler && <Opposites left={medida.ruler.left} right={medida.ruler.right} />}
          </div>
        </>
      )}
      <ActionBar>
        {!isHost ? <p className="cml-bar-note">Daqui a pouco é com você</p>
          : sure ? (
            <div className="med-actions">
              <button type="button" className="cml-btn cml-btn--ghost cml-btn--big" onClick={() => setSure(false)}>Esperar</button>
              <button type="button" className="cml-btn cml-btn--accent cml-btn--big" disabled={loading} onClick={() => send({ move: 'skip' })}>Passar mesmo</button>
            </div>
          ) : <button type="button" className="cml-btn cml-btn--ghost cml-btn--big" onClick={() => setSure(true)}>Demorou? Passar a vez de {nick}</button>}
      </ActionBar>
    </div>
  )
}

function Clue({ medida, players, ruler, meId }: Shared & { ruler: Ruler }) {
  const medidor = players.find((p) => p.id === medida.medidorId)
  return (
    <div className="med-clue">
      <div>{medidor && <Avatar nick={medidor.nick} color={medidor.color} size={30} disc />}<span>{medida.medidorId === meId ? 'Você disse' : `${nickOf(players, medida.medidorId)} disse`}</span></div>
      <h2 className={ruler.clue.length > 26 ? 'is-long' : undefined}>{ruler.clue}</h2>
    </div>
  )
}

const guessers = (medida: MedidaState) => medida.activePlayerIds.filter((id) => id !== medida.medidorId)

/** Host fecha a rodada sem esperar quem falta. */
function CloseButton({ medida, isHost, loading, send, big = false }: Shared & { big?: boolean }) {
  if (!isHost) return null
  const missing = guessers(medida).length - medida.confirmedIds.length
  return (
    <button type="button" className={`cml-btn cml-btn--ghost ${big ? 'cml-btn--big' : 'med-close'}`} disabled={loading} onClick={() => send({ move: 'close' })}>
      Fechar sem esperar ({missing === 1 ? 'falta 1' : `faltam ${missing}`})
    </button>
  )
}

function Guess(props: Shared & { ruler: Ruler; confirmed: number | null }) {
  const { medida, players, ruler, meId, loading, send, onTv } = props
  const [confirmed, setConfirmed] = useState(props.confirmed)
  const [value, setValue] = useState(props.confirmed ?? 50)
  const me = players.find((p) => p.id === meId)
  const here = confirmed === value

  async function confirm() {
    const wanted = value
    if (await send({ move: 'place', value: wanted })) setConfirmed(wanted)
  }

  return (
    <div className="phase phase--fill med-phase">
      <Clue {...props} />
      <DialSlider
        value={value} onChange={setValue} onNail={loading || here ? undefined : confirm} nailed={here}
        left={ruler.left} right={ruler.right} nick={me?.nick ?? '?'} color={me?.color ?? '#141414'}
      />
      <Opposites left={ruler.left} right={ruler.right} />
      <p className="phase-status" role="status">
        {confirmed === null ? medida.style === 'situacao' ? 'Quão bom é isso? Segure o rosto pra cravar' : 'Arraste. Segure o rosto pra cravar' : here ? 'Cravado! Dá pra mudar até fechar' : 'Você mexeu. Crave de novo'}
        {!onTv && <small>{medida.confirmedIds.length} de {guessers(medida).length} confirmaram</small>}
      </p>
      <ActionBar>
        <button type="button" className="cml-btn cml-btn--gold cml-btn--big" disabled={loading || here} onClick={confirm}>
          {here ? <><Check size={21} strokeWidth={3.4} /> Confirmado</> : confirmed === null ? 'Confirmar' : 'Mudar pra cá'}
        </button>
        {confirmed !== null && <CloseButton {...props} />}
      </ActionBar>
    </div>
  )
}

/** O Medidor (ou quem só assiste) espera os outros marcarem. */
function Watching(props: Shared & { ruler: Ruler; secret: MedidaPrivate['secret'] }) {
  const { medida, players, ruler, meId, isHost, onTv, secret } = props
  const people = players.filter((p) => guessers(medida).includes(p.id))
  const isMedidor = medida.medidorId === meId
  let seats: ReactNode = null
  if (!onTv) {
    seats = (
      <ul className="med-people" aria-label="Quem já confirmou">
        {people.map((p) => {
          const done = medida.confirmedIds.includes(p.id)
          return (
            <li key={p.id} className={done ? 'is-done' : undefined}>
              <span><Avatar nick={p.nick} color={p.color} size={46} disc />{done && <i className="seat-check"><Check size={14} strokeWidth={4} aria-label="confirmou" /></i>}</span>
              {/* Apelido inteiro: a letra encolhe até a palavra mais comprida caber. */}
              <b style={{ fontSize: Math.min(14, Math.max(10, 70 / (0.58 * Math.max(...p.nick.split(' ').map((w) => w.length))))) }}>{p.nick}</b>
            </li>
          )
        })}
      </ul>
    )
  }
  return (
    <div className="phase phase--fill med-phase">
      <Clue {...props} />
      <Dial target={secret?.target ?? null} lid={secret ? 'open' : 'closed'} className={`med-dial--numbers ${onTv ? '' : 'med-dial--small'}`} />
      <Opposites left={ruler.left} right={ruler.right} />
      <p className="phase-status" role="status">
        {medida.confirmedIds.length} de {people.length} confirmaram
        {isMedidor && <small>Cara de paisagem: não entregue o ponto.</small>}
      </p>
      {seats}
      <ActionBar>
        {isHost ? <CloseButton {...props} big /> : <p className="cml-bar-note">Esperando a galera marcar</p>}
      </ActionBar>
    </div>
  )
}
