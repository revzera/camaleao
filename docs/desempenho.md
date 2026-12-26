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
