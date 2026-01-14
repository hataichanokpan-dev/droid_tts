# Android REST API TTS System - Architecture Design

## Project Overview

**Project Name:** robot_voice Android TTS Server
**Version:** 1.0.0
**Target Platform:** Android 8.0+ (API 26+)
**Architecture Pattern:** Clean Architecture + MVVM

---

## System Purpose

Transform an Android device into a network-accessible Thai text-to-speech server that:
1. Runs continuously as a background service
2. Accepts HTTP POST requests with Thai text content
3. Converts text to speech using Android's built-in TTS engine
4. Plays audio through the device's speaker
5. Auto-starts on device boot
6. Provides RESTful API for integration with external systems (e.g., Microchip robot controllers)

---

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    ANDROID TTS SERVER SYSTEM                     │
└─────────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
┌───────────────┐    ┌───────────────┐    ┌───────────────┐
│  NETWORK      │    │  TTS          │    │  ANDROID      │
│  LAYER        │    │  ENGINE       │    │  SYSTEM       │
│               │    │               │    │  SERVICES     │
│ • NanoHTTPD   │    │ • Android TTS │    │ • Foreground  │
│ • REST API    │    │ • Thai Lang   │    │   Service     │
│ • JSON Parser │    │ • Audio Stream│    │ • Boot Recv   │
└───────────────┘    └───────────────┘    └───────────────┘
        │                     │                     │
        └─────────────────────┼─────────────────────┘
                              ▼
                    ┌───────────────┐
                    │  CORE SERVICE │
                    │   LAYER       │
                    │               │
                    │ • TTS Service │
                    │ • Queue Mgr   │
                    │ • State Mach  │
                    │ • Logger      │
                    └───────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
┌───────────────┐    ┌───────────────┐    ┌───────────────┐
│  STORAGE      │    │  AUDIO        │    │  NOTIFICATION │
│  LAYER        │    │  OUTPUT       │    │  UI           │
│               │    │               │    │               │
│ • Prefs       │    │ • Speaker     │    │ • Status Bar  │
│ • Logs        │    │ • Volume Ctrl │    │ • Config Act  │
│ • Queue       │    │ • Focus Mgr   │    │ • Permissions │
└───────────────┘    └───────────────┘    └───────────────┘
```

---

## Technology Stack

### Core Technologies

| Component | Technology | Version | Purpose |
|-----------|-----------|---------|---------|
| Language | Kotlin | 1.9+ | Primary development language |
| Build System | Gradle (Kotlin DSL) | 8.0+ | Build and dependency management |
| minSdk | Android 8.0 | API 26 | Minimum supported version |
| targetSdk | Android 14 | API 34 | Target Android version |
| Web Server | NanoHTTPD | 2.3.1 | Lightweight embedded HTTP server |
| JSON | kotlinx.serialization | 1.6+ | JSON parsing/serialization |
| Coroutines | kotlinx.coroutines | 1.7+ | Asynchronous processing |
| Lifecycle | AndroidX Lifecycle | 2.6+ | Service lifecycle management |

### Why NanoHTTPD?

**Advantages for Embedded Android:**
- Pure Java implementation (no native dependencies)
- Extremely lightweight (~150KB JAR)
- Low memory footprint (~2-5MB runtime)
- No external dependencies
- Proven in production for embedded scenarios
- Supports multi-threaded request handling
- Easy to integrate with Android services

**Alternatives Considered:**
- **Ktor Server**: Too heavy, requires Kotlin coroutines overhead
- **Jetty (Embedded)**: Excessive for simple REST API
- **Android Web Server**: Unmaintained since 2014
- **Custom Socket Implementation**: Too much complexity, reinventing wheel

---

## Component Architecture

### 1. Core Service Layer

```
TtsForegroundService
├── Lifecycle Management
│   ├── onCreate() → Initialize TTS, start server
│   ├── onStartCommand() → Keep service alive
│   └── onDestroy() → Cleanup resources
├── NanoHTTPD Server
│   ├── Request Handler
│   ├── Route Dispatcher
│   └── Response Builder
├── TTS Engine
│   ├── Initialization
│   ├── Language Selection (Thai)
│   ├── Speech Queue
│   └── Playback Control
└── State Machine
    ├── IDLE
    ├── SPEAKING
    ├── PAUSED
    └── ERROR
```

### 2. Network Layer

```
REST API Endpoints:
├── POST /api/tts/speak
│   ├── Request Body: {"text": "สวัสดี", "rate": 1.0, "pitch": 1.0}
│   ├── Response: {"status": "queued", "queue_position": 0}
│   └── Errors: 400 (bad text), 500 (TTS error)
├── GET /api/tts/status
│   ├── Response: {"status": "speaking", "queue_length": 3}
│   └── Current TTS state information
├── GET /api/tts/health
│   ├── Response: {"healthy": true, "uptime": 3600}
│   └── Service health check
├── POST /api/tts/stop
│   ├── Stop current speech and clear queue
│   └── Response: {"status": "stopped"}
└── POST /api/tts/pause
    ├── Pause current speech
    └── Response: {"status": "paused"}
```

### 3. TTS Engine Integration

```
Android TextToSpeech Engine
├── Initialization
│   ├── Set Language: th-TH (Thai)
│   ├── Set Speech Rate: Default 1.0
│   ├── Set Pitch: Default 1.0
│   └── Set OnUtteranceListener
├── Speech Queue
│   ├── FIFO Queue (max 100 items)
│   ├── Priority Support (emergency messages)
│   └── Deduplication (optional)
├── Playback Control
│   ├── Speak (utterance ID, text, params)
│   ├── Stop (flush queue)
│   └── Pause (resume capability)
└── Error Handling
    ├── Missing Language Data
    ├── Engine Initialization Fail
    └── Audio Focus Issues
```

### 4. Boot Integration

```
BootReceiver (BroadcastReceiver)
├── Trigger: android.intent.action.BOOT_COMPLETED
├── Permissions: RECEIVE_BOOT_COMPLETED
├── Action:
│   ├── Check if service is enabled in preferences
│   ├── Start TtsForegroundService
│   └── Show notification: "TTS Server Started"
└── Fallback: If disabled, wait for manual start
```

---

## Data Flow Diagrams

### Request Processing Flow

```
External System (Microchip Robot)
         │
         │ HTTP POST /api/tts/speak
         │ {"text": "เดินหน้า", "rate": 1.0}
         ▼
┌──────────────────────────────────────────────────────────┐
│  NanoHTTPD Server (Port 8080)                             │
│  ┌────────────────────────────────────────────────────┐  │
│  │ 1. Receive HTTP Request                            │  │
│  │ 2. Validate JSON body                              │  │
│  │ 3. Extract text parameter                          │  │
│  │ 4. Validate text length (1-1000 chars)            │  │
│  │ 5. Check TTS engine ready                         │  │
│  └────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
         │
         │ Valid Request
         ▼
┌──────────────────────────────────────────────────────────┐
│  TTS Manager                                              │
│  ┌────────────────────────────────────────────────────┐  │
│  │ 1. Create Utterance Object (unique ID)             │  │
│  │ 2. Apply speech parameters (rate, pitch)           │  │
│  │ 3. Add to speech queue                             │  │
│  │ 4. Trigger TTS.speak()                             │  │
│  └────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
         │
         │ TTS Engine Callback
         ▼
┌──────────────────────────────────────────────────────────┐
│  Android TTS Engine                                       │
│  ┌────────────────────────────────────────────────────┐  │
│  │ 1. Synthesize audio from text                      │  │
│  │ 2. Generate audio stream                           │  │
│  │ 3. Request audio focus                             │  │
│  │ 4. Play through speaker                            │  │
│  │ 5. Trigger onComplete callback                     │  │
│  └────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
         │
         │ HTTP Response
         ▼
┌──────────────────────────────────────────────────────────┐
│  Response to Client                                       │
│  {                                                         │
│    "status": "queued",                                    │
│    "utterance_id": "uuid-1234",                           │
│    "queue_position": 0,                                   │
│    "estimated_duration_ms": 2500                          │
│  }                                                         │
└──────────────────────────────────────────────────────────┘
```

### Boot Start Flow

```
Device Boot Complete
         │
         │ BOOT_COMPLETED broadcast
         ▼
┌──────────────────────────────────────────────────────────┐
│  BootReceiver                                             │
│  ┌────────────────────────────────────────────────────┐  │
│  │ 1. Receive broadcast                               │  │
│  │ 2. Check preferences: is_autostart_enabled         │  │
│  │ 3. If true: Start TtsForegroundService             │  │
│  │ 4. If false: Exit (wait for manual start)          │  │
│  └────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
         │
         │ startForegroundService()
         ▼
┌──────────────────────────────────────────────────────────┐
│  TtsForegroundService.onCreate()                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ 1. Create notification channel                     │  │
│  │ 2. Create foreground notification                  │  │
│  │ 3. startForeground(ID, notification)               │  │
│  │ 4. Initialize TTS engine                           │  │
│  │ 5. Start NanoHTTPD server                          │  │
│  │ 6. Log: "TTS Server started on port 8080"          │  │
│  └────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
         │
         │ Service Running
         ▼
┌──────────────────────────────────────────────────────────┐
│  Ready State                                              │
│  - HTTP server listening on 0.0.0.0:8080                 │
│  - TTS engine initialized with Thai language             │
│  - Foreground notification visible                       │
│  - Ready to accept HTTP POST requests                    │
└──────────────────────────────────────────────────────────┘
```

---

## Android Permissions & Security

### Required Permissions (AndroidManifest.xml)

```xml
<!-- Foreground Service -->
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE_DATA_SYNC" />

<!-- Auto-start on Boot -->
<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />

<!-- Network Server -->
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_WIFI_STATE" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />

<!-- Audio -->
<uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />

<!-- Notifications -->
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

<!-- Wake Lock (optional, keep CPU alive during speech) -->
<uses-permission android:name="android.permission.WAKE_LOCK" />
```

### Runtime Permissions (Android 13+)

```kotlin
// Request on first launch
POST_NOTIFICATIONS (API 33+)
```

### Security Considerations

1. **Network Security:**
   - Default: HTTP only (local network use)
   - Optional: HTTPS with self-signed certificate
   - IP whitelist support (configurable)
   - Port selection (default 8080)

2. **Input Validation:**
   - Max text length: 1000 characters
   - Rate limit: 100 requests per minute
   - Sanitize input (remove control characters)
   - Thai character validation

3. **Service Protection:**
   - Foreground service required (Android 8+)
   - Notification always visible
   - Battery optimization whitelist
   - No background execution limits

---

## State Machine Design

```
┌─────────┐
│  START  │
└────┬────┘
     │
     ▼
┌─────────┐     Initialize Success     ┌─────────┐
│INIT_TTS │────────────────────────────→│  IDLE   │
└─────────┘                            └────┬────┘
     │                                     │
     │ Initialize Failed                   │ Receive Request
     ▼                                     ▼
┌─────────┐                          ┌─────────┐
│  ERROR  │                          │SPEAKING │
└────┬────┘                          └────┬────┘
     │                                  │
     │                                  │ Complete / Stop
     │                                  ▼
     │                             ┌─────────┐
     └─────────────────────────────→│  IDLE   │
                                   └─────────┘
```

**State Transitions:**
- **IDLE**: Ready to accept new speech requests
- **SPEAKING**: Currently playing audio (queue still accepts requests)
- **ERROR**: TTS engine failure (requires reinitialization)
- **STOPPED**: Service shutting down

---

## Performance & Resource Management

### Memory Constraints

```
Target Memory Usage:
├── NanoHTTPD Server: 2-5 MB
├── TTS Engine: 10-15 MB
├── Speech Queue: ~1 MB (100 utterances)
├── Audio Buffers: Managed by Android
└── Total: < 30 MB typical

Optimization Strategies:
- Reuse HTTP connection objects
- Limit queue size (max 100 utterances)
- Clear completed utterances immediately
- Use object pooling for frequent objects
```

### CPU Usage

```
Typical CPU Consumption:
├── IDLE (waiting for requests): < 1%
├── HTTP Request Processing: 2-5%
├── TTS Synthesis: 10-20%
└── Audio Playback: < 1% (hardware accelerated)

Peak Load: 50 requests/minute
- Sustained synthesis: ~15% CPU
- Burst handling: Queue-based smoothing
```

### Battery Optimization

```
Power Management:
├── Use PARTIAL_WAKE_LOCK only during synthesis
├── Release wake lock immediately after speech
├── Respect Doze mode (Android 6+)
├── Request battery optimization whitelist
├── Network timeouts: 30 seconds
└── Idle sleep: No polling, event-driven
```

---

## Error Handling Strategy

### Error Categories

1. **Network Errors:**
   - Connection timeout: Retry 3 times
   - Invalid JSON: Return 400 Bad Request
   - Missing parameters: Return 400 with error details
   - Rate limit exceeded: Return 429 Too Many Requests

2. **TTS Errors:**
   - Language not available: Return 503 Service Unavailable
   - Synthesis failed: Queue retry, then return 500
   - Audio focus lost: Wait, then retry
   - Engine crash: Reinitialize, return 500

3. **System Errors:**
   - Out of memory: Clear queue, return 503
   - Service killed: Auto-restart by Android
   - Permission denied: Return 403 Forbidden
   - Storage full: Log error, return 503

### Logging Strategy

```
Log Levels:
├── ERROR: TTS failures, server crashes
├── WARN: High queue usage, slow requests
├── INFO: Server start/stop, boot completed
├── DEBUG: Request/response details (dev only)
└── VERBOSE: TTS callbacks, state transitions

Log Storage:
├── In-memory: Last 1000 entries (circular buffer)
├── File: /sdcard/tts_server.log (rotating)
├── Size limit: 5 MB max
└── Retention: 7 days
```

---

## Configuration Management

### Default Configuration

```kotlin
data class ServerConfig(
    // Server
    val port: Int = 8080,
    val host: String = "0.0.0.0",
    val maxConnections: Int = 10,

    // TTS
    val language: String = "th-TH",
    val defaultRate: Float = 1.0f,
    val defaultPitch: Float = 1.0f,

    // Queue
    val maxQueueSize: Int = 100,
    val maxTextLength: Int = 1000,
    val rateLimitPerMinute: Int = 100,

    // Behavior
    val autoStart: Boolean = true,
    val showNotification: Boolean = true,
    val keepScreenOn: Boolean = false,

    // Audio
    val streamType: Int = AudioManager.STREAM_MUSIC,
    val audioFocusType: Int = AudioManager.AUDIOFOCUS_GAIN_TRANSIENT
)
```

### Configuration Storage

- **SharedPreferences:** User settings, enable/disable
- **File:** Server configuration (JSON format)
- **Default:** /data/data/com.robot.ttsserver/files/config.json

---

## Testing Strategy

### Unit Tests

```
Components to Test:
├── TTS Manager
│   ├── Queue management
│   ├── State transitions
│   └── Error handling
├── API Handlers
│   ├── Request parsing
│   ├── Response generation
│   └── Validation logic
└── Utility Classes
    ├── JSON serialization
    ├── Text sanitization
    └── Configuration parsing
```

### Integration Tests

```
Scenarios:
├── Full request flow (HTTP → TTS → Audio)
├── Queue behavior under load
├── Boot receiver functionality
├── Service restart after crash
└── Memory leak detection (long-running)
```

### Hardware Testing

```
Test Devices:
├── Android 8.0 (API 26) - Minimum support
├── Android 10 (API 29) - Common baseline
├── Android 13 (API 33) - Runtime permissions
└── Android 14 (API 34) - Latest features

Test Scenarios:
├── Thai language availability
├── Multiple TTS engines (Google, Samsung)
├── Low memory conditions
├── Poor network scenarios
└── Battery optimization modes
```

---

## Deployment Strategy

### Build Variants

```
Product Flavors:
├── debug
│   ├── Logging: VERBOSE
│   ├── Port: 8080
│   └── Notification: Detailed
├── release
│   ├── Logging: INFO
│   ├── Port: 8080
│   └── Notification: Minimal
└── production
    ├── Logging: WARN
    ├── Port: 80 (configurable)
    └── Notification: Minimal
```

### Installation Options

1. **Development:**
   - Android Studio direct install
   - ADB install: `adb install app-release.apk`

2. **Production Deployment:**
   - Signed APK distribution
   - Sideloading via SD card
   - MDM (Mobile Device Management) for fleet deployment

3. **Embedded Device:**
   - System app installation (privileged)
   - Auto-grant permissions
   - Disable battery optimization
   - Auto-start on boot (system-level)

---

## Monitoring & Maintenance

### Health Check Endpoints

```
GET /api/tts/health
{
  "status": "healthy",
  "uptime_seconds": 3600,
  "tts_initialized": true,
  "thai_language_available": true,
  "queue_length": 0,
  "memory_used_mb": 25,
  "requests_processed": 150,
  "errors_count": 0
}
```

### Maintenance Tasks

- **Daily:** Rotate log files, check error rates
- **Weekly:** Review queue statistics, optimize settings
- **Monthly:** Clear old logs, update TTS engine data
- **Per Release:** Test on target devices, verify Thai language

---

## Future Enhancements

### Phase 2 Features

1. **Multiple Language Support:**
   - Support English, Japanese, Chinese
   - Language parameter in API request

2. **Advanced Audio:**
   - Save audio to file
   - Stream audio output
   - Multiple output devices

3. **Security:**
   - API key authentication
   - HTTPS support
   - IP whitelist/blacklist

4. **Configuration:**
   - Web-based configuration UI
   - Remote configuration via API
   - Profile management

### Phase 3 Features

1. **SSML Support:**
   - Speech Synthesis Markup Language
   - Advanced prosody control
   - Audio insertion

2. **Voice Cloning:**
   - Custom voice models
   - Emotion control
   - Voice switching

3. **Batch Processing:**
   - Multiple texts in one request
   - Parallel synthesis
   - Queue prioritization

---

## Architecture Decision Records

### ADR-001: NanoHTTPD over Ktor

**Decision:** Use NanoHTTPD instead of Ktor for HTTP server

**Rationale:**
- Smaller footprint (150KB vs 5MB+)
- Lower memory usage (2MB vs 20MB+)
- Simpler integration with Android Services
- No Kotlin coroutines dependency overhead
- Battle-tested in embedded scenarios

**Trade-offs:**
- Less feature-rich (acceptable for simple REST API)
- Manual async handling (acceptable with low request volume)
- No WebSocket support (not required for MVP)

### ADR-002: Foreground Service over Background Service

**Decision:** Use Foreground Service with persistent notification

**Rationale:**
- Required for Android 8.0+ (background execution limits)
- Ensures service continues running
- Clear user indication that service is active
- Prevents system from killing service

**Trade-offs:**
- Notification always visible (minimal footprint)
- User can manually stop (acceptable, show restart option)

### ADR-003: FIFO Queue over Direct Playback

**Decision:** Implement FIFO speech queue instead of immediate playback

**Rationale:**
- Prevents request loss during speech synthesis
- Enables rate limiting
- Provides better user experience (ordered playback)
- Allows queue management API

**Trade-offs:**
- Slight delay in playback (acceptable, <100ms)
- Increased memory usage (minimal, <1MB)

---

## Conclusion

This architecture provides a robust, scalable, and maintainable foundation for the Android TTS REST API server. The design prioritizes:

1. **Reliability:** Continuous operation, auto-restart, error recovery
2. **Performance:** Low memory, minimal CPU, efficient queue management
3. **Usability:** Simple REST API, clear status feedback, easy configuration
4. **Maintainability:** Clean architecture, modular design, comprehensive logging

The system is ready to integrate with your Microchip robot voice project, providing a seamless bridge between HTTP-based text input and Android TTS output.
