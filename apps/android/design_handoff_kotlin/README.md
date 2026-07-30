# Handoff: Camaleão — aplicação inteira (para reescrita em Kotlin / Android)

## Overview

**Camaleão** é um jogo de festa presencial (impostor / dedução social) em PT-BR, jogado
com os celulares na mão e a conversa acontecendo na mesa. Este pacote documenta **todo o
design da aplicação** — o sistema visual "Festa", os 10 componentes primitivos e as
**32 telas** distribuídas entre o jogo principal e os 4 modos de jogo — com precisão
suficiente para reconstruir tudo em Kotlin/Jetpack Compose sem consultar o Figma
(não existe arquivo Figma; o design nasceu em HTML).

## About the Design Files

Os arquivos HTML/JSX incluídos em `reference/` são **referências de design** — protótipos
navegáveis que mostram aparência e comportamento pretendidos. **Não são código de
produção para portar linha a linha.** A tarefa é **recriar esses designs em Jetpack
Compose**, usando as convenções idiomáticas do Android (Composables, state hoisting,
Navigation, Material3 como base estrutural apenas).

O `compose/` traz os tokens já convertidos para Kotlin — comece por ali.

## Fidelity

**Alta fidelidade (hifi).** Cores, tipografia, espaçamento, raios, sombras e estados
são finais. Reconstrua pixel a pixel: o design tem uma linguagem visual muito específica
(risografia / noite de jogo de tabuleiro) que se perde com substituições "equivalentes"
do Material.

### Os três erros que destroem o design

1. **Usar elevação/sombra do Material.** A sombra do Festa é **dura, sem blur** — uma
   cópia sólida da forma em tinta, deslocada 4dp para baixo-direita. `Modifier.shadow()`
   do Compose sempre borra; use o `Modifier.hardShadow()` fornecido em `FestaSurface.kt`.
2. **Bordas finas ou ausentes.** A borda de tinta de **2.5dp** é estrutural, não
   decorativa. Todo elemento — botão, card, input, avatar, chip — tem contorno.
3. **Modo escuro.** Não existe. O sistema é **claro apenas**. Force `light` e desative
   o seguimento do tema do sistema.

---

## Design Tokens

Todos já convertidos em `compose/Color.kt`, `compose/Dimens.kt`, `compose/Type.kt`.
Os valores canônicos em CSS estão em `reference/tokens/` caso precise conferir.

### Cores

| Token | Hex | Uso |
|---|---|---|
| `Paper` | `#F6EDDC` | fundo da página — osso quente |
| `Paper2` | `#EFE3C9` | card alternativo / painel afundado |
| `Paper3` | `#E2D2AE` | tom mais profundo — chips neutros, poços |
| `Ink` | `#211B14` | quase-preto quente — texto, bordas, sombra |
| `InkSoft` | `#7A6C57` | texto secundário |
| `InkFaint` | `#A99A82` | placeholder / desabilitado |
| `Tomato` | `#E14B33` | acento primário · impostor · perigo |
| `Marigold` | `#F4B53F` | destaque · tags · "selecionado" |
| `Teal` | `#1E8F76` | sucesso · presença · vitória dos civis |
| `Indigo` | `#3A47A6` | acento frio · informação |

**Cores de jogador** (seletor de 8 na entrada, nesta ordem): tomato `#E14B33`,
marigold `#F4B53F`, teal `#1E8F76`, indigo `#3A47A6`, magenta `#C0418A`,
sky `#3E8FD0`, plum `#7A4FB5`, olive `#8A9A3B`.

**Papéis:** civil → marigold; impostor → tomato.

### Espaçamento

`4 · 8 · 12 · 16 · 20 · 28 · 40 · 64` (dp). Use a escala; não invente valores intermediários.

### Raios

tags `8` · inputs/chips `13` · botões `14` · card `18` · card-de-baralho/painel `22` ·
pontos de presença `50%`. **Avatar é proporcional: `size * 0.32`.**

### Bordas e elevação

- Borda padrão **2.5dp** de `Ink`; variante fina **2dp**; anel de seleção do avatar **3.5dp**.
- Sombra dura, offset x==y, sem blur: `sm 2dp` · `padrão 4dp` · `lg 5dp` · `pressionada 1dp`.
- Input em repouso tem um inset sutil (`rgba(33,27,20,0.06)`, offset 2dp) para ler como
  "papel afundado"; **ao focar troca para a sombra dura de 4dp**.

### Movimento

- Press: **120ms**; transições gerais: **180ms**; easing `CubicBezierEasing(0.2f, 0f, 0.1f, 1f)`.
- **Gesto assinatura:** ao pressionar, o elemento desloca `+2dp, +2dp` e a sombra
  encolhe de 4dp para 1dp — afunda dentro da própria sombra. Vale para botões, cards
  interativos e tiles de voto.

### Textura

Grão de risografia sobre toda a tela: ruído fractal em escala de cinza, tile de
**160×160**, **opacidade 0.08**, blend **multiply**, fixo (não rola com o conteúdo) e
não-interativo. No Android: um PNG de ruído sem emenda em `res/drawable`, desenhado
num overlay no topo do Scaffold que ignora toques.

### Tipografia

Duas famílias do Google Fonts, **auto-hospedadas** (`res/font/`):
**Bricolage Grotesque** (display/headline, pesos 600/700/800) e
**Hanken Grotesk** (corpo, pesos 500/600/700).

| Estilo | Família | Tam. | Peso | Entrelinha | Tracking |
|---|---|---|---|---|---|
| Display XL (wordmark) | Bricolage | 58sp* | 800 | 0.92 | −0.04em |
| Display LG (títulos de tela) | Bricolage | 38sp | 800 | 1.0 | −0.03em |
| Display MD (palavra secreta, veredito) | Bricolage | 30sp | 800 | 1.04 | −0.03em |
| Headline | Bricolage | 19sp | 700 | 1.15 | −0.02em |
| Body LG | Hanken | 17sp | 500 | 1.42 | 0 |
| Body | Hanken | 15sp | 500 | 1.4 | 0 |
| Body SM | Hanken | 14sp | 600 | 1.4 | 0 |
| Tag / eyebrow | Bricolage | 11sp | 700 | 1.2 | **+0.1em, MAIÚSCULAS** |
| Caption | Hanken | 13sp | 600 | 1.3 | 0 |

\* No web é `clamp(54px, 15vw, 78px)`; num telefone de 390dp resolve para ~58sp.

**Tag é o motivo recorrente do sistema** — a etiqueta impressa (SALA, FASE, HOST,
4 NA SALA). Compose não tem `text-transform`: passe o texto já em maiúsculas.

### Unidades

O design foi feito num canvas de **390px de largura** (iPhone). **1 px CSS = 1 dp**;
use os números como estão, sem reescalar. Alvos de toque nunca abaixo de **44dp**.

---

## Componentes

Dez primitivos. Todos são a mesma receita — sombra dura + preenchimento + borda de tinta
— em raios e cores diferentes. Implemente `festaSurface()` uma vez (fornecido) e componha.

### Button
Variantes de preenchimento: `primary` (Ink, texto Paper — CTA padrão) · `accent`
(Tomato, texto Paper — ação de alta energia) · `gold` (Marigold, texto Ink) ·
`teal` (Teal, texto Paper) · `secondary` (Paper, texto Ink) · `ghost` (só texto).
Tamanhos: `sm` padding 8×16, texto 14 · `md` 13×22, texto 16 (**alvo de 46dp, padrão**) ·
`lg` 16×26, texto 18. Raio 14, borda 2.5, sombra 4 → 1 ao pressionar com deslocamento
de 2dp. Fonte Bricolage 700, tracking −0.01em. `fullWidth` estica. `loading` mostra
rótulo de carregando e bloqueia interação. Desabilitado: opacidade 0.45.

### IconButton
Quadrado arredondado só com ícone. Variantes `surface` (Paper) · `accent` (Tomato) ·
`ghost` (transparente). Lado padrão **46dp**. Sempre forneça `contentDescription`.

### Input
Campo "papel afundado": Paper, borda 2.5 Ink, raio 13, padding 13×16, texto Hanken 600
16sp. Em repouso tem inset sutil; **ao focar ganha a sombra dura de 4dp**. Placeholder
em `InkSoft`. `error` troca a borda para Tomato. `align = center` é usado para códigos
de sala. Usos: nick, palavras customizadas, código de sala.

### Card
Container base de tudo. Variantes `default` (Paper) · `sunken` (Paper2, sombra mais
leve) · `accent` (Tomato) · `gold` (Marigold) · `teal` (Teal). Raio 18, borda 2.5,
sombra 4. `interactive` adiciona o gesto de press. `tilt` gira alguns graus (o toque
lúdico de adesivo). `padding` interno configurável.

### Avatar
Adesivo "squircle": quadrado colorido com a **primeira letra do nick** em Bricolage 800,
tamanho de fonte `size * 0.42`, raio `size * 0.32`, borda 2.5 (ou **3.5 quando `ring`**,
marcando seleção/vez), sombra dura `size * 0.07`. `connected`: ponto de presença no
canto inferior direito, diâmetro `max(11, size * 0.3)`, borda 2dp Ink — **Teal quando
conectado, Paper3 quando não, ausente quando null**. `tilt` gira em graus.
Tamanhos usados no app: 34 · 36 · 40 · 42 · 44 · 52 · 66.

### Badge
A etiqueta impressa. Padding 3×9, raio 8, borda 2dp, Bricolage 700 11sp, tracking
+0.1em, **maiúsculas**. Tons: `gold` (padrão) · `neutral` (Paper3) · `paper` ·
`impostor`/`danger` (Tomato) · `civilian` · `success` (Teal) · `info` (Indigo).
Aceita ícone à esquerda (~11dp).

### Icon
Glifos **Lucide** monocromáticos, tingidos em `currentColor`. Os SVGs usados estão em
`reference/assets/icons/`. No Android, importe-os como `ImageVector` (Vector Asset do
Android Studio aceita SVG) e tinja com `tint`. Tamanhos típicos 11–30dp.

### GameHeader
Faixa colorida no topo com borda de tinta embaixo (2.5dp): eyebrow em maiúsculas sobre
um valor display robusto (código da sala, título da fase), com texto de fase opcional à
direita e um slot de ação (ex.: botão copiar). Cor da faixa por padrão Tomato — **cada
modo de jogo usa uma cor diferente aqui, e é assim que o jogador sabe em que modo está.**

### PlayerCard
Linha do roster: avatar + presença, nick, marcadores de host (tag dourada "Host") e de
"você", destaque marigold quando é a vez (`isTurn`), e um slot de badge à direita para
papel/voto/status.

### SecretCard
A carta de papel do jogador, no formato de carta de baralho (raio 22). Tem uma **capa
de "toque para revelar"** que protege contra olhares por cima do ombro. Revelada mostra:
civil → a palavra sobre Paper, com eyebrow de categoria opcional; impostor → a dica +
aviso, sobre Tomato. `compact` reduz padding e tamanho da palavra para uso acima do
campo de dica.

### VoteOption
Tile grande e selecionável da grade de votação: avatar adesivo sobre o nick.
**Selecionado preenche com a cor do jogador e aprofunda a sombra.** `votes` mostra a
contagem ao vivo; `null` esconde (votação secreta).

---

## Telas

**32 telas no total.** O app principal tem 8; cada modo de jogo tem seu próprio fluxo.
Cada arquivo em `reference/` abre no navegador com uma barra de navegação acima do
telefone que pula entre as telas — **use isso como fonte de verdade visual.**

### Jogo principal — `reference/app/index.html` (8 telas)

1. **Landing** — criar sala; campo de nome + "Criar sala", emoldurado por avatares
   adesivos inclinados.
2. **Entrar** — entrar com nick, seletor de 8 cores em adesivo, prévia do avatar ao vivo.
3. **Lobby** — faixa colorida no topo, roster de adesivos, config do host (cards de modo,
   fonte de conteúdo, regra de vitória).
4. **Dicas** (`clueGiving`) — a carta secreta no topo, de quem é a vez, o campo de dica
   quando é sua vez, e a lista corrente de dicas.
5. **Discussão** — prompt de conversa em voz alta + recapitulação das dicas; host abre
   a votação.
6. **Votação** — "Quem é o impostor?", pips de progresso robustos, grade de 2 colunas de
   tiles de candidatos, confirmação pós-voto.
7. **Palpite** (`impostorGuess`) — o impostor tenta adivinhar a palavra; estado de espera
   para os demais.
8. **Resultado** (`reveal`) — veredito em pôster (teal se os civis vencem / tomato se o
   impostor vence), o impostor revelado, e os cards de palavra vs. dica. Host "Jogar de novo".

### Modo "Quem te Conhece Melhor" — `reference/modo-quem-conhece/` (8 telas)
Lobby · Meu time · P1 Colega · P2 Time · P3 Alvo · Espera · Revelação · Placar.

### Modo "Quem Sou Eu" — `reference/quem-sou-eu/` (5 telas)
Votação · Espera (alvo) · Tela principal · Encerrar (host) · Revelação.

### Modo "Quem Sabe Mais?" — `reference/quem-sabe-mais/` (8 telas)
Lobby · Pergunta · Espera · Revelação · Final palpite · Aposta · Final revelação · Placar.

Perguntas de resposta numérica; vence quem chega mais perto **sem estourar**; moedas
acumulam por rodada e a rodada final tem aposta (acertou o vencedor dobra, errou perde).
Cor de assinatura no header: **Marigold**. Componentes próprios deste modo:
- **Coin** — disco Marigold, borda 2dp Ink, com anel interno de Paper (`inset 0 0 0 2px`).
- **Keypad** — teclado numérico 3×4; teclas 54dp de altura, Bricolage 800 24sp,
  raio 14, borda 2.5, sombra 3dp. Display do valor em 64sp. Máx. 6 dígitos, sem zero à
  esquerda. Tecla de apagar em Paper2; canto inferior direito é um espaçador inerte.
- **Slider de aposta** — trilho com accent Tomato + três atalhos (Nada / Metade / Tudo).

### Tours dos modos — `reference/tours-modos/`
Telas de onboarding que explicam cada modo antes da primeira partida.

---

## Interactions & Behavior

- **Press** — o gesto assinatura (deslocar 2dp, sombra 4→1, 120ms). Aplique em todo
  elemento tocável. É o principal feedback tátil do app; não substitua por ripple do
  Material. Se quiser, adicione haptics leve (`HapticFeedbackType.LongPress`) no toque.
- **Revelar carta secreta** — a capa exige toque deliberado; considere exigir manter
  pressionado no Android, já que o telefone circula pela mesa.
- **Revelação encenada** — nas telas de revelação dos modos, os resultados aparecem um
  por vez sob comando do host (botão "Revelar <nome>"), não todos de uma vez. É o
  momento dramático do jogo; preserve o ritmo.
- **Presença** — pontos teal indicam quem está conectado; avatares de quem ainda não
  respondeu ficam esmaecidos (opacidade 0.4).
- **Poderes do host** — só o host avança fases, abre votação e pode pular quem faltou.
  A UI precisa distinguir claramente host de convidado.
- **Rotação** — o app é retrato apenas; trave a orientação.
- **Tela sempre ligada** — considere manter a tela acesa durante a partida (o telefone
  fica parado na mesa por longos períodos).

## State Management

O jogo é **multiplayer em tempo real e presencial**: vários telefones, uma sala, um host.
O que o design assume existir:

- **Sala** — código de 4 caracteres, lista de jogadores, quem é o host, modo escolhido,
  configurações (nº de rodadas, fonte de conteúdo, regra de vitória).
- **Jogador** — id, nick, cor (das 8), conectado, é host, é você.
- **Fase** — máquina de estados por modo; as telas mapeiam 1:1 para fases. Cada modo
  tem sua própria sequência (ver lista de telas).
- **Estado por rodada** — papéis atribuídos, palavra/dica secreta, dicas dadas, votos,
  palpites, moedas, apostas.
- **Sincronização** — transições de fase são disparadas pelo host e propagadas para
  todos. Os estados de espera ("aguardando os outros") existem em quase todo modo.

Nada disso é decisão de design — cabe à arquitetura Android (ViewModel + fluxo de
estado + camada de rede). O design só exige que **todo estado de espera tenha uma tela**
e que **as transições sejam imediatas quando o host age**.

## Assets

- **Ícones** — Lucide (ISC License), em `reference/assets/icons/`. Importe como vetores.
- **Fontes** — Bricolage Grotesque e Hanken Grotesk, Google Fonts (SIL Open Font
  License). Os woff2 estão em `reference/assets/fonts/`; para Android baixe os **TTF
  estáticos** nos pesos listados acima.
- **Ícones do app** — `reference/assets/app-icons/` traz o ícone do produto. Para a
  Play Store você precisará gerar o adaptive icon (foreground/background) e a arte de
  destaque de 512×512.
- **Grão** — não há asset; é ruído gerado. Exporte um PNG de 160×160 sem emenda a partir
  do SVG em `reference/tokens/texture.css`, ou gere programaticamente.

## Files

```
compose/           tokens já convertidos para Kotlin — comece aqui
  Color.kt         todas as cores + enum PlayerColor
  Dimens.kt        espaçamento, raios, bordas, sombras, layout, movimento
  Type.kt          as duas famílias e os 9 estilos de texto
  FestaSurface.kt  hardShadow() + festaSurface() + o gesto de press

reference/         os protótipos HTML — abra no navegador
  app/             o jogo principal, 8 telas
  modo-quem-conhece/  8 telas
  quem-sou-eu/        5 telas
  quem-sabe-mais/     8 telas
  tours-modos/        onboarding dos modos
  components/      os 10 primitivos: fonte JSX e specs .d.ts (com sufixo .txt) + .prompt.md
  tokens/          os tokens canônicos em CSS
  assets/          ícones, fontes, ícones de app
  styles.css       ponto de entrada que importa todos os tokens
```

Os `.prompt.md` de cada componente em `reference/components/` trazem orientação de uso
escrita para cada primitivo — vale ler antes de implementar o equivalente Compose.
Os arquivos de código vêm com sufixo `.txt` (ex.: `Button.jsx.txt`, `Button.d.ts.txt`)
para não colidirem com o design system de origem; remova o sufixo para lê-los com
destaque de sintaxe.

## Ordem sugerida de implementação

1. Fontes em `res/font/` + `Type.kt` compilando.
2. `Color.kt`, `Dimens.kt`, `FestaSurface.kt` — e um preview provando que a sombra dura
   e o press estão certos. **Não avance antes disso ficar convincente**; tudo depende.
3. Os primitivos, nesta ordem: Card → Button → Avatar → Badge → Input → IconButton.
4. O overlay de grão no Scaffold raiz.
5. As 8 telas do jogo principal (é o fluxo completo e exercita quase todo componente).
6. Os componentes de jogo (GameHeader, PlayerCard, SecretCard, VoteOption).
7. Um modo de jogo por vez.
