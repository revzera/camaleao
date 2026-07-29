# CLAUDE.md — Guia do Projeto: Jogo de Impostor (PWA)

> Este arquivo é a **fonte de verdade** sobre como construir este projeto.
> Leia-o por inteiro antes de escrever qualquer código. Sempre que houver conflito
> entre uma instrução pontual do usuário e este guia, **pergunte** antes de divergir
> de uma decisão arquitetural marcada como travada (🔒).

---

## 1. Visão geral

Estamos construindo um **jogo de impostor presencial/por voz**, instalável como **PWA**.
O app **não** gerencia comunicação entre jogadores (eles conversam ao vivo ou por voz no
Discord etc.). O papel do app é: criar sala, distribuir papéis e conteúdo secreto,
controlar as fases da partida (turnos, votação, reveal) e aplicar as regras de vitória.

O ponto central de design: **isto não é "um jogo", é um motor de modos**. Existe um
núcleo genérico (salas, presença, máquina de fases, votação, regras de vitória) e cada
**modo de jogo** é um *plugin* que pluga nesse núcleo via um contrato comum. Adicionar um
modo novo nunca deve exigir mexer no núcleo.

Fluxo de uso (estilo gartic/stop):
**host cria sala → compartilha o link → demais entram e escolhem nick → host configura modo e regras → inicia → ao fim, volta ao lobby para nova partida.**

A sala **persiste** entre partidas. Ao terminar uma rodada, todos voltam ao lobby e podem
jogar de novo ou reconfigurar o modo.

### 1.1 Multi-cliente: web + iOS + Android (🔒 decidido em 2026-07-28)

O projeto é um **monorepo**: `apps/web` (Next.js — app web *e* backend/API),
`apps/ios` (Swift/SwiftUI nativo) e `apps/android` (Kotlin/Jetpack Compose
nativo). Os três consomem a **mesma API** em `apps/web/app/api/**` — não
existe backend separado por plataforma. O contrato REST + realtime que
todos seguem fica documentado em `packages/api-contract` (README +
`openapi.yaml`); qualquer mudança de rota em `apps/web` que afete o
contrato precisa atualizar esse pacote junto.

**Auth entre plataformas:** a sessão anônima (ver §5 sobre Auth.js) já é um
valor auto-assinado (`playerId.hmac`, gerado em `apps/web/lib/session.ts`)
— não depende de lookup no servidor pra ser validado. Isso permite reusar o
**mesmo token** nas duas formas de transporte:

- Web: cookie httpOnly `camelao-pid` (como sempre foi).
- iOS/Android: o mesmo valor devolvido como `token` no corpo de
  `POST /api/rooms` e `POST /api/rooms/{code}/join`, guardado pelo cliente
  em Keychain/EncryptedSharedPreferences e reenviado como
  `Authorization: Bearer <token>`.

`getPlayerId()` checa cookie primeiro, cai pro header Authorization depois.
Não criar um segundo sistema de auth pros nativos — este é o padrão.

Cada app nativo builda com sua própria toolchain (Xcode / Gradle), fora do
workspace pnpm — ver `apps/ios/README.md` e `apps/android/README.md` pro
que falta em cada um antes de virarem apps de loja de verdade.

---

## 2. Stack (decisões travadas 🔒)

| Camada | Escolha | Observações |
|---|---|---|
| Framework (web) | **Next.js (App Router)** + **TypeScript** | Deploy na Vercel. Vive em `apps/web` — ver §1.1 |
| iOS | **Swift + SwiftUI** | `apps/ios`, Swift Package — ver `apps/ios/README.md` |
| Android | **Kotlin + Jetpack Compose** | `apps/android`, Gradle — ver `apps/android/README.md` |
| Hospedagem (web/API) | **Vercel** | ⚠️ serverless **não suporta WebSocket** — ver §4 |
| Banco | **PostgreSQL no Neon** | Fonte única de verdade do estado |
| ORM | **Prisma** | Schema em `apps/web/prisma/schema.prisma` |
| Tempo real | **Ably** (pub/sub gerenciado) | Token auth, **nunca** API key no cliente — mesmo endpoint de token pros 3 clientes |
| Auth | **Auth.js (NextAuth v5)** | Nick anônimo é o padrão (token compartilhado entre plataformas, ver §1.1); login Google é opcional, só web por enquanto |
| Estilo (web) | **Tailwind CSS** | Seguir o `apps/web/DESIGN.md` (ver §13) |
| Validação | **Zod** | Em toda fronteira de API |
| PWA | **Serwist** | Sucessor moderno do next-pwa, compatível com App Router |

Idioma: **PT-BR** para toda a UI e conteúdo. **Identificadores de código em inglês**
(variáveis, tipos, rotas, tabelas). TypeScript em modo `strict`.

---

## 3. Por que a Vercel muda a arquitetura (leia antes de qualquer realtime)

A Vercel roda funções serverless no modelo request-response e **não mantém conexões
WebSocket** (isso continua valendo mesmo com Fluid Compute). Portanto:

- ❌ **Nunca** tente subir um servidor WS dentro de uma rota da Vercel.
- ✅ O tempo real acontece via **Ably**: o servidor publica eventos num canal por sala e
  os clientes assinam esse canal.
- ✅ **Neon (Postgres) é a fonte de verdade.** O Ably só transporta *eventos*; ele não
  guarda estado de jogo.

Padrão de fluxo de uma ação:

```
Cliente (ação)  ──POST──▶  Route Handler / Server Action
                              │  valida (Zod) + autoriza
                              │  muta estado no Postgres (Prisma)
                              │  publica evento no canal Ably room:{code}
                              ▼
            Todos os clientes recebem o evento ──▶ atualizam a UI
                              (refetch do estado quando necessário)
```

---

## 4. Modelo de tempo real (Ably)

- **Canal por sala:** `room:{roomCode}`.
- **Autenticação:** cliente pede um token em `GET /api/ably/token` (token auth). A
  `ABLY_API_KEY` vive **só no servidor**.
- **Presença:** usar Ably Presence para *liveness* (quem está online/conectado) e
  reconexão. **Mas a lista canônica de jogadores é o Postgres** — Ably presença é só sinal
  de conexão, não a verdade do roster.
- **Eventos** carregam apenas dados **não sensíveis** (mudança de fase, "alguém entrou",
  "votação aberta", "refetch o estado público"). Ver §5 sobre segredos.

### Eventos sugeridos (nomeie de forma estável)
`player:joined`, `player:left`, `lobby:config-updated`, `game:started`,
`phase:changed`, `turn:changed`, `vote:opened`, `vote:cast` (sem revelar em quem),
`game:revealed`, `game:reset-to-lobby`.

---

## 5. ⚠️ Segurança de papéis (regra crítica — nunca quebrar)

Este é um jogo de **informação oculta**. Se vazar o papel/segredo, o jogo perde a graça
e fica trivial trapacear.

- 🔒 **Segredos (palavra secreta, dica, nome, prompt, quem é o impostor) NUNCA são
  publicados no canal Ably.**
- 🔒 Cada jogador busca **apenas o próprio segredo** via endpoint autenticado, ex.:
  `GET /api/games/{gameId}/me` → retorna só o card daquele `playerId`.
- 🔒 O servidor **nunca** confia no cliente para decisões sensíveis (atribuição de papéis,
  contagem de votos, vencedor). Tudo é resolvido e validado no servidor, contra o Postgres.
- O canal Ably pode no máximo dizer "o estado público mudou, dê refetch" — nunca o
  conteúdo secreto.

---

## 6. O contrato de Modo (a peça central)

Todo modo implementa esta interface. O núcleo só conhece a interface, nunca um modo
específico. Os modos ficam num **registry** (`/lib/game/modes/index.ts`).

```ts
type Role = 'civilian' | 'impostor';
type ContentSourceType = 'library' | 'hostCustom' | 'systemPrompts';
type DealerMode = 'host' | 'system' | 'none';
type Phase =
  | 'lobby'
  | 'setup'          // sorteio de papéis + distribuição de conteúdo
  | 'clueGiving'     // turnos: cada um fala 1 palavra (opcionalmente digita)
  | 'discussion'     // discussão livre (offline/voz)
  | 'voting'
  | 'impostorGuess'  // só quando a regra de vitória B estiver ativa
  | 'reveal';

interface GameMode {
  id: string;                       // 'word-hint', 'hidden-name', ...
  name: string;                     // exibição PT-BR
  description: string;              // PT-BR, mostrada na seleção de modo
  minPlayers: number;
  maxPlayers: number;
  defaultImpostors: number;

  /** O que o host configura no lobby para este modo. Renderizado dinamicamente. */
  configSchema: ModeConfigField[];

  /** Regras de vitória que ESTE modo suporta (subconjunto do catálogo, ver §8). */
  supportedWinRules: WinRuleId[];

  /** Fontes de conteúdo que este modo aceita. */
  contentSources: ContentSourceType[];

  /** Quem escolhe o "Dealer"/distribuidor: host, sistema, ou ninguém. Ver §9. */
  dealerMode: DealerMode;

  /** Pipeline de fases que este modo executa (subconjunto/ordem de Phase). */
  phases: Phase[];

  /** Puro quando possível: gera papéis + payload secreto por jogador. */
  setup(ctx: SetupContext): RoleAssignment[];

  /** Resolve o resultado dado votos + regra escolhida. */
  resolveOutcome(ctx: OutcomeContext): GameResult;
}

interface RoleAssignment {
  playerId: string;
  role: Role;
  isDealer: boolean;
  /** Conteúdo secreto específico do jogador (palavra, dica, nome, prompt...). */
  secret: Record<string, unknown>;
}
```

> Ao adicionar um modo, **só** se cria um arquivo novo em `/lib/game/modes/` e registra
> no index. **Nunca** se edita o engine para acomodar um modo.

---

## 7. Máquina de fases (engine genérico)

O engine (`/lib/game/engine/`) é dono da transição de fases e é agnóstico ao modo:

```
lobby → setup → [clueGiving] → discussion → voting → [impostorGuess] → reveal → (volta ao lobby)
```

- Fases entre colchetes são **opcionais**, ativadas pelo modo e/ou pela regra de vitória.
- Cada transição: valida quem pode acionar (geralmente o host), muta no Postgres, publica
  `phase:changed`.
- `clueGiving` é turn-based: o engine controla a ordem e emite `turn:changed`. A palavra é
  falada em voz alta; **se o modo/host habilitar**, o jogador também digita (log na tela).
- `voting`: cada jogador (não-dealer, não-eliminado) envia 1 voto. O servidor apura.
- `reveal`: aplica `resolveOutcome` e mostra impostor + resultado.

---

## 8. Catálogo de regras de vitória (configurável pelo host)

No lobby o host escolhe **uma** regra dentre as que o modo suporta:

| Id | Nome | Comportamento |
|---|---|---|
| `IMPOSTOR_VOTED_LOSES` | A — Pegou, perdeu | Impostor mais votado → impostor perde. |
| `IMPOSTOR_VOTED_BUT_GUESSES_WINS` | B — Última chance | Impostor mais votado, mas se acertar o segredo (fase `impostorGuess`) → impostor vence. |
| `IMPOSTOR_NOT_VOTED_WINS` | C — Passou batido | Impostor **não** é o mais votado → impostor vence. |
| `TIE_NO_ELIMINATION` / `TIE_REVOTE` | D — Empate | Empate na votação → ninguém eliminado **ou** revota (sub-opção). |

- Regra B exige habilitar a fase `impostorGuess`.
- Modos declaram `supportedWinRules` — nem todo modo faz sentido com toda regra.
- Modelar como dados/funções puras em `/lib/game/win-rules/`, fáceis de testar.

---

## 9. Dealer, host e quem joga

- O **host sempre** cria a sala, escolhe o modo e as regras. Isso é fixo.
- **Se o host joga ou não** depende do `dealerMode` do modo:
  - `dealerMode: 'host'` → o host é o **Dealer** (distribui palavras/escolhe personagens) e
    **não joga**. Usado quando o conteúdo é fornecido manualmente.
  - `dealerMode: 'system'` → o **sistema** sorteia e distribui; o host **pode optar por
    jogar** (toggle no lobby).
  - `dealerMode: 'none'` → não há figura de dealer.
- Alguns modos futuros terão o host escolhendo manualmente o Dealer (um jogador que faz as
  perguntas/escolhe personagens). O contrato já comporta isso via `dealerMode` + `configSchema`.

---

## 10. Fontes de conteúdo

Três tipos (um modo pode aceitar mais de um; o host escolhe no lobby):

1. **`library`** — biblioteca PT-BR embutida, organizada por categoria (pessoa, lugar,
   objeto, etc.). Importante para grupos que ainda não pegaram o jeito do jogo. Os dados
   ficam em `/lib/game/content/library/` (JSON/TS tipado).
2. **`hostCustom`** — o host digita as palavras/dicas/nomes na hora.
3. **`systemPrompts`** — o sistema entrega *perguntas* divergentes (ex.: civis recebem
   "qual seu filme favorito?" e o impostor recebe "qual filme você mais odeia?"). Já
   reservado no contrato; **implementar só quando o modo correspondente for descrito.**

---

## 11. Modos a implementar agora

> Cada modo novo virá com a descrição do **fluxo completo** pelo usuário. Não invente
> regras de modos ainda não descritos. Por ora, apenas estes dois:

### Modo 1 — `word-hint` ("Palavra & Dica")
- Composição: 1 impostor + N civis.
- **Civis** recebem a **palavra secreta** (ex.: "Sabrina Carpenter"). O **impostor**
  recebe só uma **dica/categoria** (ex.: "diva pop").
- `contentSources`: `['library', 'hostCustom']`.
  - `library` → sistema sorteia palavra + dica por categoria (`dealerMode: 'system'`, host
    pode jogar).
  - `hostCustom` → host digita palavra + dica e atua como Dealer (`dealerMode: 'host'`, não
    joga).
- `phases`: `['setup', 'clueGiving', 'discussion', 'voting', 'reveal']`
  (`impostorGuess` quando a regra B estiver ativa).
- Cada jogador vê **só seu card** no celular. Na fase de dicas, em turno, cada um fala 1
  palavra relacionada (digitar é opcional, ver §7). Depois discutem, votam, reveal.
- `supportedWinRules`: A, B, C, D.

### Modo 2 — `hidden-name` ("Impostor Disfarçado")
- Todos recebem um **nome** que *parece* do mesmo tipo. Ex.: 4 jogadores recebem "Messi",
  1 (o impostor) recebe "Lebron James".
- **O impostor não sabe que é o impostor** — ele acha que é um jogador comum. O app só
  entrega o nome; não distribui pergunta nenhuma pro jogador responder.
- Tem uma fase de **dicas** (`clueGiving`), reaproveitando a mesma máquina genérica do
  `word-hint`: turno em ordem aleatória, N rodadas configuráveis pelo host, cada jogador diz
  em voz alta (digitar é opcional) uma palavra relacionada ao **nome que recebeu** — sem
  saber se é o comum ou o destoante. Isso é o que às vezes entrega o impostor sem querer.
- Depois da fase de dicas, os jogadores continuam discutindo **entre si** (criatividade
  própria, ao vivo) até a votação.
- `contentSources`: `['library', 'hostCustom']` (a biblioteca guarda *conjuntos casados*:
  um termo comum + um termo destoante relacionado).
- `dealerMode`: `'system'` (host pode jogar) ou `'host'` se usar `hostCustom`.
- `phases`: `['setup', 'clueGiving', 'discussion', 'voting', 'reveal']`.
- `supportedWinRules`: A, C, D (B opcional — definir com o usuário se o "acerto" faz
  sentido aqui antes de habilitar).

---

## 12. Modelo de dados (esboço Prisma)

> Esboço orientador, não final. Mantenha a **Room persistente** e **Games por partida**.

```prisma
model Room {
  id           String   @id @default(cuid())
  code         String   @unique          // código curto compartilhável no link
  status       RoomStatus @default(LOBBY)
  modeId       String?
  config       Json?                      // config do modo + regra de vitória escolhida
  hostPlayerId String?
  players      Player[]
  games        Game[]
  createdAt    DateTime @default(now())
}

model Player {
  id           String   @id @default(cuid())
  roomId       String
  room         Room     @relation(fields: [roomId], references: [id])
  nick         String
  isHost       Boolean  @default(false)
  accountId    String?                    // null = anônimo; preenchido se logou via Google
  connected    Boolean  @default(true)
  assignments  Assignment[]
  joinedAt     DateTime @default(now())
}

model Game {
  id          String   @id @default(cuid())
  roomId      String
  room        Room     @relation(fields: [roomId], references: [id])
  modeId      String
  phase       String                     // espelha o enum Phase do engine
  configSnap  Json                       // snapshot da config no início da partida
  result      Json?                      // GameResult resolvido no reveal
  assignments Assignment[]
  votes       Vote[]
  clues       Clue[]
  startedAt   DateTime @default(now())
  endedAt     DateTime?
}

model Assignment {
  id        String  @id @default(cuid())
  gameId    String
  game      Game    @relation(fields: [gameId], references: [id])
  playerId  String
  player    Player  @relation(fields: [playerId], references: [id])
  role      String                       // 'civilian' | 'impostor'
  isDealer  Boolean @default(false)
  secret    Json                         // payload secreto (NUNCA vai pro canal Ably)
}

model Vote {
  id        String @id @default(cuid())
  gameId    String
  game      Game   @relation(fields: [gameId], references: [id])
  voterId   String
  targetId  String
  phase     String
}

model Clue {
  id        String @id @default(cuid())
  gameId    String
  game      Game   @relation(fields: [gameId], references: [id])
  playerId  String
  text      String
  order     Int
}

enum RoomStatus { LOBBY IN_GAME }
```

---

## 13. Estrutura de pastas alvo

Monorepo — ver §1.1. Layout completo:

```
/apps
  /web                     # Next.js — app web E backend/API (tudo abaixo é relativo a apps/web)
    /app
      /api
        /rooms                 # criar/entrar em sala
        /games                 # iniciar/ação/voto/reveal/reset
        /games/[id]/me         # buscar SÓ o próprio segredo (ver §5)
        /ably/token            # token auth do Ably
        /auth/[...nextauth]    # Auth.js
      /(routes)
        /                      # landing: criar sala
        /room/[code]           # lobby + UI de partida
    /lib
      /game
        /engine                # máquina de fases (agnóstica ao modo)
        /modes                 # 1 arquivo por modo + index (registry)
        /win-rules             # catálogo de regras de vitória (puras)
        /content/library       # biblioteca PT-BR por categoria
      /realtime                # cliente/servidor Ably
      /db                      # prisma client (singleton)
      /validation              # schemas Zod compartilhados
      /session.ts              # cookie (web) + bearer token (nativos) — ver §1.1
    /components
    /prisma
      schema.prisma
    /public                    # manifest, ícones, assets PWA
    /e2e                       # Playwright
  /ios                     # Swift Package (SwiftUI) — ver apps/ios/README.md
  /android                 # Gradle/Kotlin (Jetpack Compose) — ver apps/android/README.md
/packages
  /api-contract            # contrato REST + realtime compartilhado (README.md + openapi.yaml)
```

---

## 14. PWA

- Instalável + responsivo (mobile-first — o uso real é no celular de cada jogador).
- `manifest` (nome, ícones, theme/background color), ícones e splash.
- Service worker via **Serwist**.
- **Sem** offline real e **sem** push notifications no MVP (jogo é online por natureza).

---

## 15. Variáveis de ambiente

```
DATABASE_URL=              # Neon (Postgres)
ABLY_API_KEY=             # só no servidor
AUTH_SECRET=              # Auth.js
AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=
NEXT_PUBLIC_APP_URL=      # para montar o link de convite da sala
```

---

## 16. Guardrails (o que NÃO fazer)

- ❌ WebSocket/servidor WS dentro da Vercel. Realtime é **só Ably**.
- ❌ Lógica de jogo dentro de componentes React. Toda regra vive em `/lib/game` e deve ser
  testável (de preferência funções puras).
- ❌ Publicar qualquer segredo (papel, palavra, dica, nome) no canal Ably. Ver §5.
- ❌ Confiar no cliente para papéis, votos ou vencedor — sempre resolver no servidor.
- ❌ `ABLY_API_KEY` no cliente. Use token via `/api/ably/token`.
- ❌ Acoplar o engine a um modo específico. Modo novo = arquivo novo no registry.
- ❌ Inventar regras de modos ainda não descritos pelo usuário.
- ✅ Validar toda entrada de API com Zod.

---

## 17. Como adicionar um modo novo (checklist)

Quando o usuário descrever um modo:
1. Criar `/lib/game/modes/<id>.ts` implementando `GameMode`.
2. Definir `configSchema` (o que o host configura), `supportedWinRules`, `contentSources`,
   `dealerMode`, `phases`.
3. Implementar `setup()` (papéis + segredos por jogador) e `resolveOutcome()`.
4. Adicionar conteúdo de `library` se aplicável.
5. Registrar no `/lib/game/modes/index.ts`.
6. Conferir que **nada** do engine/núcleo precisou mudar. Se precisou, repensar antes.
7. Validar o caminho de segredos (§5) e os eventos Ably (§4).

---

## 18. Ordem de construção (roadmap)

- **Fase 0 — Scaffold:** Next.js (App Router) + TS strict + Tailwind + Prisma/Neon +
  Auth.js + Ably + shell PWA (Serwist). Lint/format.
- **Fase 1 — Salas:** criar sala, link de convite, entrar com nick, lobby, presença
  (Ably + Postgres), login Google opcional.
- **Fase 2 — Engine genérico:** contrato de modo + registry, máquina de fases, catálogo de
  regras de vitória, loaders de conteúdo, fiação do realtime e do caminho de segredos.
- **Fase 3 — Modo 1 (`word-hint`).**
- **Fase 4 — Modo 2 (`hidden-name`).**
- **Fase 5 — Polish:** reconexão, casos de borda (jogador cai, host sai), PWA final.

---

## 19. Como trabalhar comigo (Claude)

- Antes de divergir de qualquer decisão 🔒, **pergunte**.
- Mantenha mudanças **com escopo** ao que foi pedido; não faça scope creep.
- O usuário é técnico, trabalha de forma interativa e prefere outputs diretos (links,
  comandos, código que roda) a resumos. Vá direto ao ponto.
- **`DESIGN.md` é a fonte de verdade visual.** Leia-o antes de construir qualquer UI. Até
  ele existir, use um baseline neutro e não invente uma identidade visual.
- Tudo em PT-BR na UI/conteúdo; identificadores em inglês.
