# Ranking Maluco: como funciona

Sai uma pergunta sobre uma pessoa da roda e cinco coisas. Ela põe as cinco em ordem, e os outros tentam adivinhar essa ordem. De 3 a 16 pessoas, sem times e sem impostor.

## Opções do lobby

| As cinco coisas | O que é |
|---|---|
| **Misturado** (padrão) | Uma rodada com cartas prontas, a outra com o que a galera escrever |
| **Cartas prontas** | As cinco vêm do jogo. É o mais rápido |
| **A galera escreve** | Toda rodada, cada um escreve uma coisa |

O tamanho segue a mesma conta do [Na Medida](na-medida.md): uma volta, duas voltas (padrão com 3 e 4 pessoas) ou 8 rodadas (só com mais de 8 pessoas).

## Uma rodada

1. **Escrita** (só nas rodadas escritas): todos, menos quem está na berlinda, escrevem uma resposta de até 36 letras. Se vier menos de cinco diferentes, o jogo completa com as prontas. Se vier mais, sorteia cinco.
2. **Ordem:** todo mundo ordena ao mesmo tempo, em segredo. Dá pra mudar até fechar. Fecha sozinho quando todos mandam.
3. **Revelação:** abre do 5º ao 1º, com o rosto de quem acertou cada posição e de quem escreveu cada coisa. Depois entra o placar, somado com o das outras rodadas.

A primeira pessoa é sorteada. Depois a vez segue a ordem da mesa.

## Pontos

Cada coisa na posição certa vale 1. Quem acerta as cinco leva 7. Quem está na berlinda ganha a média de quem palpitou, arredondada. Quem somar mais ganha, e empate divide a coroa. Se ninguém fez ponto, ninguém ganha.

## Casos de borda

- **A pessoa da berlinda sai antes de mandar a ordem:** a rodada não vale e passa pra próxima.
- **Sai depois de mandar:** a rodada continua. Ela não pontua.
- **Demora:** não há relógio. O host fecha a escrita, fecha os palpites depois que a ordem certa chegou, ou passa a vez.
- **Alguém sai enquanto os outros mandam:** se só faltava essa pessoa, a fase fecha.
- **Ficaram menos de 3:** a partida acaba com o placar que tiver.

## Segredo

Enquanto a rodada está aberta, a sala só sabe quem já mandou. Nenhuma ordem sai no estado da partida nem nos avisos, e ninguém vê quem escreveu o quê. Cada pessoa busca só o que é dela em `GET /api/games/[id]/ranking`.
