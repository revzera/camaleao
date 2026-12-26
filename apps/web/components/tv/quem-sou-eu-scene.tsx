'use client'

import { soundAt } from '@/lib/hooks/use-game-sounds'
import './quem-sou-eu-scene.css'
import { useEffect, useState, type CSSProperties } from 'react'
import { Check, Crown, X } from 'lucide-react'
import confetti from 'canvas-confetti'
import type { GameState, Player } from '@/components/game/game-types'
import { useCharacterImage } from '@/components/game/use-character-image'
import { reducedMotion, useSteps } from '@/components/game/modes/amigo-da-onca/parts'
import { ForeheadShow, SlapShow } from '@/components/game/who-am-i-forehead'
import { GameCardBack } from '@/components/table/game-card'
import type { WhoAmIPublic } from '@/lib/game/modes/who-am-i'
import { characterEndSteps } from './equipes-timing'
import { fitText, flowCards, type CardSpot } from './fit'
import type { TvSceneProps } from './scenes'
import { TvCrowd, TvMedal, whoStyle } from './tv-person'

/** A TV é vista por todo mundo, inclusive por quem ainda não descobriu quem é.
 *  Esta cena só mostra personagem que veio em `whoAmI.solved` ou no resultado. */
export function TvQuemSouEu(props: TvSceneProps) {
  const { game } = props
  if (game.phase === 'characterAssign') {
    return game.whoAmI?.assign ? <Assign {...props} assign={game.whoAmI.assign} people={inGame(game)} /> : null
  }
  return <Cards key={game.id} {...props} />
}

function inGame({ players, whoAmI }: GameState): Player[] {
  return whoAmI?.playerIds ? players.filter((p) => whoAmI.playerIds!.includes(p.id)) : players
}

function Assign({ people, assign, resumed, onSound }: TvSceneProps & { people: Player[]; assign: NonNullable<WhoAmIPublic['assign']> }) {
  const targetId = assign.method === 'vote' ? assign.targetId : null
  const [openedOn] = useState(() => (resumed ? targetId ?? '' : null))
  useEffect(() => { if ((targetId ?? '') !== openedOn) onSound('carta') }, [targetId, openedOn, onSound])

  const target = people.find((p) => p.id === targetId)
  const others = people.filter((p) => p.id !== targetId)
  const done = (id: string) => (assign.method === 'vote' ? assign.votedIds.includes(id) : !assign.waitingIds.includes(id))
  const count = others.filter((p) => done(p.id)).length
  const title = assign.method === 'write' ? 'Escreva um personagem pra pessoa que caiu pra você' : `Quem ${target?.nick ?? 'essa pessoa'} vai ser?`
  return (
    <>
      <div className="qse-draw" key={targetId}>
        <GameCardBack modeId="who-am-i" />
        <b aria-hidden>?</b>
        {target && <div style={whoStyle(target.color)}><TvMedal person={target} size={170} /><span>{target.nick}</span></div>}
      </div>
      <section className="tv-beside">
        <div className="qse-ask">
          <h1 style={{ fontSize: fitText(title, 800, 130, 68) }}>{title}</h1>
          <p>{assign.method === 'write' ? 'Não conte pra ninguém quem você escolheu.' : `Votem no celular. ${target?.nick ?? 'Quem vai receber'}, não vale espiar!`}</p>
        </div>
        <TvCrowd
          people={others} width={800} height={380} max={150}
          badge={(p) => done(p.id) && <span className="tv-crown" title="Pronto"><Check strokeWidth={4} /></span>}
        />
        <p className="tv-status">{count} de {others.length} {assign.method === 'write' ? 'escreveram' : 'votaram'}{assign.method === 'vote' && assign.left > 1 ? `. Depois ${assign.left === 2 ? 'falta mais 1 pessoa' : `faltam mais ${assign.left - 1}`}` : ''}</p>
      </section>
    </>
  )
}

const AREA = { w: 1184, h: 504, gap: 14 }

/** `noPhoto` é quando a foto roubaria o lugar do nome. `size` é a letra do nome, quando ela já foi escolhida junto com a largura. */
export interface Place extends CardSpot { wide: boolean; size?: number; noPhoto?: boolean }

/** Todo mundo do mesmo tamanho. Até 10 pessoas o rosto espia por cima da carta;
 *  daí em diante, pelo lado. */
export function gridPlaces(people: number): Place[] {
  const wide = people > 10
  const rows = people <= 5 ? 1 : people <= 10 ? 2 : Math.ceil(people / 4)
  const cols = Math.ceil(people / rows)
  const h = Math.min(wide ? 150 : 430, (AREA.h - AREA.gap * (rows - 1)) / rows)
  const w = Math.min((AREA.w - AREA.gap * (cols - 1)) / cols, wide ? 400 : Math.max(210, h * 0.8))
  const top = (AREA.h - rows * h - (rows - 1) * AREA.gap) / 2
  return Array.from({ length: people }, (_, i) => {
    const row = Math.floor(i / cols)
    const inRow = row === rows - 1 ? people - cols * (rows - 1) : cols
    const left = (AREA.w - inRow * w - (inRow - 1) * AREA.gap) / 2
    return { x: left + (i % cols) * (w + AREA.gap), y: top + row * (h + AREA.gap), w, h, wide }
  })
}

/** O fim: os três primeiros grandes em cima, o vencedor na frente, e o resto embaixo. */
export function endPlaces(cells: { place: number | null; nick: string; character: string | null; image: string | null }[]): Place[] {
  const top = cells.filter((c) => c.place && c.place <= 3).sort((a, b) => a.place! - b.place!)
  if (top.length === 0) return gridPlaces(cells.length)
  const rest = cells.filter((c) => !top.includes(c))
  const h = rest.length === 0 ? 480 : rest.length <= 7 ? 276 : 212
  const w = rest.length === 0 ? 360 : 260
  // Segundo, primeiro, terceiro: os de fora ficam um pouco atrás do vencedor.
  const order = top.length === 1 ? [top[0]] : [top[1], top[0], ...top.slice(2)]
  const widths = order.map((c) => (c === top[0] ? w : w * 0.88))
  let x = (AREA.w - widths.reduce((a, b) => a + b, 0) - (order.length - 1) * 18) / 2
  const places = new Map<object, Place>()
  order.forEach((c, i) => {
    const ch = c === top[0] ? h : h * 0.86
    places.set(c, { x, y: 20 + h - ch, w: widths[i], h: ch, wide: false })
    x += widths[i] + 18
  })
  const y = 20 + h + 18
  const room = AREA.h - y
  if (rest.length <= 7) {
    const rw = Math.min(200, (AREA.w - AREA.gap * (rest.length - 1)) / Math.max(1, rest.length))
    const left = (AREA.w - rest.length * rw - (rest.length - 1) * AREA.gap) / 2
    rest.forEach((c, i) => places.set(c, { x: left + i * (rw + AREA.gap), y, w: rw, h: room, wide: false }))
  } else {
    const pack = (photos: boolean) => flowCards(
      rest.map((c) => ({ text: c.character ?? NOBODY, min: 84 + c.nick.length * 13, extra: photos && c.image ? 56 : 0 })),
      AREA.w, room, { max: 30, head: 38, pad: 70, gap: 10 },
    )
    const full = pack(true)
    const noPhoto = full.size < 23
    const flow = noPhoto ? pack(false) : full
    rest.forEach((c, i) => places.set(c, { ...flow.spots[i], y: y + flow.spots[i].y, wide: true, size: flow.size, noPhoto }))
  }
  return cells.map((c) => places.get(c)!)
}

const NOBODY = 'Sem personagem'

interface Cell { id: string; nick: string; color: string; place: number | null; character: string | null; image: string | null }

const NEWS_MS = 5000
const tries = (n: number) => `${n} ${n === 1 ? 'erro' : 'erros'}`
/** Quando a cena bate: a carta na testa ou o tapa. O som vai junto. */
const HIT_MS = { right: 900, wrong: 750 }

/** Palpites e fim na mesma mesa: a carta de cada um fica no lugar e só vira. */
function Cards({ game, resumed, onSound }: TvSceneProps) {
  const { whoAmI, result } = game
  const ended = game.phase === 'reveal'
  const characters = ended ? result?.characters ?? [] : null
  const attempts = whoAmI?.attempts ?? {}
  const seat = (id: string) => { const i = game.players.findIndex((p) => p.id === id); return i < 0 ? 99 : i }
  const cells: Cell[] = characters
    ? characters.map((c) => ({ id: c.playerId, nick: c.nick, color: c.color, place: c.solvedOrder ?? null, character: c.character, image: c.image })).sort((a, b) => seat(a.id) - seat(b.id))
    : inGame(game).map((p) => {
        const hit = whoAmI?.solved.find((s) => s.playerId === p.id)
        return { id: p.id, nick: p.nick, color: p.color, place: hit?.place ?? null, character: hit?.character ?? null, image: hit?.image ?? null }
      })

  const hidden = ended ? cells.filter((c) => !c.place) : []
  const steps = ended ? characterEndSteps(hidden.length) : []
  const [now] = useSteps(steps)
  const step = resumed ? steps.length : now
  const crowned = ended && step > hidden.length
  const turned = hidden.slice(0, step)
  const isOpen = (c: Cell) => !!c.place || turned.includes(c)
  const winner = cells.find((c) => c.place === 1)
  const hasWinner = !!winner

  // Chute novo desde a última olhada: anuncia, certo ou errado.
  const [seen, setSeen] = useState({ attempts, key: JSON.stringify(attempts) })
  const [news, setNews] = useState<{ id: string; right: boolean; n: number } | null>(null)
  const key = JSON.stringify(attempts)
  if (key !== seen.key) {
    setSeen({ attempts, key })
    const tried = cells.filter((c) => (attempts[c.id] ?? 0) > (seen.attempts[c.id] ?? 0))
    const who = tried.find((c) => c.place) ?? tried[0]
    if (who) setNews({ id: who.id, right: !!who.place, n: attempts[who.id] })
  }
  useEffect(() => {
    if (!news) return
    const still = reducedMotion()
    const quiet = news.right
      ? [soundAt(onSound, 'testa', still ? 0 : HIT_MS.right - 720), soundAt(onSound, 'premio', still ? 0 : HIT_MS.right + 60)]
      : [soundAt(onSound, 'soco', still ? 0 : HIT_MS.wrong - 130)]
    const t = setTimeout(() => setNews(null), NEWS_MS)
    return () => { quiet.forEach((stop) => stop()); clearTimeout(t) }
  }, [news, onSound])

  useEffect(() => {
    if (resumed) return
    if (!ended) { onSound('votacao'); return }
    if (step > 0 && !crowned) onSound('carta')
  }, [ended, step, crowned, resumed, onSound])
  useEffect(() => {
    if (resumed || !crowned) return
    onSound(hasWinner ? 'coroa' : 'fim')
    if (hasWinner) confetti({ disableForReducedMotion: true, particleCount: 160, spread: 100, origin: { y: 0.3 }, colors: ['#86DCFF', '#F4B53F', '#FFFFFF', '#141414'] })
  }, [crowned, hasWinner, resumed, onSound])

  // No resultado as fotos já são públicas: baixa antes de a carta virar.
  const photos = (characters ?? []).map((c) => c.image).filter(Boolean).join('\n')
  useEffect(() => { if (photos) photos.split('\n').forEach((src) => { new Image().src = src }) }, [photos])

  const about = ended ? null : cells.find((c) => c.id === news?.id)
  const last = turned.at(-1)
  const title = crowned ? (winner ? `${winner.nick} descobriu primeiro!` : 'Ninguém descobriu quem era')
    : ended ? (last ? `${last.nick} era ${last.character ?? 'ninguém'}` : 'Fim de jogo. Quem era quem?')
      : about ? (news!.right ? `${about.nick} descobriu quem é!` : `${about.nick} chutou e errou`)
        : 'Quem sou eu?'
  const found = cells.filter((c) => c.place).length
  const places = ended ? endPlaces(cells) : gridPlaces(cells.length)

  const hit = about && news!.right ? about : null
  const missed = about && !news!.right ? cells.indexOf(about) : -1

  return (
    <>
      {hit && <ForeheadShow key={hit.id} tv who={hit} title={`${hit.nick} descobriu!`} party />}
      {missed >= 0 && <SlapShow key={`${cells[missed].id}${news!.n}`} who={cells[missed]} misses={news!.n} from={faceSpot(places[missed])} />}
      <header className={`qse-top ${missed >= 0 ? 'is-over' : ''}`} aria-live="polite">
        <h1 key={title} className={resumed && title === 'Quem sou eu?' ? undefined : 'is-new'} style={{ fontSize: fitText(title, ended ? 1184 : 900, 76, 68, 30) }}>{title}</h1>
        {!ended && <p><b>{found}</b> de {cells.length} descobriram</p>}
      </header>
      <ul className="qse-cards" style={{ height: AREA.h }}>
        {cells.map((c, i) => (
          <PersonCard
            key={c.id} cell={c} at={places[i]} open={isOpen(c)} still={resumed} delay={i * 0.06}
            wrong={!ended && news?.id === c.id && !news.right ? news.n : 0}
            tried={ended ? 0 : attempts[c.id] ?? 0}
            winner={ended && c.place === 1} crowned={crowned}
          />
        ))}
      </ul>
      {!ended && <p className="qse-tip">Façam perguntas de sim ou não. Acha que sabe? Chute no celular.</p>}
    </>
  )
}

const faceSize = ({ w, h, wide }: Place) => (wide ? Math.min(104, h * 0.94) : Math.min(180, h * 0.46, w * 0.7))
/** Meio do rosto na mesa, em pixels do palco. */
function faceSpot(at: Place) {
  const size = faceSize(at)
  return { x: 48 + at.x + (at.wide ? size / 2 : at.w / 2), y: 134 + at.y + (at.wide ? at.h / 2 : size / 2), size }
}

/** A pessoa espiando por trás da carta dela. O rosto nunca sai; a carta vira. */
function PersonCard({ cell, at, open, still, delay, wrong, tried, winner, crowned }: {
  cell: Cell
  at: Place
  open: boolean
  still: boolean
  delay: number
  wrong: number
  tried: number
  winner: boolean
  crowned: boolean
}) {
  const { w, h, wide } = at
  const face = faceSize(at)
  const peek = face * (wide ? 0.66 : 0.84)
  const card = wide ? { w: w - peek, h: h - 10 } : { w, h: h - peek }
  return (
    <li
      className={`${wide ? 'is-wide' : ''} ${open ? 'is-open' : ''} ${winner ? 'is-first' : ''} ${winner && crowned ? 'is-crowned' : ''} ${still ? 'is-still' : ''} ${wrong ? 'is-away' : ''}`}
      style={{ ...whoStyle(cell.color), left: at.x, top: at.y, width: w, height: h, animationDelay: `${delay}s` } as CSSProperties}
    >
      <span className="qse-face" style={wide ? { left: 0, top: (h - face) / 2 } : { left: (w - face) / 2, top: 0 }}>
        <TvMedal person={cell} size={face} />
        {winner && crowned && <Crown size={Math.max(54, face * 0.6)} fill="#F4B53F" color="#141414" strokeWidth={1.6} aria-label="Primeiro lugar" />}
      </span>
      <div className="qse-card" style={{ width: card.w, height: card.h }}>
        <div>
          <div className={`qse-back ${wrong ? 'is-wrong' : ''}`} key={wrong || 'back'}>
            <b aria-hidden style={{ fontSize: Math.min(200, card.h * (wide ? 0.72 : 0.68)) }}>?</b>
            {tried > 0 && <small><X strokeWidth={5} aria-hidden />{tries(tried)}</small>}
          </div>
          <div className="qse-front">{open && <Character cell={cell} w={card.w} h={card.h} wide={wide} size={at.size} noPhoto={at.noPhoto} />}</div>
        </div>
        <span className="qse-who">{cell.nick}</span>
        {cell.place && <i>{cell.place}º{crowned && cell.place <= 3 && ` +${4 - cell.place}`}</i>}
      </div>
    </li>
  )
}

/** Com foto, foto e nome. Sem foto, o nome toma a carta inteira. */
function Character({ cell, w, h, wide, size, noPhoto }: { cell: Cell; w: number; h: number; wide: boolean; size?: number; noPhoto?: boolean }) {
  const image = useCharacterImage(noPhoto ? null : cell.image)
  const name = cell.character ?? (cell.place ? 'Descobriu!' : NOBODY)
  // Carta mais larga que alta: foto de um lado, nome do outro, senão ela vira uma tira.
  const beside = wide || w > h * 1.25
  const photoW = wide ? Math.min(h * 0.8, w * 0.36) : Math.min(h - 16, w * 0.4)
  const fits = !image ? fitText(name, w - 26, h - (wide ? 30 : 50), 86, 16)
    : beside ? fitText(name, (w - photoW - 28) * 0.92, h - (wide ? 28 : 46), wide ? 32 : 40, 15) : fitText(name, w - 20, Math.min(96, h * 0.27), 36)
  return (
    <div className={beside ? 'is-beside' : undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      {image && <span className="qse-photo" style={beside ? { width: photoW } : undefined}><img {...image} /></span>}
      <strong style={{ fontSize: image && size ? Math.min(size, fits) : size ?? fits }}>{name}</strong>
    </div>
  )
}
