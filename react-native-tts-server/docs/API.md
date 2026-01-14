# API Documentation

## Base URL

```
http://YOUR_DEVICE_IP:8080
```

Default port is `8080` but can be configured in app settings.

## Endpoints

### 1. POST /tts

Send text to be spoken by the TTS engine.

**Request:**

```http
POST /tts HTTP/1.1
Host: YOUR_DEVICE_IP:8080
Content-Type: application/json

{
  "text": "สวัสดี",
  "language": "th-TH"
}
```

**Request Parameters:**

| Parameter | Type    | Required | Description                          |
|-----------|---------|----------|--------------------------------------|
| text      | string  | Yes      | Text to be spoken (Thai text)        |
| language  | string  | No       | Language code (default: "th-TH")      |
| rate      | number  | No       | Speech rate 0.1-2.0 (default: 1.0)    |
| pitch     | number  | No       | Speech pitch 0.1-2.0 (default: 1.0)   |
| volume    | number  | No       | Volume 0.0-1.0 (default: 1.0)         |

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Text sent to TTS",
  "text": "สวัสดี",
  "language": "th-TH"
}
```

**Error Response (400 Bad Request):**

```json
{
  "success": false,
  "error": "Missing required field: text"
}
```

**Error Response (500 Internal Server Error):**

```json
{
  "success": false,
  "error": "TTS error",
  "message": "Error details here"
}
```

**Examples:**

```bash
# Basic usage
curl -X POST http://192.168.1.100:8080/tts \
  -H "Content-Type: application/json" \
  -d '{"text": "สวัสดี"}'

# With language specified
curl -X POST http://192.168.1.100:8080/tts \
  -H "Content-Type: application/json" \
  -d '{"text": "Hello", "language": "en-US"}'

# With speech rate
curl -X POST http://192.168.1.100:8080/tts \
  -H "Content-Type: application/json" \
  -d '{"text": "สวัสดี", "rate": 0.8}'
```

---

### 2. GET /status

Get the current status of the server and TTS engine.

**Request:**

```http
GET /status HTTP/1.1
Host: YOUR_DEVICE_IP:8080
```

**Success Response (200 OK):**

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

**Response Parameters:**

#### server object
| Field        | Type    | Description                           |
|--------------|---------|---------------------------------------|
| running      | boolean | Whether the server is running         |
| port         | number  | Server port number                    |
| uptime       | number  | Server uptime in milliseconds         |
| requestCount | number  | Total number of requests received     |

#### tts object
| Field      | Type    | Description                           |
|------------|---------|---------------------------------------|
| initialized| boolean | Whether TTS is initialized            |
| speaking   | boolean | Whether currently speaking            |
| language   | string  | Current language setting              |

**Examples:**

```bash
curl http://192.168.1.100:8080/status
```

---

### 3. GET /health

Health check endpoint to verify the server is responding.

**Request:**

```http
GET /health HTTP/1.1
Host: YOUR_DEVICE_IP:8080
```

**Success Response (200 OK):**

```json
{
  "status": "healthy",
  "timestamp": 1234567890000
}
```

**Response Parameters:**

| Field     | Type    | Description                        |
|-----------|---------|------------------------------------|
| status    | string  | Health status ("healthy" or "unhealthy") |
| timestamp | number  | Current timestamp in milliseconds  |

**Examples:**

```bash
curl http://192.168.1.100:8080/health
```

---

### 4. POST /stop

Stop the current TTS speech.

**Request:**

```http
POST /stop HTTP/1.1
Host: YOUR_DEVICE_IP:8080
Content-Type: application/json
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "TTS stopped"
}
```

**Error Response (500 Internal Server Error):**

```json
{
  "success": false,
  "error": "Stop error",
  "message": "Error details here"
}
```

**Examples:**

```bash
curl -X POST http://192.168.1.100:8080/stop
```

---

## Error Codes

| HTTP Code | Description                  |
|-----------|------------------------------|
| 200       | Success                      |
| 400       | Bad Request (invalid input)  |
| 404       | Not Found (invalid endpoint) |
| 500       | Internal Server Error        |

## Thai Language Support

The TTS server is optimized for Thai language. Here are some common Thai phrases for testing:

| Thai   | Pronunciation | English Translation |
|--------|---------------|---------------------|
| สวัสดี | sawasdee      | Hello               |
| ขอบคุณ | khob khun     | Thank you           |
| ยินดี  | yin dee       | Welcome/Glad        |
| ลาก่อน | la kon        | Goodbye             |
| ใช่ไหม | chai mai      | Is that right?      |

## Rate Limits

Currently, there are no enforced rate limits. However, the TTS engine processes requests sequentially, so rapid-fire requests will be queued and spoken in order.

## CORS

The server includes CORS headers to allow cross-origin requests:

```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type
```

## Language Codes

Supported language codes:

| Code  | Language        |
|-------|-----------------|
| th-TH | Thai            |
| en-US | English (US)    |
| en-GB | English (UK)    |
| ja-JP | Japanese        |
| zh-CN | Chinese (Simplified) |

## Complete Usage Examples

### Python

```python
import requests
import json

# Server URL
base_url = "http://192.168.1.100:8080"

# Speak Thai text
def speak_thai(text):
    url = f"{base_url}/tts"
    data = {
        "text": text,
        "language": "th-TH"
    }
    response = requests.post(url, json=data)
    return response.json()

# Check status
def get_status():
    url = f"{base_url}/status"
    response = requests.get(url)
    return response.json()

# Stop speech
def stop_speech():
    url = f"{base_url}/stop"
    response = requests.post(url)
    return response.json()

# Usage
result = speak_thai("สวัสดี ยินดีต้อนรับ")
print(result)
```

### JavaScript/Node.js

```javascript
const axios = require('axios');

const BASE_URL = 'http://192.168.1.100:8080';

// Speak Thai text
async function speakThai(text) {
  try {
    const response = await axios.post(`${BASE_URL}/tts`, {
      text: text,
      language: 'th-TH'
    });
    return response.data;
  } catch (error) {
    console.error('Error:', error);
  }
}

// Check status
async function getStatus() {
  try {
    const response = await axios.get(`${BASE_URL}/status`);
    return response.data;
  } catch (error) {
    console.error('Error:', error);
  }
}

// Stop speech
async function stopSpeech() {
  try {
    const response = await axios.post(`${BASE_URL}/stop`);
    return response.data;
  } catch (error) {
    console.error('Error:', error);
  }
}

// Usage
(async () => {
  const result = await speakThai('สวัสดี ยินดีต้อนรับ');
  console.log(result);
})();
```

### Java

```java
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import org.json.JSONObject;

public class TTSClient {
    private static final String BASE_URL = "http://192.168.1.100:8080";
    private HttpClient client;

    public TTSClient() {
        client = HttpClient.newHttpClient();
    }

    // Speak Thai text
    public String speakThai(String text) throws Exception {
        JSONObject json = new JSONObject();
        json.put("text", text);
        json.put("language", "th-TH");

        HttpRequest request = HttpRequest.newBuilder()
            .uri(URI.create(BASE_URL + "/tts"))
            .header("Content-Type", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString(json.toString()))
            .build();

        HttpResponse<String> response = client.send(request,
            HttpResponse.BodyHandlers.ofString());

        return response.body();
    }

    // Get status
    public String getStatus() throws Exception {
        HttpRequest request = HttpRequest.newBuilder()
            .uri(URI.create(BASE_URL + "/status"))
            .GET()
            .build();

        HttpResponse<String> response = client.send(request,
            HttpResponse.BodyHandlers.ofString());

        return response.body();
    }

    // Stop speech
    public String stopSpeech() throws Exception {
        HttpRequest request = HttpRequest.newBuilder()
            .uri(URI.create(BASE_URL + "/stop"))
            .POST(HttpRequest.BodyPublishers.noBody())
            .build();

        HttpResponse<String> response = client.send(request,
            HttpResponse.BodyHandlers.ofString());

        return response.body();
    }
}
```

## Testing

### Test with cURL

```bash
# Test TTS
curl -X POST http://192.168.1.100:8080/tts \
  -H "Content-Type: application/json" \
  -d '{"text": "ทดสอบระบบเสียงพูด"}'

# Test status
curl http://192.168.1.100:8080/status

# Test health
curl http://192.168.1.100:8080/health

# Test stop
curl -X POST http://192.168.1.100:8080/stop
```

### Test with Postman

1. Create new request
2. Set method to POST
3. Set URL to `http://YOUR_DEVICE_IP:8080/tts`
4. Add header: `Content-Type: application/json`
5. Add body (raw JSON):
   ```json
   {
     "text": "สวัสดี",
     "language": "th-TH"
   }
   ```
6. Send request

## Troubleshooting

### Connection Refused
- Verify the server is running in the app
- Check the device IP address
- Ensure device and client are on same network

### No Audio Output
- Check device volume
- Verify Thai language is installed
- Check TTS status via `/status` endpoint

### Text Not Spoken
- Verify text contains Thai characters
- Check text length (limit: 4000 characters)
- Review logs in the app UI
