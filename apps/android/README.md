# Camaleão — Android

App nativo em Kotlin/Jetpack Compose. Consome a mesma API documentada em
`packages/api-contract` (ver ali o modelo de autenticação, endpoints e
contrato de realtime antes de mexer aqui).

## Estrutura

Projeto Gradle padrão (`com.android.application` + Kotlin), sem nada
gerado por IDE — abre direto no Android Studio (`File > Open` nesta pasta).

```
app/src/main/java/com/camaleao/app/
  networking/  — APIClient (HttpURLConnection puro), SessionTokenStore
                 (EncryptedSharedPreferences), RoomService
  models/      — DTOs @Serializable que espelham packages/api-contract/openapi.yaml
  screens/     — Composables
  realtime/    — (vazio ainda) cliente Ably — ver packages/api-contract/README.md §4
  ui/theme/    — (vazio ainda) teste visual — ver DESIGN.md do web como referência
                 de identidade, mas não copiar 1:1 sem pensar em Material 3
app/src/test/  — testes JVM (rodam sem emulador: ./gradlew test)
```

## Gradle Wrapper

Este scaffold **não inclui o `gradlew`/`gradlew.bat`/`gradle-wrapper.jar`**
— o `.jar` é binário e não faz sentido eu gerar um sem poder validar que
funciona. Ao abrir a pasta no Android Studio, ele detecta o
`gradle/wrapper/gradle-wrapper.properties` (já presente, apontando pra
Gradle 8.9) e oferece pra gerar o wrapper sozinho — ou rode manualmente,
com o Gradle já instalado na máquina:

```
gradle wrapper --gradle-version 8.9
```

## Rodando localmente

Precisa de Android Studio (Koala+) ou Gradle + Android SDK configurados via
linha de comando. `minSdk 26` (Android 8.0+), `compileSdk`/`targetSdk 34`.

O `APIClient` aponta por padrão pra `http://10.0.2.2:8000/api` — esse é o
endereço que o **emulador** Android usa pra enxergar o `localhost` da
máquina host (onde roda `pnpm dev` de `apps/web`). Testando em device físico
na mesma rede, trocar pelo IP da máquina.

## Próximos passos (não implementados ainda — não inventar antes de decidir)

- Cliente Ably real (`realtime/`) — SDK `ably-java`, ver §4 do contrato.
- Telas de lobby, distribuição de papel (`/games/{id}/me`), fases do jogo —
  uma por vez, seguindo os modos já implementados no web (`apps/web/lib/game/modes`).
- Ícone (`mipmap`), splash screen, tema Material 3 alinhado ao design
  "Festa" do web (`apps/web/DESIGN.md`) — sem inventar identidade visual
  nova pro Android, adaptar a mesma.
