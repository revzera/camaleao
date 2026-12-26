# Conversa Fiada: como funciona

Aparece uma palavra rara do português. Cada um inventa uma definição com cara de dicionário, e a verdadeira entra no meio. Ganha ponto quem acha a verdadeira e quem engana os outros. De 3 a 12 pessoas, sem impostor.

## Opções do lobby

| Opção | Valores | Padrão |
|---|---|---|
| Palavras | 3, 5 ou 7 | 5 |
| Tempo pra escrever | 60, 90, 120 segundos ou sem limite | 90 |

A votação dura 60 segundos. Sem limite na escrita, também não há limite no voto.

## Uma palavra

1. A palavra aparece e todos escrevem no celular, até 80 letras. Dá pra mudar o texto até a escrita fechar.
2. As definições aparecem numeradas e embaralhadas, sem autor. Cada um vota numa, menos na própria. Dá pra trocar o voto até fechar.
3. Na revelação, as falsas em que ninguém caiu aparecem juntas (uma só vai sozinha). As outras abrem uma por uma, da que enganou menos gente pra que enganou mais. A verdadeira fica por último.

O host pode fechar a escrita ou a votação sem esperar quem falta. O botão só aparece depois que ele fez a parte dele.

## Pontos

| O que aconteceu | Pontos |
|---|---|
| Votou na verdadeira | 2 |
| Alguém votou na sua invenção | 1 por pessoa |
| Escreveu a definição verdadeira | 2, contados só na revelação |

O placar diz de onde veio cada ponto: "enganou", "achou" ou "sabia".

Quem somar mais ganha. Empate divide a coroa. Se ninguém pontuou, ninguém ganha. No fim aparece a mentira que enganou mais gente numa palavra só.

## Casos de borda

- **Acertou escrevendo:** o app não avisa na hora. O texto se junta com a verdadeira, e a pessoa só vê que aquela opção "é a dela".
- **Duas invenções iguais:** viram uma, com o texto de quem escreveu primeiro. Cada autor ganha 1 ponto por pessoa enganada. O aviso no celular é o mesmo do caso acima, pra não entregar qual foi.
- **Não escreveu:** vota normalmente.
- **Texto colado grande demais:** entra até a última palavra inteira que couber.
- **Tempo acabando com texto na tela:** o celular manda o rascunho sozinho.
- **Só sobrou uma opção pra pessoa:** não é escolha, então ela assiste. Se isso vale pra todos, a votação é pulada.
- **Saiu escrevendo:** o texto sai junto.
- **Saiu na votação:** o voto sai, mas a definição fica, porque sumir da lista diria quem escreveu. Na revelação o autor aparece como "Quem saiu".
- **Menos de 3 pessoas:** a partida acaba com os pontos que já tinha. Quem saiu não leva a coroa.
- **Mais de 12 pessoas na sala:** o lobby não deixa começar.

## Conteúdo

As palavras ficam em `apps/web/lib/game/content/library/conversa-fiada.ts`. Cada uma tem a classe, uma definição curta e outras formas de dizer a mesma coisa (`near`), usadas pra reconhecer quem escreveu a certa.

Pra acrescentar uma palavra: ela existe com certeza, o som não entrega o sentido, e a definição parece escrita por uma pessoa, sem ser mais longa nem mais caprichada que as inventadas. Depois rode `conversa-fiada.test.ts`.

## Pra quem mexe no código

- Comparação de textos em `modes/conversa-fiada-rules.ts`; o modo em `modes/conversa-fiada.ts`; uma rota só, `api/games/[id]/fiada`.
- Fases reaproveitadas: `answering`, `cardVoting`, `roundReveal` e `reveal`. Nunca `voting`, que é a votação de impostor do engine.
- **Segredo:** escrevendo, a sala só sabe quem já escreveu. Votando, só os textos numerados e quem já votou. Autor, voto e qual é a verdadeira saem só na revelação. O evento do Ably não leva texto.
- Todo texto passa por `polish`, inclusive a definição verdadeira: maiúscula, ponto final e espaço não podem entregar quem é quem.
- Toda jogada leva o `moment` da tela. É o que segura toque duplo e celular atrasado.
- `gainsOf` (em `conversa-fiada-rules.ts`) é a única conta de pontos: o servidor soma e as telas explicam com ela.
- As cartas da mesa são distribuídas por `components/tv/fiada-layout.ts`, que escolhe a grade com a letra maior.
- Os tempos da revelação, cena por cena, ficam em `components/tv/fiada-timing.ts`, usados pela TV, pela TV simples e pelo celular que espera por elas.
