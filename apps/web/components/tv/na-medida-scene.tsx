'use client'

import './na-medida-scene.css'
import { useEffect, type CSSProperties, type ReactNode } from 'react'
import { Check, Crown } from 'lucide-react'
import confetti from 'canvas-confetti'
import type { Player } from '@/components/game/game-types'
import { Dial, Opposites } from '@/components/game/modes/na-medida/dial'
import { RevealDial } from '@/components/game/modes/na-medida/reveal-dial'
import { useMedidaReveal } from '@/components/game/modes/na-medida/round-reveal'
import { bullseyeLine, medidorLine, standings, verdictOf } from '@/components/game/modes/na-medida/standings'
import { BULLSEYE } from '@/lib/game/modes/na-medida-rules'
import type { MedidaRound, MedidaState } from '@/lib/game/modes/na-medida'
import type { TvSceneProps } from './scenes'
import { TvCrowd, TvMedal, whoStyle, type TvPerson } from './tv-person'

type Common = Pick<TvSceneProps, 'resumed' | 'onSound'> & { medida: MedidaState; players: Player[] }

export function TvMedida({ game, resumed, onSound }: TvSceneProps) {
  const { medida, players, phase } = game
  if (!medida) return null
  const shared = { medida, players, resumed, onSound }
  if (phase === 'reveal') return <Finish {...shared} result={game.result} />
  if (phase === 'roundReveal' && medida.lastRound) return <Reveal key={medida.round} {...shared} round={medida.lastRound} />
  if (phase === 'medidaGuess' && medida.ruler) return <Guessing key={medida.round} {...shared} ruler={medida.ruler} />
  return <Thinking key={medida.round} {...shared} />
}

const nickOf = (players: Player[]) => (id: string) => players.find((p) => p.id === id)?.nick ?? 'Quem saiu'

/** O maior tamanho em que o apelido cabe inteiro. */
const fit = (nick: string, width: number, max: number) => Math.min(max, Math.max(13, Math.floor(width / (nick.length * 0.6))))

/** Com mais gente que isto, o placar vai pra duas colunas. */
const ONE_COLUMN = 10
const packed = (medida: MedidaState) => (medida.activePlayerIds.length > ONE_COLUMN ? 'is-packed' : '')

/** Uma coluna, ou duas com muita gente. A linha encolhe, e o apelido antes de ser cortado. */
function Board({ people, height, value, gain, lit = [], label, two = false }: {
  people: TvPerson[]
  height: number
  value: (id: string) => ReactNode
  /** O que a pessoa acabou de ganhar. */
  gain?: (id: string) => number
  lit?: string[]
  label: string
  two?: boolean
}) {
  const rows = two ? Math.ceil(people.length / 2) : people.length
  const row = Math.min(two ? 50 : 54, Math.floor((two ? 424 : height) / rows) - (two ? 4 : 3))
  const medal = Math.max(30, row - 6)
  const font = Math.min(two ? 24 : 26, Math.round(row * 0.78))
  const nameW = two ? (224 - medal - 60) * 1.1 : 352 - medal - (gain ? 118 : 68)
  return (
    <ol className="tv-ranking tvm-board" aria-label={label} style={{ '--row': `${row}px`, '--font': `${font}px`, '--rows': rows } as CSSProperties}>
      {people.map((p) => (
        <li key={p.id} className={lit.includes(p.id) ? 'is-lit' : undefined} style={whoStyle(p.color)}>
          <TvMedal person={p} size={medal} />
          <span style={{ fontSize: fit(p.nick, nameW, font) }}>{p.nick}</span>
          <b>{!!gain?.(p.id) && <small className="tvm-gain">+{gain(p.id)}</small>}{value(p.id)}</b>
        </li>
      ))}
    </ol>
  )
}
/** Apelido comprido ganha letra menor na roda, em vez de reticências. */
const nickSize = (p: TvPerson) => (p.nick.length > 12 ? 'is-longest' : p.nick.length > 8 ? 'is-longer' : '')

/** O Medidor e o que ele disse, no alto da tela. */
function Head({ medidor, title, children }: { medidor?: Player; title: string; children: ReactNode }) {
  return (
    <header className="tvm-head">
      {medidor && <TvMedal person={medidor} size={96} />}
      <div><p>{title}</p>{children}</div>
    </header>
  )
}
function Clue({ text }: { text: string }) {
  return <h1 className={text.length <= 22 ? 'is-big' : text.length > 36 ? 'is-long' : undefined}>{text}</h1>
}

const roundText = (medida: MedidaState) => `Rodada ${medida.round} de ${medida.totalRounds}`

function Thinking({ medida, players, resumed, onSound }: Common) {
  // Girou de novo: chega outra carta.
  useEffect(() => { if (!resumed) onSound('carta') }, [resumed, onSound, medida.moment])
  const medidor = players.find((p) => p.id === medida.medidorId)
  const { ruler } = medida
  return (
    <>
      <Head medidor={medidor} title={roundText(medida)}><h1>{medidor?.nick ?? 'O Medidor'} pensa {medida.style === 'situacao' ? 'numa situação' : 'num exemplo'}</h1></Head>
      {/* O rosto passeia de ponta a ponta, sempre no mesmo passo: não diz nada do ponto. */}
      <div className={`tvm-dial ${packed(medida)}`}>
        <Dial target={null} lid="closed" over={medidor && <span className="tvm-walker"><i><TvMedal person={medidor} size={104} /></i></span>}>
          <path className="tvm-needle" d="M191 200L197.5 18h5L209 200Z" />
        </Dial>
      </div>
      {ruler && <div key={medida.moment} className={`tvm-sides is-new ${packed(medida)}`}><Opposites left={ruler.left} right={ruler.right} /></div>}
      <p className={`tvm-foot ${packed(medida)}`}>
        {medida.skipped ? (medida.skipped === 'saiu' ? 'O Medidor saiu. Aquela rodada não valeu' : 'A vez passou. Aquela rodada não valeu')
          : medida.style === 'situacao' ? 'O ponto está debaixo da tampa. Bom ou ruim?' : 'O ponto está debaixo da tampa. O que cairia no meio?'}
      </p>
      <aside className={`tvm-side ${packed(medida)}`}><Board two={!!packed(medida)} label="Placar" height={476} people={standings(medida, players).map((r) => r.player)} value={(id) => medida.scores[id] ?? 0} lit={[medida.medidorId]} /></aside>
    </>
  )
}

function Guessing({ medida, players, ruler, resumed, onSound }: Common & { ruler: NonNullable<MedidaState['ruler']> }) {
  useEffect(() => { if (!resumed) onSound('votacao') }, [resumed, onSound])
  const people = players.filter((p) => p.id !== medida.medidorId && medida.activePlayerIds.includes(p.id))
  const confirmed = medida.confirmedIds
  return (
    <>
      <Head medidor={players.find((p) => p.id === medida.medidorId)} title={`${nickOf(players)(medida.medidorId)} disse`}><Clue text={ruler.clue ?? ''} /></Head>
      <div className={`tvm-dial ${packed(medida)}`}><Dial target={null} lid="closed"><text x="200" y="118" className="tvm-ask">?</text></Dial></div>
      <div className={`tvm-sides ${packed(medida)}`}><Opposites left={ruler.left} right={ruler.right} /></div>
      <p className={`tvm-foot ${packed(medida)}`}><b>{confirmed.length} de {people.length} confirmaram</b></p>
      <aside className={`tvm-side ${packed(medida)}`}>
        <h2>{medida.style === 'situacao' ? 'Quão bom é isso?' : 'Arrastem no celular'}</h2>
        {/* Com muita gente, a lista mostra o apelido inteiro; a roda cortaria. */}
        {people.length > 8 ? (
          <Board
            two={!!packed(medida)} label="Quem já confirmou" height={430} people={people} lit={confirmed}
            value={(id) => confirmed.includes(id) && <Check size={20} strokeWidth={4.5} aria-label="Confirmou" />}
          />
        ) : <TvCrowd
          people={people} width={352} height={400} max={120}
          className={(p) => `${confirmed.includes(p.id) ? 'tvm-done' : 'tvm-waiting'} ${nickSize(p)}`}
          badge={(p) => confirmed.includes(p.id) && <span className="tv-crown" title="Confirmou"><Check strokeWidth={4} /></span>}
        />}
      </aside>
    </>
  )
}

function Reveal({ medida, players, round, resumed, onSound }: Common & { round: MedidaRound }) {
  const { shown, suspense, opened, judged, scored } = useMedidaReveal(round, resumed, onSound)
  const people = players.filter((p) => p.id in round.guesses)
  const nick = nickOf(players)
  const gain = (id: string) => (id === round.medidorId ? round.medidorPoints ?? 0 : round.points[id] ?? 0)
  // O placar já vem somado: antes da tampa abrir, mostra o de antes.
  const score = (id: string) => (medida.scores[id] ?? 0) - (scored ? 0 : gain(id))
  const rows = players.filter((p) => medida.activePlayerIds.includes(p.id)).sort((a, b) => score(b.id) - score(a.id))
  const hits = scored ? people.filter((p) => round.points[p.id] === BULLSEYE) : []
  const average = medidorLine(round, nick)
  return (
    <>
      <Head medidor={players.find((p) => p.id === round.medidorId)} title={`${nick(round.medidorId)} disse`}><Clue text={round.clue} /></Head>
      <div className={`tvm-dial ${packed(medida)}`}>
        <RevealDial
          round={round} people={people} shown={shown} judged={judged} scored={scored} still={resumed} sizes={[40, 31]}
          lid={opened ? 'open' : suspense ? 'shaking' : 'closed'}
          face={(p, size) => <TvMedal person={p} size={Math.round(size * 1.6)} />}
        />
      </div>
      <div className={`tvm-sides ${packed(medida)}`}><Opposites left={round.left} right={round.right} /></div>
      <div className={`tvm-foot ${packed(medida)}`} aria-live="polite">
        {!scored ? (opened ? 'Olha o ponto!' : suspense ? 'Cadê o ponto?' : '') : (
          <>
            <div className="tvm-verdict">
              {hits.length > 3 && <span className="tvm-hits">{hits.map((p) => <TvMedal key={p.id} person={p} size={36} />)}</span>}
              <b>{verdictOf(round, nick)}</b>
            </div>
            {average && <p>{average}</p>}
          </>
        )}
      </div>
      <aside className={`tvm-side ${packed(medida)}`}>
        <Board two={!!packed(medida)} label="Placar" height={476} people={rows} value={score} gain={scored ? gain : undefined} lit={scored ? rows.filter((p) => gain(p.id) > 0).map((p) => p.id) : []} />
      </aside>
    </>
  )
}

const crown = () => <Crown className="tvm-crown" fill="var(--card)" color="#141414" strokeWidth={1.8} aria-hidden />

/** Lugar de cada degrau no pódio: o segundo à esquerda, o terceiro à direita. */
const STEPS = [{ place: 2, height: 108 }, { place: 1, height: 146 }, { place: 3, height: 84 }]

function Finish({ medida, players, result, resumed, onSound }: Common & { result: TvSceneProps['game']['result'] }) {
  const rows = standings(medida, players)
  const winnerIds = result?.winnerPlayerIds ?? []
  const hasWinner = winnerIds.length > 0
  useEffect(() => {
    if (resumed) return
    onSound(hasWinner ? 'coroa' : 'fim')
    if (hasWinner) confetti({ disableForReducedMotion: true, particleCount: 160, spread: 100, origin: { y: 0.45 }, colors: ['#45E3D3', '#A81C78', '#FFFFFF', '#141414'] })
  }, [hasWinner, resumed, onSound])
  const nick = nickOf(players)
  const winners = rows.filter((r) => winnerIds.includes(r.player.id)).map((r) => r.player)
  const title = !hasWinner ? 'Ninguém fez ponto' : winners.length > 3 ? `${winners.length} pessoas na medida` : `${winners.map((p) => p.nick).join(' e ')} na medida`
  const clearest = medida.highlights?.clearest
  const author = players.find((p) => p.id === clearest?.playerId)
  // Muita gente empatada no topo não cabe em cima de um degrau.
  const crowded = winners.length > 3
  return (
    <>
      <div className="tvm-end">
        <h1 className={title.length > 24 ? 'is-long' : undefined}>{title}</h1>
        {crowded ? <TvCrowd people={winners} width={790} height={320} max={150} badge={crown} className={nickSize} /> : hasWinner && (
          <div className="tvm-podium">
            {STEPS.map(({ place, height }) => {
              const here = rows.filter((r) => r.place === place && r.score > 0)
              if (here.length === 0) return null
              return (
                <div key={place} className={`tvm-step is-${place}`}>
                  <TvCrowd people={here.map((r) => r.player)} width={250} height={place === 1 ? 170 : 130} max={place === 1 ? 124 : 96} badge={place === 1 ? crown : undefined} className={nickSize} />
                  <p style={{ height }}><b>{place}º</b>{here[0].score} {here[0].score === 1 ? 'ponto' : 'pontos'}</p>
                </div>
              )
            })}
          </div>
        )}
        {clearest && (
          <figure className="tvm-best">
            {author && <TvMedal person={author} size={92} />}
            <div>
              <figcaption>A dica mais clara foi de {nick(clearest.playerId)}</figcaption>
              <blockquote className={clearest.clue.length > 24 ? 'is-long' : undefined}>{clearest.clue}</blockquote>
            </div>
          </figure>
        )}
        {bullseyeLine(medida, nick) && <p className="tvm-note">{bullseyeLine(medida, nick)}</p>}
      </div>
      <aside className="tvm-side is-tall"><Board label="Classificação" height={590} people={rows.map((r) => r.player)} value={(id) => medida.scores[id] ?? 0} lit={winnerIds} /></aside>
    </>
  )
}
