
package com.jarvis.assistant

import android.Manifest
import android.content.pm.PackageManager
import android.os.Bundle
import android.text.InputType
import android.view.Gravity
import android.view.ViewGroup
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import androidx.activity.ComponentActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat

class MainActivity : ComponentActivity() {

    companion object {
        private const val AUDIO_PERMISSION_REQUEST = 1001
    }

    private lateinit var apiClient: JarvisApiClient
    private lateinit var statusView: TextView
    private lateinit var conversationView: TextView
    private lateinit var messageInput: EditText
    private lateinit var sendButton: Button
    private lateinit var conversationScroll: ScrollView

    private var isSending = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        apiClient = JarvisApiClient()

        createJarvisScreen()
        requestRequiredPermissions()
        checkBackendConnection()
    }

    private fun createJarvisScreen() {

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(16), dp(20), dp(16), dp(16))
        }

        val titleView = TextView(this).apply {
            text = "J.A.R.V.I.S"
            textSize = 28f
            gravity = Gravity.CENTER
            setPadding(0, dp(12), 0, dp(12))
        }

        statusView = TextView(this).apply {
            text = "STATUS: CONNECTING..."
            textSize = 14f
            gravity = Gravity.CENTER
            setPadding(0, dp(8), 0, dp(16))
        }

        conversationView = TextView(this).apply {
            text = "JARVIS AI ప్రారంభమైంది.\nమీ సందేశం పంపండి."
            textSize = 16f
            setPadding(dp(8), dp(8), dp(8), dp(8))
        }

        conversationScroll = ScrollView(this).apply {
            addView(
                conversationView,
                ScrollView.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.WRAP_CONTENT
                )
            )
        }

        root.addView(titleView)
        root.addView(statusView)

        root.addView(
            conversationScroll,
            LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                0,
                1f
            )
        )

        messageInput = EditText(this).apply {
            hint = "తెలుగు లేదా English లో టైప్ చేయండి..."
            textSize = 16f
            minLines = 2
            maxLines = 4
            inputType =
                InputType.TYPE_CLASS_TEXT or
                InputType.TYPE_TEXT_FLAG_MULTI_LINE
        }

        sendButton = Button(this).apply {
            text = "SEND"
            setOnClickListener {
                sendMessageToJarvis()
            }
        }

        root.addView(
            messageInput,
            LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
            )
        )

        root.addView(
            sendButton,
            LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
            )
        )

        setContentView(root)
    }

    private fun checkBackendConnection() {

        statusView.text = "STATUS: CHECKING BACKEND..."

        apiClient.checkHealth(
            object : JarvisApiClient.Callback {

                override fun onSuccess(reply: String) {
                    statusView.text = "STATUS: BACKEND ONLINE"
                }

                override fun onError(message: String) {
                    statusView.text = "STATUS: BACKEND OFFLINE"
                    appendConversation(
                        "\nBackend connection error: $message"
                    )
                }
            }
        )
    }

    private fun sendMessageToJarvis() {

        if (isSending) return

        val message = messageInput.text.toString().trim()

        if (message.isEmpty()) {
            messageInput.error = "దయచేసి సందేశం నమోదు చేయండి."
            return
        }

        isSending = true
        sendButton.isEnabled = false
        sendButton.text = "SENDING..."

        appendConversation("\n\nమీరు: $message")
        messageInput.text.clear()

        statusView.text = "STATUS: PROCESSING..."

        apiClient.sendMessage(
            message,
            object : JarvisApiClient.Callback {

                override fun onSuccess(reply: String) {

                    appendConversation("\n\nJARVIS: $reply")

                    statusView.text = "STATUS: ONLINE"

                    finishSending()
                }

                override fun onError(message: String) {

                    appendConversation(
                        "\n\nJARVIS ERROR: $message"
                    )

                    statusView.text = "STATUS: ERROR"

                    finishSending()
                }
            }
        )
    }

    private fun finishSending() {
        isSending = false
        sendButton.isEnabled = true
        sendButton.text = "SEND"
    }

    private fun appendConversation(message: String) {

        conversationView.append(message)

        conversationScroll.post {
            conversationScroll.fullScroll(
                ScrollView.FOCUS_DOWN
            )
        }
    }

    private fun requestRequiredPermissions() {

        val permissions = mutableListOf<String>()

        if (
            ContextCompat.checkSelfPermission(
                this,
                Manifest.permission.RECORD_AUDIO
            ) != PackageManager.PERMISSION_GRANTED
        ) {
            permissions.add(
                Manifest.permission.RECORD_AUDIO
            )
        }

        if (
            android.os.Build.VERSION.SDK_INT >= 33 &&
            ContextCompat.checkSelfPermission(
                this,
                Manifest.permission.POST_NOTIFICATIONS
            ) != PackageManager.PERMISSION_GRANTED
        ) {
            permissions.add(
                Manifest.permission.POST_NOTIFICATIONS
            )
        }

        if (permissions.isNotEmpty()) {
            ActivityCompat.requestPermissions(
                this,
                permissions.toTypedArray(),
                AUDIO_PERMISSION_REQUEST
            )
        }
    }

    private fun dp(value: Int): Int {
        return (value * resources.displayMetrics.density).toInt()
    }

    override fun onDestroy() {
        apiClient.shutdown()
        super.onDestroy()
    }
}
