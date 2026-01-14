# คู่มือการสร้าง APK และการติดตั้ง React Native TTS Server

## Android REST API TTS Server - รับข้อความไทย แปลงเป็นเสียง เล่นทางลำโพง

---

## 📋 สารบัญ

1. [ข้อกำหนดเบื้องต้น](#1-ข้อกำหนดเบื้องต้น)
2. [การติดตั้ง React Native Environment](#2-การติดตั้ง-react-native-environment)
3. [การ Setup Project](#3-การ-setup-project)
4. [การสร้าง APK](#4-การสร้าง-apk)
5. [การติดตั้ง APK](#5-การติดตั้ง-apk)
6. [การตั้งค่า Permissions](#6-การตั้งค่า-permissions)
7. [การใช้งาน REST API](#7-การใช้งาน-rest-api)
8. [การทดสอบ](#8-การทดสอบ)
9. [การแก้ปัญหา](#9-การแก้ปัญหา)
10. [Appendix](#10-appendix)

---

## 1. ข้อกำหนดเบื้องต้น

### 1.1 Hardware Requirements

| Component | Minimum | Recommended |
|-----------|---------|-------------|
| CPU | Dual-core 2.0 GHz | Quad-core 2.5 GHz+ |
| RAM | 8 GB | 16 GB+ |
| Storage | 20 GB free | 50 GB+ free |
| Android Device | Android 8.0 (API 26) | Android 10+ |

### 1.2 Software Requirements

| Software | Version | Purpose |
|----------|---------|---------|
| Node.js | 18.0+ | JavaScript runtime |
| npm | 9.0+ | Package manager |
| Java JDK | 17 | Android build |
| Android Studio | Hedgehog (2023.1.1)+ | Android development |
| React Native CLI | 12.0+ | Framework |
| Python | 3.8+ | Build scripts |

### 1.3 Android SDK Requirements

```
Android SDK Platform 33 (Android 13)
Android SDK Build-Tools 33.0.0
Android NDK (optional)
```

---

## 2. การติดตั้ง React Native Environment

### 2.1 ติดตั้ง Node.js

**Windows:**
```bash
# ดาวน์โหลดจาก https://nodejs.org
# เลือก LTS version (18.x หรือ 20.x)

# ตรวจสอบการติดตั้ง
node --version
npm --version
```

**macOS:**
```bash
brew install node@18
node --version
npm --version
```

**Linux (Ubuntu/Debian):**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
node --version
npm --version
```

### 2.2 ติดตั้ง Java JDK 17

**Windows:**
```bash
# ดาวน์โหลดจาก https://adoptium.net
# เลือก Temurin 17 (LTS)

# ตั้งค่า JAVA_HOME
# System Properties -> Environment Variables
# JAVA_HOME = C:\Program Files\Eclipse Adoptium\jdk-17.0.x

# เพิ่ม PATH
# %JAVA_HOME%\bin

java -version
```

**macOS:**
```bash
brew install openjdk@17

# ตั้งค่า JAVA_HOME ใน ~/.zshrc หรือ ~/.bash_profile
echo 'export JAVA_HOME=$(/usr/libexec/java_home -v 17)' >> ~/.zshrc
source ~/.zshrc

java -version
```

**Linux:**
```bash
sudo apt update
sudo apt install -y openjdk-17-jdk

java -version
```

### 2.3 ติดตั้ง Android Studio

**Windows:**
```bash
# ดาวน์โหลดจาก https://developer.android.com/studio
# รัน installer และติดตั้งตามค่าเริ่มต้น
```

**macOS:**
```bash
brew install --cask android-studio
```

**Linux:**
```bash
# ดาวน์โหลดจาก https://developer.android.com/studio
# แตกไฟล์และรัน studio.sh
tar -xzf android-studio-*-linux.tar.gz
cd android-studio/bin
./studio.sh
```

### 2.4 ตั้งค่า Android SDK

เปิด Android Studio -> Settings -> Appearance & Behavior -> System Settings -> Android SDK

**SDK Platforms:**
- ✅ Android 13.0 (API 33)
- ✅ Android 12.0 (API 31)

**SDK Tools:**
- ✅ Android SDK Build-Tools 33.0.0
- ✅ Android Emulator
- ✅ Android SDK Platform-Tools

### 2.5 ตั้งค่า Environment Variables

**Windows (PowerShell):**
```powershell
# แก้ไข System Environment Variables
[Environment]::SetEnvironmentVariable("ANDROID_HOME", "C:\Users\YourName\AppData\Local\Android\Sdk", "User")
[Environment]::SetEnvironmentVariable("ANDROID_SDK_ROOT", "C:\Users\YourName\AppData\Local\Android\Sdk", "User")

# เพิ่ม PATH
# %ANDROID_HOME%\platform-tools
# %ANDROID_HOME%\emulator

# ตรวจสอบ
$env:ANDROID_HOME
```

**macOS/Linux:**
```bash
# แก้ไข ~/.zshrc หรือ ~/.bashrc
export ANDROID_HOME=$HOME/Library/Android/sdk  # macOS
export ANDROID_HOME=$HOME/Android/Sdk          # Linux
export PATH=$PATH:$ANDROID_HOME/platform-tools
export PATH=$PATH:$ANDROID_HOME/emulator

# Apply changes
source ~/.zshrc

# ตรวจสอบ
echo $ANDROID_HOME
```

### 2.6 ติดตั้ง React Native CLI

```bash
npm install -g react-native-cli

# ตรวจสอบ
react-native --version
```

---

## 3. การ Setup Project

### 3.1 Clone/Download Project

```bash
cd C:\Programing\Microchip\robot_voice\react-native-tts-server

# หรือถ้า clone จาก git
git clone https://github.com/your-repo/robot-voice.git
cd robot-voice/react-native-tts-server
```

### 3.2 Install Dependencies

```bash
# ติดตั้ง Node.js dependencies
npm install

# หรือใช้ yarn
yarn install
```

**Dependencies ที่ติดตั้ง:**
```json
{
  "dependencies": {
    "react": "18.2.0",
    "react-native": "0.73.0",
    "@react-native-async-storage/async-storage": "^1.19.0",
    "@react-native-community/netinfo": "^11.0.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-native": "^0.72.0",
    "typescript": "^5.2.0",
    "@babel/core": "^7.23.0"
  }
}
```

### 3.3 ตั้งค่า Android

```bash
cd android

# Sync Gradle (ครั้งแรกอาจใช้เวลานาน)
./gradlew sync

# หรือใช้ Windows
gradlew.bat sync
```

### 3.4 เปิด Project ใน Android Studio

```
File -> Open -> เลือกโฟลเดอร์ android/
คลิก Sync Project with Gradle Files
```

---

## 4. การสร้าง APK

### 4.1 Debug Build (สำหรับทดสอบ)

```bash
cd react-native-tts-server

# 1. Build JS bundle
npx react-native bundle --platform android --dev false --entry-file index.js --bundle-output android/app/src/main/assets/index.android.bundle --assets-dest android/app/src/main/res

# 2. Build APK
cd android
./gradlew assembleDebug

# Windows
gradlew.bat assembleDebug
```

**APK Location:**
```
android/app/build/outputs/apk/debug/app-debug.apk
```

### 4.2 Release Build (สำหรับใช้งานจริง)

#### 4.2.1 สร้าง Signing Keystore

```bash
# สร้าง keystore สำหรับ signing
keytool -genkeypair -v -storetype PKCS12 -keystore tts-release-key.keystore -alias tts-key-alias -keyalg RSA -keysize 2048 -validity 10000

# รายละเอียดที่กรอก:
# Keystore password: (ใส่รหัสผ่าน)
# Key password: (ใส่รหัสผ่านเดียวกัน)
# First & Last Name: Robot TTS
# Organization: Robot Voice
# Country: TH
```

#### 4.2.2 ย้าย Keystore ไปยังโฟลเดอร์ android/app

```bash
# Windows
move tts-release-key.keystore android\app\

# macOS/Linux
mv tts-release-key.keystore android/app/
```

#### 4.2.3 ตั้งค่า Signing ใน android/app/build.gradle

```gradle
android {
    ...
    signingConfigs {
        release {
            storeFile file('tts-release-key.keystore')
            storePassword 'your-password'
            keyAlias 'tts-key-alias'
            keyPassword 'your-password'
        }
    }
    buildTypes {
        release {
            ...
            signingConfig signingConfigs.release
        }
    }
}
```

#### 4.2.4 Build Release APK

```bash
cd android

# Build release APK
./gradlew assembleRelease

# Windows
gradlew.bat assembleRelease
```

**APK Location:**
```
android/app/build/outputs/apk/release/app-release.apk
```

### 4.3 Build Commands Reference

| Command | Description |
|---------|-------------|
| `./gradlew assembleDebug` | Build debug APK |
| `./gradlew assembleRelease` | Build release APK |
| `./gradlew clean` | Clean build cache |
| `./gradlew bundleRelease` | Build AAB for Play Store |

---

## 5. การติดตั้ง APK

### 5.1 เปิด USB Debugging บนมือถือ

```
Settings -> About Phone
แตะที่ Build Number 7 ครั้ง (เพื่อเปิด Developer Options)

Settings -> System -> Developer Options
เปิด USB Debugging
เปิด Stay Awake
```

### 5.2 ติดตั้งด้วย ADB (USB)

```bash
# เชื่อมต่อมือถือด้วย USB
# ตรวจสอบว่าเชื่อมต่อได้
adb devices

# ติดตั้ง APK (Debug)
adb install android/app/build/outputs/apk/debug/app-debug.apk

# ติดตั้ง APK (Release)
adb install android/app/build/outputs/apk/release/app-release.apk

# ถ้ามี app เดิม ให้ใช้ -r (replace)
adb install -r app-debug.apk
```

### 5.3 ติดตั้งแบบไร้สาย (WiFi)

```bash
# 1. เชื่อมต่อมือถือและคอมพิวเตอร์ใน WiFi เดียวกัน
# 2. เชื่อมต่อด้วย USB ก่อน
adb devices

# 3. เปิด ADB over WiFi
adb tcpip 5555

# 4. หา IP address ของมือถือ
adb shell ip addr show wlan0

# 5. เชื่อมต่อแบบไร้สาย
adb connect 192.168.1.100:5555

# 6. ติดตั้ง APK
adb install app-debug.apk
```

### 5.4 ติดตั้งแบบ Manual (ไม่ใช้ ADB)

```bash
# 1. Copy APK ไปยังมือถือ
# - ใช้ USB cable
# - ใช้ Google Drive
# - ใช้ Email
# - ใช้ Bluetooth

# 2. เปิด File Manager บนมือถือ
# 3. แตะที่ไฟล์ APK
# 4. กด Install
# 5. อนุญาตให้ติดตั้งจากแหล่งที่ไม่รู้จัก (Allow unknown sources)
```

---

## 6. การตั้งค่า Permissions

### 6.1 Grant Permissions ผ่าน ADB

```bash
# Grant all permissions
adb shell pm grant com.robottts.server android.permission.FOREGROUND_SERVICE
adb shell pm grant com.robottts.server android.permission.RECEIVE_BOOT_COMPLETED
adb shell pm grant com.robottts.server android.permission.INTERNET
adb shell pm grant com.robottts.server android.permission.ACCESS_NETWORK_STATE
adb shell pm grant com.robottts.server android.permission.WAKE_LOCK
adb shell pm grant com.robottts.server android.permission.WRITE_EXTERNAL_STORAGE
adb shell pm grant com.robottts.server android.permission.READ_EXTERNAL_STORAGE
```

### 6.2 Disable Battery Optimization

```bash
# ติดตั้งด้วย adb (root ไม่จำเป็น)
adb shell dumpsys deviceidle whitelist +com.robottts.server

# หรือทำผ่าน UI:
# Settings -> Apps & notifications -> Robot TTS Server
# -> Battery -> Don't optimize
```

### 6.3 Enable Auto-Start

**ผ่าน UI:**
```
Settings -> Apps -> Robot TTS Server
-> Permissions -> Autostart: ON
```

### 6.4 ติดตั้ง Google TTS ภาษาไทย

```
Settings -> System -> Languages & input -> Text-to-speech output
-> Google Text-to-speech Engine
-> Settings -> Install voice data
-> ภาษาไทย (Thai) -> Download
```

---

## 7. การใช้งาน REST API

### 7.1 หา IP Address ของเครื่อง

```bash
# ผ่าน ADB
adb shell ip addr show wlan0

# หรือผ่านมือถือ
Settings -> About phone -> Status -> IP address
```

ตัวอย่าง IP: `192.168.1.100`

### 7.2 API Endpoints

#### POST /tts - ส่งข้อความให้พูด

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
| Field | Type | Default | Description |
|-------|------|---------|-------------|
| text | string | required | ข้อความภาษาไทย |
| rate | float | 1.0 | ความเร็วเสียง (0.5 - 2.0) |
| pitch | float | 1.0 | ระดับเสียง (0.5 - 2.0) |

**Response:**
```json
{
  "success": true,
  "message": "Speech queued",
  "queueLength": 1
}
```

#### GET /status - เช็คสถานะ

```bash
curl http://192.168.1.100:8080/status
```

**Response:**
```json
{
  "server": "running",
  "tts": "ready",
  "queueLength": 0,
  "isSpeaking": false,
  "uptime": 3600
}
```

#### GET /health - Health Check

```bash
curl http://192.168.1.100:8080/health
```

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-14T12:00:00Z"
}
```

#### POST /stop - หยุดการพูด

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

### 7.3 PowerShell Examples (Windows)

```powershell
# Speak Thai text
$body = @{
    text = "สวัสดีครับ"
    rate = 1.0
    pitch = 1.0
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://192.168.1.100:8080/tts" -Method Post -Body $body -ContentType "application/json"

# Check status
Invoke-RestMethod -Uri "http://192.168.1.100:8080/status" -Method Get

# Stop speech
Invoke-RestMethod -Uri "http://192.168.1.100:8080/stop" -Method Post
```

### 7.4 Python Client

```python
import requests

SERVER_URL = "http://192.168.1.100:8080"

def speak(text: str, rate: float = 1.0, pitch: float = 1.0):
    """ส่งข้อความให้พูด"""
    response = requests.post(
        f"{SERVER_URL}/tts",
        json={
            "text": text,
            "rate": rate,
            "pitch": pitch
        }
    )
    return response.json()

def get_status():
    """เช็คสถานะ"""
    response = requests.get(f"{SERVER_URL}/status")
    return response.json()

def stop_speech():
    """หยุดการพูด"""
    response = requests.post(f"{SERVER_URL}/stop")
    return response.json()

# ใช้งาน
speak("สวัสดีครับ")
speak("ระบบพร้อมทำงาน")

# เช็คสถานะ
status = get_status()
print(f"Server: {status['server']}, Queue: {status['queueLength']}")
```

### 7.5 ESP32 Integration

```cpp
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

const char* ttsServer = "http://192.168.1.100:8080";

void speakThai(String text) {
    HTTPClient http;
    String url = String(ttsServer) + "/tts";

    // Create JSON body
    StaticJsonDocument<200> doc;
    doc["text"] = text;
    doc["rate"] = 1.0;
    doc["pitch"] = 1.0;

    String jsonString;
    serializeJson(doc, jsonString);

    // Send request
    http.begin(url);
    http.addHeader("Content-Type", "application/json");
    int httpCode = http.POST(jsonString);

    if (httpCode == 200) {
        String response = http.getString();
        Serial.println("TTS: " + text);
    }

    http.end();
}

void setup() {
    Serial.begin(115200);
    WiFi.begin("YourWiFi", "YourPassword");

    while (WiFi.status() != WL_CONNECTED) {
        delay(500);
        Serial.print(".");
    }

    Serial.println("WiFi connected");
    speakThai("ระบบเริ่มต้นแล้ว");
}

void loop() {
    // Robot control logic
    if (someCondition) {
        speakThai("เดินหน้า");
        // Motor control...
    }
}
```

---

## 8. การทดสอบ

### 8.1 ทดสอบด้วย cURL

```bash
# Test health
curl http://192.168.1.100:8080/health

# Test speak
curl -X POST http://192.168.1.100:8080/tts \
  -H "Content-Type: application/json" \
  -d '{"text": "ทดสอบระบบ"}'

# Test status
curl http://192.168.1.100:8080/status

# Test stop
curl -X POST http://192.168.1.100:8080/stop
```

### 8.2 ทดสอบด้วย Python

```bash
cd scripts
python test_tts_server.py 192.168.1.100
```

### 8.3 Debug Logging

```bash
# View React Native logs
adb logcat *:S ReactNative:V ReactNativeJS:V

# View TTS server logs
adb logcat | grep -i tts

# View HTTP server logs
adb logcat | grep -i httpserver
```

---

## 9. การแก้ปัญหา

### 9.1 Build Errors

**Error: "SDK location not found"**
```bash
# ตั้งค่า ANDROID_HOME ใน android/local.properties
echo "sdk.dir=C:\\Users\\YourName\\AppData\\Local\\Android\\Sdk" > android/local.properties
```

**Error: "Could not resolve com.facebook.react:react-native"**
```bash
cd android
./gradlew clean
npm install
cd ..
```

### 9.2 Runtime Errors

**Service not starting:**
```bash
# เช็ค permissions
adb shell dumpsys package com.robottts.server | grep permission

# Grant permissions ใหม่
adb shell pm grant com.robottts.server android.permission.FOREGROUND_SERVICE
```

**TTS not speaking:**
```bash
# เช็คว่าติดตั้ง TTS ภาษาไทยแล้ว
adb shell pm list packages | grep tts

# เปิด TTS settings
adb shell am start -a android.settings.TTS_SETTINGS
```

### 9.3 Network Issues

**Cannot connect to server:**
```bash
# เช็ค IP address
adb shell ip addr show wlan0

# เช็ค port 8080
adb shell netstat -an | grep 8080

# Restart server
adb shell am force-stop com.robottts.server
adb shell am start -n com.robottts.server/.MainActivity
```

### 9.4 Battery Optimization

**App being killed:**
```bash
# Disable battery optimization
adb shell dumpsys deviceidle whitelist +com.robottts.server

# หรือทำผ่าน UI
Settings -> Apps -> Robot TTS Server -> Battery -> Don't optimize
```

---

## 10. Appendix

### 10.1 React Native Commands

```bash
# Start Metro bundler
npx react-native start

# Run on Android
npx react-native run-android

# Clean cache
npx react-native start --reset-cache

# Generate bundle
npx react-native bundle --platform android --dev false --entry-file index.js --bundle-output android/app/src/main/assets/index.android.bundle
```

### 10.2 Gradle Commands

```bash
# Clean build
./gradlew clean

# Build debug
./gradlew assembleDebug

# Build release
./gradlew assembleRelease

# Build AAB for Play Store
./gradlew bundleRelease

# Show dependencies
./gradlew app:dependencies
```

### 10.3 ADB Commands

```bash
# List devices
adb devices

# Install APK
adb install app.apk

# Uninstall app
adb uninstall com.robottts.server

# Start app
adb shell am start -n com.robottts.server/.MainActivity

# Force stop
adb shell am force-stop com.robottts.server

# View logs
adb logcat

# Shell access
adb shell
```

### 10.4 Default Configuration

```json
{
  "server": {
    "port": 8080,
    "host": "0.0.0.0"
  },
  "tts": {
    "language": "th-TH",
    "rate": 1.0,
    "pitch": 1.0,
    "queueSize": 100
  },
  "network": {
    "timeout": 30000,
    "maxConnections": 10
  }
}
```

### 10.5 ประโยคสั่งงานหุ่นยนต์ภาษาไทย

| ภาษาไทย | คำอังกฤษ | การใช้งาน |
|----------|----------|------------|
| สวัสดีครับ | Hello | ทักทาย |
| ระบบเริ่มต้นแล้ว | System initialized | Boot up |
| เดินหน้า | Move forward | สั่งเคลื่อนที่ |
| ถอยหลัง | Move backward | ถอยหลัง |
| เลี้ยวซ้าย | Turn left | เลี้ยวซ้าย |
| เลี้ยวขวา | Turn right | เลี้ยวขวา |
| หยุด | Stop | ฉุกเฉิน |
| ทดสอบระบบ | Test system | Diagnostics |
| ระบบพร้อม | System ready | Status OK |
| ตรวจสอบแบตเตอรี่ | Check battery | Battery check |
| กลับฐาน | Return to base | Docking |
| ปิดระบบ | Shutdown | Power off |

---

## 📞 ช่วยเหลือ

- **GitHub Issues**: https://github.com/your-repo/robot-voice/issues
- **Documentation**: [docs/README.md](README.md)
- **API Reference**: [docs/API.md](API.md)

---

## 📄 License

MIT License - ดูรายละเอียดในไฟล์ LICENSE
