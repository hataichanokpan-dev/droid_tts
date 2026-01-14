# Robot TTS Server - Scripts & Integration

This directory contains test scripts and integration examples for the Robot TTS Server.

---

## Contents

### 1. Python Test Script

**File:** `test_tts_server.py`

Comprehensive test suite for the Android TTS Server.

**Features:**
- Health check tests
- Thai text-to-speech tests
- Queue management tests
- Speech rate/pitch tests
- Error handling validation
- Robot-specific command tests

**Installation:**
```bash
pip install requests
```

**Usage:**
```bash
# Basic usage
python test_tts_server.py 192.168.1.100

# Custom port
python test_tts_server.py 192.168.1.100 8080
```

**Example Output:**
```
Robot TTS Server Test Suite
Testing server at: http://192.168.1.100:8080
============================================================

Test 1: Health Check
============================================================
✓ Server is healthy
  Response: {
    "healthy": true,
    "uptime_seconds": 3600,
    "tts_initialized": true,
    "queue_length": 0
  }

Test 2: Speak Thai Text
============================================================
ℹ Sending: สวัสดีครับ
✓ Speech queued successfully
  Response: {
    "status": "queued",
    "utterance_id": "abc-123",
    "queue_position": 0
  }
ℹ Waiting 3 seconds for speech to complete...
```

---

### 2. ESP32 Integration

**File:** `esp32_integration.ino`

Complete example for integrating the TTS Server with ESP32 microcontrollers.

**Features:**
- WiFi connection management
- HTTP POST requests to TTS server
- Robot motor control with voice feedback
- Serial command interface
- Thai robot command vocabulary

**Hardware Required:**
- ESP32 development board
- Motor driver (L298N or similar)
- DC motors (x2)
- WiFi connection

**Setup Instructions:**

1. **Install Dependencies:**
```bash
# In Arduino IDE, install these libraries:
# - WiFi (built-in)
# - HTTPClient (built-in)
# - ArduinoJson (by Benoit Blanchon)
```

2. **Configure WiFi:**
```cpp
const char* WIFI_SSID = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";
```

3. **Configure TTS Server:**
```cpp
const char* TTS_SERVER_IP = "192.168.1.100";  // Your Android device IP
const int TTS_SERVER_PORT = 8080;
```

4. **Upload to ESP32:**
```bash
# Using Arduino IDE
# Select Board: ESP32 Dev Module
# Select Port: COMx (your ESP32 port)
# Click Upload
```

**Serial Commands:**
```
forward, f      - Move forward
backward, b     - Move backward
left, l         - Turn left
right, r        - Turn right
stop, s         - Stop motors
demo            - Run demonstration
status          - Get TTS server status
health          - Check TTS server health
say <text>      - Speak Thai text
```

**Example Usage:**
```cpp
void loop() {
  // Check obstacles
  if (obstacleDetected()) {
    speakThai("ตรวจพบสิ่งกีดขวาง");  // "Obstacle detected"
    stopMotors();
    turnLeft(1000);
  }

  // Announce action
  speakThai("กำลังเดินหน้า");  // "Moving forward"
  moveForward(2000);
}
```

---

### 3. Python Simple Client

**File:** `simple_client.py` (create this file)

Minimal example for sending TTS requests from Python.

```python
#!/usr/bin/env python3
import requests
import sys

def speak(text, host="192.168.1.100", port=8080, rate=1.0, pitch=1.0):
    """Send text to TTS server"""
    url = f"http://{host}:{port}/api/tts/speak"
    data = {
        "text": text,
        "rate": rate,
        "pitch": pitch
    }

    try:
        response = requests.post(url, json=data, timeout=5)
        response.raise_for_status()
        print(f"✓ Queued: {text}")
        print(f"  Response: {response.json()}")
        return True
    except Exception as e:
        print(f"✗ Error: {e}")
        return False

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python simple_client.py '<text>' [host] [port]")
        sys.exit(1)

    text = sys.argv[1]
    host = sys.argv[2] if len(sys.argv) > 2 else "192.168.1.100"
    port = int(sys.argv[3]) if len(sys.argv) > 3 else 8080

    speak(text, host, port)
```

**Usage:**
```bash
python simple_client.py "สวัสดีครับ"
python simple_client.py "ทดสอบระบบ" 192.168.1.100 8080
```

---

### 4. cURL Examples

**Quick Testing from Command Line:**

```bash
# Speak Thai text
curl -X POST http://192.168.1.100:8080/api/tts/speak \
  -H "Content-Type: application/json" \
  -d '{"text": "สวัสดีครับ"}'

# With custom rate
curl -X POST http://192.168.1.100:8080/api/tts/speak \
  -H "Content-Type: application/json" \
  -d '{"text": "พูดเร็วๆ", "rate": 1.5}'

# Check status
curl http://192.168.1.100:8080/api/tts/status

# Health check
curl http://192.168.1.100:8080/api/tts/health

# Stop speech
curl -X POST http://192.168.1.100:8080/api/tts/stop
```

---

## Robot Command Vocabulary

### Thai Commands (with English translations)

| Thai | Translation | Usage |
|------|-------------|-------|
| เดินหน้า | Move forward | Robot motion |
| ถอยหลัง | Move backward | Robot motion |
| เลี้ยวซ้าย | Turn left | Robot motion |
| เลี้ยวขวา | Turn right | Robot motion |
| หยุด | Stop | Emergency stop |
| ทดสอบระบบ | Test system | System check |
| เชื่อมต่อสำเร็จ | Connected successfully | Status |
| ตรวจพบสิ่งกีดขวาง | Obstacle detected | Sensor alert |
| แบตเตอรี่อ่อน | Battery low | Power warning |
| เริ่มทำงาน | Start working | Task start |
| หยุดทำงาน | Stop working | Task stop |
| สำเร็จ | Success | Task completion |
| ล้มเหลว | Failed | Task error |

---

## Integration with Different Platforms

### Raspberry Pi (Python)

```python
import requests

def robot_speak(text):
    response = requests.post(
        'http://192.168.1.100:8080/api/tts/speak',
        json={'text': text}
    )
    return response.json()

# Use in your robot code
if obstacle_detected():
    robot_speak("ตรวจพบสิ่งกีดขวาง")
    stop_motors()
```

### Node.js / JavaScript

```javascript
const axios = require('axios');

async function speak(text) {
    try {
        const response = await axios.post('http://192.168.1.100:8080/api/tts/speak', {
            text: text
        });
        console.log('Queued:', response.data);
    } catch (error) {
        console.error('Error:', error.message);
    }
}

// Usage
speak('สวัสดีครับ');
```

### C# / .NET

```csharp
using System;
using System.Net.Http;
using System.Text;
using Newtonsoft.Json;

public class TtsClient
{
    private readonly HttpClient _client;
    private const string ServerUrl = "http://192.168.1.100:8080";

    public TtsClient()
    {
        _client = new HttpClient();
    }

    public async Task SpeakAsync(string text)
    {
        var data = new { text = text };
        var json = JsonConvert.SerializeObject(data);
        var content = new StringContent(json, Encoding.UTF8, "application/json");

        var response = await _client.PostAsync($"{ServerUrl}/api/tts/speak", content);
        var responseText = await response.Content.ReadAsStringAsync();

        Console.WriteLine($"Response: {responseText}");
    }
}
```

---

## Network Configuration Tips

### Finding Your Android Device IP

1. **On Android Device:**
   - Settings → Network & Internet → WiFi
   - Tap on connected network
   - Note the IP address (e.g., 192.168.1.100)

2. **From Computer:**
   ```bash
   # Scan network for Android devices
   nmap -sn 192.168.1.0/24

   # Or check ARP table
   arp -a | findstr "android"
   ```

### Firewall Configuration

If the server is not accessible:

1. **Android:**
   - No firewall (usually accessible)

2. **Windows Firewall:**
   ```powershell
   # Allow port 8080
   New-NetFirewallRule -DisplayName "TTS Server" -Direction Inbound -LocalPort 8080 -Protocol TCP -Action Allow
   ```

3. **Linux Firewall:**
   ```bash
   # Allow port 8080
   sudo ufw allow 8080/tcp
   ```

---

## Troubleshooting

### Connection Refused

- Check device IP address
- Verify TTS Server is running
- Check WiFi connection
- Try pinging the device: `ping 192.168.1.100`

### Timeout Errors

- Check network latency
- Increase timeout in client code
- Verify server is not overloaded

### Thai Text Not Speaking

- Verify Thai TTS language pack is installed
- Check text encoding (UTF-8)
- Test with shorter text first

---

## Performance Tips

### Optimize for Real-Time Control

```python
# Pre-create HTTP session for reuse
import requests

session = requests.Session()

def speak_fast(text):
    """Optimized for low latency"""
    response = session.post(
        'http://192.168.1.100:8080/api/tts/speak',
        json={'text': text},
        timeout=1.0  # Short timeout for fast response
    )
    return response.json()
```

### Batch Multiple Commands

```python
def speak_multiple(texts):
    """Queue multiple messages efficiently"""
    for text in texts:
        speak(text)
        # No sleep - server handles queuing
```

---

## Advanced Examples

### Voice-Controlled Robot with Obstacle Avoidance

```python
import time
import requests

class VoiceRobot:
    def __init__(self, tts_server_ip):
        self.tts_url = f"http://{tts_server_ip}:8080/api/tts/speak"
        self.status_url = f"http://{tts_server_ip}:8080/api/tts/status"

    def speak(self, text):
        requests.post(self.tts_url, json={'text': text})

    def check_status(self):
        response = requests.get(self.status_url)
        return response.json()

    def autonomous_mode(self):
        self.speak("เริ่มโหมดอัตโนมัติ")  # Start autonomous mode

        while True:
            if self.detect_obstacle():
                self.speak("ตรวจพบสิ่งกีดขวาง")  # Obstacle detected
                self.stop()
                self.turn_left()
                time.sleep(1)
            else:
                self.move_forward()
                time.sleep(0.1)

    def manual_mode(self, command):
        commands = {
            'forward': 'เดินหน้า',
            'backward': 'ถอยหลัง',
            'left': 'เลี้ยวซ้าย',
            'right': 'เลี้ยวขวา',
            'stop': 'หยุด'
        }

        if command in commands:
            self.speak(commands[command])
            # Execute motor command
```

---

## Contributing

Have an integration example? Contributions welcome!

- Create pull requests with new examples
- Follow existing code style
- Include comments and documentation
- Test on real hardware

---

**For more information, see the main project README.**
