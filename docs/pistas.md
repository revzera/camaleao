# Pistas: como funciona

Uma carta esconde uma resposta. As pessoas abrem pistas numeradas de 1 a 10 e tentam adivinhar com o mínimo delas. Pontos viram casas num tabuleiro, e quem chega primeiro ao fim ganha. De 3 a 20 pessoas, sem impostor.

## Opções do lobby

| Opção | Valores | Padrão |
|---|---|---|
| Quem chuta | **Na vez** ou **Livre** | Na vez |
| Quem confere | **Mediador** ou **App e galera** | Mediador no presencial, App e galera no online |
| Cartas de poder | Com ou Sem | Com |
| Tabuleiro | 30, 50 ou 70 casas | 50 |

O tipo da sala só decide o valor que vem marcado. Se o host escolheu "Quem confere" na mão, trocar o tipo da sala não desfaz. Os valores ficam congelados no início da partida.

## Uma carta

1. Aparece o tema, com as 10 pistas fechadas.
2. Quem está na vez escolhe um número. A pista abre pra todos e fica na mesa.
3. **Na vez:** só quem abriu chuta. **Livre:** todos têm um chute por pista, e o primeiro certo leva.
4. Ninguém acertou: a pessoa seguinte escolhe.
5. Acertou, ou acabaram as pistas: a resposta aparece e os bonecos andam.

Não há relógio pra escolher nem pra chutar. O host pode pular quem sumiu.

### Com mediador

Uma pessoa por carta, em rodízio. Só ela vê a resposta, e não chuta, não escolhe número nem usa carta de poder. No presencial ninguém digita; no online dá pra digitar, e os chutes aparecem na ordem, sem o app dizer se estão certos. O mediador toca em quem acertou e tem 4 segundos pra desfazer.

### Com app e galera

Todos digitam e o app confere, perdoando acento, artigo e letra trocada, e aceitando apelidos. Se ele recusar, dá pra **contestar**: a resposta aparece, os outros votam por 5 segundos e a carta acaba ali, valendo ou não. Empate ou nenhum voto: o host decide. Se foi o host que contestou, empate não vale.

## Pontos

Acertou com 1 pista aberta: 9 casas. Com 2, 8. Vai caindo até 1, que também é o que vale a 10ª pista.

O mediador anda uma casa por pista aberta, até 9, ou 10 se ninguém acertar.

Chegar exato ou passar do fim encerra a partida quando a carta acaba. Se dois chegam juntos, ganha quem tem mais pontos; igual, dividem.

## Cartas de poder

Cada um começa com 2. Quem não pontua numa carta ganha 1, até 3 na mão. Uma por pista. Todos veem qual carta foi usada e quantas cada um tem, nunca quais.

| Carta | Efeito |
|---|---|
| Trocar carta | Descarta a da mesa e abre outra. Uma vez por carta. |
| Chute extra | Mais um chute nesta pista. |
| Pista secreta | Abre uma pista só pra quem usou. Não conta nos pontos. |
| Congela | A pessoa escolhida não chuta na próxima pista. |
| Dobro | Se acertar esta carta, vale em dobro. Usa antes do chute. |

## Conteúdo

60 cartas em `apps/web/lib/game/content/library/pistas/`, 10 de cada tema: personalidade, lugar, objeto, acontecimento histórico, filme ou série e comida.

- Cada carta tem 13 pistas. O app sorteia 10 e embaralha as posições a cada vez.
- Cada pista tem nível (difícil, média ou fácil) e a página onde o fato foi conferido.
- Texto original, em primeira pessoa. Sem piada com tragédia de gente real.
- O teste `pistas.test.ts` reprova pista que entrega a resposta, sem fonte ou repetida.

Pra acrescentar uma carta, copie o formato de um arquivo de tema e rode esse teste.

## Pra quem mexe no código

- Regras puras em `modes/pistas-rules.ts`; o modo em `modes/pistas.ts`; uma rota só, `api/games/[id]/pistas`.
- Fases: `cluePicking`, `clueGuessing`, `clueMarked`, `clueContest`, `clueBoard` e `reveal`.
- **Segredo:** resposta, pistas fechadas, pista secreta e mãos nunca saem em `publicState` nem no Ably. Cada um busca o seu no GET da rota. O evento só avisa que algo mudou.
- Toda jogada leva o `moment` da tela em que a pessoa tocou. Se a pista já passou, o servidor recusa. É o que segura toque duplo e celular atrasado.
- **Modo TV (ainda não existe):** `card-scene.tsx` e `board-scene.tsx` só recebem estado público, não têm botão e se adaptam à largura. Uma tela de TV só precisa montar os dois.
