package com.camaleao.app.models

import kotlinx.serialization.Serializable

/**
 * Espelha CreateOrJoinResponse em packages/api-contract/openapi.yaml —
 * manter os dois em sincronia manualmente por enquanto (ver README §6).
 */
@Serializable
data class CreateOrJoinResponse(
    val roomCode: String,
    val playerId: String,
    val token: String,
)

@Serializable
data class ErrorBody(val error: String)
