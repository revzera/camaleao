import Foundation

/// Cliente REST fino sobre a API documentada em `packages/api-contract`.
/// Sem dependência externa de propósito (URLSession puro) — o app é pequeno
/// o bastante pra não precisar de Alamofire/etc ainda.
public final class APIClient {
    public static let shared = APIClient()

    /// Trocar pra produção via configuração de build (xcconfig/Info.plist),
    /// nunca hardcode espalhado pelo app.
    public var baseURL: URL = URL(string: "http://localhost:8000/api")!

    private let session: URLSession
    private let tokenStore: SessionTokenStore

    public init(session: URLSession = .shared, tokenStore: SessionTokenStore = .shared) {
        self.session = session
        self.tokenStore = tokenStore
    }

    public enum APIError: Error {
        case http(status: Int, message: String?)
        case decoding(Error)
        case transport(Error)
    }

    /// Monta a request com o Bearer token da sessão (se existir) — ver
    /// SessionTokenStore e packages/api-contract/README.md §1.
    private func request(path: String, method: String, body: Encodable? = nil) throws -> URLRequest {
        var req = URLRequest(url: baseURL.appendingPathComponent(path))
        req.httpMethod = method
        req.setValue("application/json", forHTTPHeaderField: "Content-Type")
        if let token = tokenStore.token {
            req.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        }
        if let body {
            req.httpBody = try JSONEncoder().encode(body)
        }
        return req
    }

    public func send<Response: Decodable>(
        path: String,
        method: String = "GET",
        body: Encodable? = nil,
        as _: Response.Type
    ) async throws -> Response {
        let req: URLRequest
        do {
            req = try request(path: path, method: method, body: body)
        } catch {
            throw APIError.transport(error)
        }

        let (data, response): (Data, URLResponse)
        do {
            (data, response) = try await session.data(for: req)
        } catch {
            throw APIError.transport(error)
        }

        guard let http = response as? HTTPURLResponse else {
            throw APIError.transport(URLError(.badServerResponse))
        }

        guard (200..<300).contains(http.statusCode) else {
            let message = try? JSONDecoder().decode(ErrorBody.self, from: data).error
            throw APIError.http(status: http.statusCode, message: message)
        }

        do {
            return try JSONDecoder().decode(Response.self, from: data)
        } catch {
            throw APIError.decoding(error)
        }
    }
}

private struct ErrorBody: Decodable {
    let error: String
}
