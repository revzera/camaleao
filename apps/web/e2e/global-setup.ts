/**
 * Pré-aquece as rotas usadas pelos testes antes de qualquer interação real.
 *
 * Por quê: `next dev` compila cada rota sob demanda no primeiro acesso. Se
 * essa primeira compilação acontecer bem no meio de uma interação real do
 * teste (ex.: logo depois do fetch de POST /join), o webpack dispara um
 * "Fast Refresh: rebuilding" seguido de reload de página que CANCELA
 * requisições em voo — o POST /join nunca recebe resposta, o cookie de
 * sessão nunca é setado, e o jogador fica preso na tela "Quem é você?"
 * mesmo com o servidor tendo processado o join. Batendo nessas rotas uma
 * vez aqui (fora do fluxo cronometrado do teste) garante que o bundle já
 * está compilado e estável antes dos browsers de cada jogador entrarem em
 * cena.
 */
const BASE_URL = 'http://localhost:8123'
const DUMMY_CODE = 'WARMUPXX'
const DUMMY_GAME_ID = 'warmup-game-id'

// Todas as rotas de página + API que os specs de e2e realmente exercitam.
// O objetivo não é que a resposta seja válida (a maioria vai dar 400/404 —
// tudo bem), só forçar o `next dev` a compilar o módulo de cada rota uma
// vez, fora do fluxo cronometrado do teste.
const GET_ROUTES = [
  '/',
  `/room/${DUMMY_CODE}`,
  `/api/rooms/${DUMMY_CODE}`,
  `/api/games/${DUMMY_GAME_ID}`,
  `/api/games/${DUMMY_GAME_ID}/me`,
  `/api/games/${DUMMY_GAME_ID}/my-vote`,
  '/api/ably/token',
  '/api/top10-lists',
]

const POST_ROUTES = [
  '/api/rooms',
  `/api/rooms/${DUMMY_CODE}/join`,
  `/api/rooms/${DUMMY_CODE}/start`,
  `/api/rooms/${DUMMY_CODE}/lobby-config`,
  `/api/rooms/${DUMMY_CODE}/leave`,
  `/api/rooms/${DUMMY_CODE}/kick`,
  `/api/rooms/${DUMMY_CODE}/session-mode`,
  `/api/rooms/${DUMMY_CODE}/transfer-host`,
  `/api/rooms/${DUMMY_CODE}/host-request`,
  `/api/rooms/${DUMMY_CODE}/presence`,
  `/api/games/${DUMMY_GAME_ID}/clue`,
  `/api/games/${DUMMY_GAME_ID}/vote`,
  `/api/games/${DUMMY_GAME_ID}/next-phase`,
  `/api/games/${DUMMY_GAME_ID}/reset`,
  `/api/games/${DUMMY_GAME_ID}/skip-turn`,
]

async function warm(url: string, init?: RequestInit) {
  try {
    await fetch(url, init)
  } catch {
    // Ignora — o objetivo é só disparar a compilação da rota; falha de
    // rede/validação aqui é esperada e inofensiva (ver comentário acima).
  }
}

/**
 * Pré-aquece as rotas usadas pelos testes antes de qualquer interação real.
 *
 * Por quê: `next dev` compila cada rota sob demanda no primeiro acesso. Se
 * essa primeira compilação acontecer bem no meio de uma interação real do
 * teste (ex.: logo depois do fetch de POST /join), o webpack dispara um
 * reload de página (Fast Refresh cai pra full reload quando um Route
 * Handler muda) que CANCELA requisições em voo — o POST /join nunca recebe
 * resposta, o cookie de sessão nunca é setado, e o jogador fica preso na
 * tela "Quem é você?" mesmo com o servidor tendo processado (ou tentado
 * processar) o join. Batendo em todas as rotas uma vez aqui garante que
 * cada bundle já está compilado e estável antes dos browsers de cada
 * jogador entrarem em cena.
 */
export default async function globalSetup() {
  // Espera o webServer aceitar conexões (o Playwright só chama globalSetup
  // depois do `url` do webServer responder, mas a primeira resposta pode
  // vir antes do server estar 100% estável sob carga concorrente).
  await warm(BASE_URL)

  for (const route of GET_ROUTES) {
    await warm(`${BASE_URL}${route}`)
  }
  for (const route of POST_ROUTES) {
    await warm(`${BASE_URL}${route}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    })
  }
}
