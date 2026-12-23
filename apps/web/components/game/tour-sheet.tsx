'use client'

import { useState } from 'react'
import {
  X,
  ArrowLeft,
  ArrowRight,
  Play,
  VenetianMask,
  Eye,
  EyeOff,
  Megaphone,
  Vote,
  Users,
  IdCard,
  MessageCircle,
  UsersRound,
  Layers,
  Scale,
  ListOrdered,
  ShieldAlert,
  Heart,
  Check,
  HelpCircle,
  Drama,
  ListChecks,
  Volume2,
  NotebookPen,
  Coins,
  Trophy,
  PawPrint,
  Crown,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar } from '@/components/ui/avatar'

type Tone = 'gold' | 'neutral' | 'impostor' | 'success' | 'info' | 'paper'

interface TourStep {
  icon: LucideIcon
  tag: string
  title: string
  body: string
  art: string
}

export interface ModeTour {
  modeId: string
  modeName: string
  icon: LucideIcon
  accentTone: Tone
  accentStyle?: React.CSSProperties
  steps: TourStep[]
}

const PLUM = { background: '#7A4FB5', color: 'var(--color-paper)' }

// ── ilustrações por passo — reaproveitam os primitivos reais do app ──
function MiniCard({ bg, fg = 'var(--color-ink)', label, value }: { bg?: string; fg?: string; label: string; value: string }) {
  return (
    <div style={{ textAlign: 'center', background: bg ?? 'var(--color-paper)', border: '2.5px solid var(--color-ink)', borderRadius: 14, boxShadow: 'var(--shadow-hard-sm)', padding: '12px 14px', minWidth: 96 }}>
      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: fg, opacity: 0.7 }}>{label}</div>
      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 17, color: fg, marginTop: 4, lineHeight: 1.05 }}>{value}</div>
    </div>
  )
}

function StepArt({ kind }: { kind: string }) {
  if (kind === 'avatars3') {
    return (
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
        <Avatar nick="Bia" color="#3A47A6" size={56} tilt={-6} ring />
        <Avatar nick="Léo" color="#E14B33" size={56} />
        <Avatar nick="Ana" color="#1E8F76" size={56} tilt={6} />
      </div>
    )
  }
  if (kind === 'twocards') {
    return (
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
        <MiniCard bg="var(--color-marigold)" label="Civis" value="A palavra" />
        <MiniCard bg="var(--color-tomato)" fg="var(--color-paper)" label="Impostor" value="Só a dica" />
      </div>
    )
  }
  if (kind === 'onecard') {
    return (
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <MiniCard bg="var(--color-paper-2)" label="Você recebe" value="Um nome só" />
      </div>
    )
  }
  if (kind === 'names') {
    return (
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
        {['Messi', 'Messi', 'Messi', 'Neymar'].map((n, i) => (
          <span
            key={i}
            style={{
              fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14, padding: '7px 12px',
              borderRadius: 10, border: '2.5px solid var(--color-ink)',
              background: i === 3 ? 'var(--color-tomato)' : 'var(--color-paper)',
              color: i === 3 ? 'var(--color-paper)' : 'var(--color-ink)',
              boxShadow: 'var(--shadow-hard-sm)',
            }}
          >
            {n}
          </span>
        ))}
      </div>
    )
  }
  if (kind === 'turns') {
    return (
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', alignItems: 'center' }}>
        <Avatar nick="Bia" color="#3A47A6" size={40} />
        <span style={{ background: 'var(--color-paper)', border: '2.5px solid var(--color-ink)', borderRadius: 99, padding: '6px 12px', fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 13, boxShadow: 'var(--shadow-hard-sm)' }}>
          &ldquo;cantora...&rdquo;
        </span>
        <ArrowRight size={16} color="var(--color-ink-soft)" />
        <Avatar nick="Léo" color="#E14B33" size={40} />
      </div>
    )
  }
  if (kind === 'chat') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7, alignItems: 'center' }}>
        <span style={{ background: 'var(--color-paper)', border: '2.5px solid var(--color-ink)', borderRadius: '14px 14px 14px 4px', padding: '7px 12px', fontWeight: 600, fontSize: 13, boxShadow: 'var(--shadow-hard-sm)' }}>
          &ldquo;Como ele joga?&rdquo;
        </span>
        <span style={{ background: 'var(--color-marigold)', border: '2.5px solid var(--color-ink)', borderRadius: '14px 14px 4px 14px', padding: '7px 12px', fontWeight: 600, fontSize: 13, boxShadow: 'var(--shadow-hard-sm)' }}>
          &ldquo;Ahn... bem?&rdquo;
        </span>
      </div>
    )
  }
  if (kind === 'qtypes') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
        <Badge tone="gold">Sobre um colega</Badge>
        <Badge tone="success">Sobre o time</Badge>
        <Badge tone="impostor">Sobre um alvo</Badge>
      </div>
    )
  }
  if (kind === 'scoring') {
    return (
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
        <MiniCard label="2 de 3" value="+5" />
        <MiniCard bg="var(--color-marigold)" label="os 3!" value="+10" />
      </div>
    )
  }
  if (kind === 'vote') {
    return (
      <div style={{ display: 'flex', gap: 9, justifyContent: 'center', alignItems: 'center' }}>
        {([['Léo', '#E14B33', true], ['Ana', '#1E8F76', false], ['Rafa', '#F4B53F', false]] as const).map(([n, c, r], i) => (
          <span key={i} style={{ position: 'relative' }}>
            <Avatar nick={n} color={c} size={i === 0 ? 52 : 44} ring={r} />
            {i === 0 && (
              <span style={{ position: 'absolute', top: -6, right: -6, width: 20, height: 20, borderRadius: 99, background: 'var(--color-ink)', border: '2px solid var(--color-paper)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Check size={11} color="var(--color-paper)" />
              </span>
            )}
          </span>
        ))}
      </div>
    )
  }
  if (kind === 'revealAB') {
    return (
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, background: 'var(--color-indigo)', border: '2.5px solid var(--color-ink)', borderRadius: 12, boxShadow: 'var(--shadow-hard-sm)', padding: '10px 13px' }}>
          <Eye size={16} color="var(--color-paper)" />
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14, color: 'var(--color-paper)' }}>Time A</span>
        </div>
        <ArrowRight size={18} color="var(--color-ink-soft)" />
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, background: 'var(--color-paper-2)', border: '2.5px solid var(--color-ink)', borderRadius: 12, padding: '10px 13px' }}>
          <EyeOff size={16} color="var(--color-ink-soft)" />
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14, color: 'var(--color-ink-soft)' }}>Time B</span>
        </div>
      </div>
    )
  }
  if (kind === 'list10') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5, alignItems: 'stretch', maxWidth: 220, margin: '0 auto' }}>
        {[1, 2, 3].map((n) => (
          <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 9, background: 'var(--color-paper)', border: '2px solid var(--color-ink)', borderRadius: 10, padding: '6px 10px', boxShadow: 'var(--shadow-hard-sm)' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14, width: 16 }}>{n}</span>
            <span style={{ height: 8, borderRadius: 4, background: 'var(--color-paper-3)', flex: 1 }} />
          </div>
        ))}
      </div>
    )
  }
  if (kind === 'pending') {
    return (
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <MiniCard bg="var(--color-paper-2)" label="Pendente" value={'"Nova Délhi?"'} />
      </div>
    )
  }
  if (kind === 'doubt') {
    return (
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', alignItems: 'center' }}>
        <Avatar nick="Léo" color="#E14B33" size={48} />
        <Badge tone="impostor">Duvido!</Badge>
        <Avatar nick="Ana" color="#1E8F76" size={48} />
      </div>
    )
  }
  if (kind === 'halfcards') {
    return (
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
        <MiniCard label="Léo" value="½ carta" />
        <MiniCard label="Ana" value="½ carta" />
      </div>
    )
  }
  if (kind === 'crown') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Crown size={34} fill="#F4B53F" color="var(--color-ink)" />
        <Avatar nick="Léo" color="#E14B33" size={60} />
      </div>
    )
  }
  if (kind === 'lives') {
    return (
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', alignItems: 'center' }}>
        <Heart size={28} color="var(--color-tomato)" fill="var(--color-tomato)" />
        <Heart size={28} color="var(--color-tomato)" fill="var(--color-tomato)" />
        <Heart size={28} color="var(--color-paper-3)" fill="var(--color-paper-3)" />
      </div>
    )
  }
  if (kind === 'secret') {
    return (
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <div style={{ position: 'relative' }}>
          <Avatar nick="?" color="#7A4FB5" size={72} tilt={-3} />
          <span style={{ position: 'absolute', bottom: -8, left: '50%', transform: 'translateX(-50%)' }}>
            <Badge style={PLUM}>???</Badge>
          </span>
        </div>
      </div>
    )
  }
  if (kind === 'methods') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
        <Badge tone="neutral">Jogadores escrevem</Badge>
        <Badge style={PLUM}>Sistema + votação</Badge>
      </div>
    )
  }
  if (kind === 'ask') {
    return (
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', alignItems: 'center' }}>
        <Avatar nick="Bia" color="#3A47A6" size={44} tilt={-4} />
        <MessageCircle size={22} color="var(--color-ink-soft)" />
        <Avatar nick="Léo" color="#E14B33" size={44} tilt={4} />
      </div>
    )
  }
  if (kind === 'notes') {
    return (
      <div style={{ maxWidth: 240, margin: '0 auto', background: 'var(--color-paper-2)', border: '2px solid var(--color-paper-3)', borderRadius: 11, padding: '10px 12px', textAlign: 'left' }}>
        <div style={{ fontSize: 13, color: 'var(--color-ink-soft)', fontWeight: 500, fontStyle: 'italic', lineHeight: 1.4 }}>
          &ldquo;mulher, loira, brasileira, cantora…&rdquo;
        </div>
      </div>
    )
  }
  if (kind === 'whoreveal') {
    return (
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', alignItems: 'center' }}>
        <Eye size={18} color="var(--color-ink-soft)" />
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14, color: 'var(--color-ink)' }}>Quem era quem</span>
      </div>
    )
  }
  if (kind === 'guess') return <div style={{ display: 'flex', justifyContent: 'center' }}><MiniCard label="Seu palpite" value="185 cm" /></div>
  if (kind === 'coins') return <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}><MiniCard label="185" value="moedas" /><MiniCard label="190" value="estourou" /></div>
  if (kind === 'bet') return <div style={{ display: 'flex', gap: 12, justifyContent: 'center', alignItems: 'center' }}><Avatar nick="Ana" color="#1E8F76" size={52} /><Badge tone="gold">8 moedas nela</Badge></div>
  return null
}

// ══════════════════════════════════════════════════════════════
// REGISTRO — um tour por modo real. Adicionar modo = adicionar entrada.
// ══════════════════════════════════════════════════════════════
export const MODE_TOURS: Record<string, ModeTour> = {
  'word-hint': {
    modeId: 'word-hint',
    modeName: 'Camaleão',
    icon: VenetianMask,
    accentTone: 'impostor',
    steps: [
      { icon: VenetianMask, tag: 'O jogo', title: 'Ache o impostor', body: 'Todos recebem o mesmo lugar secreto — menos um. Descubram quem está blefando.', art: 'twocards' },
      { icon: Eye, tag: 'Seu card', title: 'Lugar ou dica', body: 'Civis veem o lugar. O impostor vê só uma dica vaga e precisa fingir que sabe.', art: 'twocards' },
      { icon: Megaphone, tag: 'As perguntas', title: 'Todo mundo responde', body: 'A cada rodada, uma pergunta coringa pra todos (ex.: "o que você levaria no bolso?"). Quem começa gira a cada rodada.', art: 'turns' },
      { icon: Vote, tag: 'A decisão', title: 'Votem e revelem', body: 'Discutam as respostas, votem em quem acham que é o impostor, e descubram se acertaram.', art: 'vote' },
    ],
  },
  'hidden-name': {
    modeId: 'hidden-name',
    modeName: 'Impostor Disfarçado',
    icon: VenetianMask,
    accentTone: 'impostor',
    accentStyle: PLUM,
    steps: [
      { icon: Users, tag: 'O jogo', title: 'Um nome destoa', body: 'Todo mundo recebe um nome parecido. Um recebe o diferente — e nem sabe que é o impostor.', art: 'names' },
      { icon: IdCard, tag: 'Seu card', title: 'Você vê um nome', body: 'Pode ser o nome do grupo... ou o que destoa. Você não sabe qual dos dois é o seu caso.', art: 'onecard' },
      { icon: MessageCircle, tag: 'A rodada', title: 'Investiguem', body: 'Façam perguntas sobre "seu" nome. Quem estiver perdido vai se enrolar nas respostas.', art: 'chat' },
      { icon: Vote, tag: 'A decisão', title: 'Votem e revelem', body: 'Apontem quem parece deslocado. No fim, o disfarce cai.', art: 'vote' },
    ],
  },
  'who-knows-you': {
    modeId: 'who-knows-you',
    modeName: 'Bronexão',
    icon: UsersRound,
    accentTone: 'info',
    steps: [
      { icon: UsersRound, tag: 'O objetivo', title: 'Pensem igual', body: 'Vocês jogam em times fixos de 2 ou 3. A cada pergunta, quanto mais parecidas as respostas do time, mais pontos.', art: 'avatars3' },
      { icon: Layers, tag: 'As perguntas', title: 'Três tipos', body: 'Toda rodada cai um destes tipos, marcado por uma etiqueta colorida no topo.', art: 'qtypes' },
      { icon: Scale, tag: 'Pontuação', title: 'Ninguém julga, o placar decide', body: 'Nada de voto nem discussão sobre quem bateu. As respostas do time são comparadas e os pontos saem na hora.', art: 'scoring' },
      { icon: Eye, tag: 'A virada', title: 'Revelação encenada', body: 'Quando todos responderem, o host revela um time por vez — dá tempo da galera rir. Quem começa alterna a cada rodada.', art: 'revealAB' },
    ],
  },
  'top10-duvido': {
    modeId: 'top10-duvido',
    modeName: 'Top 10 & Duvido',
    icon: ListOrdered,
    accentTone: 'success',
    steps: [
      { icon: EyeOff, tag: 'O jogo', title: 'Uma lista secreta', body: 'Um tema é revelado a todos (ex.: cidades mais populosas). Os 10 itens da lista só o servidor conhece.', art: 'list10' },
      { icon: Megaphone, tag: 'Sua vez', title: 'Diga um item', body: 'Em turnos, cada um fala um item que acha que está na lista. Ninguém sabe se é verdade — nem o servidor revela na hora.', art: 'pending' },
      { icon: ShieldAlert, tag: 'Duvido!', title: 'Aposte que é blefe', body: 'A qualquer momento, com uma resposta pendente, alguém pode gritar "Duvido!". Errou a aposta, perde uma vida — dos dois lados. Estourar o tempo também custa uma.', art: 'doubt' },
      { icon: Heart, tag: 'As vidas', title: 'Última vida, fora', body: 'O host escolhe o fim: até sobrar um (saíram os 10, vem outra lista) ou até a lista acabar, e aí ganha quem tiver mais vidas.', art: 'lives' },
    ],
  },
  'quem-sabe-mais': {
    modeId: 'quem-sabe-mais',
    modeName: 'Quem Sabe Mais?',
    icon: Coins,
    accentTone: 'gold',
    steps: [
      { icon: Coins, tag: 'O jogo', title: 'Chute o número', body: 'Sai uma pergunta de número (ex.: a altura de alguém famoso) e cada um manda um palpite em segredo.', art: 'guess' },
      { icon: Scale, tag: 'Quem ganha', title: 'Perto, sem estourar', body: 'Na regra padrão, passou do valor certo, zerou. Os três mais próximos levam moedas.', art: 'coins' },
      { icon: Eye, tag: 'A revelação', title: 'Um por um', body: 'O host abre os palpites um de cada vez. A resposta certa só aparece no fim.', art: 'whoreveal' },
      { icon: Trophy, tag: 'O final', title: 'Aposte tudo', body: 'Na última pergunta, aposte suas moedas em quem chegou mais perto. Pode ser você.', art: 'bet' },
    ],
  },
  'who-am-i': {
    modeId: 'who-am-i',
    modeName: 'Quem Sou Eu?',
    icon: Drama,
    accentTone: 'paper',
    accentStyle: PLUM,
    steps: [
      { icon: Drama, tag: 'O objetivo', title: 'Um personagem secreto', body: 'Você recebe um personagem que só os outros veem — nunca você. O jogo é descobrir quem você é fazendo perguntas de sim/não em voz alta.', art: 'secret' },
      { icon: ListChecks, tag: 'Como recebe', title: 'Duas formas de distribuir', body: 'O host escolhe: os próprios jogadores escrevem o personagem de um colega, ou saem 3 opções pra votação do grupo.', art: 'methods' },
      { icon: Volume2, tag: 'As perguntas', title: 'Tudo em voz alta', body: 'Pergunte pros seus colegas — sim ou não. É tudo ao vivo, sem registro e sem ninguém arbitrando.', art: 'ask' },
      { icon: NotebookPen, tag: 'Suas pistas', title: 'Anotações privadas', body: 'Vá anotando o que descobrir sobre você mesmo. Só você vê — nem os outros jogadores, nem o servidor.', art: 'notes' },
      { icon: Eye, tag: 'O final', title: 'Pódio: 3, 2 e 1', body: 'Os três primeiros a descobrir fazem 3, 2 e 1 pontos. No final, todo mundo vê quem era quem, com as anotações de cada um.', art: 'whoreveal' },
    ],
  },
  'amigo-da-onca': {
    modeId: 'amigo-da-onca',
    modeName: 'Amigo da Onça',
    icon: PawPrint,
    accentTone: 'impostor',
    steps: [
      { icon: PawPrint, tag: 'O jogo', title: 'Quem faria isso?', body: 'Cada carta pergunta quem da roda faria uma coisa. Pense em quem é a cara da pergunta.', art: 'avatars3' },
      { icon: Vote, tag: 'O voto', title: 'Secreto até o fim', body: 'Vote em qualquer um, até em você. Dá pra trocar enquanto falta gente votar.', art: 'vote' },
      { icon: Scale, tag: 'Empate', title: 'Revota de 10 segundos', body: 'Só entre os empatados. Se empatar de novo, a carta rasga e cada um leva meia.', art: 'halfcards' },
      { icon: Crown, tag: 'O final', title: 'A coroa da onça', body: 'O mais votado leva a carta. Quem juntar as cartas primeiro é coroado, e ainda tem prêmio pros outros.', art: 'crown' },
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
    <button
      type="button"
      onClick={onClick}
      aria-label="Como jogar"
      style={{
        width: 44, height: 44, borderRadius: 11, flexShrink: 0,
        border: '2.5px solid var(--color-ink)', background: 'var(--color-paper)',
        boxShadow: '2px 2px 0 var(--color-shadow-ink)',
        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <HelpCircle size={17} />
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
  const StepIcon = s.icon

  function finish() {
    markTourSeen(tour.modeId)
    onClose()
  }

  return (
    <>
      <div
        onClick={finish}
        style={{
          position: 'fixed', inset: 0, zIndex: 50,
          background: 'rgba(33,27,20,0.5)',
          opacity: open ? 1 : 0,
          pointerEvents: open ? 'auto' : 'none',
          transition: 'opacity 0.26s ease',
        }}
      />
      <div
        role="dialog"
        aria-modal="true"
        style={{
          position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 60,
          background: 'var(--color-paper)',
          borderTop: '3px solid var(--color-ink)',
          borderTopLeftRadius: 28, borderTopRightRadius: 28,
          display: 'flex', flexDirection: 'column',
          transform: open ? 'translateY(0)' : 'translateY(101%)',
          transition: 'transform 0.32s cubic-bezier(0.2,0,0.1,1)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px 4px', flexShrink: 0 }}>
          <Badge tone={tour.accentTone} style={tour.accentStyle}>Como jogar</Badge>
          <button
            type="button"
            onClick={finish}
            aria-label="Fechar"
            style={{
              width: 32, height: 32, borderRadius: 10,
              border: '2.5px solid var(--color-ink)', background: 'var(--color-paper)',
              boxShadow: '2px 2px 0 var(--color-shadow-ink)',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <X size={15} />
          </button>
        </div>

        <div style={{ padding: '8px 22px 4px', minHeight: 300 }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 18 }}>
            <span style={{
              width: 60, height: 60, borderRadius: 17, border: '3px solid var(--color-ink)',
              background: 'var(--color-marigold)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: 'var(--shadow-hard)', transform: 'rotate(-4deg)',
            }}>
              <StepIcon size={28} color="var(--color-ink)" />
            </span>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--color-ink-soft)' }}>
              {s.tag}
            </div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 28, letterSpacing: '-0.03em', color: 'var(--color-ink)', margin: '6px 0 0' }}>
              {s.title}
            </h2>
            <p style={{ fontSize: 15, fontWeight: 500, lineHeight: 1.45, color: 'var(--color-ink-soft)', margin: '10px auto 20px', maxWidth: 300 }}>
              {s.body}
            </p>
          </div>
          <StepArt kind={s.art} />
        </div>

        <div style={{ display: 'flex', gap: 7, justifyContent: 'center', padding: '18px 0 6px', flexShrink: 0 }}>
          {steps.map((_, k) => (
            <button
              key={k}
              onClick={() => setI(k)}
              aria-label={`Passo ${k + 1}`}
              style={{
                width: k === i ? 26 : 11, height: 11, borderRadius: 99,
                border: '2px solid var(--color-ink)', background: k === i ? 'var(--color-ink)' : 'var(--color-paper)',
                cursor: 'pointer', padding: 0, transition: 'width 0.2s',
              }}
            />
          ))}
        </div>

        <div style={{ display: 'flex', gap: 10, padding: '8px 18px 18px', flexShrink: 0 }}>
          {i > 0 && (
            <Button variant="secondary" size="lg" onClick={() => setI(i - 1)}>
              <ArrowLeft size={17} />
            </Button>
          )}
          {!last ? (
            <Button variant="accent" size="lg" fullWidth onClick={() => setI(i + 1)}>
              Próximo <ArrowRight size={17} />
            </Button>
          ) : (
            <Button variant="accent" size="lg" fullWidth onClick={finish}>
              Bora jogar! <Play size={17} />
            </Button>
          )}
        </div>
      </div>
    </>
  )
}
