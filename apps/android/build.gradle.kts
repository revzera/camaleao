// Configuração de nível de projeto — plugins declarados aqui, aplicados no
// módulo :app (build.gradle.kts dentro de app/). Versões seguem o catálogo
// atual do Android Studio (Kotlin 2.0 / AGP 8.5) em julho de 2026; ajustar
// ao abrir no Android Studio se ele sugerir um upgrade.
plugins {
    id("com.android.application") version "8.5.2" apply false
    id("org.jetbrains.kotlin.android") version "2.0.20" apply false
    id("org.jetbrains.kotlin.plugin.serialization") version "2.0.20" apply false
}
