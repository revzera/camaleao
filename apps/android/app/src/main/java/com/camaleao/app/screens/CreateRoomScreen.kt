package com.camaleao.app.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.camaleao.app.networking.RoomService
import kotlinx.coroutines.launch

/**
 * Primeira tela real: criar sala. Ponto de partida pra ver o fluxo
 * RoomService -> APIClient -> backend funcionando de ponta a ponta antes de
 * construir o resto do app (lobby, papéis, fases — ver as demais telas
 * listadas em packages/api-contract/README.md §5 conforme forem descritas).
 */
@Composable
fun CreateRoomScreen(roomService: RoomService) {
    var nick by remember { mutableStateOf("") }
    var isLoading by remember { mutableStateOf(false) }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    var createdRoomCode by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()

    Column(
        modifier = Modifier.fillMaxSize().padding(24.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text("Camaleão", style = MaterialTheme.typography.headlineLarge)

        OutlinedTextField(
            value = nick,
            onValueChange = { nick = it },
            label = { Text("Seu apelido") },
        )

        Button(
            enabled = nick.isNotBlank() && !isLoading,
            onClick = {
                isLoading = true
                errorMessage = null
                scope.launch {
                    try {
                        val response = roomService.createRoom(nick)
                        createdRoomCode = response.roomCode
                    } catch (e: Exception) {
                        errorMessage = "Não foi possível criar a sala. Tente de novo."
                    } finally {
                        isLoading = false
                    }
                }
            },
        ) {
            if (isLoading) CircularProgressIndicator() else Text("Criar sala")
        }

        createdRoomCode?.let { Text("Sala criada: $it", style = MaterialTheme.typography.titleMedium) }
        errorMessage?.let { Text(it, color = MaterialTheme.colorScheme.error) }
    }
}
