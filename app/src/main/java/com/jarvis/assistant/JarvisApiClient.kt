
package com.jarvis.assistant

import android.os.Handler
import android.os.Looper
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicBoolean

class JarvisApiClient(
    private val baseUrl: String =
        "https://jarvis-gemini-backend.comeing127.workers.dev"
) {

    companion object {
        private const val CONNECT_TIMEOUT_MS = 15000
        private const val READ_TIMEOUT_MS = 45000
        private const val MAX_MESSAGE_LENGTH = 12000
    }

    interface Callback {
        fun onSuccess(reply: String)
        fun onError(message: String)
    }

    private val executor: ExecutorService =
        Executors.newSingleThreadExecutor()

    private val mainHandler =
        Handler(Looper.getMainLooper())

    private val closed = AtomicBoolean(false)

    init {
        require(baseUrl.startsWith("https://")) {
            "JARVIS backend must use HTTPS."
        }
    }

    fun sendMessage(
        message: String,
        callback: Callback
    ) {
        if (closed.get()) {
            deliverError(callback, "JARVIS API client is closed.")
            return
        }

        val normalizedMessage = message.trim()

        if (normalizedMessage.isEmpty()) {
            deliverError(callback, "Message cannot be empty.")
            return
        }

        if (normalizedMessage.length > MAX_MESSAGE_LENGTH) {
            deliverError(callback, "Message exceeds the allowed length.")
            return
        }

        executor.execute {
            executeRequest(
                path = "/chat",
                method = "POST",
                requestBody = JSONObject().apply {
                    put("message", normalizedMessage)
                }.toString(),
                callback = callback,
                requireReply = true
            )
        }
    }

    fun checkHealth(callback: Callback) {
        if (closed.get()) {
            deliverError(callback, "JARVIS API client is closed.")
            return
        }

        executor.execute {
            executeRequest(
                path = "/health",
                method = "GET",
                requestBody = null,
                callback = callback,
                requireReply = false
            )
        }
    }

    private fun executeRequest(
        path: String,
        method: String,
        requestBody: String?,
        callback: Callback,
        requireReply: Boolean
    ) {
        var connection: HttpURLConnection? = null

        try {
            val endpoint = URL(
                baseUrl.trimEnd('/') + path
            )

            connection =
                endpoint.openConnection() as HttpURLConnection

            connection.requestMethod = method
            connection.connectTimeout = CONNECT_TIMEOUT_MS
            connection.readTimeout = READ_TIMEOUT_MS
            connection.useCaches = false

            connection.setRequestProperty(
                "Accept",
                "application/json"
            )

            if (method == "POST") {
                connection.doOutput = true

                connection.setRequestProperty(
                    "Content-Type",
                    "application/json; charset=utf-8"
                )

                connection.outputStream.use { output ->
                    output.write(
                        requestBody!!.toByteArray(Charsets.UTF_8)
                    )
                    output.flush()
                }
            }

            val statusCode = connection.responseCode

            val responseStream =
                if (statusCode in 200..299) {
                    connection.inputStream
                } else {
                    connection.errorStream
                }

            val responseText =
                responseStream?.bufferedReader(
                    Charsets.UTF_8
                )?.use { it.readText() }.orEmpty()

            if (statusCode !in 200..299) {
                throw IllegalStateException(
                    "Backend HTTP $statusCode: " +
                        responseText.take(500)
                )
            }

            if (responseText.isBlank()) {
                throw IllegalStateException(
                    "Backend returned an empty response."
                )
            }

            val responseJson = JSONObject(responseText)

            if (requireReply) {
                val reply =
                    responseJson.optString("reply", "").trim()

                if (reply.isEmpty()) {
                    throw IllegalStateException(
                        "Backend response does not contain a valid reply."
                    )
                }

                deliverSuccess(callback, reply)

            } else {
                val status =
                    responseJson.optString("status", "")

                if (status != "ok") {
                    throw IllegalStateException(
                        "Backend health status is not OK."
                    )
                }

                deliverSuccess(
                    callback,
                    "JARVIS Backend is ONLINE"
                )
            }

        } catch (error: Exception) {
            deliverError(
                callback,
                error.message ?: "Unknown backend connection error."
            )
        } finally {
            connection?.disconnect()
        }
    }

    private fun deliverSuccess(
        callback: Callback,
        reply: String
    ) {
        mainHandler.post {
            callback.onSuccess(reply)
        }
    }

    private fun deliverError(
        callback: Callback,
        message: String
    ) {
        mainHandler.post {
            callback.onError(message)
        }
    }

    fun shutdown() {
        if (closed.compareAndSet(false, true)) {
            executor.shutdown()
        }
    }
}
