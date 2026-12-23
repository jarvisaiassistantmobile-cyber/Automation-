
package com.jarvis.assistant

import android.Manifest
import android.content.pm.PackageManager
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import android.widget.TextView
import android.view.Gravity

class MainActivity : ComponentActivity() {

    companion object {
        private const val AUDIO_PERMISSION_REQUEST = 1001
        private const val NOTIFICATION_PERMISSION_REQUEST = 1002
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        showJarvisScreen()
        requestRequiredPermissions()
    }

    private fun showJarvisScreen() {
        val screen = TextView(this).apply {
            text = """
                J.A.R.V.I.S

                SYSTEM INITIALIZED

                STATUS: STANDBY

                Telugu AI Assistant
                Background Wake Word: NOT CONFIGURED
            """.trimIndent()

            textSize = 20f
            gravity = Gravity.CENTER
            setPadding(32, 48, 32, 48)
        }

        setContentView(screen)
    }

    private fun requestRequiredPermissions() {
        val permissions = mutableListOf<String>()

        if (
            ContextCompat.checkSelfPermission(
                this,
                Manifest.permission.RECORD_AUDIO
            ) != PackageManager.PERMISSION_GRANTED
        ) {
            permissions.add(Manifest.permission.RECORD_AUDIO)
        }

        if (
            android.os.Build.VERSION.SDK_INT >= 33 &&
            ContextCompat.checkSelfPermission(
                this,
                Manifest.permission.POST_NOTIFICATIONS
            ) != PackageManager.PERMISSION_GRANTED
        ) {
            permissions.add(Manifest.permission.POST_NOTIFICATIONS)
        }

        if (permissions.isNotEmpty()) {
            ActivityCompat.requestPermissions(
                this,
                permissions.toTypedArray(),
                AUDIO_PERMISSION_REQUEST
            )
        }
    }
}
