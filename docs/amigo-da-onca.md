# Amigo da Onça: especificação

Modo novo do Camaleão. Uma carta pergunta quem da roda é mais provável de fazer algo. Todos votam em segredo, os votos se abrem e o mais votado leva a carta. Quem juntar as cartas primeiro é coroado o Amigo da Onça.

## Rodada

1. **Carta.** Sai do baralho com animação, vai ao centro e balança de leve enquanto é lida.
2. **Voto secreto.** Grade com o avatar de cada um. Dá pra trocar até todos votarem e pode votar em si mesmo. Rodapé: "5 de 8 votaram".
3. **Revelação.** Dois segundos de suspense, o mais votado aparece grande e a carta voa pra pilha dele. Quem levou se veste do tema da carta (saco na cabeça na de vergonha, cartola na de dinheiro). Depois, quem votou em quem, um voto por vez. Se todo mundo votou na mesma pessoa, a onça dá uma patada na carta.
4. **Próxima carta**, até alguém atingir a meta.

## Empate

1. Revota relâmpago de 10 segundos, só entre os empatados.
2. Empatou de novo: a carta rasga e cada empatado leva meia carta, sejam dois ou mais.

## Opções do lobby

| Opção | Valores |
|---|---|
| Quem vê a carta grande | Todo mundo ao mesmo tempo, ou um **leitor** escolhido pelo host |
| Baralhos | **Normal**, e **Adulto** (18+) como extra |
| Cartas pra ganhar | 4 (rápida), 5 (normal) ou 7 (longa) |

Com leitor, só ele vê a carta e lê em voz alta. A votação já nasce aberta pra todos, sem botão de liberar; o texto aparece pra sala na revelação.

## Cartas

- Texto original. Jogos de carta parecidos servem de inspiração de tom, nunca de cópia: nome e perguntas são das editoras.
- Primeira versão: carta de baralho, com cor, naipe e uma onça fantasiada por **tema** (falsidade, ego, amor, dinheiro, vergonha, trabalho, festa, redes, caos, futuro e +18). O verso é igual em todas. Imagem única por carta fica pra depois.
- Tom ácido, pra doer um pouco em quem leva. O alvo é o comportamento, nunca aparência, corpo, origem ou crença.
- A sala não repete carta até esgotar o baralho.

## Fim da partida

Prêmios um por um, como os destaques do final de partida de CS. Cada um entra como carta, com o avatar:

| Prêmio | Critério |
|---|---|
| Narcisista | Mais votou em si mesmo |
| Perseguidor | Mais votos na mesma pessoa |
| Maria vai com as outras | Mais votou junto com a maioria |
| Do contra | Mais vezes votou sozinho |
| Santinho | Menos votos recebidos |
| Indeciso | Mais trocou de voto antes de fechar |

Depois a tela escurece, a coroa de onça cai no avatar do vencedor e aparece "Amigo da Onça oficial". "Jogar de novo" fica fixo embaixo. Prêmio só aparece se o critério aconteceu de fato.

## Encaixe no motor

- Fases: `cardVoting`, `roundReveal`, `reveal`. O voto não usa a fase `voting`, que é a do impostor: ela proíbe voto em si mesmo e encerra a partida.
- Voto passa pela trava única da partida. A troca de voto é contada, por causa do Indeciso.
- Durante a votação, a API informa só **quem já votou**, nunca em quem.
- Placar em meias cartas (inteiro), pra não somar fração.
- A animação respeita "reduzir movimento".

## Casos de borda

- Leitor que sai da sala: o host passa a ler.
- Quem votou em alguém que saiu vota de novo.
- Com menos de 3 pessoas, a partida acaba e vence quem tiver mais cartas.
- Duas pessoas chegam juntas na meta por meia carta: as duas são coroadas.
- O host pode fechar a votação sem esperar quem falta, se alguém já votou.
- Quando teve revota, o resultado mostra os votos dela, que são os que decidiram a carta, e diz quem empatou e ficou de fora.
- Os prêmios contam a primeira votação de cada carta, não a revota. Se valer pra todo mundo, o prêmio não sai.

## Guardados pra depois

- Áudio ao contrário.
- Duas verdades e uma mentira.
