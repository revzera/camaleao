import Foundation

/// Espelha CreateOrJoinResponse em packages/api-contract/openapi.yaml —
/// manter os dois em sincronia manualmente por enquanto (ver README §6).
public struct CreateOrJoinResponse: Decodable, Sendable {
    public let roomCode: String
    public let playerId: String
    public let token: String
}
