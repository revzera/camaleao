# Fase "jogo liso"

Objetivo: o jogo roda bem no celular fraco e na internet ruim de qualquer colega. As animações novas
ficam fora da `main` até tudo aqui passar.

## Metas

| O quê | Como medir | Meta |
|---|---|---|
| Abrir (entrada, sala, TV) | celular 4x mais lento, 4G | conteúdo em até 2,5 s |
| Tela presa ao abrir | tarefas longas (TBT), 4x | até 300 ms |
| Tela pulando | CLS | até 0,1 |
| Animações no celular fraco | 6x mais lento, os 10 modos | 50 quadros/s ou mais, p95 até 34 ms |
| Animações na TV fraca | 4x mais lento, os 10 modos | 50 quadros/s ou mais, p95 até 34 ms |
| Toque | resposta visual (INP), 6x | até 200 ms |
| Memória | várias partidas seguidas | não cresce sem parar |
| Resposta do servidor | sala cheia, todos jogando junto | metade em até 0,5 s, p95 em até 1,5 s |
| Estabilidade | partidas dos 10 modos | zero erro de tela, zero partida presa |

## Situações que precisam funcionar

1. Internet cai no meio da vez e volta.
2. Internet lenta, com respostas fora de ordem: a tela nunca volta no tempo.
3. Celular bloqueado e desbloqueado: a tela se atualiza na hora.
4. Página recarregada em qualquer fase.
5. Toque duplo e pedido repetido.
6. Avisos em tempo real fora do ar: o jogo continua pela consulta.
7. Servidor respondendo erro por alguns segundos.
8. Sala com 20 pessoas.
9. Telas de 320 a 430 px, celular deitado e letra grande do sistema.

## Regras

- Medir, mudar uma coisa, medir de novo na mesma máquina e nas mesmas condições.
- Não cortar animação que a pessoa aprovou: fazer a mesma cena custar menos.
- Só vai para a `main` com tudo passando e o ok da pessoa.

## Resultado de 26/12/2026

Mesma máquina, versões lado a lado, celular simulado 6x mais lento em internet ruim, salvo onde diz outra coisa.

| O quê | Antes | Depois |
|---|---|---|
| Conteúdo ao entrar na sala | 3,8 s | 2,7 s |
| Download ao entrar na sala | 416 KB | 224 KB |
| Download do lobby | 984 KB | 421 KB (o som vem depois) |
| Consulta da partida no servidor (local, banco em SP) | 512 ms | 265 ms |
| Toque no lobby (celular 6x mais lento) | 270 a 440 ms | 200 a 350 ms |
| Toque na partida | não medido | cerca de 50 ms |

- Os 10 modos terminaram no celular 6x e na TV 4x mais lentos, a 98 quadros/s ou mais, sem erro de tela.
- Situações 1 a 7 passaram numa partida de Amigo da Onça. A 8 passou com 20 pessoas em 5 partidas seguidas, sem a memória crescer.
- Fora da meta: toque em trocar de jogo no lobby, tela presa ao abrir o lobby e travadas isoladas de até 0,4 s.
- Não testado: aparelho de verdade e votos de 20 pessoas com o servidor em São Paulo nesta versão.

**Armadilha:** medir quadros com `requestAnimationFrame` faz o Chrome recalcular toda animação na página e
infla o custo. Pra medir abertura ou tela parada, desligue o contador.

## O aviso já leva a partida

Cada aviso do Ably agora traz o estado público da partida (`lib/game/wire.ts`), o mesmo da consulta. O celular e a TV
completa mostram na hora; a consulta fica de reserva (a cada 6 s, se o aviso vier sem a partida ou fora de ordem).

- 6 pessoas no Amigo da Onça: consultas por voto de cada celular caíram de 1,4 para 0,4.
- Do toque de um até a tela do outro, medido no PC: igual (cerca de 1,1 a 1,2 s). Aqui o servidor fica longe do banco e gasta
  na leitura o que o celular economiza. No site, servidor e banco ficam juntos: medir lá depois de publicar.
