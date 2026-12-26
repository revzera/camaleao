# Na Medida: como funciona

O ponteiro gira e cai num ponto secreto entre dois lados. Uma pessoa vê onde e escreve uma dica daquele nível (no meio de Péssimo e Perfeito: "comer pizza de ontem"). Os outros param o ponteiro onde acham que é. De 3 a 16 pessoas, sem times e sem impostor.

## Opções do lobby

| Jeito | Régua |
|---|---|
| **Quão bom é isso?** (padrão) | Sempre de Péssimo a Perfeito. A dica é uma situação daquele nível |
| **Réguas malucas** | Dois opostos por rodada, como "Faria de graça" e "Nem por um milhão" |

| Tamanho | O que é | Padrão pra |
|---|---|---|
| **Uma volta** | Todo mundo é o Medidor uma vez | 5 a 10 pessoas |
| **Duas voltas** | Todo mundo é o Medidor duas vezes | 3 e 4 pessoas |
| **8 rodadas** | Só 8 pessoas são o Medidor. Só aparece com mais de 8 | 11 a 16 pessoas |

Se o host não escolher, o padrão acompanha quem entra e sai do lobby. O valor fica congelado no início.

## Uma rodada

1. **Situação:** o ponteiro gira no celular do Medidor e só ele vê onde caiu. Escreve até 60 letras. Pode girar de novo uma vez. Se travar, a tela dele sugere um assunto, que ele pode ignorar e que ninguém mais recebe.
2. **Ponteiro:** a situação aparece pra todos. Cada um arrasta e confirma no botão, ou segurando o próprio rosto no ponteiro. Dá pra mudar até fechar. Fecha sozinho quando todos confirmam, ou quando o host manda.
3. **Revelação:** os ponteiros entram, a tampa abre e os pontos saem.

O primeiro Medidor é sorteado. Depois a vez segue a ordem da mesa.

## Pontos

| Distância do ponto | Vale |
|---|---|
| até 4 | 4 (na mosca) |
| até 10 | 3 |
| até 18 | 2 |
| até 28 | 1 |
| mais que isso | 0 |

O Medidor ganha a média de quem confirmou, arredondada. Quem somar mais ganha, e empate divide a coroa. Se ninguém fez ponto, ninguém ganha.

No fim aparecem dois destaques: quem mais acertou na mosca (some se mais de 3 empatarem) e a dica mais clara.

## Casos de borda

- **Medidor sai antes da situação:** a rodada não vale e passa pro próximo.
- **Medidor sai depois da situação:** a rodada continua. Ele não pontua.
- **Medidor demora:** não há relógio. O host pode passar a vez, com confirmação. Quem perdeu a vez não ganha outra.
- **Ninguém confirmou:** o host pode fechar mesmo assim. O ponto aparece e ninguém ganha nada.
- **Mexeu e não confirmou de novo:** vale o último lugar confirmado.
- **Alguém sai enquanto os outros marcam:** se só faltava essa pessoa, a rodada fecha.
- **Ficaram menos de 3:** a partida acaba com o placar que tiver.
- **Toque duplo ou atrasado:** cada jogada leva o número da rodada e do giro. Se já mudou, é ignorada.

## O segredo

O ponto fica só no servidor até a revelação. O estado da sala e o evento em tempo real não têm o ponto nem os ponteiros, só quem já confirmou, na ordem da mesa. A rota `GET /api/games/[id]/medida` devolve o ponto apenas pro Medidor, e pra cada um só o próprio ponteiro. Escrever o número do ponto na situação é combinado da mesa: o app não barra.

## Conteúdo

Os assuntos sugeridos (`medidaIdeas`) e os 175 pares de opostos (`medidaPairs`, até 24 letras de cada lado) ficam em `lib/game/content/library/na-medida.ts`, e a sala lembra os que já saíram.

## Na TV

Tem cena própria (`components/tv/na-medida-scene.tsx`) e tela na TV simples. O mostrador fica parado no mesmo lugar em todas as fases.

Os ponteiros são sempre retos, com o rosto em cima da própria linha. Quem encostaria no vizinho entra uma fileira pra dentro. Com 10 ou mais pessoas, ou 4 no mesmo lugar, os rostos se juntam: um ponteiro por fatia. Isso só acontece depois que a tampa abre, porque antes o grupo entregaria o ponto.

No desenho, a borda de cada fatia fica meio passo depois do limite. Assim nenhum ponteiro para em cima da linha.

Os tempos estão em `components/tv/na-medida-timing.ts`, e o celular espera por eles.
