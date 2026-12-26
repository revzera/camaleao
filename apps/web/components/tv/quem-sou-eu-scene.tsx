'use client'

import './quem-sou-eu-scene.css'
import { useEffect, useState, type CSSProperties } from 'react'
import { Check, X } from 'lucide-react'
import confetti from 'canvas-confetti'
import type { GameState, Player } from '@/components/game/game-types'
import { useSteps } from '@/components/game/modes/amigo-da-onca/parts'
import { GameCardBack } from '@/components/table/game-card'
import type { WhoAmIPublic } from '@/lib/game/modes/who-am-i'
import { characterEndSteps } from './equipes-timing'
import { fitText } from './fit'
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

const AREA = { w: 1184, h: 500, gap: 12 }

/** Em pé até 10 pessoas; daí em diante, deitada. */
export function cellSize(people: number): { w: number; h: number; wide: boolean } {
  const rows = people <= 5 ? 1 : people <= 10 ? 2 : Math.ceil(people / 4)
  const cols = Math.ceil(people / rows)
  const w = (AREA.w - AREA.gap * (cols - 1)) / cols
  const h = (AREA.h - AREA.gap * (rows - 1)) / rows
  return people <= 10 ? { w: Math.min(w, h * 0.92, 300), h: Math.min(h, 420), wide: false } : { w, h: Math.min(h, 150), wide: true }
}

interface Cell { id: string; nick: string; color: string; place: number | null; character: string | null; image: string | null }

const NEWS_MS = 5000
const tries = (n: number) => `${n} ${n === 1 ? 'chute' : 'chutes'}`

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
    onSound(news.right ? 'leva' : 'rasgou')
    const t = setTimeout(() => setNews(null), NEWS_MS)
    return () => clearTimeout(t)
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
  const size = cellSize(cells.length)

  return (
    <>
      <header className="qse-top" aria-live="polite">
        <h1 key={title} className={resumed && title === 'Quem sou eu?' ? undefined : 'is-new'} style={{ fontSize: fitText(title, ended ? 1184 : 900, 76, 68, 30) }}>{title}</h1>
        {!ended && <p><b>{found}</b> de {cells.length} descobriram</p>}
      </header>
      <ul className={`qse-cards ${size.wide ? 'is-wide' : ''}`} style={{ gap: AREA.gap, height: AREA.h }}>
        {cells.map((c, i) => {
          const open = isOpen(c)
          const wrong = !ended && news?.id === c.id && !news.right
          return (
            <li
              key={c.id}
              className={`${open ? 'is-open' : ''} ${crowned && c.place === 1 ? 'is-first' : ''} ${resumed ? 'is-still' : ''}`}
              style={{ ...whoStyle(c.color), width: size.w, height: size.h, animationDelay: `${i * 0.06}s` } as CSSProperties}
            >
              <div>
                <div className={`qse-back ${wrong ? 'is-wrong' : ''}`} key={wrong ? news!.n : 'back'}>
                  <b aria-hidden style={{ fontSize: size.wide ? Math.min(66, size.h * 0.7) : size.h * 0.4 }}>?</b>
                  <TvMedal person={c} size={size.wide ? Math.min(66, size.h * 0.68) : size.h * 0.36} />
                  <span className="qse-who">{c.nick}</span>
                  {/* Sempre no lugar, pra carta não pular no primeiro chute. */}
                  <small>{!ended && attempts[c.id] ? <><X strokeWidth={4} aria-hidden />{tries(attempts[c.id])}</> : ''}</small>
                </div>
                <div className="qse-front">{open && <Face cell={c} size={size} />}</div>
              </div>
              {c.place && <i>{c.place}º</i>}
              {crowned && c.place && c.place <= 3 && <em>+{4 - c.place}</em>}
            </li>
          )
        })}
      </ul>
      {!ended && <p className="qse-tip">Façam perguntas de sim ou não. Acha que sabe? Chute no celular.</p>}
    </>
  )
}

function Face({ cell, size }: { cell: Cell; size: { w: number; h: number; wide: boolean } }) {
  const [failed, setFailed] = useState(false)
  const name = cell.character ?? (cell.place ? 'Descobriu!' : 'Sem personagem')
  const photoW = Math.min(88, size.h * 0.8)
  const textW = size.wide ? size.w - photoW - 46 : size.w - 24
  return (
    <>
      <span className="qse-photo" style={size.wide ? { width: photoW } : undefined}>
        {cell.image && !failed
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={cell.image} alt="" onError={() => setFailed(true)} />
          : <span aria-hidden>{name.slice(0, 1)}</span>}
      </span>
      <div>
        <strong style={{ fontSize: fitText(name, textW, size.wide ? size.h - 52 : size.h > 300 ? 96 : 56, size.wide ? 28 : size.h > 300 ? 44 : 32) }}>{name}</strong>
        <span className="qse-owner"><TvMedal person={cell} size={size.h > 300 ? 40 : 28} /><b>{cell.nick}</b></span>
      </div>
    </>
  )
}
