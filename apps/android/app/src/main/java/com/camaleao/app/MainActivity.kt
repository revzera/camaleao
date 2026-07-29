package com.camaleao.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.ui.Modifier
import com.camaleao.app.networking.APIClient
import com.camaleao.app.networking.RoomService
import com.camaleao.app.networking.SessionTokenStore
import com.camaleao.app.screens.CreateRoomScreen

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val tokenStore = SessionTokenStore(applicationContext)
        val apiClient = APIClient(tokenStore = tokenStore)
        val roomService = RoomService(apiClient, tokenStore)

        setContent {
            MaterialTheme {
                Surface(modifier = Modifier.fillMaxSize()) {
                    CreateRoomScreen(roomService = roomService)
                }
            }
        }
    }
}
