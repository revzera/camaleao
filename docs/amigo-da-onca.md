# Amigo da Onça: especificação

Modo novo do Camaleão. Uma carta pergunta quem da roda é mais provável de fazer algo. Todo mundo vota em segredo, e depois aparece quem votou em quem.

## Rodada

1. **Carta.** Sai do baralho com animação, vai ao centro em destaque e balança de leve enquanto é lida.
2. **Voto secreto.** Cada um toca em uma pessoa no próprio celular. Dá pra trocar até fechar.
3. **Votos abertos.** Mostra o mais votado e quem votou em quem. É a hora de se defender.
4. **Próxima carta.** Repete até acabar o número de cartas escolhido.

## Opções do lobby

| Opção | Valores |
|---|---|
| Quem vê a carta grande | **Todo mundo** (padrão) ou **Leitor**, escolhido pelo host |
| Baralhos | **Normal** (sempre disponível) e **Adulto** (18+, desligado por padrão) |
| Cartas por partida | 10 (padrão), 15 ou 20 |

Com leitor, os outros veem "Fulano está lendo" e os nomes para votar. Se o leitor sair da sala, o papel passa para o host.

## Cartas

- Texto original, escrito para o Camaleão. Outros jogos servem de inspiração de tom, nunca de cópia.
- Uma ilustração própria por carta, no estilo do app: contorno grosso, cores chapadas, sombra dura.
- Cada baralho tem o próprio verso.
- O baralho adulto pede confirmação do host e nunca se mistura ao normal sem ela.
- A mesma sala não repete carta até esgotar o baralho.

## Prêmios da noite

No fim da partida, uma tela por vez, como os destaques do final de um jogo de tiro competitivo:

| Prêmio | Critério |
|---|---|
| Amigo da Onça | Mais votos recebidos |
| Santinho | Menos votos recebidos |
| Dedo-duro | Votou mais vezes na mesma pessoa |
| Leitor de mentes | Votou mais vezes com a maioria |
| Do contra | Mais votos que ninguém acompanhou |
| Dupla implacável | As duas pessoas que mais votaram uma na outra |

Regras: só aparece prêmio com critério de fato atingido; empate divide; no máximo quatro por partida, para não cansar. A mesma tela serve aos outros modos, cada um com os próprios critérios.

## Encaixe no motor

- Fases: `cardReading`, `voting`, `roundReveal`, `reveal`.
- Voto por rodada passa pela trava única da partida.
- Durante a votação, a API só informa **quem já votou**, nunca em quem.
- Animação respeita "reduzir movimento" do celular.

## Em aberto

- Votar em si mesmo: sugestão é permitir.
- Quantas cartas ilustrar primeiro: sugestão é 40 no normal e 30 no adulto.
