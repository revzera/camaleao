# Stop: como funciona

Uma letra é sorteada e todo mundo corre pra preencher os temas com palavras que comecem com ela. Quem completa tudo grita STOP e para a galera. De 2 a 16 pessoas, sem times.

## Opções do lobby

| Opção | Valores |
|---|---|
| **Temas** | De 4 a 10. O jogo sugere 24, o host pode escrever outros (até 24 letras) e sortear. Os oito primeiros já vêm escolhidos |
| **Letras** | 3, 5 (padrão) ou 8. Nenhuma se repete na partida |
| **Tempo por letra** | 60, 90 (padrão) ou 120 segundos |

As letras H, K, Q, W, X, Y e Z ficam de fora, porque quase nada começa com elas.

## Uma letra

1. **Sorteio:** o host sorteia. A letra roda na tela por uns três segundos, e só então dá pra escrever.
2. **Escrita:** o botão STOP libera quando todos os temas têm uma palavra com a letra. Acento não conta, e o artigo não atrapalha: "O Rei Leão" serve pra O e pra R.
3. **Stop:** alguém gritou ou o tempo acabou. Os celulares entregam o que estava escrito, completo ou não, em até quatro segundos.
4. **Conferência:** um tema por vez, com as respostas de todo mundo. Tocar numa resposta contesta, tocar de novo desfaz.
5. **Placar parcial:** os pontos da letra somam com os das outras.

## Pontos

| Resposta | Pontos |
|---|---|
| Só você deu | 10 |
| Repetida | 5 pra cada um |
| Em branco, com a letra errada ou derrubada | 0 |

Uma resposta cai quando mais da metade dos outros contesta. O voto é na palavra: vale pra todo mundo que escreveu a mesma coisa, e quem escreveu não vota nela. Quem somar mais ganha, e empate divide a coroa.

## Casos de borda

- **Dois STOP quase juntos:** vale o primeiro. O segundo só entrega as respostas.
- **Página recarregada:** o que foi escrito é guardado aos poucos, e volta.
- **Sem internet na hora do STOP:** o celular tenta de novo dentro do prazo. Se não der, vale o último que ficou guardado.
- **Alguém sai:** as respostas dela somem da conferência. Se só faltava a entrega dela, a conferência abre.
- **Ficou uma pessoa só:** a partida acaba com o placar que tiver.

## Segredo

Durante a escrita, a sala só sabe quantos temas cada um já preencheu. As respostas saem no estado da partida um tema por vez, na conferência. A letra só sai depois do sorteio. Cada pessoa busca as suas em `GET /api/games/[id]/stop`.
