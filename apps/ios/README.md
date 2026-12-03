# Camaleão — iOS

App nativo em Swift/SwiftUI. Consome a mesma API documentada em
`packages/api-contract` (ver ali o modelo de autenticação, endpoints e
contrato de realtime antes de mexer aqui).

## Por que é um Swift Package, não um `.xcodeproj`

O `.xcodeproj` é um bundle XML/binário que gera diff ilegível e conflitos
de merge constantes num monorepo revisado por várias pessoas/CI. Este
diretório é um **Swift Package** (`Package.swift`) — o Xcode abre e roda
normal (`File > Open...` na pasta `apps/ios`), mas o código-fonte fica
100% texto revisável.

Um Swift Package sozinho **não produz um `.app` instalável na App Store** —
ele é a biblioteca com toda a lógica (rede, modelos, telas SwiftUI). O passo
que falta, a fazer uma vez num Mac com Xcode:

1. `File > New > Project... > App` (iOS), nome `Camaleao`, linguagem Swift,
   interface SwiftUI.
2. Adicionar este diretório como dependência local do novo projeto
   (`File > Add Package Dependencies... > Add Local...` apontando pra
   `apps/ios`).
3. No `App` gerado pelo Xcode, importar `Camaleao` e usar as Views daqui
   (ex.: `CreateRoomView()`) como ponto de entrada.

Esse projeto Xcode gerado (o `.xcodeproj` de verdade, com ícone, target de
App Store, capabilities, etc.) fica de fora do controle de versão do
monorepo por enquanto — só o Package.swift + fontes ficam aqui. Se/quando
fizer sentido versionar o `.xcodeproj` também, discutir antes (ele traz o
problema de diff ilegível de volta).

## Estrutura

```
Sources/Camaleao/
  Networking/   — APIClient (URLSession puro), SessionTokenStore (Keychain), RoomService
  Models/       — DTOs que espelham packages/api-contract/openapi.yaml
  Screens/      — Views SwiftUI
  Realtime/     — (vazio ainda) cliente Ably — ver packages/api-contract/README.md §4
Tests/CamaleaoTests/
```

## Rodando localmente

Precisa de macOS + Xcode 15+ (SwiftUI iOS 17 target, ver `Package.swift`).
Não tem como buildar/rodar isso fora de macOS — Xcode não existe pra outras
plataformas. Rode `swift test` (no Mac) pra rodar os testes do pacote sem
precisar do simulador.

O `APIClient.baseURL` aponta pra `http://localhost:8000` por padrão (mesma
porta do `pnpm dev` em `apps/web`) — trocar antes de apontar pra produção.

## Próximos passos (não implementados ainda — não inventar antes de decidir)

- Cliente Ably real (`Realtime/`) — SDK `ably-cocoa`, ver §4 do contrato.
- Telas de lobby, distribuição de papel (`/games/{id}/me`), fases do jogo —
  uma por vez, seguindo os modos já implementados no web (`apps/web/lib/game/modes`).
- Ícone, launch screen, `Info.plist` com as permissões/capabilities reais —
  isso só existe depois do passo 1-3 acima (projeto Xcode de verdade criado
  no Mac).
