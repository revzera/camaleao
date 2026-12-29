# Conteúdo que vence

Alguns dados do jogo mudam com o tempo (gols, seguidores, bilheteria, recordes). Outros não mudam nunca (ano da independência, ossos do corpo). Cada lista do Top 10 e cada pergunta do Quem Sabe Mais? tem o campo `validade`, que diz de quanto em quanto tempo conferir:

| `validade` | O que é | Exemplo |
|---|---|---|
| `nunca` | Fato fechado, opinião ou gosto | Em que ano caiu o Muro de Berlim |
| `mensal` | Muda toda semana | Ouvintes no Spotify, seguidores |
| `trimestral` | Muda ao longo do ano | Bilheteria, cópias vendidas, ranking |
| `anual` | Muda devagar | População, recordes, títulos |

O campo é obrigatório: conteúdo novo só passa na checagem de tipos se disser a validade. Na dúvida, use o prazo mais curto.

Os outros modos não têm números nem rankings, então valem `nunca`. As poucas cartas do Pistas que o tempo pode desmentir ficam em `PISTAS_COM_VALIDADE`, em `lib/game/content/library/validade.ts`.

## Como revisar

1. `pnpm conteudo` lista o que já venceu. `pnpm conteudo 2027-03-31` mostra o que vence até aquele dia.
2. Confira cada item numa fonte aberta e corrija o que mudou.
3. Atualize `verifiedAt` com o dia da conferência, mesmo que nada tenha mudado. O prazo recomeça dali.

O conteúdo fica no código, não no banco: revisar é abrir um PR, sem migração.
