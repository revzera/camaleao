// swift-tools-version: 5.10
import PackageDescription

// Swift Package Manager em vez de projeto .xcodeproj gerado: mantém tudo em
// texto, revisável no monorepo (o .xcodeproj do Xcode é um bundle binário/
// XML gigante que gera diff ilegível e conflitos constantes). O Xcode abre
// este Package.swift direto ("Open..." -> selecionar a pasta apps/ios) e
// funciona como um projeto normal, com build/run/testes/simulador.
//
// Ably para iOS: adicionar aqui como dependência quando o app começar a
// implementar realtime de verdade — https://github.com/ably/ably-cocoa
// (ver packages/api-contract/README.md §4).
let package = Package(
    name: "Camaleao",
    platforms: [
        .iOS(.v17)
    ],
    products: [
        .library(name: "Camaleao", targets: ["Camaleao"])
    ],
    dependencies: [
        // .package(url: "https://github.com/ably/ably-cocoa", from: "1.2.0"),
    ],
    targets: [
        .target(
            name: "Camaleao",
            dependencies: []
        ),
        .testTarget(
            name: "CamaleaoTests",
            dependencies: ["Camaleao"]
        ),
    ]
)
