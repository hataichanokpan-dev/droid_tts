# Robot TTS Server - Android Application

## Overview

Transform your Android device into a network-accessible Thai text-to-speech REST API server. This application runs as a background service that accepts HTTP POST requests and converts Thai text to speech.

---

## Features

- **REST API Server** - Lightweight HTTP server (NanoHTTPD) running on configurable port
- **Thai TTS** - Full support for Thai language text-to-speech
- **Background Service** - Foreground service ensures continuous operation
- **Auto-Start** - Automatically starts on device boot
- **Speech Queue** - FIFO queue with configurable max size
- **Health Monitoring** - Status and health check endpoints
- **Control API** - Start, stop, pause speech remotely
- **Simple UI** - Monitor status and test the server

---

## Quick Start

### 1. Build the APK

```bash
cd android
./gradlew assembleDebug
```

### 2. Install on Device

```bash
adb install app/build/outputs/apk/debug/app-debug.apk
```

### 3. Grant Permissions (Optional)

```bash
adb shell pm grant com.robot.ttsserver android.permission.POST_NOTIFICATIONS
adb shell dumpsys deviceidle whitelist +com.robot.ttsserver
```

### 4. Start the Service

Open the app and tap "Start Service"

### 5. Send Test Request

```bash
curl -X POST http://<device-ip>:8080/api/tts/speak \
  -H "Content-Type: application/json" \
  -d '{"text": "สวัสดี", "rate": 1.0, "pitch": 1.0}'
```

---

## API Documentation

### POST /api/tts/speak

Convert text to speech and play through speaker.

**Request:**
```json
{
  "text": "สวัสดีครับ",
  "rate": 1.0,
  "pitch": 1.0
}
```

**Parameters:**
- `text` (string, required): Thai text to speak (max 1000 chars)
- `rate` (float, optional): Speech rate 0.5 to 2.0 (default: 1.0)
- `pitch` (float, optional): Voice pitch 0.5 to 2.0 (default: 1.0)

**Response:**
```json
{
  "status": "queued",
  "utterance_id": "uuid-1234",
  "queue_position": 0
}
```

### GET /api/tts/status

Get current server status.

**Response:**
```json
{
  "status": "Speaking",
  "queue_length": 3,
  "is_speaking": true
}
```

### GET /api/tts/health

Health check endpoint.

**Response:**
```json
{
  "healthy": true,
  "uptime_seconds": 3600,
  "tts_initialized": true,
  "queue_length": 0
}
```

### POST /api/tts/stop

Stop current speech and clear queue.

**Response:**
```json
{
  "status": "stopped"
}
```

---

## Configuration

Configuration is stored in `SharedPreferences` and can be modified through the app settings or directly.

**Default Configuration:**
```kotlin
ServerConfig(
    port = 8080,
    host = "0.0.0.0",
    language = "th-TH",
    maxQueueSize = 100,
    maxTextLength = 1000,
    rateLimitPerMinute = 100,
    autoStart = true,
    showNotification = true
)
```

---

## Architecture

```
┌─────────────────────────────────────────┐
│         Android Application             │
└─────────────────────────────────────────┘
                    │
    ┌───────────────┼───────────────┐
    │               │               │
    ▼               ▼               ▼
┌─────────┐   ┌─────────┐   ┌─────────┐
│   UI    │   │ Service │   │Receiver │
│         │   │         │   │         │
│Compose  │   │TTS Fore│   │ Boot    │
│Screens  │   │ ground │   │Receiver │
└─────────┘   └─────────┘   └─────────┘
                    │
        ┌───────────┼───────────┐
        │           │           │
        ▼           ▼           ▼
   ┌─────────┐ ┌─────────┐ ┌─────────┐
   │ HTTP    │ │   TTS   │ │ Config  │
   │ Server  │ │ Manager │ │ Manager │
   │         │ │         │ │         │
   │NanoHTTPD│ │Android  │ │Shared   │
   │         │ │   TTS   │ │Prefs    │
   └─────────┘ └─────────┘ └─────────┘
```

---

## Requirements

### Minimum
- Android 8.0 (API 26)
- 50 MB free storage
- Thai language TTS data (downloads on first use)

### Recommended
- Android 10+ (API 29)
- 100 MB free storage
- Stable WiFi connection
- Device kept charging (for continuous use)

---

## Permissions Explained

- `INTERNET` - Run HTTP server
- `FOREGROUND_SERVICE` - Keep service running in background
- `RECEIVE_BOOT_COMPLETED` - Auto-start on boot
- `POST_NOTIFICATIONS` - Show persistent notification
- `MODIFY_AUDIO_SETTINGS` - Control audio output

---

## Integration with Microchip Robot

The Android TTS Server can be controlled from your Microchip robot controller via HTTP.

### Example: ESP32 Microcontroller

```cpp
#include <WiFi.h>
#include <HTTPClient.h>

const char* ttsServerIP = "192.168.1.100"; // Your Android device IP
const int ttsServerPort = 8080;

void speakThai(String text) {
    HTTPClient http;
    String url = "http://" + String(ttsServerIP) + ":" + String(ttsServerPort) + "/api/tts/speak";

    http.begin(url);
    http.addHeader("Content-Type", "application/json");

    String json = "{\"text\":\"" + text + "\"}";
    int httpResponseCode = http.POST(json);

    if (httpResponseCode > 0) {
        String response = http.getString();
        Serial.println(httpResponseCode);
        Serial.println(response);
    }

    http.end();
}

void setup() {
    Serial.begin(115200);
    WiFi.begin("YourNetwork", "YourPassword");

    while (WiFi.status() != WL_CONNECTED) {
        delay(500);
        Serial.print(".");
    }

    // Speak when connected
    speakThai("เชื่อมต่อสำเร็จ");
}

void loop() {
    // Your robot logic here
}
```

---

## Troubleshooting

### Service won't start
1. Check if Thai TTS language is installed (Settings → Language → Text-to-Speech)
2. Grant all permissions
3. Disable battery optimization for this app
4. Check if port 8080 is available

### Server not accessible from network
1. Verify device and client are on same WiFi network
2. Check firewall settings
3. Try using IP address instead of hostname
4. Test with browser: `http://<device-ip>:8080`

### Thai language not working
1. Open Android Settings → Language & Input → Text-to-Speech
2. Select Google TTS or Samsung TTS
3. Install Thai language data
4. Set Thai as default language
5. Restart the service

### Battery drain
1. Keep device charging during continuous use
2. Disable "Show Notification" if not needed
3. Reduce speech rate (faster speech = less CPU)
4. Enable WiFi sleep policy when idle

---

## Development

### Build Requirements
- Android Studio Hedgehog | 2023.1.1+
- JDK 17
- Android SDK 34
- Gradle 8.0+

### Running Tests
```bash
./gradlew test
./gradlew connectedAndroidTest
```

### Code Style
- Kotlin coding conventions
- 4 space indentation
- Max line length: 120

---

## License

MIT License - See LICENSE file for details

---

## Support

For issues, questions, or contributions:
- GitHub Issues: [repository-url]
- Documentation: See `/docs` folder
- Architecture: See `docs/architecture/SYSTEM_ARCHITECTURE.md`

---

## Changelog

### Version 1.0.0
- Initial release
- REST API server with NanoHTTPD
- Thai TTS support
- Foreground service
- Boot receiver
- Speech queue management
- Health monitoring
- Simple Compose UI

---

## Roadmap

### v1.1.0 (Planned)
- [ ] HTTPS support
- [ ] API key authentication
- [ ] Multiple language support
- [ ] Audio file export
- [ ] Web-based configuration UI

### v2.0.0 (Future)
- [ ] SSML support
- [ ] Custom voice models
- [ ] Batch processing
- [ ] Priority queue
- [ ] Remote logging
- [ ] Metrics dashboard

---

**Built with ❤️ for robotics and automation**
