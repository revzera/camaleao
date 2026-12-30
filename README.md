# Camaleão

Jogo pra jogar com os amigos, no mesmo lugar ou em chamada. Alguém cria a sala,
manda o código e cada um entra pelo próprio celular. Não precisa de cadastro nem
de baixar nada.

**Jogar:** https://camaleao-alpha.vercel.app

## Modos

- **Camaleão** (3 a 12 jogadores): todos sabem o lugar secreto, menos o
  impostor, que só recebe uma dica. Cada um responde às perguntas e depois o
  grupo vota em quem está fingindo.
- **Impostor Disfarçado** (3 a 12): todo mundo recebe o mesmo nome, menos uma
  pessoa, que não sabe que o dela é diferente.
- **Top 10 & Duvido** (3 a 12): existe uma lista secreta de 10 itens. Na sua
  vez, diga um que está nela, ou blefe. Quem erra o duvido perde vida.
- **Bronexão** (4 a 36, em times): o time pontua quando as respostas batem.
- **Quem Sou Eu?** (3 a 20): todos veem o seu personagem, menos você.
- **Quem Sabe Mais?** (2 a 20): chute o valor mais perto do certo sem passar.
  Na última rodada dá pra apostar as moedas.
- **Pistas** (3 a 20): abra pistas numeradas e descubra a resposta. Quanto
  menos pistas, mais casas você anda no tabuleiro.
- **Conversa Fiada** (3 a 12): invente a definição de uma palavra rara, ache a
  verdadeira no meio das inventadas e engane a galera com a sua.
- **Na Medida** (3 a 16): uma pessoa conta uma situação, os outros dizem quão boa ou ruim ela é
- **Quem Dá Menos** (4 a 16): dois times leiloam com quantas dicas o pivô acerta a palavra
- **Stop** (2 a 16): uma letra, vários temas, e quem preenche tudo primeiro para todo mundo
- **Ranking Maluco** (3 a 16): uma pessoa põe cinco coisas em ordem, os outros tentam adivinhar qual ordem
  onde acham que ele cabe. Quem chega mais perto pontua.
- **Amigo da Onça** (3 a 20): quem da roda faria isso? O mais votado leva a
  carta.

## Na TV

Abra https://camaleao-alpha.vercel.app/tv no navegador da TV e toque em "Usar
como TV". Ela mostra um QR code: cada um aponta a câmera, entra pelo celular, e
o primeiro vira o host. Se a TV cair, a partida continua nos celulares.

O app web é a versão que funciona hoje. Os apps de iOS e Android estão no
começo.

## Estrutura do monorepo

```text
apps/
  web/       — Next.js (App Router). É o app web E o backend (API routes) —
               ver apps/web/README.md.
  ios/       — Swift Package (SwiftUI). Consome a mesma API. Precisa de
               macOS + Xcode pra rodar — ver apps/ios/README.md.
  android/   — Projeto Gradle/Kotlin (Jetpack Compose). Consome a mesma
               API — ver apps/android/README.md.
packages/
  api-contract/ — Documentação do contrato REST + realtime (Ably) que TODOS
                  os clientes seguem. Mude aqui junto de qualquer mudança
                  de verdade em apps/web/app/api/**.
```

## Por que só `apps/web` é Node/TypeScript

`ios` e `android` são projetos nativos de verdade (Swift/Kotlin) — não tem
como e não faz sentido colocá-los no workspace pnpm. Eles vivem no mesmo
repositório pela conveniência de compartilhar `packages/api-contract` e o
histórico de decisões, mas cada um builda com sua própria
toolchain (Xcode / Gradle), fora do pnpm.

## Rodando o web

```bash
pnpm install
pnpm dev
```

Ver `apps/web/README.md` pra detalhes (porta, variáveis de ambiente, testes).

## Rodando iOS / Android

Ver `apps/ios/README.md` e `apps/android/README.md` — cada um documenta o
que falta pra virar um projeto Xcode/Android Studio completo (este scaffold
foi montado sem acesso a macOS/Android Studio; a validação de build/rodar
em simulador/emulador fica pro próximo passo, numa máquina com a toolchain
certa).
