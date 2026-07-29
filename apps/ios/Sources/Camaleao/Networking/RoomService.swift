import Foundation

/// Primeiro caso de uso real do contrato: criar sala e guardar a sessão.
/// Serve de referência de padrão pros próximos endpoints (ver a tabela
/// completa em packages/api-contract/README.md §5) conforme as telas forem
/// sendo implementadas — não adiantar implementando todos de uma vez sem
/// uma tela que os use de verdade.
public final class RoomService {
    public static let shared = RoomService()

    private let api: APIClient
    private let tokenStore: SessionTokenStore

    public init(api: APIClient = .shared, tokenStore: SessionTokenStore = .shared) {
        self.api = api
        self.tokenStore = tokenStore
    }

    private struct CreateRoomBody: Encodable {
        let nick: String
        let sessionMode: String
    }

    public func createRoom(nick: String, sessionMode: String = "local") async throws -> CreateOrJoinResponse {
        let response: CreateOrJoinResponse = try await api.send(
            path: "rooms",
            method: "POST",
            body: CreateRoomBody(nick: nick, sessionMode: sessionMode),
            as: CreateOrJoinResponse.self
        )
        tokenStore.token = response.token
        return response
    }

    private struct JoinRoomBody: Encodable {
        let nick: String
    }

    public func joinRoom(code: String, nick: String) async throws -> CreateOrJoinResponse {
        let response: CreateOrJoinResponse = try await api.send(
            path: "rooms/\(code)/join",
            method: "POST",
            body: JoinRoomBody(nick: nick),
            as: CreateOrJoinResponse.self
        )
        tokenStore.token = response.token
        return response
    }
}
