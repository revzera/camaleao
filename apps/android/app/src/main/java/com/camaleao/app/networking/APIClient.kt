package com.camaleao.app.networking

import com.camaleao.app.models.ErrorBody
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import kotlinx.serialization.KSerializer
import java.io.IOException
import java.io.OutputStreamWriter
import java.net.HttpURLConnection
import java.net.URL

/**
 * Cliente REST fino sobre a API documentada em `packages/api-contract`.
 * HttpURLConnection puro de propósito, sem OkHttp/Retrofit — o app é
 * pequeno o bastante pra não precisar da dependência extra ainda; trocar
 * se/quando o cliente crescer.
 */
class APIClient(
    // Trocar pra produção via BuildConfig, nunca hardcode espalhado pelo app.
    private var baseUrl: String = "http://10.0.2.2:8000/api",
    private val tokenStore: SessionTokenStore,
) {
    private val json = Json { ignoreUnknownKeys = true }

    sealed class APIException(message: String) : IOException(message) {
        class Http(val status: Int, val serverMessage: String?) :
            APIException("HTTP $status: ${serverMessage ?: "sem mensagem"}")
        class Transport(cause: Throwable) : APIException(cause.message ?: "erro de rede")
    }

    suspend fun <T> send(
        path: String,
        method: String = "GET",
        body: String? = null,
        responseSerializer: KSerializer<T>,
    ): T = withContext(Dispatchers.IO) {
        val connection = (URL("$baseUrl/$path").openConnection() as HttpURLConnection).apply {
            requestMethod = method
            setRequestProperty("Content-Type", "application/json")
            tokenStore.token?.let { setRequestProperty("Authorization", "Bearer $it") }
            doInput = true
            if (body != null) {
                doOutput = true
            }
        }

        try {
            body?.let {
                OutputStreamWriter(connection.outputStream).use { writer -> writer.write(it) }
            }

            val status = connection.responseCode
            val stream = if (status in 200..299) connection.inputStream else connection.errorStream
            val responseText = stream?.bufferedReader()?.use { it.readText() } ?: ""

            if (status !in 200..299) {
                val message = runCatching { json.decodeFromString(ErrorBody.serializer(), responseText).error }.getOrNull()
                throw APIException.Http(status, message)
            }

            json.decodeFromString(responseSerializer, responseText)
        } catch (e: APIException) {
            throw e
        } catch (e: Exception) {
            throw APIException.Transport(e)
        } finally {
            connection.disconnect()
        }
    }
}
