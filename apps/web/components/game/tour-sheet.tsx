'use client'

import { useState } from 'react'
import { X, ArrowLeft, ArrowRight, Play, HelpCircle, Check, Crown, Heart } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { GameCard, GameCardBack } from '@/components/table/game-card'
import { Dial } from '@/components/game/modes/na-medida/dial'

interface TourStep {
  title: string
  body: string
  art: ArtKind
}

export interface ModeTour {
  modeId: string
  modeName: string
  steps: TourStep[]
}

type ArtKind =
  | 'word' | 'pickdef' | 'fooled' | 'knew'
  | 'clue' | 'picks' | 'judges' | 'powers' | 'houses'
  | 'cover' | 'heads' | 'split' | 'names' | 'mine' | 'turns' | 'chat' | 'types' | 'points' | 'give' | 'openone'
  | 'five' | 'guessorder' | 'write' | 'exact' | 'letter' | 'stopshout' | 'bids' | 'pivot' | 'spoken' | 'four'
  | 'ruler' | 'example' | 'near' | 'average'
  | 'list' | 'claim' | 'doubt' | 'lives' | 'guess' | 'coins' | 'bet' | 'forehead' | 'methods' | 'notes' | 'podium' | 'halves' | 'crown'

const BIA = { nick: 'Bia', color: '#3A47A6' }
const LEO = { nick: 'Léo', color: '#E14B33' }
const ANA = { nick: 'Ana', color: '#1E8F76' }

/** Ilustração do passo, com as mesmas cartas e cabeças do jogo. */
function StepArt({ kind, modeId }: { kind: ArtKind; modeId: string }) {
  const head = (p: typeof BIA, size = 76) => <Avatar nick={p.nick} color={p.color} size={size} shadow={false} />
  const card = (text: React.ReactNode, dark = false) => <GameCard modeId={modeId} dark={dark}>{text}</GameCard>
  const cover = <GameCard art modeId={modeId} />
  const says = (text: string) => <span className="tour-say">{text}</span>
  switch (kind) {
    case 'word': return <>{cover}{says('Alfarrábio?')}</>
    case 'pickdef': return <>{card(<><small>1</small>Tempero árabe</>)}{card(<><small>2</small>Livro velho</>, true)}{card(<><small>3</small>Dor no pé</>)}</>
    case 'fooled': return <>{card(<><small>Achou</small>+2</>)}{card(<><small>Enganou</small>+1</>, true)}</>
    case 'knew': return <>{head(BIA, 96)}{says('Livro velho!')}{card('+2')}</>
    case 'cover': return <>{cover}</>
    case 'heads': return <>{head(BIA)}{head(LEO, 96)}{head(ANA)}</>
    case 'split': return <>{card('O lugar')}{card('Só a dica', true)}</>
    case 'names': return <>{card('Messi')}{card('Messi')}{card('Neymar', true)}</>
    case 'mine': return <><GameCardBack modeId={modeId} />{card('Messi')}</>
    case 'turns': return <>{head(BIA)}{says('Meu chinelo')}<ArrowRight size={24} />{head(LEO)}</>
    case 'chat': return <>{head(BIA)}<span className="tour-talk">{modeId === 'who-am-i' ? <>{says('Sou brasileira?')}{says('Sim!')}</> : <>{says('Como ele joga?')}{says('Ahn... bem?')}</>}</span>{head(LEO)}</>
    case 'types': return <>{card('Um colega')}{card('O time')}{card('Um alvo')}</>
    case 'points': return <>{card(<><small>2 de 3</small>+5</>)}{card(<><small>Os 3</small>+10</>, true)}</>
    case 'give': return <>{head(ANA)}{cover}<span className="tour-pick">{head(LEO, 96)}<span className="seat-check"><Check size={15} strokeWidth={4} /></span></span></>
    case 'openone': return <>{card(modeId === 'who-knows-you' ? 'Pizza' : '187')}<GameCardBack modeId={modeId} /><GameCardBack modeId={modeId} /></>
    case 'list': return <>{card('1')}{card('2')}{card('3')}</>
    case 'claim': return <>{head(LEO, 96)}{card('Nova Délhi')}</>
    case 'doubt': return <>{card('Nova Délhi')}{says('Duvido!')}{head(ANA, 96)}</>
    case 'lives': return <>{[1, 1, 0].map((on, i) => <Heart key={i} size={52} fill={on ? 'var(--card)' : 'none'} color="var(--card)" />)}</>
    case 'guess': return <>{head(BIA, 96)}{card('185')}</>
    case 'coins': return <>{card(<><small>Perto</small>185</>)}{card(<><small>Estourou</small>190</>, true)}</>
    case 'bet': return <>{says('8 moedas')}<ArrowRight size={24} />{head(ANA, 96)}</>
    case 'forehead': return <><span className="tour-forehead">{card('Anitta')}{head(BIA, 84)}</span><span className="tour-forehead"><GameCardBack modeId={modeId} />{head(LEO, 84)}</span></>
    case 'methods': return <>{card('Vocês escrevem')}{card('O grupo vota', true)}</>
    case 'notes': return <>{says('Mulher, brasileira, cantora...')}</>
    case 'podium': return <>{card(<><small>2º</small>+2</>)}{card(<><small>1º</small>+3</>, true)}{card(<><small>3º</small>+1</>)}</>
    case 'halves': return <>{head(LEO, 50)}{card('½')}{card('½')}{head(ANA, 50)}</>
    case 'picks': return <>{card(<b className="tour-number">3</b>)}{card(<b className="tour-number">7</b>, true)}{card(<b className="tour-number">9</b>)}</>
    case 'clue': return <>{card(<><small>Pista 7</small>Visto casaco amarelo</>)}{says('Banana!')}{head(ANA, 84)}</>
    case 'judges': return <>{card('Mediador')}{card('App e galera', true)}</>
    case 'powers': return <>{card('Congela')}{card('Dobro', true)}{card('Chute extra')}</>
    case 'houses': return <>{card(<><small>1 pista</small>+9</>)}{card(<><small>5 pistas</small>+5</>, true)}{head(LEO, 84)}</>
    case 'five': return <>{head(LEO, 96)}{says('Pelo que Léo compraria briga?')}</>
    case 'letter': return <>{card('M', true)}{card(<><small>Animal</small>Macaco</>)}{card(<><small>Comida</small>Milho</>)}</>
    case 'stopshout': return card('STOP!', true)
    case 'pivot': return <>{card('Vulcão')}{head(ANA, 50)}{card('?', true)}{head(LEO, 96)}</>
    case 'bids': return <>{says('Em 3!')}{head(BIA)}{says('Duvido!')}</>
    case 'spoken': return <>{says('Lava')}{head(BIA)}{says('Vulcão!')}{head(LEO)}</>
    case 'four': return <>{card(<b className="tour-number">4</b>, true)}{card(<b className="tour-number">2</b>)}</>
    case 'guessorder': return <>{card(<><small>1º</small>Pizza</>, true)}{card(<><small>2º</small>Fila</>)}{card(<><small>3º</small>Janela</>)}</>
    case 'write': return <>{head(BIA)}{says('Mexerem no som')}{head(ANA)}</>
    case 'exact': return <>{card(<><small>Uma certa</small>+1</>)}{card(<><small>As cinco</small>+7</>, true)}</>
    case 'ruler': return <>{card('Péssimo')}<span className="tour-dial"><Dial target={55} lid="open" /></span>{card('Perfeito', true)}</>
    case 'example': return <>{head(BIA, 96)}{says('Comer pizza de ontem')}</>
    case 'near': return <>{card(<><small>Na mosca</small>+4</>, true)}{card(<><small>Perto</small>+3</>)}{card(<><small>Longe</small>0</>)}</>
    case 'average': return <>{says('4 + 3 + 2')}<ArrowRight size={24} />{head(BIA, 84)}{card('+3')}</>
    case 'crown': return <span className="tour-forehead"><Crown size={48} fill="var(--card)" color="#141414" />{head(LEO, 110)}</span>
  }
}

// ══════════════════════════════════════════════════════════════
// REGISTRO — um tour por modo real. Adicionar modo = adicionar entrada.
// ══════════════════════════════════════════════════════════════
export const MODE_TOURS: Record<string, ModeTour> = {
  'word-hint': {
    modeId: 'word-hint',
    modeName: 'Camaleão',
    steps: [
      { title: 'Ache o impostor', body: 'Todos recebem o mesmo lugar secreto, menos um. Descubram quem está blefando.', art: 'cover' },
      { title: 'Lugar ou dica', body: 'Civis veem o lugar. O impostor vê só uma dica vaga e precisa fingir que sabe.', art: 'split' },
      { title: 'Todo mundo responde', body: 'A cada rodada, uma pergunta coringa pra todos (ex.: "o que você levaria no bolso?"). Quem começa gira a cada rodada.', art: 'turns' },
      { title: 'Votem e revelem', body: 'Discutam as respostas e joguem a carta em quem parece estar fingindo.', art: 'give' },
    ],
  },
  'hidden-name': {
    modeId: 'hidden-name',
    modeName: 'Impostor Disfarçado',
    steps: [
      { title: 'Um nome destoa', body: 'Todo mundo recebe um nome parecido. Um recebe o diferente, e nem sabe que é o impostor.', art: 'names' },
      { title: 'Você vê um nome', body: 'Pode ser o nome do grupo... ou o que destoa. Você não sabe qual dos dois é o seu caso.', art: 'mine' },
      { title: 'Investiguem', body: 'Façam perguntas sobre "seu" nome. Quem estiver perdido vai se enrolar nas respostas.', art: 'chat' },
      { title: 'Votem e revelem', body: 'Joguem a carta em quem parece deslocado. No fim, o disfarce cai.', art: 'give' },
    ],
  },
  'who-knows-you': {
    modeId: 'who-knows-you',
    modeName: 'Bronexão',
    steps: [
      { title: 'Pensem igual', body: 'Vocês jogam em times fixos de 2 ou 3. A cada pergunta, quanto mais parecidas as respostas do time, mais pontos.', art: 'cover' },
      { title: 'Três tipos', body: 'Sobre um colega, sobre o time ou sobre um alvo. Se for um colega, é só dar a carta pra ele.', art: 'types' },
      { title: 'Ninguém julga, o placar decide', body: 'Nada de voto nem discussão sobre quem bateu. As respostas do time são comparadas e os pontos saem na hora.', art: 'points' },
      { title: 'Revelação encenada', body: 'Quando todos responderem, o host revela um time por vez, e dá tempo da galera rir. Quem começa alterna a cada rodada.', art: 'openone' },
    ],
  },
  'top10-duvido': {
    modeId: 'top10-duvido',
    modeName: 'Top 10 & Duvido',
    steps: [
      { title: 'Uma lista secreta', body: 'Um tema é revelado a todos (ex.: cidades mais populosas). Os 10 itens ficam escondidos.', art: 'list' },
      { title: 'Diga um item', body: 'Em turnos, cada um fala um item que acha que está na lista. Ninguém sabe se é verdade até alguém duvidar.', art: 'claim' },
      { title: 'Aposte que é blefe', body: 'Jogue a carta longe ou dê um tapa nela pra duvidar. Quem estiver errado perde uma vida: quem duvidou ou quem falou. Estourar o tempo também custa uma.', art: 'doubt' },
      { title: 'Última vida, fora', body: 'O host escolhe o fim: até sobrar um (saíram os 10, vem outra lista) ou até a lista acabar, e aí ganha quem tiver mais vidas.', art: 'lives' },
    ],
  },
  'quem-sabe-mais': {
    modeId: 'quem-sabe-mais',
    modeName: 'Quem Sabe Mais?',
    steps: [
      { title: 'Chute o número', body: 'Sai uma pergunta de número (ex.: a altura de alguém famoso) e cada um manda um palpite em segredo.', art: 'guess' },
      { title: 'Perto, sem estourar', body: 'Na regra padrão, passou do valor certo, zerou. Os três mais próximos levam moedas.', art: 'coins' },
      { title: 'Do menor pro maior', body: 'Os palpites abrem sozinhos. Aí a resposta vai subindo, e quem passou dela estoura.', art: 'openone' },
      { title: 'Aposte tudo', body: 'Na última pergunta, aposte suas moedas em quem chegou mais perto. Pode ser você.', art: 'bet' },
    ],
  },
  'who-am-i': {
    modeId: 'who-am-i',
    modeName: 'Quem Sou Eu?',
    steps: [
      { title: 'Um personagem secreto', body: 'Você recebe um personagem que só os outros veem. O jogo é descobrir quem você é fazendo perguntas de sim/não em voz alta.', art: 'forehead' },
      { title: 'Duas formas de distribuir', body: 'O host escolhe: os próprios jogadores escrevem o personagem de um colega, ou saem 3 opções pra votação do grupo.', art: 'methods' },
      { title: 'Tudo em voz alta', body: 'Pergunte pros outros, e eles respondem sim ou não. É tudo ao vivo.', art: 'chat' },
      { title: 'Anote as pistas', body: 'Vá anotando o que descobrir sobre você. Os outros só veem suas anotações no final.', art: 'notes' },
      { title: 'Pódio: 3, 2 e 1', body: 'Os três primeiros a descobrir fazem 3, 2 e 1 pontos. No final, todo mundo vê quem era quem, com as anotações de cada um.', art: 'podium' },
    ],
  },
  'pistas': {
    modeId: 'pistas',
    modeName: 'Pistas',
    steps: [
      { title: 'Escolha um número', body: 'A carta esconde uma resposta e 10 pistas. Na sua vez, escolha um número: a pista abre e fica na mesa pra todos.', art: 'picks' },
      { title: 'Chute quando quiser', body: 'Cada pista dá direito a um chute. O host decide se chuta só quem abriu ou todo mundo. Na dúvida, passe.', art: 'clue' },
      { title: 'Quem confere', body: 'Com mediador, um de vocês vê a resposta e diz quem acertou. Sem ele, todos digitam, o app confere e dá pra contestar.', art: 'judges' },
      { title: 'Cartas de poder', body: 'Uma por pista. Quem não pontua numa carta ganha mais uma. O host pode jogar sem elas.', art: 'powers' },
      { title: 'Corrida no tabuleiro', body: 'Menos pistas, mais casas: 9 com uma pista, 8 com duas... O mediador anda mais quando a galera demora. Quem chegar primeiro ganha.', art: 'houses' },
    ],
  },
  'conversa-fiada': {
    modeId: 'conversa-fiada',
    modeName: 'Conversa Fiada',
    steps: [
      { title: 'Uma palavra esquisita', body: 'Ela existe de verdade, mas quase ninguém conhece. Invente no celular uma definição com cara de dicionário.', art: 'word' },
      { title: 'Ache a verdadeira', body: 'Ela entra no meio das inventadas, sem nome de ninguém. Vote na que parece certa. Na sua não vale.', art: 'pickdef' },
      { title: 'Achou: 2. Enganou: 1', body: 'São 2 pontos pra quem acha a verdadeira. E cada pessoa que cair na sua invenção te dá 1.', art: 'fooled' },
      { title: 'Sabia a palavra?', body: 'Escreva a definição certa mesmo. Ninguém fica sabendo na hora, e você leva 2 pontos na revelação.', art: 'knew' },
    ],
  },
  'na-medida': {
    modeId: 'na-medida',
    modeName: 'Na Medida',
    steps: [
      { title: 'Um ponto secreto', body: 'A cada rodada, uma pessoa é o Medidor. O ponteiro gira e cai num ponto entre péssimo e perfeito, e só ela vê onde.', art: 'ruler' },
      { title: 'Quão bom é isso?', body: 'O Medidor conta uma situação daquele nível. No meio? "Comer pizza de ontem": nem ruim, nem um sonho.', art: 'example' },
      { title: 'Pare o ponteiro', body: 'Os outros arrastam o ponteiro e confirmam. Dá pra mudar até fechar. Quanto mais perto, mais pontos.', art: 'near' },
      { title: 'Ser claro compensa', body: 'O Medidor ganha a média da galera. Todo mundo passa pela vez, e quem somar mais ganha.', art: 'average' },
    ],
  },
  'quem-da-menos': {
    modeId: 'quem-da-menos',
    modeName: 'Quem Dá Menos',
    steps: [
      { title: 'Dois times, dois pivôs', body: 'São 7 palavras pra partida toda. Só os pivôs não podem ver a lista: são eles que vão adivinhar.', art: 'pivot' },
      { title: 'Quem faz com menos?', body: 'Os times baixam o número de dicas até alguém duvidar. Quem prometeu menos tem que cumprir.', art: 'bids' },
      { title: 'A dica é falada', body: 'Uma palavra por dica, em voz alta e do seu jeito. Não vale pedaço da palavra nem tradução. O pivô chuta, e o time marca se ele acertou.', art: 'spoken' },
      { title: 'Quatro pontos ganham', body: 'O pivô acertou, o ponto é do time. As dicas acabaram, o ponto é do outro.', art: 'four' },
    ],
  },
  stop: {
    modeId: 'stop',
    modeName: 'Stop',
    steps: [
      { title: 'Uma letra, vários temas', body: 'A letra é sorteada, e cada tema pede uma palavra que comece com ela. Todo mundo escreve ao mesmo tempo.', art: 'letter' },
      { title: 'Acabou? Grite STOP', body: 'O botão libera quando você preenche tudo. Aí todo mundo para na hora, com o que tiver escrito.', art: 'stopshout' },
      { title: 'Confiram juntos', body: 'Os temas aparecem um por vez. Achou roubada? Toque na resposta. Se mais da metade dos outros concordar, ela cai.', art: 'write' },
      { title: 'Seja diferente', body: 'Resposta que só você deu vale 10, repetida vale 5. Os pontos somam a cada letra.', art: 'exact' },
    ],
  },
  'ranking-maluco': {
    modeId: 'ranking-maluco',
    modeName: 'Ranking Maluco',
    steps: [
      { title: 'Uma pessoa na berlinda', body: 'A cada rodada sai uma pergunta sobre alguém da roda, e cinco coisas pra essa pessoa pôr em ordem.', art: 'five' },
      { title: 'Adivinhe a ordem', body: 'Toque nas coisas do 1º ao 5º lugar, como a pessoa faria. Todo mundo ordena ao mesmo tempo, em segredo.', art: 'guessorder' },
      { title: 'Às vezes, vocês escrevem', body: 'Em algumas rodadas, cada um escreve uma das cinco coisas. O autor só aparece na revelação.', art: 'write' },
      { title: 'Posição certa, 1 ponto', body: 'Quem acerta as cinco leva 7. Quem está na berlinda ganha a média da galera. Quem somar mais ganha.', art: 'exact' },
    ],
  },
  'amigo-da-onca': {
    modeId: 'amigo-da-onca',
    modeName: 'Amigo da Onça',
    steps: [
      { title: 'Quem faria isso?', body: 'Cada carta pergunta quem da roda faria uma coisa. Pense em quem é a cara da pergunta.', art: 'cover' },
      { title: 'Secreto até o fim', body: 'Jogue a carta em qualquer um, até em você. Dá pra trocar enquanto falta gente votar.', art: 'give' },
      { title: 'Revota de 10 segundos', body: 'Só entre os empatados. Se empatar de novo, a carta rasga e cada um leva meia.', art: 'halves' },
      { title: 'A coroa da onça', body: 'O mais votado leva a carta. Quem juntar as cartas primeiro é coroado, e ainda tem prêmio pros outros.', art: 'crown' },
    ],
  },
}

function tourStorageKey(modeId: string) {
  return `camaleao:tour:${modeId}`
}

export function hasSeenTour(modeId: string): boolean {
  try {
    return localStorage.getItem(tourStorageKey(modeId)) === '1'
  } catch {
    return false
  }
}

function markTourSeen(modeId: string) {
  try {
    localStorage.setItem(tourStorageKey(modeId), '1')
  } catch { /* localStorage indisponível */ }
}

export function TourHelpButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="cml-icon-btn" onClick={onClick} aria-label="Como jogar">
      <HelpCircle size={20} />
    </button>
  )
}

export function TourSheet({ open, onClose, tour }: { open: boolean; onClose: () => void; tour: ModeTour }) {
  const [i, setI] = useState(0)
  // Reinicia no passo 0 sempre que o sheet abre (ajuste de state durante o
  // render, em vez de useEffect — evita cascata de re-render por setState em efeito).
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setI(0)
  }

  const steps = tour.steps
  const last = i === steps.length - 1
  const s = steps[i]

  function finish() {
    markTourSeen(tour.modeId)
    onClose()
  }

  return (
    <>
      <div className="tour-shade" data-open={open} onClick={finish} />
      <div role="dialog" aria-modal="true" aria-label={`Como jogar ${tour.modeName}`} className="tour" data-open={open} inert={!open}>
        <header>
          <strong>Como jogar</strong>
          <button type="button" className="cml-icon-btn" onClick={finish} aria-label="Fechar"><X size={20} /></button>
        </header>

        <div key={i} className="tour-step">
          <div className="tour-art" aria-hidden><StepArt kind={s.art} modeId={tour.modeId} /></div>
          <h2 className="phase-title">{s.title}</h2>
          <p className="phase-lead">{s.body}</p>
          {/* Aba nova: quem está numa sala não sai dela. */}
          {last && tour.modeId === 'who-am-i' && <a className="tour-credits" href="/creditos" target="_blank" rel="noreferrer">Créditos das fotos</a>}
        </div>

        <div className="tour-dots">
          {steps.map((_, k) => (
            <button key={k} type="button" onClick={() => setI(k)} aria-label={`Passo ${k + 1}`} aria-current={k === i} />
          ))}
        </div>

        <footer>
          {i > 0 && (
            <button type="button" className="cml-btn cml-btn--ghost" onClick={() => setI(i - 1)} aria-label="Voltar"><ArrowLeft size={20} /></button>
          )}
          {!last ? (
            <button type="button" className="cml-btn cml-btn--accent cml-btn--big" onClick={() => setI(i + 1)}>
              Próximo <ArrowRight size={20} />
            </button>
          ) : (
            <button type="button" className="cml-btn cml-btn--accent cml-btn--big" onClick={finish}>
              Bora jogar! <Play size={20} />
            </button>
          )}
        </footer>
      </div>
    </>
  )
}
