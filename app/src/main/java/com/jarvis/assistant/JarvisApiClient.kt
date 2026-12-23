
package com.jarvis.assistant

import android.os.Handler
import android.os.Looper
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader
import java.io.OutputStreamWriter
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors

class JarvisApiClient {

    companion object {
        private const val BASE_URL =
            "https://jarvis-gemini-backend.comeing127.workers.dev"

        private const val CONNECT_TIMEOUT = 15000
        private const val READ_TIMEOUT = 45000
    }

    interface Callback {
        fun onSuccess(reply: String)
        fun onError(message: String)
    }

    private val executor: ExecutorService =
        Executors.newSingleThreadExecutor()

    private val mainHandler = Handler(Looper.getMainLooper())

    fun sendMessage(message: String, callback: Callback) {

        if (message.isBlank()) {
            callback.onError("Message cannot be empty.")
            return
        }

        executor.execute {
            try {
                val url = URL("$BASE_URL/chat")
                val connection =
                    url.openConnection() as HttpURLConnection

                try {
                    connection.requestMethod = "POST"
                    connection.connectTimeout = CONNECT_TIMEOUT
                    connection.readTimeout = READ_TIMEOUT
                    connection.doOutput = true

                    connection.setRequestProperty(
                        "Content-Type",
                        "application/json; charset=utf-8"
                    )

                    connection.setRequestProperty(
                        "Accept",
                        "application/json"
                    )

                    val requestBody = JSONObject().apply {
                        put("message", message)
                    }.toString()

                    OutputStreamWriter(
                        connection.outputStream,
                        Charsets.UTF_8
                    ).use { writer ->
                        writer.write(requestBody)
                        writer.flush()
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
                        )?.use(BufferedReader::readText).orEmpty()

                    if (statusCode !in 200..299) {
                        throw Exception(
                            "API HTTP $statusCode: $responseText"
                        )
                    }

                    val responseJson =
                        JSONObject(responseText)

                    val reply =
                        responseJson.optString("reply", "")

                    if (reply.isBlank()) {
                        throw Exception(
                            "API response does not contain a valid reply."
                        )
                    }

                    mainHandler.post {
                        callback.onSuccess(reply)
                    }

                } finally {
                    connection.disconnect()
                }

            } catch (error: Exception) {
                mainHandler.post {
                    callback.onError(
                        error.message ?: "Unknown API connection error."
                    )
                }
            }
        }
    }

    fun checkHealth(callback: Callback) {

        executor.execute {
            try {
                val url = URL("$BASE_URL/health")
                val connection =
                    url.openConnection() as HttpURLConnection

                try {
                    connection.requestMethod = "GET"
                    connection.connectTimeout = CONNECT_TIMEOUT
                    connection.readTimeout = READ_TIMEOUT

                    val statusCode = connection.responseCode

                    val responseText =
                        if (statusCode in 200..299) {
                            connection.inputStream
                                .bufferedReader(Charsets.UTF_8)
                                .use { it.readText() }
                        } else {
                            connection.errorStream
                                ?.bufferedReader(Charsets.UTF_8)
                                ?.use { it.readText() }
                                .orEmpty()
                        }

                    if (statusCode !in 200..299) {
                        throw Exception(
                            "Health check HTTP $statusCode: $responseText"
                        )
                    }

                    val json = JSONObject(responseText)

                    val status = json.optString("status")

                    if (status != "ok") {
                        throw Exception(
                            "Backend health status is not OK."
                        )
                    }

                    mainHandler.post {
                        callback.onSuccess(
                            "JARVIS Backend is ONLINE"
                        )
                    }

                } finally {
                    connection.disconnect()
                }

            } catch (error: Exception) {
                mainHandler.post {
                    callback.onError(
                        error.message ?: "Backend health check failed."
                    )
                }
            }
        }
    }

    fun shutdown() {
        executor.shutdown()
    }
}
