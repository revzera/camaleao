package com.camaleao.app.networking

import android.content.Context
import android.content.SharedPreferences
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey

/**
 * Guarda o bearer token da sessão (ver packages/api-contract/README.md §1)
 * em EncryptedSharedPreferences — nunca em SharedPreferences puro, que fica
 * em texto plano no disco do dispositivo.
 */
class SessionTokenStore(context: Context) {
    private val prefs: SharedPreferences = run {
        val masterKey = MasterKey.Builder(context)
            .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
            .build()
        EncryptedSharedPreferences.create(
            context,
            "camaleao_session",
            masterKey,
            EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
            EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM,
        )
    }

    var token: String?
        get() = prefs.getString(KEY_TOKEN, null)
        set(value) {
            prefs.edit().apply {
                if (value != null) putString(KEY_TOKEN, value) else remove(KEY_TOKEN)
            }.apply()
        }

    companion object {
        private const val KEY_TOKEN = "playerToken"
    }
}
