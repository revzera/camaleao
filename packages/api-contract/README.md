# @camaleao/api-contract

Fonte única de verdade sobre como **qualquer cliente** (web, iOS, Android) fala
com o backend (`apps/web`, que também é a API — a Vercel não mantém WebSocket,
por isso o realtime vai pelo Ably). Este pacote não builda nada,
é só documentação — mas é a documentação que os apps nativos vão seguir, então
qualquer mudança de contrato aqui precisa acompanhar a mudança de verdade
em `apps/web/app/api/**`.

## 1. Autenticação

Não tem login de verdade por padrão — cada jogador é uma sessão anônima
(nick escolhido na hora). O "token de sessão" é um valor auto-assinado:

```
<playerId>.<hmac-sha256(playerId, AUTH_SECRET)>
```

Gerado por `apps/web/lib/session.ts` (`issuePlayerToken`/`sign`). Ele não
depende de lookup no servidor pra ser validado (`verify()` só recalcula o
HMAC) — por isso o MESMO valor serve tanto de cookie quanto de bearer token,
sem precisar de um sistema de auth separado pros nativos.

| Cliente | Como carrega a sessão |
|---|---|
| Web | Cookie httpOnly `camelao-pid`, setada automaticamente pelo servidor (`setPlayerIdCookie`). O browser manda em toda request, o cliente nunca vê o valor. |
| iOS / Android | Os endpoints que criam/entram numa sala (`POST /api/rooms`, `POST /api/rooms/{code}/join`) retornam `token` no corpo da resposta. O app guarda esse valor em **Keychain** (iOS) / **EncryptedSharedPreferences** (Android) e manda em toda chamada seguinte como `Authorization: Bearer <token>`. |

`getPlayerId()` no servidor checa a cookie primeiro; se não achar, cai pro
header `Authorization`. Não precisa (e não deve) reimplementar verificação de
assinatura no cliente — o token é opaco pro cliente, só precisa ser guardado
e reenviado.

**Importante:** perder o token = perder a identidade do jogador na sala (não
tem "esqueci minha senha" — é sessão anônima). Guardar em armazenamento
seguro do OS, nunca em UserDefaults/SharedPreferences plano.

### Identificador do aparelho (opcional)

`POST /api/rooms` e `POST /api/rooms/{code}/join` também gravam o cookie
`camelao-did`: um id aleatório e assinado, válido por 1 ano e renovado a cada
chamada. Serve só pra não repetir pergunta que as pessoas da sala já viram em
outras salas. Não é login, não tem dado pessoal e não substitui o token de
sessão. Um app nativo sem cookies funciona normalmente, só não ganha essa
memória; quem quiser ganhar deve guardar e reenviar o cookie.

## 2. Base URL e formato

- Toda rota fica sob `/api` no deploy de `apps/web` (produção: ver
  `NEXT_PUBLIC_APP_URL`).
- Corpo de request/response é sempre JSON. `Content-Type: application/json`
  obrigatório em requests com corpo.
- Erros seguem `{ "error": "mensagem em PT-BR" }` com status HTTP apropriado
  (400 validação, 401 sem sessão, 403 não autorizado, 404 não encontrado,
  409 conflito de estado, 429 rate limit).
- Validação de entrada é sempre Zod no servidor — o cliente nunca deve
  assumir que uma validação client-side substitui a do servidor.

## 3. Regra inegociável: segredos nunca vão pro realtime

Papel/palavra secreta/dica só saem por
`GET /api/games/{id}/me` (autenticado, só o próprio jogador). O canal Ably
(`room:{roomCode}`) só carrega "algo mudou, dê refetch" — isso vale pros
nativos exatamente como vale hoje pro web: **nunca cachear nem logar payload
de evento Ably esperando achar segredo nele, porque não tem**.

## 4. Realtime (Ably)

- iOS: [ably-cocoa](https://github.com/ably/ably-cocoa) via SPM.
- Android: [ably-java](https://github.com/ably/ably-kotlin) via Gradle.
- Autenticação do Ably é **sempre** via token (nunca API key no cliente,
  nenhuma plataforma): `GET /api/ably/token` (autenticado com a sessão do
  player, cookie ou bearer) devolve um `TokenRequest` que o SDK Ably usa pra
  se autenticar. Mesmo endpoint pra web/iOS/Android.
- Canal: `room:{roomCode}`. Eventos (nomes estáveis):
  `player:joined`, `player:left`, `lobby:config-updated`, `game:started`,
  `phase:changed`, `turn:changed`, `vote:opened`, `vote:cast`,
  `game:revealed`, `game:reset-to-lobby`, `host:transferred`, `host:asked`,
  `host:refused`, `tv:changed`.
- Ao receber qualquer evento, o padrão é **refetch do estado público**
  (`GET /api/rooms/{code}/status` ou `GET /api/games/{id}`), nunca confiar no
  payload do evento como fonte de verdade — ele é só o "sinal".

## 5. Endpoints

`{id}` = id do `Game`. `{code}` = código da `Room` (público, vai na URL
compartilhável). Coluna Auth: 🔓 público, 🔑 precisa de sessão (cookie ou
bearer), 🔑👑 precisa ser o host da sala.

### Salas

| Método | Rota | Auth | O que faz |
|---|---|---|---|
| POST | `/api/rooms` | 🔓 (emite sessão) | Cria sala + jogador host. Retorna `{ roomCode, playerId, token }`. |
| GET | `/api/rooms/{code}` | 🔑 | Estado público da sala (roster, config, status). |
| POST | `/api/rooms/{code}/join` | 🔓 (emite sessão) | Entra na sala com nick/cor. Retorna `{ roomCode, playerId, token }`. |
| GET | `/api/rooms/{code}/status` | 🔑 | Polling leve de status (fase atual, contadores — ver perf notes no código). |
| POST | `/api/rooms/{code}/leave` | 🔑 | Sai da sala. |
| POST | `/api/rooms/{code}/kick` | 🔑👑 | Remove outro jogador. |
| POST | `/api/rooms/{code}/transfer-host` | 🔑 | Com `{ toPlayerId }`, o host passa a coroa (só no lobby). Sem corpo, quem chama assume o lugar de um host que caiu. |
| POST | `/api/rooms/{code}/host-request` | 🔑 | "Quero ser o host": `{ action: 'ask' \| 'cancel' }`, ou `{ action: 'refuse', playerId }` pelo host. Aceitar é `transfer-host`. Recusado, espera 30 s. |
| POST | `/api/rooms/{code}/presence` | 🔑 | Heartbeat de presença (liveness — roster canônico continua sendo o Postgres). |
| POST | `/api/rooms/{code}/session-mode` | 🔑👑 | Alterna modo presencial/online da sala. |
| POST | `/api/rooms/{code}/lobby-config` | 🔑👑 | Atualiza rascunho de config do modo escolhido (merge raso — ver commit que corrigiu o bug de apagar anti-repetição). |
| POST | `/api/rooms/{code}/start` | 🔑👑 | Inicia a partida com a config enviada no corpo. |

### Partidas

| Método | Rota | Auth | O que faz |
|---|---|---|---|
| GET | `/api/games/{id}` | 🔑 | Estado público da partida (fase, turnOrder, etc. — nunca segredo). |
| GET | `/api/games/{id}/me` | 🔑 | **Único lugar que devolve o segredo do próprio jogador.** |
| GET | `/api/games/{id}/others` | 🔑 | Lista pública de quem mais está jogando (sem segredo de ninguém). |
| POST | `/api/games/{id}/next-phase` | 🔑👑 | Avança a máquina de fases. |
| POST | `/api/games/{id}/reset` | 🔑👑 | Encerra a partida e volta a sala pro lobby. |
| POST | `/api/games/{id}/clue` | 🔑 | Envia dica (turno, word-hint/hidden-name). |
| POST | `/api/games/{id}/skip-turn` | 🔑👑 | Pula turno atual (AFK). |
| POST | `/api/games/{id}/vote` | 🔑 | Vota em alguém. |
| GET | `/api/games/{id}/my-vote` | 🔑 | Confere se/em quem o próprio jogador já votou. |
| POST | `/api/games/{id}/guess` | 🔑 | Palpite do impostor (regra B, `impostorGuess`). |
| GET | `/api/games/{id}/guess-status` | 🔑 | Status do palpite em andamento. |
| POST | `/api/games/{id}/challenge` | 🔑 | Contesta algo (ex.: Top10 & Duvido). |
| POST | `/api/games/{id}/answer` | 🔑 | Resposta genérica de rodada (quem-sabe-mais, who-am-i). |
| POST | `/api/games/{id}/submit-guess` | 🔑 | Palpite numérico (quem-sabe-mais). |
| POST | `/api/games/{id}/submit-bet` | 🔑 | Aposta da rodada final (quem-sabe-mais). |
| GET | `/api/games/{id}/card-vote` | 🔑 | O próprio voto e, só pro leitor, a carta (amigo-da-onca). |
| POST | `/api/games/{id}/card-vote` | 🔑 | Voto secreto `{ targetId, ballot }` (amigo-da-onca). |
| POST | `/api/games/{id}/advance-reveal` | 🔑👑 | Avança revelação encenada (who-knows-you, quem-sabe-mais, amigo-da-onca). |
| POST | `/api/games/{id}/team-answer` | 🔑 | Resposta de time (who-knows-you). |
| POST | `/api/games/{id}/skip-team-answer` | 🔑👑 | Força fechamento de rodada com quem não respondeu (AFK). |
| POST | `/api/games/{id}/switch-team` | 🔑 | Troca de time antes da partida (who-knows-you). |
| POST | `/api/games/{id}/rename-team` | 🔑 | Renomeia o próprio time (who-knows-you). |
| POST | `/api/games/{id}/character-write` | 🔑 | Escreve personagem (hidden-name/who-am-i). |
| POST | `/api/games/{id}/skip-character-write` | 🔑👑 | Força fechamento de quem não escreveu. |
| POST | `/api/games/{id}/character-vote` | 🔑 | Vota em personagem/quem escreveu o quê. |
| POST | `/api/games/{id}/character-guess` | 🔑 | Palpite de personagem. |
| POST | `/api/games/{id}/skip-pending-guesses` | 🔑👑 | Força fechamento de palpites pendentes. |
| GET | `/api/games/{id}/who-am-i-state` | 🔑 | Estado específico do modo who-am-i. |
| GET | `/api/games/{id}/note` | 🔑 | Nota/anotação pessoal do jogador (se o modo suportar). |
| POST | `/api/games/{id}/flag-content` | 🔑 | Reporta conteúdo problemático da biblioteca. |

### TV

A TV é uma tela só de leitura, com o cookie próprio `camaleao-tv`. Ela não vale
como jogador em nenhuma outra rota. Ver `docs/modo-tv.md`.

| Rota | O que faz |
|---|---|
| `POST /api/tv` | Cria a sala da TV (presencial, sem host) e grava o cookie. Se a sala da TV ainda está vazia, reaproveita. |
| `GET /api/tv` | `{ room, game, serverNow }`, só com estado público. Também avisa que a TV continua ligada. |
| `POST /api/tv/bye` | A página fechou: os celulares seguem sozinhos. |
| `DELETE /api/tv` | Sai da sala e apaga o cookie. |
| `GET /api/tv/token` | Token do Ably que só ouve o canal da sala. |

Pros jogadores, a sala e a partida trazem `tv`: `"on"`, `"off"` (a TV caiu) ou
`null` (sala sem TV). O primeiro a entrar numa sala sem host vira o host.

### Outros

| Método | Rota | Auth | O que faz |
|---|---|---|---|
| GET | `/api/ably/token` | 🔑 | Token Ably (ver §4). |
| GET | `/api/top10-lists` | 🔓 | Lista pública de listas do modo Top10 & Duvido (pra escolha manual no lobby). |
| * | `/api/auth/[...nextauth]` | — | Auth.js — login Google **opcional**, não usado pelo fluxo anônimo padrão. Baixa prioridade pros nativos no MVP. |

## 6. O que ainda falta pra native ficar pronto de verdade

Isto é scaffold — o contrato acima já reflete o backend real (`apps/web`),
mas antes de um app nativo ir pra produção:

- [ ] CORS: hoje a API roda no mesmo domínio do front web só; nativos batem
      via URL absoluta, então confirmar que as rotas não têm nenhuma
      suposição de same-origin (cookie `sameSite: 'lax'` é ok pra isso, já
      que nativo usa bearer, não cookie).
  Ver `apps/web/lib/session.ts`.
- [ ] Rate limiting (`apps/web/lib/rate-limit.ts`) hoje é por IP — confirmar
      que faz sentido pros nativos também (provavelmente sim, sem mudança).
- [ ] Documentar cada corpo de request/response em OpenAPI de verdade
      (`openapi.yaml` neste pacote tem só o padrão pros endpoints de
      identidade como exemplo — expandir conforme os apps forem sendo
      implementados, não tentar escrever tudo de uma vez sem um consumidor
      real pra validar).
- [ ] Empurrar `NEXT_PUBLIC_APP_URL` (ou equivalente) como base URL
      configurável nos apps nativos (dev local vs. produção).
