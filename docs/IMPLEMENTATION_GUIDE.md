# Implementation Guide - Android TTS REST API Server

## Step-by-Step Implementation Plan

---

## Phase 1: Project Setup (Days 1-2)

### Step 1.1: Initialize Android Project

**Using Android Studio:**

```bash
# Create new project
- File → New → New Project
- Template: "Empty Activity" (Kotlin)
- Name: RobotTtsServer
- Package: com.robot.ttsserver
- Language: Kotlin
- Minimum SDK: API 26 (Android 8.0)
- Build Configuration: Kotlin DSL
```

**Project Structure After Initialization:**

```
RobotTtsServer/
├── app/
│   ├── src/
│   │   ├── main/
│   │   │   ├── AndroidManifest.xml
│   │   │   ├── java/com/robot/ttsserver/
│   │   │   │   └── MainActivity.kt
│   │   │   └── res/
│   │   └── test/
│   └── build.gradle.kts
├── gradle/
├── build.gradle.kts
├── settings.gradle.kts
└── gradle.properties
```

### Step 1.2: Configure Dependencies

**Update `app/build.gradle.kts`:**

```kotlin
plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("kotlin-kapt")
}

android {
    namespace = "com.robot.ttsserver"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.robot.ttsserver"
        minSdk = 26
        targetSdk = 34
        versionCode = 1
        versionName = "1.0.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        buildConfig = true
    }
}

dependencies {
    // AndroidX Core
    implementation("androidx.core:core-ktx:1.12.0")
    implementation("androidx.appcompat:appcompat:1.6.1")
    implementation("com.google.android.material:material:1.11.0")

    // Lifecycle & ViewModel
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.7.0")
    implementation("androidx.lifecycle:lifecycle-service:2.7.0")

    // Coroutines
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.7.3")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:1.7.3")

    // NanoHTTPD - Embedded Web Server
    implementation("org.nanohttpd:nanohttpd:2.3.1")
    implementation("org.nanohttpd:nanohttpd-webserver:2.3.1")

    // JSON Serialization
    implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:1.6.2")

    // Logging
    implementation("com.jakewharton.timber:timber:5.0.1")

    // Testing
    testImplementation("junit:junit:4.13.2")
    androidTestImplementation("androidx.test.ext:junit:1.1.5")
    androidTestImplementation("androidx.test.espresso:espresso-core:3.5.1")
}
```

**Update `build.gradle.kts` (Project):**

```kotlin
plugins {
    id("com.android.application") version "8.2.0" apply false
    id("org.jetbrains.kotlin.android") version "1.9.20" apply false
    id("org.jetbrains.kotlin.plugin.serialization") version "1.9.20" apply false
}
```

---

## Phase 2: AndroidManifest & Permissions (Day 2)

### Step 2.1: Update AndroidManifest.xml

**File:** `app/src/main/AndroidManifest.xml`

```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <!-- Network Permissions -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_WIFI_STATE" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />

    <!-- Foreground Service -->
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_DATA_SYNC" />

    <!-- Boot Receiver -->
    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />

    <!-- Audio -->
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />

    <!-- Notifications (Android 13+) -->
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <!-- Wake Lock -->
    <uses-permission android:name="android.permission.WAKE_LOCK" />

    <!-- Foreground Service Type (Android 14+) -->
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_SPECIAL_USE" />

    <application
        android:allowBackup="true"
        android:dataExtractionRules="@xml/data_extraction_rules"
        android:fullBackupContent="@xml/backup_rules"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.RobotTtsServer"
        android:usesCleartextTraffic="true"
        tools:targetApi="31">

        <!-- Main Activity -->
        <activity
            android:name=".ui.MainActivity"
            android:exported="true"
            android:theme="@style/Theme.RobotTtsServer">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- TTS Foreground Service -->
        <service
            android:name=".service.TtsForegroundService"
            android:enabled="true"
            android:exported="false"
            android:foregroundServiceType="dataSync" />

        <!-- Boot Receiver -->
        <receiver
            android:name=".receiver.BootReceiver"
            android:enabled="true"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
                <action android:name="android.intent.action.QUICKBOOT_POWERON" />
                <action android:name="com.htc.intent.action.QUICKBOOT_POWERON" />
            </intent-filter>
        </receiver>

    </application>

</manifest>
```

### Step 2.2: Create XML Resources

**File:** `app/src/main/res/xml/data_extraction_rules.xml`

```xml
<?xml version="1.0" encoding="utf-8"?>
<data-extraction-rules>
    <cloud-backup>
        <include domain="sharedpref" path="." />
        <exclude domain="sharedpref" path="device.xml" />
    </cloud-backup>
</data-extraction-rules>
```

**File:** `app/src/main/res/xml/backup_rules.xml`

```xml
<?xml version="1.0" encoding="utf-8"?>
<full-backup-content>
    <include domain="sharedpref" path="." />
    <exclude domain="sharedpref" path="device.xml" />
</full-backup-content>
```

---

## Phase 3: Core Components (Days 3-5)

### Step 3.1: Configuration Data Class

**File:** `app/src/main/java/com/robot/ttsserver/config/ServerConfig.kt`

```kotlin
package com.robot.ttsserver.config

import android.content.Context
import android.content.SharedPreferences
import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json

@Serializable
data class ServerConfig(
    // Server Settings
    val port: Int = 8080,
    val host: String = "0.0.0.0",
    val maxConnections: Int = 10,

    // TTS Settings
    val language: String = "th-TH",
    val defaultRate: Float = 1.0f,
    val defaultPitch: Float = 1.0f,

    // Queue Settings
    val maxQueueSize: Int = 100,
    val maxTextLength: Int = 1000,
    val rateLimitPerMinute: Int = 100,

    // Behavior
    val autoStart: Boolean = true,
    val showNotification: Boolean = true,

    // Audio
    val streamType: Int = 3 // AudioManager.STREAM_MUSIC
) {
    companion object {
        private const val PREFS_NAME = "tts_server_config"
        private const val KEY_CONFIG = "server_config"

        private val json = Json {
            ignoreUnknownKeys = true
            encodeDefaults = true
        }

        fun load(context: Context): ServerConfig {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val configJson = prefs.getString(KEY_CONFIG, null)
            return configJson?.let {
                try {
                    json.decodeFromString<ServerConfig>(it)
                } catch (e: Exception) {
                    ServerConfig()
                }
            } ?: ServerConfig()
        }

        fun ServerConfig.save(context: Context) {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val configJson = json.encodeToString(this)
            prefs.edit().putString(KEY_CONFIG, configJson).apply()
        }
    }
}
```

### Step 3.2: TTS Manager

**File:** `app/src/main/java/com/robot/ttsserver/tts/TtsManager.kt`

```kotlin
package com.robot.ttsserver.tts

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.os.Build
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import timber.log.Timber
import java.util.Locale
import java.util.UUID

data class Utterance(
    val id: String = UUID.randomUUID().toString(),
    val text: String,
    val rate: Float = 1.0f,
    val pitch: Float = 1.0f,
    val createdAt: Long = System.currentTimeMillis()
)

sealed class TtsState {
    object Idle : TtsState()
    object Speaking : TtsState()
    object Error : TtsState()
    data class Initialized(val languageAvailable: Boolean) : TtsState()
}

class TtsManager(private val context: Context) : TextToSpeech.OnInitListener {

    private var tts: TextToSpeech? = null
    private val audioManager = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager

    private val _state = MutableStateFlow<TtsState>(TtsState.Idle)
    val state: StateFlow<TtsState> = _state

    private val _queue = mutableListOf<Utterance>()
    val queue: List<Utterance> get() = _queue.toList()

    private var audioFocusRequest: AudioFocusRequest? = null

    private var onSpeakingCompleteListener: ((String) -> Unit)? = null
    private var onErrorListener: ((String) -> Unit)? = null

    fun initialize(onReady: (Boolean) -> Unit) {
        Timber.d("Initializing TTS engine")

        tts = TextToSpeech(context, this).apply {
            setOnUtteranceProgressListener(object : UtteranceProgressListener() {
                override fun onStart(utteranceId: String?) {
                    Timber.d("TTS started: $utteranceId")
                    _state.value = TtsState.Speaking
                }

                override fun onDone(utteranceId: String?) {
                    Timber.d("TTS completed: $utteranceId")
                    onSpeakingCompleteListener?.invoke(utteranceId ?: "")
                    processNextUtterance()
                }

                override fun onError(utteranceId: String?) {
                    Timber.e("TTS error: $utteranceId")
                    onErrorListener?.invoke(utteranceId ?: "")
                    processNextUtterance()
                }

                override fun onStop(utteranceId: String?, interrupted: Boolean) {
                    Timber.d("TTS stopped: $utteranceId, interrupted: $interrupted")
                    super.onStop(utteranceId, interrupted)
                }
            })
        }
    }

    override fun onInit(status: Int) {
        if (status == TextToSpeech.SUCCESS) {
            val result = tts?.setLanguage(Locale("th", "TH"))
            val isLanguageAvailable = result == TextToSpeech.LANG_AVAILABLE ||
                                     result == TextToSpeech.LANG_COUNTRY_AVAILABLE

            if (isLanguageAvailable) {
                _state.value = TtsState.Initialized(true)
                Timber.d("TTS initialized successfully with Thai language")
            } else {
                _state.value = TtsState.Initialized(false)
                Timber.e("Thai language not available for TTS")
            }
        } else {
            _state.value = TtsState.Error
            Timber.e("TTS initialization failed")
        }
    }

    fun speak(
        utterance: Utterance,
        onComplete: (String) -> Unit,
        onError: (String) -> Unit
    ): Boolean {
        if (_state.value !is TtsState.Initialized) {
            Timber.e("TTS not initialized")
            return false
        }

        onSpeakingCompleteListener = onComplete
        onErrorListener = onError

        // Request audio focus
        requestAudioFocus()

        // Set speech parameters
        tts?.setSpeechRate(utterance.rate)
        tts?.setPitch(utterance.pitch)

        // Speak
        val params = android.os.Bundle().apply {
            putString(TextToSpeech.Engine.KEY_PARAM_UTTERANCE_ID, utterance.id)
        }

        val result = tts?.speak(
            utterance.text,
            TextToSpeech.QUEUE_ADD,
            params,
            utterance.id
        )

        return result == TextToSpeech.SUCCESS
    }

    fun enqueue(utterance: Utterance): Boolean {
        if (_queue.size >= MAX_QUEUE_SIZE) {
            Timber.w("Queue full, max size: $MAX_QUEUE_SIZE")
            return false
        }

        _queue.add(utterance)
        Timber.d("Enqueued utterance: ${utterance.id}, queue size: ${_queue.size}")

        // If idle, start processing
        if (_state.value == TtsState.Idle) {
            processNextUtterance()
        }

        return true
    }

    private fun processNextUtterance() {
        if (_queue.isEmpty()) {
            _state.value = TtsState.Idle
            return
        }

        val nextUtterance = _queue.removeAt(0)
        Timber.d("Processing utterance: ${nextUtterance.id}")

        speak(
            nextUtterance,
            onComplete = { _state.value = TtsState.Idle },
            onError = { _state.value = TtsState.Idle }
        )
    }

    fun stop() {
        Timber.d("Stopping TTS")
        tts?.stop()
        _queue.clear()
        _state.value = TtsState.Idle
        abandonAudioFocus()
    }

    fun shutdown() {
        Timber.d("Shutting down TTS")
        stop()
        tts?.shutdown()
        tts = null
    }

    private fun requestAudioFocus() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            audioFocusRequest = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
                .setAudioAttributes(
                    AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                        .build()
                )
                .setAcceptsDelayedFocusGain(true)
                .setOnAudioFocusChangeListener { }
                .build()

            audioManager.requestAudioFocus(audioFocusRequest!!)
        } else {
            @Suppress("DEPRECATION")
            audioManager.requestAudioFocus(
                { },
                AudioManager.STREAM_MUSIC,
                AudioManager.AUDIOFOCUS_GAIN_TRANSIENT
            )
        }
    }

    private fun abandonAudioFocus() {
        audioFocusRequest?.let {
            audioManager.abandonAudioFocusRequest(it)
        }
    }

    companion object {
        const val MAX_QUEUE_SIZE = 100
    }
}
```

### Step 3.3: HTTP Server

**File:** `app/src/main/java/com/robot/ttsserver/server/TtsHttpServer.kt`

```kotlin
package com.robot.ttsserver.server

import com.robot.ttsserver.tts.TtsManager
import com.robot.ttsserver.tts.Utterance
import fi.iki.elonen.NanoHTTPD
import kotlinx.serialization.Serializable
import kotlinx.serialization.decodeFromString
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import timber.log.Timber
import java.io.IOException

@Serializable
data class SpeakRequest(
    val text: String,
    val rate: Float = 1.0f,
    val pitch: Float = 1.0f
)

@Serializable
data class SpeakResponse(
    val status: String,
    val utterance_id: String,
    val queue_position: Int
)

@Serializable
data class StatusResponse(
    val status: String,
    val queue_length: Int,
    val is_speaking: Boolean
)

@Serializable
data class ErrorResponse(
    val error: String,
    val message: String
)

@Serializable
data class HealthResponse(
    val healthy: Boolean,
    val uptime_seconds: Long,
    val tts_initialized: Boolean,
    val queue_length: Int
)

class TtsHttpServer(
    private val config: com.robot.ttsserver.config.ServerConfig,
    private val ttsManager: TtsManager
) : NanoHTTPD(config.host, config.port) {

    private val json = Json {
        ignoreUnknownKeys = true
        encodeDefaults = true
    }

    private val startTime = System.currentTimeMillis()
    private var requestCount = 0

    override fun serve(session: IHTTPSession): Response {
        requestCount++

        val uri = session.uri
        val method = session.method

        Timber.d("Request: $method $uri from ${session.remoteIpAddress}")

        return try {
            when {
                uri == "/api/tts/speak" && method == Method.POST -> handleSpeak(session)
                uri == "/api/tts/status" && method == Method.GET -> handleStatus()
                uri == "/api/tts/stop" && method == Method.POST -> handleStop()
                uri == "/api/tts/health" && method == Method.GET -> handleHealth()
                uri == "/" || uri == "/api" -> handleRoot()
                else -> notFound()
            }
        } catch (e: Exception) {
            Timber.e(e, "Error handling request")
            serverError(e.message ?: "Unknown error")
        }
    }

    private fun handleSpeak(session: IHTTPSession): Response {
        // Parse request body
        val body = mutableMapOf<String, String>()
        session.parseBody(body)
        val requestBody = body["postData"] ?: ""

        if (requestBody.isBlank()) {
            return badRequest("Missing request body")
        }

        // Validate JSON
        val request = try {
            json.decodeFromString<SpeakRequest>(requestBody)
        } catch (e: Exception) {
            Timber.e(e, "Invalid JSON")
            return badRequest("Invalid JSON: ${e.message}")
        }

        // Validate text
        if (request.text.isBlank()) {
            return badRequest("Text cannot be empty")
        }

        if (request.text.length > config.maxTextLength) {
            return badRequest("Text exceeds maximum length of ${config.maxTextLength}")
        }

        // Create utterance
        val utterance = Utterance(
            text = request.text,
            rate = request.rate.coerceIn(0.5f, 2.0f),
            pitch = request.pitch.coerceIn(0.5f, 2.0f)
        )

        // Enqueue
        val success = ttsManager.enqueue(utterance)

        if (!success) {
            return serverError("Queue full")
        }

        val response = SpeakResponse(
            status = "queued",
            utterance_id = utterance.id,
            queue_position = ttsManager.queue.size
        )

        Timber.d("Queued utterance: ${utterance.id}, text: ${request.text.take(50)}")

        return newFixedLengthResponse(
            Response.Status.OK,
            "application/json",
            json.encodeToString(response)
        )
    }

    private fun handleStatus(): Response {
        val isSpeaking = when (ttsManager.state.value) {
            is com.robot.ttsserver.tts.TtsState.Speaking -> true
            else -> false
        }

        val response = StatusResponse(
            status = ttsManager.state.value::class.simpleName ?: "unknown",
            queue_length = ttsManager.queue.size,
            is_speaking = isSpeaking
        )

        return newFixedLengthResponse(
            Response.Status.OK,
            "application/json",
            json.encodeToString(response)
        )
    }

    private fun handleStop(): Response {
        ttsManager.stop()

        val response = mapOf("status" to "stopped")
        return newFixedLengthResponse(
            Response.Status.OK,
            "application/json",
            json.encodeToString(response)
        )
    }

    private fun handleHealth(): Response {
        val response = HealthResponse(
            healthy = ttsManager.state.value is com.robot.ttsserver.tts.TtsState.Initialized,
            uptime_seconds = (System.currentTimeMillis() - startTime) / 1000,
            tts_initialized = ttsManager.state.value is com.robot.ttsserver.tts.TtsState.Initialized,
            queue_length = ttsManager.queue.size
        )

        return newFixedLengthResponse(
            Response.Status.OK,
            "application/json",
            json.encodeToString(response)
        )
    }

    private fun handleRoot(): Response {
        val html = """
            <!DOCTYPE html>
            <html>
            <head><title>Robot TTS Server</title></head>
            <body>
                <h1>Robot TTS Server</h1>
                <p>Server is running on port ${config.port}</p>
                <h2>API Endpoints:</h2>
                <ul>
                    <li>POST /api/tts/speak - Convert text to speech</li>
                    <li>GET /api/tts/status - Get current status</li>
                    <li>POST /api/tts/stop - Stop current speech</li>
                    <li>GET /api/tts/health - Health check</li>
                </ul>
            </body>
            </html>
        """.trimIndent()

        return newFixedLengthResponse(Response.Status.OK, "text/html", html)
    }

    private fun badRequest(message: String): Response {
        val error = ErrorResponse(error = "bad_request", message = message)
        return newFixedLengthResponse(
            Response.Status.BAD_REQUEST,
            "application/json",
            json.encodeToString(error)
        )
    }

    private fun notFound(): Response {
        val error = ErrorResponse(error = "not_found", message = "Endpoint not found")
        return newFixedLengthResponse(
            Response.Status.NOT_FOUND,
            "application/json",
            json.encodeToString(error)
        )
    }

    private fun serverError(message: String): Response {
        val error = ErrorResponse(error = "server_error", message = message)
        return newFixedLengthResponse(
            Response.Status.INTERNAL_ERROR,
            "application/json",
            json.encodeToString(error)
        )
    }

    fun startServer(): Boolean {
        return try {
            start()
            Timber.i("Server started on ${config.host}:${config.port}")
            true
        } catch (e: IOException) {
            Timber.e(e, "Failed to start server")
            false
        }
    }

    fun stopServer() {
        Timber.i("Stopping server")
        stop()
    }
}
```

---

## Phase 4: Service & Receiver (Days 5-6)

### Step 4.1: Foreground Service

**File:** `app/src/main/java/com/robot/ttsserver/service/TtsForegroundService.kt`

```kotlin
package com.robot.ttsserver.service

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat
import com.robot.ttsserver.MainActivity
import com.robot.ttsserver.R
import com.robot.ttsserver.config.ServerConfig
import com.robot.ttsserver.server.TtsHttpServer
import com.robot.ttsserver.tts.TtsManager
import dagger.hilt.android.AndroidEntryPoint
import timber.log.Timber
import javax.inject.Inject

@AndroidEntryPoint
class TtsForegroundService : Service() {

    @Inject
    lateinit var config: ServerConfig

    private lateinit var ttsManager: TtsManager
    private var httpServer: TtsHttpServer? = null

    companion object {
        const val NOTIFICATION_ID = 1001
        const val CHANNEL_ID = "tts_server_channel"
        const val ACTION_START = "com.robot.ttsserver.START"
        const val ACTION_STOP = "com.robot.ttsserver.STOP"
    }

    override fun onCreate() {
        super.onCreate()
        Timber.d("TtsForegroundService created")

        createNotificationChannel()
        ttsManager = TtsManager(this)

        startForeground(NOTIFICATION_ID, createNotification())

        // Initialize TTS
        ttsManager.initialize { success ->
            if (success) {
                Timber.i("TTS initialized successfully")
                startHttpServer()
            } else {
                Timber.e("TTS initialization failed")
                stopSelf()
            }
        }
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_START -> {
                Timber.d("Start command received")
            }
            ACTION_STOP -> {
                Timber.d("Stop command received")
                stopSelf()
            }
        }

        return START_STICKY
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onDestroy() {
        Timber.d("TtsForegroundService destroyed")
        httpServer?.stopServer()
        ttsManager.shutdown()
        super.onDestroy()
    }

    private fun startHttpServer() {
        httpServer = TtsHttpServer(config, ttsManager)
        if (httpServer?.startServer() == true) {
            updateNotification("TTS Server Running", "Listening on port ${config.port}")
        } else {
            Timber.e("Failed to start HTTP server")
            stopSelf()
        }
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "TTS Server",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "TTS Server is running"
                setShowBadge(false)
            }

            val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            notificationManager.createNotificationChannel(channel)
        }
    }

    private fun createNotification(): Notification {
        val intent = Intent(this, MainActivity::class.java)
        val pendingIntent = PendingIntent.getActivity(
            this,
            0,
            intent,
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("TTS Server")
            .setContentText("Starting...")
            .setSmallIcon(R.drawable.ic_notification)
            .setContentIntent(pendingIntent)
            .setOngoing(true)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .build()
    }

    private fun updateNotification(title: String, text: String) {
        val notification = NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle(title)
            .setContentText(text)
            .setSmallIcon(R.drawable.ic_notification)
            .setOngoing(true)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .build()

        val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        notificationManager.notify(NOTIFICATION_ID, notification)
    }
}
```

### Step 4.2: Boot Receiver

**File:** `app/src/main/java/com/robot/ttsserver/receiver/BootReceiver.kt`

```kotlin
package com.robot.ttsserver.receiver

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import com.robot.ttsserver.config.ServerConfig
import com.robot.ttsserver.service.TtsForegroundService
import dagger.hilt.android.AndroidEntryPoint
import timber.log.Timber
import javax.inject.Inject

@AndroidEntryPoint
class BootReceiver : BroadcastReceiver() {

    @Inject
    lateinit var config: ServerConfig

    override fun onReceive(context: Context, intent: Intent) {
        Timber.d("Boot received: ${intent.action}")

        if (intent.action == Intent.ACTION_BOOT_COMPLETED ||
            intent.action == "android.intent.action.QUICKBOOT_POWERON" ||
            intent.action == "com.htc.intent.action.QUICKBOOT_POWERON") {

            // Check if auto-start is enabled
            if (config.autoStart) {
                val serviceIntent = Intent(context, TtsForegroundService::class.java).apply {
                    action = TtsForegroundService.ACTION_START
                }

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    context.startForegroundService(serviceIntent)
                } else {
                    context.startService(serviceIntent)
                }

                Timber.i("TTS Service started on boot")
            } else {
                Timber.d("Auto-start is disabled")
            }
        }
    }
}
```

---

## Phase 5: UI Components (Days 6-7)

### Step 5.1: MainActivity

**File:** `app/src/main/java/com/robot/ttsserver/ui/MainActivity.kt`

```kotlin
package com.robot.ttsserver.ui

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.lifecycle.lifecycleScope
import com.robot.ttsserver.config.ServerConfig
import com.robot.ttsserver.service.TtsForegroundService
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import timber.log.Timber
import java.io.BufferedReader
import java.io.InputStreamReader
import java.net.HttpURLConnection
import java.net.URL
import javax.inject.Inject

@AndroidEntryPoint
class MainActivity : ComponentActivity() {

    @Inject
    lateinit var config: ServerConfig

    private val notificationPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { isGranted ->
        Timber.d("Notification permission: $isGranted")
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Request notification permission (Android 13+)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            notificationPermissionLauncher.launch(android.Manifest.permission.POST_NOTIFICATIONS)
        }

        setContent {
            MaterialTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    MainScreen(config)
                }
            }
        }
    }
}

@Composable
fun MainScreen(config: ServerConfig) {
    val context = LocalContext.current
    var serverStatus by remember { mutableStateOf("Checking...") }
    var serviceRunning by remember { mutableStateOf(false) }
    var lastRequestText by remember { mutableStateOf("") }

    // Check server status
    LaunchedEffect(Unit) {
        while (true) {
            serverStatus = checkServerHealth(config.port)
            serviceRunning = isServiceRunning(context)
            kotlinx.coroutines.delay(5000)
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // App Title
        Text(
            text = "Robot TTS Server",
            style = MaterialTheme.typography.headlineMedium
        )

        Divider()

        // Server Status
        StatusCard("Server Status", serverStatus)

        // Service Status
        StatusCard("Service Status", if (serviceRunning) "Running" else "Stopped")

        // Configuration Info
        InfoCard("Configuration", listOf(
            "Port: ${config.port}",
            "Host: ${config.host}",
            "Language: ${config.language}",
            "Max Queue: ${config.maxQueueSize}"
        ))

        // Control Buttons
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Button(
                onClick = { startService(context) },
                modifier = Modifier.weight(1f)
            ) {
                Text("Start Service")
            }

            Button(
                onClick = { stopService(context) },
                modifier = Modifier.weight(1f)
            ) {
                Text("Stop Service")
            }
        }

        // Test Section
        Divider()
        Text("Test TTS", style = MaterialTheme.typography.titleMedium)

        var testText by remember { mutableStateOf("สวัสดี") }
        OutlinedTextField(
            value = testText,
            onValueChange = { testText = it },
            label = { Text("Thai Text") },
            modifier = Modifier.fillMaxWidth()
        )

        Button(
            onClick = {
                sendTestRequest(context, config.port, testText) { result ->
                    lastRequestText = result
                }
            },
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Send Test Request")
        }

        if (lastRequestText.isNotEmpty()) {
            Text("Last result: $lastRequestText")
        }
    }
}

@Composable
fun StatusCard(title: String, status: String) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(
            containerColor = when {
                status.contains("healthy", true) ||
                status.contains("running", true) -> MaterialTheme.colorScheme.primaryContainer
                else -> MaterialTheme.colorScheme.errorContainer
            }
        )
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(title, style = MaterialTheme.typography.titleSmall)
            Text(status, style = MaterialTheme.typography.bodyLarge)
        }
    }
}

@Composable
fun InfoCard(title: String, items: List<String>) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(title, style = MaterialTheme.typography.titleMedium)
            Spacer(modifier = Modifier.height(8.dp))
            items.forEach { item ->
                Text(item, style = MaterialTheme.typography.bodyMedium)
            }
        }
    }
}

suspend fun checkServerHealth(port: Int): String = withContext(Dispatchers.IO) {
    try {
        val url = URL("http://localhost:$port/api/tts/health")
        val connection = url.openConnection() as HttpURLConnection
        connection.requestMethod = "GET"
        connection.connectTimeout = 2000
        connection.readTimeout = 2000

        val responseCode = connection.responseCode
        if (responseCode == 200) {
            val reader = BufferedReader(InputStreamReader(connection.inputStream))
            val response = reader.readText()
            reader.close()
            "Healthy - $response"
        } else {
            "Error: HTTP $responseCode"
        }
    } catch (e: Exception) {
        "Not reachable - ${e.message}"
    }
}

fun isServiceRunning(context: Context): Boolean {
    val activityManager = context.getSystemService(Context.ACTIVITY_SERVICE) as android.app.ActivityManager
    val services = activityManager.getRunningServices(Integer.MAX_VALUE)
    return services.any { it.service.className == TtsForegroundService::class.java.name }
}

fun startService(context: Context) {
    val intent = Intent(context, TtsForegroundService::class.java).apply {
        action = TtsForegroundService.ACTION_START
    }
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        context.startForegroundService(intent)
    } else {
        context.startService(intent)
    }
}

fun stopService(context: Context) {
    val intent = Intent(context, TtsForegroundService::class.java).apply {
        action = TtsForegroundService.ACTION_STOP
    }
    context.startService(intent)
}

fun sendTestRequest(
    context: Context,
    port: Int,
    text: String,
    onResponse: (String) -> Unit
) {
    kotlinx.coroutines.GlobalScope.launch(kotlinx.coroutines.Dispatchers.IO) {
        try {
            val url = URL("http://localhost:$port/api/tts/speak")
            val connection = url.openConnection() as HttpURLConnection
            connection.requestMethod = "POST"
            connection.setRequestProperty("Content-Type", "application/json")
            connection.doOutput = true

            val jsonBody = """{"text":"$text"}"""
            connection.outputStream.use { it.write(jsonBody.toByteArray()) }

            val responseCode = connection.responseCode
            val reader = BufferedReader(InputStreamReader(connection.inputStream))
            val response = reader.readText()
            reader.close()

            withContext(kotlinx.coroutines.Dispatchers.Main) {
                onResponse("Success: $response")
            }
        } catch (e: Exception) {
            withContext(kotlinx.coroutines.Dispatchers.Main) {
                onResponse("Error: ${e.message}")
            }
        }
    }
}
```

---

## Phase 6: Testing & Deployment (Days 8-10)

### Step 6.1: Create Test Script

**File:** `scripts/test_tts_server.py`

```python
#!/usr/bin/env python3
"""
Test script for Robot TTS Server
Usage: python test_tts_server.py <device_ip> [port]
"""

import requests
import json
import sys
import time

def test_tts_server(host, port=8080):
    base_url = f"http://{host}:{port}"

    print(f"Testing TTS Server at {base_url}")
    print("=" * 50)

    # Test 1: Health Check
    print("\n1. Health Check")
    try:
        response = requests.get(f"{base_url}/api/tts/health", timeout=5)
        print(f"Status: {response.status_code}")
        print(f"Response: {response.json()}")
    except Exception as e:
        print(f"Error: {e}")
        return False

    # Test 2: Speak - Thai Text
    print("\n2. Speak - Thai Text")
    try:
        data = {"text": "สวัสดี", "rate": 1.0, "pitch": 1.0}
        response = requests.post(f"{base_url}/api/tts/speak", json=data, timeout=5)
        print(f"Status: {response.status_code}")
        print(f"Response: {response.json()}")
        time.sleep(2)  # Wait for speech to complete
    except Exception as e:
        print(f"Error: {e}")

    # Test 3: Status Check
    print("\n3. Status Check")
    try:
        response = requests.get(f"{base_url}/api/tts/status", timeout=5)
        print(f"Status: {response.status_code}")
        print(f"Response: {response.json()}")
    except Exception as e:
        print(f"Error: {e}")

    # Test 4: Multiple Requests (Queue Test)
    print("\n4. Queue Test (3 messages)")
    messages = ["สวัสดีครับ", "หุ่นยนต์พูดได้", "ทดสอบระบบ"]
    for msg in messages:
        try:
            data = {"text": msg}
            response = requests.post(f"{base_url}/api/tts/speak", json=data, timeout=5)
            print(f"Queued: {msg} - Status: {response.status_code}")
        except Exception as e:
            print(f"Error: {e}")

    # Test 5: Stop
    print("\n5. Stop Speech")
    try:
        response = requests.post(f"{base_url}/api/tts/stop", timeout=5)
        print(f"Status: {response.status_code}")
        print(f"Response: {response.json()}")
    except Exception as e:
        print(f"Error: {e}")

    print("\n" + "=" * 50)
    print("Test completed!")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python test_tts_server.py <device_ip> [port]")
        sys.exit(1)

    host = sys.argv[1]
    port = int(sys.argv[2]) if len(sys.argv) > 2 else 8080

    test_tts_server(host, port)
```

### Step 6.2: Create Build Script

**File:** `scripts/build.sh`

```bash
#!/bin/bash
# Build script for Robot TTS Server

set -e

echo "Building Robot TTS Server..."
echo "================================"

# Clean previous builds
echo "Cleaning..."
./gradlew clean

# Build release APK
echo "Building release APK..."
./gradlew assembleRelease

# Build debug APK
echo "Building debug APK..."
./gradlew assembleDebug

# Output files
echo "================================"
echo "Build completed!"
echo "Release APK: app/build/outputs/apk/release/app-release.apk"
echo "Debug APK: app/build/outputs/apk/debug/app-debug.apk"
```

---

## Testing Checklist

### Pre-Deployment Testing

- [ ] Service starts successfully
- [ ] Notification appears
- [ ] HTTP server starts on configured port
- [ ] TTS engine initializes with Thai language
- [ ] POST /api/tts/speak accepts Thai text
- [ ] Audio plays through speaker
- [ ] Queue handles multiple requests
- [ ] Status endpoint returns correct info
- [ ] Stop endpoint clears queue
- [ ] Health check returns success
- [ ] Boot receiver starts service on reboot
- [ ] App handles missing permissions gracefully
- [ ] Service recovers from errors

### Integration Testing

- [ ] Test from external device on same network
- [ ] Test with various Thai text lengths
- [ ] Test with rapid requests (rate limiting)
- [ ] Test with different speech rates/pitches
- [ ] Test battery optimization modes
- [ ] Test low memory conditions

---

## Troubleshooting Guide

### Common Issues

**1. Service doesn't start on boot**
- Check RECEIVE_BOOT_COMPLETED permission
- Verify battery optimization whitelist
- Check if app is installed to internal storage
- Verify BootReceiver is registered in manifest

**2. TTS doesn't speak Thai**
- Check if Thai language data is installed
- Open Settings → Language & Input → Text-to-Speech
- Install Thai language pack
- Try alternative TTS engine

**3. Server not accessible from network**
- Check if device and client are on same network
- Verify firewall allows port 8080
- Check Android's data usage restrictions
- Try using IP address instead of hostname

**4. Service killed by system**
- Ensure foreground service is running
- Check notification is visible
- Request battery optimization whitelist
- Keep screen on during testing

**5. Audio doesn't play**
- Check device volume
- Verify audio focus permissions
- Check if other apps are using audio
- Try different stream type (MUSIC vs VOICE)

---

## Deployment Steps

### For Development

1. Install via ADB:
```bash
adb install app-debug.apk
```

2. Grant permissions:
```bash
adb shell pm grant com.robot.ttsserver android.permission.POST_NOTIFICATIONS
```

3. Disable battery optimization:
```bash
adb shell dumpsys deviceidle whitelist +com.robot.ttsserver
```

4. Start service manually from app

### For Production

1. Build signed APK
2. Sideload to target device
3. Configure auto-start in app settings
4. Verify boot receiver works
5. Test network connectivity
6. Document device IP address
7. Configure client applications

---

## Next Steps

After completing this implementation:

1. **Add logging integration** - Remote logging for debugging
2. **Add authentication** - API key for security
3. **Add HTTPS support** - Self-signed certificates
4. **Add configuration UI** - Web-based settings
5. **Add monitoring** - Metrics and analytics
6. **Add multi-language support** - Beyond Thai
7. **Add audio file export** - Save speech to file

---

This implementation guide provides a complete roadmap for building the Android TTS REST API server. Each phase builds upon the previous, ensuring a robust and maintainable system.
