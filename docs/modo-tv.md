# Modo TV

A TV é a mesa; o celular é a mão de cada um. Quem abre `/tv` ("Usar como TV")
cria uma sala presencial, sem jogador e sem host, e mostra o QR code. O primeiro
celular a entrar vira o host.

## Regras

- **A TV não é jogador.** Não entra em contagem, voto nem ordem de turno.
- **Só lê.** Tem cookie próprio (`camaleao-tv`), assinado com outro propósito. Ele
  não vale como sessão de jogador, e o token do Ably dela só ouve o canal da sala.
- **Só vê o que é público.** `GET /api/tv` devolve o mesmo estado que a sala inteira
  recebe. Nunca crie um campo "só pra TV" com algo que um jogador não poderia ver.
- **Se cair, ninguém para.** Ela consulta o servidor a cada 4s. Sem notícia por 12s
  (ou assim que a página fecha), os celulares avisam e voltam a mostrar tudo.
- **Reabrir no mesmo navegador volta pra mesma sala**, por até 1 dia.
- Sala de TV vazia por 6h, ou parada há 7 dias, é apagada quando outra é criada.

## Onde fica

| O quê | Onde |
|---|---|
| Situação da TV (`on`, `off`, `null`) | `apps/web/lib/game/tv-status.ts` |
| Cookie, estado, limpeza | `apps/web/lib/game/tv.ts` |
| Rotas | `apps/web/app/api/tv/**` |
| Telas | `apps/web/components/tv/**` |
| Aviso no celular | `apps/web/components/ui/tv-notice.tsx` |

O palco tem sempre 1280x720 e estica até caber (`TvStage`). Desenhe em pixels desse
palco, com 48px de margem, e a tela fica igual em HD, Full HD e 4K.

## Dar uma cena a um modo

Sem cena, a TV mostra nome, fase, rodada, placar e "Olhem pro celular", e os
celulares funcionam como sempre. Pra dar uma cena:

1. Crie o componente com as props `TvSceneProps` e registre em
   `components/tv/scenes.ts`. Use os do Amigo da Onça e do Pistas de exemplo.
2. Com `resumed`, mostre como ficou, sem repetir animação nem som.
3. Ponha o modo em `TV_SCENE_MODES` (`components/game/tv-timing.ts`). Daí em
   diante os sons de todos tocam só na TV, e a tela do modo recebe `onTv`: deixe
   nela só o que a pessoa faz, e `LookAtTv` quando não houver nada.
4. Em cada revelação, embrulhe a tela do celular em `TvHold` com a duração da
   animação da TV, calculada em `tv-timing.ts`. É o que impede o celular de
   estragar a surpresa. Se a TV cair, ele mostra na hora.
5. O celular não sabe se a TV é a completa ou a simples: dê uma tela também em
   `lib/game/tv-simple.ts`, senão ele espera uma revelação que não aparece.
6. Se o modo tem segredo, teste que a tela é a mesma seja qual for o segredo. Título,
   som e vibração do celular também entregam (`useTvTelling`).
7. Teste com 3, 8 e 20 pessoas.

## TVs antigas

O app usa cores e seletores do Chrome 111 (2023). Numa TV mais velha, `/tv` mostra
um aviso simples: usar um notebook por cabo ou espelhar o Chrome.
