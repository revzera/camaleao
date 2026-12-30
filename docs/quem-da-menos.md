# Quem Dá Menos

Dois times leiloam com quantas dicas o próprio pivô acerta uma palavra. De 4 a 16 pessoas.

## Partida

1. **Times:** o app divide a sala e escolhe um pivô por time. Cada um pode virar pivô ou trocar de time, e o host pode embaralhar.
2. **Lista:** são 7 palavras para a partida toda. Todos veem a lista, menos os dois pivôs.
3. **Lances:** os times se alternam baixando o número de dicas, de 5 a 1, até alguém duvidar. Um lance de 1 já fecha. Quem abre se alterna a cada palavra.
4. **Dicas:** quem prometeu menos fala uma palavra por dica, em voz alta. Não vale pedaço da palavra nem tradução. Sinônimo vale como dica, mas o pivô precisa dizer a palavra da lista. O time marca no celular se o pivô acertou.
5. **Ponto:** o pivô acertou, é do time dele. As dicas acabaram, é do outro.
6. **Fim:** ganha quem fizer 4 pontos.

O app nunca sugere dica: ele mostra as palavras, registra os lances e conta.

## Opções do host

- **Jeito:** com leilão, ou sem (os times se revezam, sempre com 3 dicas).
- **Palavras:** misturado, do dia a dia, coisa de Brasil ou difícil de explicar.
- **Tempo por dica:** 20, 30 ou 45 segundos.

## Tempo esgotado

- No lance: quem abre a palavra vai de 5, e quem responde duvida.
- Na dica: conta como erro.

## Quando alguém sai

- **Pivô:** entra outra pessoa do time. Como ela já viu a lista, as palavras que faltam são trocadas e a da vez recomeça.
- **Time com uma pessoa só:** recebe alguém do outro, se lá houver três ou mais. Senão, a partida acaba com o placar do momento.

## Segredo

A palavra da vez e as próximas nunca saem em `publicState` nem no canal da sala, e a TV mostra só as já jogadas: os pivôs olham para ela. Quem pode ver busca em `GET /api/games/[id]/leilao`.

## Correção

Na revelação, o host pode dar o ponto ao outro time se alguém marcou errado.
