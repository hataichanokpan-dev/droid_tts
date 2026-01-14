# Robot Voice Project

**Embedded Robotics Voice Control System**

A comprehensive voice-controlled robotics system featuring an Android TTS REST API server and Microchip microcontroller integration.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Platform: Android](https://img.shields.io/badge/platform-Android%208%2B-green.svg)](https://www.android.com/)
[![Language: Kotlin](https://img.shields.io/badge/language-Kotlin-purple.svg)](https://kotlinlang.org/)

---

## Quick Start

### Option 1: Android TTS Server (Recommended)

```bash
# Build Android app
cd android && ./gradlew assembleDebug

# Install on device
adb install app/build/outputs/apk/debug/app-debug.apk

# Start service from app
# Send test request
curl -X POST http://<device-ip>:8080/api/tts/speak -d '{"text":"สวัสดี"}'
```

### Option 2: ESP32 Integration

```bash
# Open scripts/esp32_integration.ino in Arduino IDE
# Configure WiFi and TTS server IP
# Upload to ESP32
# Control robot with voice feedback
```

---

## Project Overview

The robot_voice project provides a complete voice control solution for robotics:

1. **Android TTS REST API Server** - Network-accessible Thai text-to-speech service
2. **Microchip Integration** - Embedded controller integration examples
3. **Cross-Platform Clients** - Python, ESP32, and more

---

## Project Components

### 1. Android TTS Server
A background service that accepts HTTP POST requests with Thai text and converts them to speech using Android's built-in TTS engine.

**Features:**
- RESTful API on configurable port (default: 8080)
- Thai language text-to-speech synthesis
- FIFO speech queue with priority support
- Auto-start on device boot
- Foreground service with persistent notification
- Health check and status endpoints

**API Endpoints:**
```
POST /api/tts/speak     - Queue text for speech synthesis
GET  /api/tts/status    - Get current TTS status
POST /api/tts/stop      - Stop speech and clear queue
GET  /api/tts/health    - Health check endpoint
```

### 2. Development Agent System
Specialized AI agents for robot voice system development:

| Agent | Purpose |
|-------|---------|
| `robot-voice-architect` | System architecture design for embedded robotics |
| `robot-voice-developer` | C/C++ firmware implementation for Microchip MCUs |
| `robot-voice-audio-engineer` | Audio processing and voice recognition algorithms |
| `robot-voice-hardware-specialist` | Circuit design, PCB, BOM, component selection |
| `robot-voice-qa` | Testing, validation, quality assurance |
| `robot-voice-safety-specialist` | Safety systems, emergency stop, fail-safes |
| `robot-voice-orchestrator` | Project coordination and leadership |

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    ROBOT VOICE SYSTEM                          │
└─────────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
┌───────────────┐    ┌───────────────┐    ┌───────────────┐
│ ANDROID TTS   │    │  MICROCHIP    │    │   ROBOT       │
│   SERVER      │    │   MCU         │    │   PLATFORM    │
│               │    │               │    │               │
│ • NanoHTTPD   │    │ • Voice Rec   │    │ • Motors      │
│ • Android TTS │────│ • Control     │────│ • Sensors     │
│ • REST API    │    │   Logic       │    │ • Feedback    │
└───────────────┘    └───────────────┘    └───────────────┘
```

---

## Documentation

- [System Architecture](./docs/architecture/SYSTEM_ARCHITECTURE.md) - Complete system design
- [Implementation Guide](./docs/IMPLEMENTATION_GUIDE.md) - Step-by-step implementation
- [Agent Documentation](./.claude/agents/) - Development agent specifications

---

## Quick Start

### Android Server Setup

```bash
# Clone repository
git clone https://github.com/yourusername/robot_voice.git
cd robot_voice/android

# Build release APK
./gradlew assembleRelease

# Install on device
adb install app/build/outputs/apk/release/app-release.apk

# Grant permissions
adb shell pm grant com.robot.ttsserver android.permission.POST_NOTIFICATIONS

# Disable battery optimization (for reliable operation)
adb shell dumpsys deviceidle whitelist +com.robot.ttsserver
```

### Testing the Server

```python
import requests

# Test speech synthesis
response = requests.post(
    "http://<device-ip>:8080/api/tts/speak",
    json={"text": "สวัสดี", "rate": 1.0, "pitch": 1.0}
)
print(response.json())
# Output: {"status": "queued", "utterance_id": "...", "queue_position": 0}

# Health check
response = requests.get("http://<device-ip>:8080/api/tts/health")
print(response.json())
```

---

## Project Structure

```
robot_voice/
├── android/                    # Android TTS Server application
│   ├── app/
│   │   ├── src/main/
│   │   │   ├── java/com/robot/ttsserver/
│   │   │   │   ├── service/    # Foreground service
│   │   │   │   ├── server/     # HTTP server
│   │   │   │   ├── tts/        # TTS manager
│   │   │   │   ├── config/     # Configuration
│   │   │   │   └── ui/         # Compose UI
│   │   │   └── res/            # Android resources
│   │   └── build.gradle.kts    # App build config
│   └── build.gradle.kts        # Project build config
│
├── .claude/                    # Claude Code agent definitions
│   └── agents/
│       ├── robot-voice-architect.md
│       ├── robot-voice-developer.md
│       ├── robot-voice-audio-engineer.md
│       ├── robot-voice-hardware-specialist.md
│       ├── robot-voice-qa.md
│       ├── robot-voice-safety-specialist.md
│       └── robot-voice-orchestrator.md
│
├── docs/                      # Project documentation
│   ├── architecture/
│   │   └── SYSTEM_ARCHITECTURE.md
│   └── IMPLEMENTATION_GUIDE.md
│
├── firmware/                  # (Future) Microchip firmware
├── hardware/                  # (Future) Hardware design files
└── README.md                  # This file
```

---

## Technology Stack

### Android Server
| Component | Technology | Version |
|-----------|-----------|---------|
| Language | Kotlin | 1.9+ |
| minSdk | Android 8.0 | API 26 |
| targetSdk | Android 14 | API 34 |
| Web Server | NanoHTTPD | 2.3.1 |
| JSON | kotlinx.serialization | 1.6+ |
| UI | Jetpack Compose | 1.5+ |

### Embedded System (Planned)
| Component | Technology |
|-----------|-----------|
| MCU | Microchip PIC32/dsPIC |
| Language | C/C++ |
| Build | XC32 Compiler |
| Debug | ICD 4/Real ICE |

---

## Development Agents Usage

Activate agents using Claude Code:

```bash
# System architecture
/agents robot-voice-architect

# Firmware development
/agents robot-voice-developer

# Audio processing
/agents robot-voice-audio-engineer

# Hardware design
/agents robot-voice-hardware-specialist

# Testing and QA
/agents robot-voice-qa

# Safety systems
/agents robot-voice-safety-specialist

# Project coordination
/agents robot-voice-orchestrator
```

---

## API Reference

### POST /api/tts/speak
Queue text for speech synthesis.

**Request:**
```json
{
  "text": "สวัสดี",
  "rate": 1.0,
  "pitch": 1.0
}
```

**Response:**
```json
{
  "status": "queued",
  "utterance_id": "uuid-1234",
  "queue_position": 0
}
```

### GET /api/tts/status
Get current TTS status.

**Response:**
```json
{
  "status": "speaking",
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

---

## Configuration

Default configuration can be modified in the app settings:

```kotlin
ServerConfig(
    port = 8080,
    host = "0.0.0.0",
    language = "th-TH",
    defaultRate = 1.0f,
    defaultPitch = 1.0f,
    maxQueueSize = 100,
    maxTextLength = 1000,
    autoStart = true
)
```

---

## Requirements

### For Android Server
- Android 8.0 (API 26) or higher
- 50MB free storage
- Thai TTS language data installed
- Network connectivity (for HTTP server)

### For Embedded System (Planned)
- Microchip PIC32 or dsPIC MCU
- Audio capture hardware
- Motor driver circuit
- Power supply (5-12V)

---

## Roadmap

### Phase 1: Android TTS Server
- [x] Basic REST API
- [x] Thai TTS integration
- [x] Foreground service
- [x] Boot receiver
- [ ] Configuration UI
- [ ] HTTPS support
- [ ] Authentication

### Phase 2: Embedded Firmware
- [ ] Audio capture
- [ ] Voice recognition
- [ ] Motor control
- [ ] Safety systems
- [ ] Communication protocol

### Phase 3: Integration
- [ ] Android-MCU communication
- [ ] End-to-end testing
- [ ] Documentation
- [ ] Production deployment

---

## Contributing

Contributions are welcome! Please read our contributing guidelines and submit pull requests to the main branch.

### Development Setup

```bash
# Install dependencies
cd android
./gradlew build

# Run tests
./gradlew test

# Build all variants
./gradlew assembleDebug assembleRelease
```

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## Authors

- **Project Lead** - [Your Name]
- **Android Development** - [Your Name]
- **Embedded Systems** - [Your Name]

---

## Acknowledgments

- NanoHTTPD for the lightweight web server
- Android TTS engine
- Claude Code for agent system
- Microchip for embedded tools

---

## Support

For issues, questions, or contributions:
- GitHub Issues: [Create an issue](https://github.com/yourusername/robot_voice/issues)
- Documentation: [See docs folder](./docs/)
- Discussions: [GitHub Discussions](https://github.com/yourusername/robot_voice/discussions)

---

## License

```
MIT License

Copyright (c) 2024 robot_voice contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
