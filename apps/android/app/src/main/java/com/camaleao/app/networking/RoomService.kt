package com.camaleao.app.networking

import com.camaleao.app.models.CreateOrJoinResponse
import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json

/**
 * Primeiro caso de uso real do contrato: criar/entrar numa sala e guardar a
 * sessão. Serve de referência de padrão pros próximos endpoints (ver a
 * tabela completa em packages/api-contract/README.md §5) conforme as telas
 * forem sendo implementadas — não adiantar implementando todos de uma vez
 * sem uma tela que os use de verdade.
 */
class RoomService(
    private val api: APIClient,
    private val tokenStore: SessionTokenStore,
) {
    private val json = Json { ignoreUnknownKeys = true }

    @Serializable
    private data class CreateRoomBody(val nick: String, val sessionMode: String)

    suspend fun createRoom(nick: String, sessionMode: String = "local"): CreateOrJoinResponse {
        val body = json.encodeToString(CreateRoomBody(nick, sessionMode))
        val response = api.send(
            path = "rooms",
            method = "POST",
            body = body,
            responseSerializer = CreateOrJoinResponse.serializer(),
        )
        tokenStore.token = response.token
        return response
    }

    @Serializable
    private data class JoinRoomBody(val nick: String)

    suspend fun joinRoom(code: String, nick: String): CreateOrJoinResponse {
        val body = json.encodeToString(JoinRoomBody(nick))
        val response = api.send(
            path = "rooms/$code/join",
            method = "POST",
            body = body,
            responseSerializer = CreateOrJoinResponse.serializer(),
        )
        tokenStore.token = response.token
        return response
    }
}
