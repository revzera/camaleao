import SwiftUI

/// Primeira tela real: criar sala. Ponto de partida pra ver o fluxo
/// RoomService -> APIClient -> backend funcionando de ponta a ponta antes
/// de construir o resto do app (lobby, papéis, fases — ver as demais telas
/// listadas em packages/api-contract/README.md §5 conforme forem descritas).
public struct CreateRoomView: View {
    @State private var nick: String = ""
    @State private var isLoading = false
    @State private var errorMessage: String?
    @State private var createdRoomCode: String?

    private let roomService: RoomService

    public init(roomService: RoomService = .shared) {
        self.roomService = roomService
    }

    public var body: some View {
        VStack(spacing: 16) {
            Text("Camaleão")
                .font(.largeTitle.bold())

            TextField("Seu apelido", text: $nick)
                .textFieldStyle(.roundedBorder)
                .autocorrectionDisabled()

            Button(action: createRoom) {
                if isLoading {
                    ProgressView()
                } else {
                    Text("Criar sala")
                }
            }
            .disabled(nick.trimmingCharacters(in: .whitespaces).isEmpty || isLoading)

            if let createdRoomCode {
                Text("Sala criada: \(createdRoomCode)")
                    .font(.headline)
            }

            if let errorMessage {
                Text(errorMessage)
                    .foregroundStyle(.red)
            }
        }
        .padding()
    }

    private func createRoom() {
        isLoading = true
        errorMessage = nil
        Task {
            do {
                let response = try await roomService.createRoom(nick: nick)
                createdRoomCode = response.roomCode
            } catch {
                errorMessage = "Não foi possível criar a sala. Tente de novo."
            }
            isLoading = false
        }
    }
}
