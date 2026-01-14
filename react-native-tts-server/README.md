# React Native TTS Server

**Thai Text-to-Speech REST API Server** - Transform your Android device into a Thai TTS server.

Built with **React Native** + **TypeScript** + **Native Android Modules**

---

## 🎯 Features

| Feature | Description |
|---------|-------------|
| **REST API** | Receive Thai text via HTTP POST |
| **TTS Engine** | Android Text-to-Speech with Thai language |
| **Background Service** | Runs continuously with foreground service |
| **Auto-start** | Automatically starts on device boot |
| **Real-time Status** | Monitor server and TTS status |
| **Type Safety** | Full TypeScript support |
| **Lightweight** | Uses NanoHTTPD (150KB) for HTTP server |

---

## 📋 Requirements

### Software

| Component | Version | Required |
|-----------|---------|----------|
| Node.js | 18.0+ | ✅ Yes |
| npm | 9.0+ | ✅ Yes |
| Java JDK | 17 | ✅ Yes |
| Android Studio | Hedgehog+ | ✅ Yes |
| React Native CLI | 12.0+ | ✅ Yes |

### Hardware

- **Android Device**: Android 8.0 (API 26) or higher
- **RAM**: 8GB+ for development machine
- **Storage**: 20GB free space

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd react-native-tts-server
npm install
```

### 2. Build JS Bundle

```bash
npx react-native bundle --platform android --dev false --entry-file index.js --bundle-output android/app/src/main/assets/index.android.bundle --assets-dest android/app/src/main/res
```

### 3. Build APK

```bash
# Debug APK
cd android
./gradlew assembleDebug

# Release APK
./gradlew assembleRelease
```

**APK Location:**
- Debug: `android/app/build/outputs/apk/debug/app-debug.apk`
- Release: `android/app/build/outputs/apk/release/app-release.apk`

### 4. Install on Device

```bash
# Via ADB
adb install android/app/build/outputs/apk/debug/app-debug.apk

# Find device IP
adb shell ip addr show wlan0
```

### 5. Test API

```bash
# Speak Thai text
curl -X POST http://YOUR_DEVICE_IP:8080/tts \
  -H "Content-Type: application/json" \
  -d '{"text": "สวัสดีครับ"}'

# Check status
curl http://YOUR_DEVICE_IP:8080/status
```

---

## 📡 REST API Endpoints

### POST /tts

Send Thai text to speak.

```bash
curl -X POST http://192.168.1.100:8080/tts \
  -H "Content-Type: application/json" \
  -d '{
    "text": "สวัสดีครับ",
    "rate": 1.0,
    "pitch": 1.0
  }'
```

**Parameters:**
| Field | Type | Default | Range |
|-------|------|---------|-------|
| text | string | required | - |
| rate | float | 1.0 | 0.5 - 2.0 |
| pitch | float | 1.0 | 0.5 - 2.0 |

**Response:**
```json
{
  "success": true,
  "message": "Speech queued",
  "queueLength": 1
}
```

### GET /status

Get server status.

```bash
curl http://192.168.1.100:8080/status
```

**Response:**
```json
{
  "server": "running",
  "port": 8080,
  "requestCount": 42
}
```

### GET /health

Health check endpoint.

```bash
curl http://192.168.1.100:8080/health
```

**Response:**
```json
{
  "status": "healthy",
  "timestamp": 1705267200000
}
```

### POST /stop

Stop current speech.

```bash
curl -X POST http://192.168.1.100:8080/stop
```

**Response:**
```json
{
  "success": true,
  "message": "Speech stopped",
  "queueCleared": true
}
```

---

## 🏗️ Project Structure

```
react-native-tts-server/
├── android/                                    # Native Android
│   └── app/src/main/java/com/robot/tts/
│       ├── TtsModule.java                      # TTS native module
│       ├── HttpServerModule.java               # HTTP server module
│       ├── TtsPackage.java                     # Package registration
│       ├── TtsForegroundService.java           # Background service
│       ├── BootReceiver.java                   # Boot receiver
│       ├── MainActivity.kt                     # Main activity
│       └── MainApplication.kt                  # Application entry
│
├── src/                                        # TypeScript source
│   ├── components/                             # React Native UI
│   │   ├── ServerStatusCard.tsx
│   │   ├── TTSStatusCard.tsx
│   │   ├── ControlPanel.tsx
│   │   └── LogViewer.tsx
│   ├── services/                               # Service wrappers
│   │   ├── TtsService.ts
│   │   ├── HttpServerService.ts
│   │   └── ForegroundService.ts
│   ├── types/                                  # TypeScript types
│   │   └── index.ts
│   └── utils/                                  # Utilities
│       ├── logger.ts
│       └── config.ts
│
├── App.tsx                                     # Main app component
├── package.json                                # Dependencies
├── tsconfig.json                              # TypeScript config
└── docs/                                       # Documentation
    ├── THAI_APK_GUIDE.md                       # Thai build guide
    ├── ARCHITECTURE.md                         # System architecture
    └── API.md                                  # API reference
```

---

## 📱 TypeScript Native Modules

### TtsModule

```typescript
import { NativeModules } from 'react-native';

const { TtsModule } = NativeModules;

// Speak text
await TtsModule.speak("สวัสดี", 1.0, 1.0);

// Stop speech
await TtsModule.stop();

// Get status
const status = await TtsModule.getStatus();
```

### HttpServerModule

```typescript
import { NativeModules } from 'react-native';

const { HttpServerModule } = NativeModules;

// Start server
await HttpServerModule.start(8080);

// Check if running
const isRunning = await HttpServerModule.isRunning();

// Get status
const status = await HttpServerModule.getStatus();
```

---

## 🔧 Configuration

### Server Configuration

```typescript
// src/utils/config.ts
export const SERVER_CONFIG = {
  port: 8080,
  host: '0.0.0.0',
  timeout: 30000,
};
```

### TTS Configuration

```typescript
export const TTS_CONFIG = {
  language: 'th-TH',
  rate: 1.0,
  pitch: 1.0,
  queueSize: 100,
};
```

---

## 🤖 Integration Examples

### Python Client

```python
import requests

def speak(text: str):
    response = requests.post(
        'http://192.168.1.100:8080/tts',
        json={'text': text, 'rate': 1.0, 'pitch': 1.0}
    )
    return response.json()

speak("สวัสดีครับ")
```

### ESP32 Microcontroller

```cpp
void speakThai(String text) {
    HTTPClient http;
    http.begin("http://192.168.1.100:8080/tts");
    http.addHeader("Content-Type", "application/json");

    String json = "{\"text\":\"" + text + "\"}";
    http.POST(json);
    http.end();
}

speakThai("เดินหน้า");  // "Move forward"
```

---

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [THAI_APK_GUIDE.md](docs/THAI_APK_GUIDE.md) | คู่มือการสร้าง APK ภาษาไทย (Thai APK build guide) |
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | System architecture details |
| [API.md](docs/API.md) | Complete API reference |

---

## 🔐 Permissions

The app requires the following permissions:

- `INTERNET` - Network access for REST API
- `FOREGROUND_SERVICE` - Run background service
- `RECEIVE_BOOT_COMPLETED` - Auto-start on boot
- `POST_NOTIFICATIONS` - Show foreground notification
- `WAKE_LOCK` - Keep CPU running
- `MODIFY_AUDIO_SETTINGS` - Audio output control

---

## 🐛 Troubleshooting

### Build Issues

```bash
# Clean build
cd android
./gradlew clean

# Reinstall dependencies
rm -rf node_modules
npm install
```

### Runtime Issues

```bash
# View logs
adb logcat | grep -E "(TtsModule|HttpServer)"

# Check permissions
adb shell dumpsys package com.robot.tts | grep permission
```

### Network Issues

```bash
# Check device IP
adb shell ip addr show wlan0

# Test connection
curl http://DEVICE_IP:8080/health
```

---

## 📄 License

MIT License

---

## 👨‍💻 Development

### Technology Stack

| Layer | Technology |
|-------|------------|
| **Framework** | React Native 0.73 |
| **Language** | TypeScript 5.2 |
| **HTTP Server** | NanoHTTPD 2.3.1 |
| **TTS Engine** | Android TTS API |
| **Build Tool** | Gradle 8.3 |

### Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

---

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/your-repo/issues)
- **Docs**: [Full Documentation](docs/THAI_APK_GUIDE.md)

---

## 🌏 Thai Robot Commands

| ภาษาไทย | English | Usage |
|----------|---------|-------|
| สวัสดีครับ | Hello | Greeting |
| เดินหน้า | Move forward | Motion |
| ถอยหลัง | Move backward | Motion |
| เลี้ยวซ้าย | Turn left | Motion |
| เลี้ยวขวา | Turn right | Motion |
| หยุด | Stop | Emergency |
| ทดสอบระบบ | Test system | Diagnostics |
| ระบบพร้อม | System ready | Status OK |
