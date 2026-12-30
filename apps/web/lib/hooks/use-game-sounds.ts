'use client'

import { useCallback, useEffect, useSyncExternalStore } from 'react'
import type { Howl } from 'howler'

const STORAGE_KEY = 'cml-sound'

// Sons sintetizados pra este projeto, num arquivo só. [início, duração] em ms.
const SPRITE = {
  entrou: [0, 350], vez: [500, 750], voto: [1400, 150], votacao: [1700, 1050], fim: [2900, 1300],
  // Amigo da Onça (scripts/generate-onca-sounds.py)
  carta: [4500, 1050],
  suspense: [5800, 1950],
  leva: [8000, 1900],
  rasgou: [10150, 1700],
  aberto: [12100, 130],
  revota: [12480, 750],
  tique: [13480, 90],
  premio: [13820, 900],
  coroa: [14970, 3400],
  // Pistas
  congela: [18620, 2600],
  redemoinho: [21470, 1600],
  bola: [23320, 1100],
  espiada: [24670, 1800],
  raio: [26720, 1200],
  // Top 10 & Duvido, Quem Sabe Mais?, Bronexão e Na Medida
  soco: [28170, 450],
  coracao: [28870, 1200],
  queda: [30320, 1100],
  bro: [31670, 550],
  crava: [32470, 500],
  // Amigo da Onça e Conversa Fiada
  patada: [33220, 1000],
  nariz: [34470, 1050],
  fisgou: [35770, 650],
  fantasia: [36670, 350],
  bota: [41620, 750],
  // Camaleão, Impostor Disfarçado e Quem Sou Eu?
  lingua: [37270, 550],
  disfarce: [38070, 1100],
  aureola: [39420, 750],
  testa: [40420, 950],
  // Quem Sabe Mais?
  pergunta: [42620, 800],
  trava: [43670, 240],
  ficha: [44160, 340],
  vira: [44750, 260],
  sobe1: [45260, 320],
  sobe2: [45830, 320],
  sobe3: [46400, 320],
  sobe4: [46970, 320],
  sobe5: [47540, 320],
  sobe6: [48110, 320],
  tambor: [48680, 1300],
  certa: [50230, 1000],
  moedas: [51480, 1400],
  // Retornos baixinhos, de cada voto, palpite ou resposta que chega.
  lapis: [53130, 420],
  urna: [53800, 420],
  entrega: [54470, 320],
  catraca: [55040, 300],
  empilha: [55590, 360],
  chute: [56200, 260],
  errou: [56710, 400],
  furou: [57360, 1350],
} satisfies Record<string, [number, number]>
export type GameSound = keyof typeof SPRITE

/** Toca junto com o impacto da cena. Devolve a limpeza do `useEffect`. */
export function soundAt(onSound: (sound: GameSound) => void, sound: GameSound, ms: number) {
  const t = setTimeout(() => onSound(sound), ms)
  return () => clearTimeout(t)
}

/** Som pedido antes de o arquivo carregar ainda toca se chegar neste prazo. */
const LATE_MS = 1200

const listeners = new Set<() => void>()
function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
const isOn = () => localStorage.getItem(STORAGE_KEY) !== 'off'

export function useSoundEnabled(): [boolean, (on: boolean) => void] {
  const on = useSyncExternalStore(subscribe, isOn, () => true)
  const setOn = useCallback((next: boolean) => {
    localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off')
    listeners.forEach((l) => l())
  }, [])
  return [on, setOn]
}

/** Mais de meio mega de som não disputa a internet com a abertura da tela. */
const LOAD_AFTER_MS = 1500

// Um só pro app inteiro: lobby, partida e TV usam o mesmo, já carregado.
let loading: Promise<Howl> | null = null
let ready: Howl | null = null
function load(): Promise<Howl> {
  loading ??= import('howler').then(({ Howl }) => new Promise<Howl>((done, fail) => {
    const howl = new Howl({
      src: ['/sounds/jogo.mp3'], sprite: SPRITE, volume: 0.6,
      onload: () => { ready = howl; done(howl) },
      onloaderror: () => fail(new Error('O som não carregou')),
    })
  })).catch((err) => { loading = null; throw err }) // tenta de novo no próximo som
  return loading
}

function playSound(sound: GameSound) {
  if (!isOn()) return
  if (ready) { ready.play(sound); return }
  const at = Date.now()
  load().then((howl) => { if (Date.now() - at < LATE_MS) howl.play(sound) }).catch(() => { /* joga sem som */ })
}

export function useGameSounds() {
  const [on] = useSoundEnabled()
  useEffect(() => {
    if (!on || ready) return
    const t = setTimeout(() => { load().catch(() => {}) }, LOAD_AFTER_MS)
    return () => clearTimeout(t)
  }, [on])
  return playSound
}
