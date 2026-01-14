# React Native TTS Server

Thai Text-to-Speech REST API Server built with React Native and TypeScript.

## Overview

This application turns an Android device into a Thai TTS REST API server. It receives text via HTTP requests and speaks them using the device's text-to-speech engine.

## Features

- REST API server running on Android device
- Thai language Text-to-Speech support
- Background execution as foreground service
- Auto-start on device boot
- Real-time status monitoring
- Built with React Native and TypeScript
- Native Android modules for performance

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    React Native App Layer                    │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │   UI Layer  │  │   Services  │  │    State Manager    │ │
│  └─────────────┘  └─────────────┘  └─────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                  Native Bridge Layer                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │  TTS Module  │  │ HTTP Server  │  │  Foreground      │  │
│  │              │  │   Module     │  │  Service Module  │  │
│  └──────────────┘  └──────────────┘  └──────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                   Android Native Layer                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │ Android TTS  │  │  NanoHTTPD   │  │  Android         │  │
│  │   Engine     │  │   Server     │  │  Services        │  │
│  └──────────────┘  └──────────────┘  └──────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## Project Structure

```
react-native-tts-server/
├── android/                    # Native Android code
│   ├── app/
│   │   ├── src/main/
│   │   │   ├── java/com/robot/tts/
│   │   │   │   ├── TtsModule.java
│   │   │   │   ├── HttpServerModule.java
│   │   │   │   ├── ForegroundServiceModule.java
│   │   │   │   ├── BootReceiverModule.java
│   │   │   │   ├── MainApplication.java
│   │   │   │   └── MainActivity.java
│   │   │   └── AndroidManifest.xml
│   │   └── build.gradle
│   └── build.gradle
├── src/                        # TypeScript source code
│   ├── components/             # React Native UI components
│   ├── services/               # Service layer (TTS, HTTP, etc.)
│   ├── types/                  # TypeScript type definitions
│   └── utils/                  # Utility functions
├── App.tsx                     # Main application component
├── package.json                # Node.js dependencies
├── tsconfig.json              # TypeScript configuration
└── app.json                   # Expo/React Native configuration
```

## Installation

### Prerequisites

- Node.js (v16 or higher)
- Java Development Kit (JDK) 11 or higher
- Android Studio with Android SDK
- React Native CLI

### Setup

1. Install dependencies:
```bash
cd react-native-tts-server
npm install
```

2. Install Android dependencies:
```bash
cd android
./gradlew clean
```

3. Run the app:
```bash
npm run android
```

## Building APK

### Debug Build

```bash
cd android
./gradlew assembleDebug
```

The APK will be located at:
`android/app/build/outputs/apk/debug/app-debug.apk`

### Release Build

```bash
cd android
./gradlew assembleRelease
```

The APK will be located at:
`android/app/build/outputs/apk/release/app-release.apk`

## API Reference

### Endpoints

#### POST /tts

Send text to be spoken.

**Request:**
```json
{
  "text": "สวัสดี",
  "language": "th-TH"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Text sent to TTS",
  "text": "สวัสดี",
  "language": "th-TH"
}
```

#### GET /status

Get server status.

**Response:**
```json
{
  "server": {
    "running": true,
    "port": 8080,
    "uptime": 123456789,
    "requestCount": 42
  },
  "tts": {
    "initialized": true,
    "speaking": false,
    "language": "th-TH"
  }
}
```

#### GET /health

Health check endpoint.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": 1234567890000
}
```

#### POST /stop

Stop current TTS speech.

**Response:**
```json
{
  "success": true,
  "message": "TTS stopped"
}
```

## Configuration

Configuration is managed through `ConfigManager` and persisted using AsyncStorage.

### Default Configuration

```typescript
{
  serverPort: 8080,
  tts: {
    language: 'th-TH',
    rate: 1.0,
    pitch: 1.0,
    volume: 1.0,
  },
  autoStart: true,
  foregroundService: {
    title: 'TTS Server',
    description: 'Thai Text-to-Speech REST API Server',
  },
}
```

### Changing Configuration

Configuration can be modified through the UI or programmatically:

```typescript
import { ConfigManager } from './utils';

await ConfigManager.updateConfig({
  serverPort: 9090,
  tts: {
    language: 'th-TH',
    rate: 0.8,
    pitch: 1.2,
    volume: 1.0,
  },
});
```

## Usage Example

### Using cURL

```bash
# Speak Thai text
curl -X POST http://YOUR_DEVICE_IP:8080/tts \
  -H "Content-Type: application/json" \
  -d '{"text": "สวัสดี ยินดีต้อนรับ"}'

# Check server status
curl http://YOUR_DEVICE_IP:8080/status

# Health check
curl http://YOUR_DEVICE_IP:8080/health
```

### Using JavaScript/Fetch

```javascript
fetch('http://YOUR_DEVICE_IP:8080/tts', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    text: 'สวัสดี',
    language: 'th-TH',
  }),
})
  .then(response => response.json())
  .then(data => console.log(data));
```

### Using Python

```python
import requests

url = 'http://YOUR_DEVICE_IP:8080/tts'
data = {
    'text': 'สวัสดี',
    'language': 'th-TH'
}

response = requests.post(url, json=data)
print(response.json())
```

## Permissions

The app requires the following Android permissions:

- `INTERNET` - For HTTP server communication
- `ACCESS_NETWORK_STATE` - To check network status
- `FOREGROUND_SERVICE` - To run background service
- `RECEIVE_BOOT_COMPLETED` - To auto-start on boot
- `WAKE_LOCK` - To keep device awake if needed
- `MODIFY_AUDIO_SETTINGS` - For audio playback control

## Troubleshooting

### Server not starting

1. Check if the port is already in use
2. Verify all permissions are granted
3. Check the logs in the app

### TTS not working

1. Ensure Thai language is installed on the device
2. Go to Settings > Language & Input > Text-to-Speech
3. Install Thai language pack if needed

### App crashes on boot

1. Check if boot receiver is enabled in settings
2. Verify the app has proper permissions
3. Check logcat for error messages

## Development

### Code Style

The project uses:
- TypeScript for type safety
- ESLint for linting
- Prettier for code formatting

### Testing

```bash
npm test
```

### Linting

```bash
npm run lint
```

## License

MIT License - See LICENSE file for details

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## Support

For issues and questions, please open an issue on GitHub.
