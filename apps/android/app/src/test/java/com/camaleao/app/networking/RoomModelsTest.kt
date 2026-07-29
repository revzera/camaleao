package com.camaleao.app.networking

import com.camaleao.app.models.CreateOrJoinResponse
import kotlinx.serialization.json.Json
import org.junit.Assert.assertEquals
import org.junit.Test

/**
 * Confere que o modelo bate com o formato real do backend
 * (packages/api-contract/openapi.yaml) — roda como teste JVM puro, sem
 * precisar de emulador Android (`./gradlew test`).
 */
class RoomModelsTest {
    private val json = Json { ignoreUnknownKeys = true }

    @Test
    fun `decodes CreateOrJoinResponse from backend shape`() {
        val raw = """{"roomCode":"AB3XQ","playerId":"clx123","token":"clx123.abcdef"}"""
        val decoded = json.decodeFromString(CreateOrJoinResponse.serializer(), raw)

        assertEquals("AB3XQ", decoded.roomCode)
        assertEquals("clx123", decoded.playerId)
        assertEquals("clx123.abcdef", decoded.token)
    }
}
