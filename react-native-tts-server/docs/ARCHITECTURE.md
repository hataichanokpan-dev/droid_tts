# Architecture Documentation

## System Architecture

The React Native TTS Server follows a layered architecture pattern:

```
┌─────────────────────────────────────────────────────────────────┐
│                     Presentation Layer                          │
│                    (React Native UI)                            │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Service Layer                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐    │
│  │  TTS Service│  │ HTTP Server │  │ Foreground Service  │    │
│  │             │  │   Service   │  │      Service        │    │
│  └─────────────┘  └─────────────┘  └─────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   Native Bridge Layer                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐     │
│  │  TTS Module  │  │ HTTP Server  │  │  Foreground      │     │
│  │              │  │   Module     │  │  Service Module  │     │
│  └──────────────┘  └──────────────┘  └──────────────────┘     │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                  Android Native Layer                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐     │
│  │ Android TTS  │  │  NanoHTTPD   │  │  Android         │     │
│  │   Framework  │  │   Library    │  │  Services        │     │
│  └──────────────┘  └──────────────┘  └──────────────────┘     │
└─────────────────────────────────────────────────────────────────┘
```

## Component Overview

### 1. Presentation Layer

**Components:**
- `ServerStatusCard` - Displays server status and metrics
- `TTSStatusCard` - Shows TTS engine status
- `ControlPanel` - Provides control buttons
- `LogViewer` - Displays application logs

**State Management:**
- Centralized in `App.tsx`
- React hooks for local state
- Service-based state propagation

### 2. Service Layer

#### TTS Service (`TtsService.ts`)

**Responsibilities:**
- Initialize TTS engine
- Speak text
- Control speech parameters (rate, pitch, volume)
- Handle speech events

**Key Methods:**
- `initialize()` - Initialize TTS with configuration
- `speak(text, language)` - Speak text
- `stop()` - Stop current speech
- `setLanguage()` - Change speech language

#### HTTP Server Service (`HttpServerService.ts`)

**Responsibilities:**
- Start/stop HTTP server
- Handle incoming HTTP requests
- Route requests to appropriate handlers
- Track server statistics

**Key Methods:**
- `start(port)` - Start HTTP server
- `stop()` - Stop HTTP server
- `handleRequest()` - Process HTTP requests

#### Foreground Service (`ForegroundService.ts`)

**Responsibilities:**
- Create foreground service
- Manage notification
- Keep app alive in background

**Key Methods:**
- `start(title, description)` - Start service
- `stop()` - Stop service
- `updateNotification()` - Update notification text

### 3. Native Bridge Layer

#### TTS Module (`TtsModule.java`)

**Purpose:** Bridge JavaScript to Android TTS API

**Features:**
- Initializes `android.speech.tts.TextToSpeech`
- Exposes methods to JavaScript via React Native bridge
- Emits events for speech lifecycle

**Key Methods:**
```java
void initialize(Promise promise)
void speak(String text, String language, Promise promise)
void stop(Promise promise)
void setLanguage(String language, Promise promise)
void setRate(float rate, Promise promise)
```

#### HTTP Server Module (`HttpServerModule.java`)

**Purpose:** Create embedded HTTP server using NanoHTTPD

**Features:**
- Starts NanoHTTPD server
- Handles HTTP requests
- Routes to appropriate handlers
- Emits events to JavaScript

**Key Methods:**
```java
void start(int port, Promise promise)
void stop(Promise promise)
void isRunning(Promise promise)
```

#### Foreground Service Module (`ForegroundServiceModule.java`)

**Purpose:** Manage Android foreground service

**Features:**
- Creates foreground service
- Creates notification
- Manages service lifecycle

**Key Methods:**
```java
void start(String title, String description, Promise promise)
void stop(Promise promise)
void updateNotification(String title, String description, Promise promise)
```

#### Boot Receiver Module (`BootReceiverModule.java`)

**Purpose:** Enable/disable auto-start on boot

**Features:**
- Registers/unregisters boot receiver
- Emits events on boot completion

**Key Methods:**
```java
void enable(Promise promise)
void disable(Promise promise)
void isEnabled(Promise promise)
```

## Data Flow

### TTS Request Flow

```
1. HTTP Request arrives at NanoHTTPD server
              ↓
2. HttpServerModule receives request
              ↓
3. HttpServerService.requestHandler() processes request
              ↓
4. TTS Service is called with text
              ↓
5. TtsModule.speak() is invoked via bridge
              ↓
6. Android TTS Framework speaks the text
              ↓
7. TTS events emitted back to JavaScript
              ↓
8. UI updates with new state
```

### Server Startup Flow

```
1. App launches (MainActivity)
              ↓
2. MainApplication registers native modules
              ↓
3. React Native app mounts (App.tsx)
              ↓
4. ConfigManager loads configuration
              ↓
5. Services initialize (TTS, HTTP, Foreground)
              ↓
6. Foreground service starts notification
              ↓
7. HTTP server starts on configured port
              ↓
8. App is ready to accept requests
```

### Boot Receiver Flow

```
1. Device boots up
              ↓
2. Android broadcasts BOOT_COMPLETED
              ↓
3. BootReceiver receives broadcast
              ↓
4. Launches app with MAIN/LAUNCHER intent
              ↓
5. MainActivity starts
              ↓
6. App initializes as normal
              ↓
7. Services auto-start if configured
```

## Technology Stack

### Frontend
- **React Native 0.73** - Mobile framework
- **TypeScript 5.0** - Type-safe JavaScript
- **Expo 50** - Development tooling

### Backend (Native)
- **Java** - Native Android development
- **NanoHTTPD 2.3.1** - Lightweight HTTP server
- **Android TTS Framework** - Text-to-speech engine

### Build Tools
- **Gradle 8.1** - Build system
- **Android Gradle Plugin 8.1** - Android build plugin
- **Hermes** - JavaScript engine

## Design Patterns

### 1. Singleton Pattern
All services use the singleton pattern for consistent access:
```typescript
const tts = TtsService.getInstance();
```

### 2. Observer Pattern
Services emit events that UI components observe:
```typescript
this.eventEmitter.addListener('onSpeakStart', () => {
  this.speaking = true;
});
```

### 3. Bridge Pattern
Native modules implement bridge pattern:
```java
public class TtsModule extends ReactContextBaseJavaModule {
  @ReactMethod
  public void speak(String text, Promise promise) {
    // Native implementation
  }
}
```

### 4. Strategy Pattern
Different request handling strategies:
```typescript
if (path === '/tts' && method === 'POST') {
  return await this.handleTtsRequest(body);
} else if (path === '/status' && method === 'GET') {
  return await this.handleStatusRequest();
}
```

## Performance Considerations

### Memory Management
- Fixed-size buffers for audio processing
- Cleanup in `onCatalystInstanceDestroy()`
- Singleton pattern prevents multiple instances

### Thread Safety
- Native methods use Promise for async operations
- UI updates on main thread
- HTTP server runs on background thread

### Battery Optimization
- Foreground service minimizes battery drain
- No unnecessary background polling
- Efficient event-driven architecture

## Security Considerations

### Network Security
- HTTP server runs on local network only
- No external network access required
- CORS enabled for local development

### Permission Management
- Minimal required permissions
- User-visible notification for foreground service
- Explicit permission declarations in manifest

### Data Privacy
- All processing done on-device
- No network transmission of audio
- No data collection or analytics

## Future Enhancements

### Potential Improvements
1. **HTTPS Support** - Add SSL/TLS for encrypted communication
2. **Authentication** - Add API key or token-based auth
3. **Multiple Languages** - Support more languages beyond Thai
4. **Audio Recording** - Record and save spoken audio
5. **Queue Management** - Queue multiple text requests
6. **WebSocket Support** - Real-time bidirectional communication
7. **Voice Selection** - Choose different TTS voices
8. **Configuration API** - Remote configuration endpoint

### Scalability Considerations
- Current design handles single device
- Could extend to device clusters
- Load balancing across multiple devices
- Central management server
