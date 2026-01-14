# คู่มือการสร้างและใช้งาน Robot TTS Server APK

## คู่มือฉบับสมบูรณ์สำหรับการสร้าง ติดตั้ง และใช้งานแอปพลิเคชัน Android Text-to-Speech Server

---

## สารบัญ

1. [ข้อกำหนดเบื้องต้น](#1-ข้อกำหนดเบื้องต้น)
2. [การเตรียมสภาพแวดล้อมการพัฒนา](#2-การเตรียมสภาพแวดล้อมการพัฒนา)
3. [ขั้นตอนการสร้าง APK](#3-ขั้นตอนการสร้าง-apk)
4. [วิธีการติดตั้งแอปพลิเคชัน](#4-วิธีการติดตั้งแอปพลิเคชัน)
5. [การตั้งค่าและสิทธิ์การใช้งาน](#5-การตั้งค่าและสิทธิ์การใช้งาน)
6. [การใช้งาน REST API](#6-การใช้งาน-rest-api)
7. [การทดสอบด้วย Python Client](#7-การทดสอบด้วย-python-client)
8. [การแก้ปัญหาที่พบบ่อย](#8-การแก้ปัญหาที่พบบ่อย)

---

## 1. ข้อกำหนดเบื้องต้น

### 1.1 ฮาร์ดแวร์ที่จำเป็น

**สำหรับเครื่องพัฒนา (Development Machine):**
- คอมพิวเตอร์ที่มี RAM อย่างน้อย 8 GB (แนะนำ 16 GB)
- พื้นที่ว่างบนดิสก์ 20 GB สำหรับ Android SDK และเครื่องมือ
- หน่วยประมวลผลที่รองรับ Virtualization (VT-x หรือ AMD-V)

**สำหรับอุปกรณ์ Android (Target Device):**
- Android 8.0 (API 26) ขึ้นไป
- พื้นที่ว่าง 50 MB ขึ้นไป
- หน่วยความจำ RAM อย่างน้อย 2 GB
- รองรับ Thai TTS (Text-to-Speech)

### 1.2 ซอฟต์แวร์ที่จำเป็น

| ซอฟต์แวร์ | เวอร์ชันที่แนะนำ | หมายเหตุ |
|------------|-----------------|----------|
| **Android Studio** | Hedgehog (2023.1.1) หรือใหม่กว่า | สำหรับ build APK |
| **JDK** | 17 | Java Development Kit |
| **Android SDK** | API 34 | สำหรับ compile |
| **Gradle** | 8.0+ | ระบบ build automation |
| **Python** | 3.8+ | สำหรับทดสอบ API |
| **ADB** | Latest | Android Debug Bridge |

### 1.3 ความรู้พื้นฐานที่ควรมี

- การใช้ Command Line / Terminal
- พื้นฐานการเขียนโปรแกรม Java หรือ Kotlin
- ความเข้าใจเกี่ยวกับ REST API
- การใช้งานคำสั่งพื้นฐานของ Git

---

## 2. การเตรียมสภาพแวดล้อมการพัฒนา

### 2.1 การติดตั้ง Android Studio

**สำหรับ Windows:**

```bash
# ดาวน์โหลด Android Studio จากเว็บไซต์
# https://developer.android.com/studio

# รันไฟล์ติดตั้ง
.exe

# หลังจากติดตั้ง เปิด Android Studio และทำการติดตั้ง SDK
# File → Settings → Appearance & Behavior → System Settings → Android SDK
# เลือกติดตั้ง:
# - Android SDK Platform 34
# - Android SDK Build-Tools 34.0.0
# - Android Emulator
```

**สำหรับ macOS:**

```bash
# ติดตั้งผ่าน Homebrew
brew install --cask android-studio

# หรือดาวน์โหลด .dmg จากเว็บไซต์
```

**สำหรับ Linux (Ubuntu/Debian):**

```bash
# ดาวน์โหลด Android Studio สำหรับ Linux
wget https://redirector.gvt1.com/edgedl/android/studio/ide-zips/2023.1.1.33/android-studio-2023.1.1.33-linux.tar.gz

# แตกไฟล์และติดตั้ง
tar -xvzf android-studio-*.tar.gz
cd android-studio/bin
./studio.sh
```

### 2.2 การติดตั้ง JDK 17

**ตรวจสอบเวอร์ชัน Java ที่ติดตั้ง:**

```bash
java -version
javac -version
```

**หากยังไม่มี JDK 17:**

```bash
# Windows: ดาวน์โหลดจาก Oracle หรือ AdoptOpenJDK
# https://adoptium.net/

# macOS
brew install openjdk@17

# Ubuntu/Debian
sudo apt update
sudo apt install openjdk-17-jdk

# ตั้งค่า JAVA_HOME
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
```

### 2.3 การตั้งค่า ADB (Android Debug Bridge)

```bash
# ตรวจสอบว่า ADB พร้อมใช้งาน
adb version

# เริ่มต้น ADB server
adb start-server

# ตรวจสอบอุปกรณ์ที่เชื่อมต่อ
adb devices

# ผลลัพธ์ที่คาดหวัง:
# List of devices attached
# XXXXXXXXXX    device
```

**การเปิดใช้งาน USB Debugging บนอุปกรณ์ Android:**

1. เปิดเมนู **Settings**
2. ไปที่ **About Phone**
3. แตะ **Build Number** 7 ครั้ง เพื่อเปิด **Developer Options**
4. กลับไปที่ **Settings** → **System** → **Developer Options**
5. เปิด **USB Debugging**

### 2.4 การ Clone Project จาก Repository

```bash
# Clone repository
git clone <repository-url>
cd robot_voice/android

# หรือหากมี project อยู่แล้ว
cd c:/Programing/Microchip/robot_voice/android
```

---

## 3. ขั้นตอนการสร้าง APK

### 3.1 การตรวจสอบโครงสร้าง Project

```bash
# ดูโครงสร้างไฟล์ใน project
tree -L 2

# โครงสร้างที่คาดหวัง:
# android/
# ├── app/
# │   ├── src/
# │   │   ├── main/
# │   │   │   ├── AndroidManifest.xml
# │   │   │   ├── java/com/robot/ttsserver/
# │   │   │   └── res/
# │   ├── build.gradle.kts
# │   └── proguard-rules.pro
# ├── gradle/
# ├── build.gradle.kts
# ├── settings.gradle.kts
# └── gradlew
```

### 3.2 การ Clean Project

```bash
# ทำความสะอาด build เก่า
./gradlew clean

# Windows ใช้:
gradlew.bat clean
```

**ผลลัพธ์ที่คาดหวัง:**

```
> Task :clean UP-TO-DATE
> Task :app:clean UP-TO-DATE

BUILD SUCCESSFUL in 1s
```

### 3.3 การ Build Debug APK

```bash
# สร้าง Debug APK
./gradlew assembleDebug

# Windows:
gradlew.bat assembleDebug
```

**ขั้นตอนการ build:**

```
> Configure project :app
> Task :app:preBuild UP-TO-DATE
> Task :app:preDebugBuild UP-TO-DATE
> Task :app:compileDebugKotlin
> Task :app:generateDebugBuildConfig
> Task :app:mergeDebugResources
> Task :app:processDebugManifest
> Task :app:compressDebugAssets
> Task :app:compileDebugAidl
> Task :app:checkDebugAarMetadata
> Task :app:createDebugAssetMergeList
> Task :app:mergeDebugNativeLibs
> Task :app:stripDebugDebugSymbols
> Task :app:packageDebug
> Task :app:assembleDebug

BUILD SUCCESSFUL in 2m 15s
```

**ตำแหน่งไฟล์ APK ที่สร้าง:**

```bash
# Debug APK
android/app/build/outputs/apk/debug/app-debug.apk

# หรือ
android/app/build/outputs/apk/debug/app-debug-1.0.0-debug.apk
```

### 3.4 การ Build Release APK

```bash
# สร้าง Release APK
./gradlew assembleRelease

# Windows:
gradlew.bat assembleRelease
```

**หมายเหตุ:** สำหรับ Release APK จำเป็นต้องมีการ signing

### 3.5 การ Sign APK ด้วย Debug Keystore

```bash
# สร้าง Debug Keystore (หากยังไม่มี)
keytool -genkey -v -keystore debug.keystore -alias androiddebugkey \
  -keyalg RSA -keysize 2048 -validity 10000

# ตั้งค่าใน app/build.gradle.kts หรือ gradle.properties
# signingConfigs {
#     debug {
#         storeFile file("debug.keystore")
#         storePassword "android"
#         keyAlias "androiddebugkey"
#         keyPassword "android"
#     }
# }
```

### 3.6 การตรวจสอบไฟล์ APK

```bash
# ตรวจสอบข้อมูล APK
aapt dump badging app/build/outputs/apk/debug/app-debug.apk

# ดูขนาดไฟล์
ls -lh app/build/outputs/apk/debug/app-debug.apk

# ผลลัพธ์:
# -rwxr-xr-x 1 user group 4.5M Jan 14 22:30 app-debug.apk
```

### 3.7 Build Script อัตโนมัติ

สร้างไฟล์ `scripts/build_apk.sh`:

```bash
#!/bin/bash

echo "=========================================="
echo "Robot TTS Server APK Build Script"
echo "=========================================="

# เข้าไปในโฟลเดอร์ android
cd "$(dirname "$0")/../android" || exit 1

# Clean builds
echo "Cleaning previous builds..."
./gradlew clean

# Build Debug APK
echo "Building Debug APK..."
./gradlew assembleDebug

# Build Release APK
echo "Building Release APK..."
./gradlew assembleRelease

# แสดงผลลัพธ์
echo "=========================================="
echo "Build completed!"
echo "=========================================="
echo "Debug APK: app/build/outputs/apk/debug/app-debug.apk"
echo "Release APK: app/build/outputs/apk/release/app-release.apk"
echo "=========================================="

# แสดงขนาดไฟล์
echo "File sizes:"
ls -lh app/build/outputs/apk/*/app-*.apk
```

**รัน script:**

```bash
chmod +x scripts/build_apk.sh
./scripts/build_apk.sh
```

---

## 4. วิธีการติดตั้งแอปพลิเคชัน

### 4.1 การติดตั้งผ่าน ADB

**ขั้นตอนที่ 1: เชื่อมต่ออุปกรณ์**

```bash
# เชื่อมต่ออุปกรณ์ Android ผ่าน USB
# และตรวจสอบการเชื่อมต่อ
adb devices

# ผลลัพธ์:
# List of devices attached
# XXXXXXXXXX    device
```

**ขั้นตอนที่ 2: ติดตั้ง APK**

```bash
# ติดตั้ง Debug APK
adb install android/app/build/outputs/apk/debug/app-debug.apk

# หรือติดตั้งพร้อมแทนที่เวอร์ชันเดิม
adb install -r android/app/build/outputs/apk/debug/app-debug.apk

# ผลลัพธ์:
# Success
```

**ขั้นตอนที่ 3: ติดตั้งพร้อม grant permissions ทั้งหมด**

```bash
# ติดตั้งและ grant permissions ทั้งหมดทันที
adb install -g android/app/build/outputs/apk/debug/app-debug.apk
```

### 4.2 การติดตั้งแบบ Wireless (WiFi)

```bash
# เชื่อมต่อ USB ก่อน
adb tcpip 5555

# หา IP Address ของอุปกรณ์
adb shell ip addr show wlan0

# เชื่อมต่อผ่าน WiFi
adb connect 192.168.1.100:5555

# ติดตั้ง APK
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

### 4.3 การติดตั้งแบบ Direct Install

**สำหรับการติดตั้งโดยไม่ใช้ ADB:**

1. **คัดลอกไฟล์ APK ไปยังอุปกรณ์**
   - ใช้ USB, Bluetooth, หรือ Cloud Storage
   - วางไฟล์ในโฟลเดอร์ Downloads

2. **เปิดไฟล์ APK บนอุปกรณ์**
   - ใช้ File Manager เปิดไฟล์ APK
   - หรือแตะที่ไฟล์ใน Downloads

3. **อนุญาตให้ติดตั้ง**
   - แตะ **Settings**
   - เปิด **Allow from this source**
   - กลับมาแตะ **Install**

### 4.4 การติดตั้งผ่าน Google Play (สำหรับ Production)

ขั้นตอนนี้ใช้เมื่ออัปโหลดแอปไปยัง Google Play Store:

1. สร้าง **Signed APK** หรือ **App Bundle**
2. สร้างบัญชี **Google Play Console**
3. สร้างแอปพลิเคชันใหม่
4. อัปโหลด APK/AAB
5. กรอกข้อมูล Store Listing
6. ส่งอนุมัติ (Review)
7. เผยแพร่ (Publish)

### 4.5 การติดตั้งบน Emulator

```bash
# สร้าง Emulator (AVD)
avdmanager create avd -n pixel_5 -k "system-images;android-34;google_apis;x86_64"

# เริ่มต้น Emulator
emulator -avd pixel_5 &

# รอสักครู่ให้ Emulator เปิด
# แล้วติดตั้ง APK
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

---

## 5. การตั้งค่าและสิทธิ์การใช้งาน

### 5.1 การ Grant Permissions ด้วย ADB

```bash
# Grant POST_NOTIFICATIONS permission (Android 13+)
adb shell pm grant com.robot.ttsserver android.permission.POST_NOTIFICATIONS

# Grant สิทธิ์อื่นๆ (ถ้าจำเป็น)
adb shell pm grant com.robot.ttsserver android.permission.INTERNET
adb shell pm grant com.robot.ttsserver android.permission.ACCESS_WIFI_STATE
adb shell pm grant com.robot.ttsserver android.permission.ACCESS_NETWORK_STATE
```

### 5.2 การปิดการใช้งาน Battery Optimization

```bash
# เพิ่มแอปเข้า whitelist battery optimization
adb shell dumpsys deviceidle whitelist +com.robot.ttsserver

# ตรวจสอบ whitelist
adb shell dumpsys deviceidle whitelist

# ผลลัพธ์จะแสดง com.robot.ttsserver อยู่ในรายการ
```

**วิธีการแบบ Manual:**

1. เปิด **Settings** → **Apps** → **Robot TTS Server**
2. แตะ **Battery**
3. เลือก **Unrestricted**
4. หรือ **Don't optimize**

### 5.3 การตั้งค่าให้แอปเริ่มทำงานอัตโนมัติเมื่อ Boot

```bash
# ตรวจสอบว่า Boot Receiver ทำงานได้
adb shell dumpsys package com.robot.ttsserver | grep -A 20 "Receiver Resolver Table"

# ตรวจสอบ permission RECEIVE_BOOT_COMPLETED
adb shell dumpsys package com.robot.ttsserver | grep BOOT_COMPLETED
```

**การเปิดใช้งาน Auto-Start แบบ Manual:**

1. เปิดแอป **Robot TTS Server**
2. แตะที่เมนู **Settings**
3. เปิด **Auto-start on Boot**
4. หรือไปที่ **Settings** → **Apps** → **Robot TTS Server** → **Autostart**

### 5.4 การติดตั้ง Thai TTS Language Data

```bash
# เปิดแอป Settings บนอุปกรณ์
# Settings → Language & Input → Text-to-Speech

# ด้วย ADB (สำหรับการตั้งค่าบางอย่าง)
adb shell settings put system tts_default_synth com.google.android.tts

# ตรวจสอบ TTS engines ที่ติดตั้ง
adb shell dumpsys texttospeech
```

**ขั้นตอนการติดตั้ง Thai Language แบบ Manual:**

1. เปิด **Settings** → **Language & Input** → **Text-to-Speech**
2. แตะที่ **Google Text-to-Speech** (หรือ Samsung TTS)
3. แตะที่ไอคอน **Settings** ข้างๆ ชื่อ engine
4. แตะ **Install voice data**
5. เลือกภาษา **Thai** → แตะ **Download**
6. รอสักครู่จนกว่าจะดาวน์โหลดเสร็จ
7. ตั้งค่าภาษา Thai เป็นค่าเริ่มต้น

### 5.5 การตรวจสอบการตั้งค่าเครือข่าย

```bash
# หา IP Address ของอุปกรณ์
adb shell ip addr show wlan0

# หรือ
adb shell ip addr

# ผลลัพธ์:
# inet 192.168.1.100/24 brd 192.168.1.255 scope global wlan0
#         ^^^^^^^^^^^^^^^^ <- นี่คือ IP Address
```

### 5.6 การตั้งค่า Firewall (ถ้าจำเป็น)

```bash
# บนอุปกรณ์ Android โดยปกติไม่ต้องตั้งค่า
# แต่ถ้ามี Firewall หรือ VPN ให้แน่ใจว่า:
# - Port 8080 (หรือ port ที่ตั้งค่า) ไม่ถูกบล็อก
# - อนุญาตให้มีการเชื่อมต่อภายใน LAN
```

---

## 6. การใช้งาน REST API

### 6.1 การเริ่มต้นใช้งาน Server

1. **เปิดแอป Robot TTS Server**
2. แตะปุ่ม **Start Service**
3. รอสักครู่จนกว่าจะแสดง **Server Running**
4. บันทึก IP Address ที่แสดงบนหน้าจอ

### 6.2 โครงสร้างพื้นฐานของ API

**Base URL:**
```
http://<device-ip>:8080
```

**ตัวอย่าง:**
```
http://192.168.1.100:8080
```

### 6.3 API Endpoints ทั้งหมด

| Endpoint | Method | คำอธิบาย |
|----------|--------|----------|
| `/api/tts/speak` | POST | ส่งข้อความให้พูด |
| `/api/tts/status` | GET | ตรวจสอบสถานะปัจจุบัน |
| `/api/tts/health` | GET | ตรวจสอบสุขภาพระบบ |
| `/api/tts/stop` | POST | หยุดการพูดและล้างคิว |
| `/` | GET | หน้าเว็บข้อมูลเบื้องต้น |

### 6.4 การใช้งานด้วย cURL

#### 6.4.1 Health Check - ตรวจสอบสถานะเซิร์ฟเวอร์

```bash
curl -X GET http://192.168.1.100:8080/api/tts/health
```

**Response:**
```json
{
  "healthy": true,
  "uptime_seconds": 3600,
  "tts_initialized": true,
  "queue_length": 0
}
```

#### 6.4.2 Speak - ส่งข้อความให้พูด (พื้นฐาน)

```bash
curl -X POST http://192.168.1.100:8080/api/tts/speak \
  -H "Content-Type: application/json" \
  -d '{"text": "สวัสดีครับ"}'
```

**Response:**
```json
{
  "status": "queued",
  "utterance_id": "uuid-1234-5678",
  "queue_position": 0
}
```

#### 6.4.3 Speak - พร้อมระบุความเร็วและเสียง

```bash
curl -X POST http://192.168.1.100:8080/api/tts/speak \
  -H "Content-Type: application/json" \
  -d '{
    "text": "หุ่นยนต์พูดได้แล้วครับ",
    "rate": 1.0,
    "pitch": 1.0
  }'
```

**ค่า rate และ pitch:**
- `rate`: 0.5 = ช้า, 1.0 = ปกติ, 1.5 = เร็ว, 2.0 = เร็วมาก
- `pitch`: 0.5 = เสียงต่ำ, 1.0 = ปกติ, 1.5 = เสียงสูง, 2.0 = เสียงสูงมาก

#### 6.4.4 Speak - พูดเร็ว

```bash
curl -X POST http://192.168.1.100:8080/api/tts/speak \
  -H "Content-Type: application/json" \
  -d '{"text": "ฉันพูดเร็วมาก", "rate": 1.5}'
```

#### 6.4.5 Speak - พูดช้า

```bash
curl -X POST http://192.168.1.100:8080/api/tts/speak \
  -H "Content-Type: application/json" \
  -d '{"text": "ฉันพูดช้ามาก", "rate": 0.7}'
```

#### 6.4.6 Status Check - ตรวจสอบสถานะ

```bash
curl -X GET http://192.168.1.100:8080/api/tts/status
```

**Response:**
```json
{
  "status": "Speaking",
  "queue_length": 3,
  "is_speaking": true
}
```

**ค่า status ที่เป็นไปได้:**
- `Idle`: ไม่ได้พูด
- `Speaking`: กำลังพูด
- `Initialized`: พร้อมใช้งาน
- `Error`: เกิดข้อผิดพลาด

#### 6.4.7 Stop - หยุดการพูดและล้างคิว

```bash
curl -X POST http://192.168.1.100:8080/api/tts/stop
```

**Response:**
```json
{
  "status": "stopped"
}
```

### 6.5 การใช้งานด้วย PowerShell (Windows)

```powershell
# Health Check
Invoke-RestMethod -Uri "http://192.168.1.100:8080/api/tts/health" -Method Get

# Speak
$body = @{
    text = "สวัสดีครับ"
    rate = 1.0
    pitch = 1.0
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://192.168.1.100:8080/api/tts/speak" `
    -Method Post `
    -ContentType "application/json" `
    -Body $body
```

### 6.6 การใช้งานด้วย Python

```python
import requests
import json

# ตั้งค่า
server_ip = "192.168.1.100"
server_port = 8080
base_url = f"http://{server_ip}:{server_port}"

# 1. Health Check
response = requests.get(f"{base_url}/api/tts/health")
print(response.json())

# 2. Speak
data = {
    "text": "สวัสดีครับ",
    "rate": 1.0,
    "pitch": 1.0
}
response = requests.post(
    f"{base_url}/api/tts/speak",
    json=data
)
print(response.json())

# 3. Status Check
response = requests.get(f"{base_url}/api/tts/status")
print(response.json())

# 4. Stop
response = requests.post(f"{base_url}/api/tts/stop")
print(response.json())
```

### 6.7 การใช้งานกับ ESP32 (Microcontroller)

```cpp
#include <WiFi.h>
#include <HTTPClient.h>

const char* ttsServerIP = "192.168.1.100";
const int ttsServerPort = 8080;

void speakThai(String text) {
    HTTPClient http;
    String url = "http://" + String(ttsServerIP) + ":" +
                 String(ttsServerPort) + "/api/tts/speak";

    http.begin(url);
    http.addHeader("Content-Type", "application/json");

    // สร้าง JSON
    String json = "{\"text\":\"" + text + "\"}";

    // ส่ง request
    int httpResponseCode = http.POST(json);

    if (httpResponseCode > 0) {
        String response = http.getString();
        Serial.println(response);
    }

    http.end();
}

void setup() {
    Serial.begin(115200);

    // เชื่อมต่อ WiFi
    WiFi.begin("YourNetwork", "YourPassword");

    while (WiFi.status() != WL_CONNECTED) {
        delay(500);
        Serial.print(".");
    }

    Serial.println("WiFi connected");

    // ทดสอบพูด
    speakThai("เชื่อมต่อสำเร็จ");
}

void loop() {
    // โค้ดหุ่นยนต์ของคุณ
}
```

### 6.8 ตัวอย่างข้อความที่ใช้บ่อย

| ประเภท | ข้อความ | การใช้งาน |
|--------|---------|-----------|
| ทักทาย | สวัสดีครับ | ทักทายทั่วไป |
| ทักทาย | ยินดีต้อนรับครับ | ต้อนรับ |
| การเคลื่อนที่ | เดินหน้าครับ | สั่งให้หุ่นยนต์เดินหน้า |
| การเคลื่อนที่ | ถอยหลังครับ | สั่งให้ถอยหลัง |
| การเคลื่อนที่ | เลี้ยวซ้ายครับ | สั่งให้เลี้ยวซ้าย |
| การเคลื่อนที่ | เลี้ยวขวาครับ | สั่งให้เลี้ยวขวา |
| การเคลื่อนที่ | หยุดครับ | สั่งให้หยุด |
| สถานะ | ระบบทำงานปกติครับ | รายงานสถานะ |
| สถานะ | แบตเตอรี่เหลือน้อยครับ | เตือนแบตเตอรี่ |
| ข้อผิดพลาด | เกิดข้อผิดพลาดครับ | รายงานข้อผิดพลาด |
| ข้อผิดพลาด | กรุณาตรวจสอบระบบครับ | แจ้งเตือน |

---

## 7. การทดสอบด้วย Python Client

### 7.1 การติดตั้ง Python Client

```bash
# ติดตั้ง library ที่จำเป็น
pip install requests

# หรือใช้ requirements.txt
cd scripts
pip install -r requirements.txt
```

### 7.2 การใช้งาน Test Script

**ไฟล์:** `scripts/test_tts_server.py`

```bash
# รัน test script พื้นฐาน
python scripts/test_tts_server.py 192.168.1.100

# รันด้วย port ที่กำหนดเอง
python scripts/test_tts_server.py 192.168.1.100 8080
```

### 7.3 การสร้าง Python Test Script แบบง่าย

สร้างไฟล์ `my_test.py`:

```python
#!/usr/bin/env python3
"""
ทดสอบ Robot TTS Server อย่างง่าย
"""

import requests
import json
import time

# ตั้งค่า
SERVER_IP = "192.168.1.100"
SERVER_PORT = 8080
BASE_URL = f"http://{SERVER_IP}:{SERVER_PORT}"

def test_tts_server():
    print("=" * 50)
    print("ทดสอบ Robot TTS Server")
    print("=" * 50)

    # 1. Health Check
    print("\n1. ตรวจสอบสุขภาพเซิร์ฟเวอร์...")
    try:
        response = requests.get(f"{BASE_URL}/api/tts/health", timeout=5)
        if response.status_code == 200:
            data = response.json()
            print(f"✓ สถานะ: {'สุขภาพดี' if data['healthy'] else 'มีปัญหา'}")
            print(f"  เวลาทำงาน: {data['uptime_seconds']} วินาที")
            print(f"  TTS พร้อม: {'ใช่' if data['tts_initialized'] else 'ไม่'}")
        else:
            print(f"✗ เกิดข้อผิดพลาด: HTTP {response.status_code}")
            return False
    except Exception as e:
        print(f"✗ ไม่สามารถเชื่อมต่อ: {e}")
        return False

    # 2. Test Speech
    print("\n2. ทดสอบการพูด...")
    test_messages = [
        "สวัสดีครับ",
        "หุ่นยนต์พูดได้",
        "ระบบทำงานปกติ"
    ]

    for i, msg in enumerate(test_messages, 1):
        data = {"text": msg, "rate": 1.0, "pitch": 1.0}
        response = requests.post(
            f"{BASE_URL}/api/tts/speak",
            json=data,
            timeout=5
        )
        if response.status_code == 200:
            result = response.json()
            print(f"  {i}. ส่ง: {msg} ✓")
            time.sleep(2)  # รอให้พูดเสร็จ
        else:
            print(f"  {i}. ส่ง: {msg} ✗")
            return False

    # 3. Status Check
    print("\n3. ตรวจสอบสถานะปัจจุบัน...")
    response = requests.get(f"{BASE_URL}/api/tts/status", timeout=5)
    if response.status_code == 200:
        data = response.json()
        print(f"✓ สถานะ: {data['status']}")
        print(f"  จำนวนในคิว: {data['queue_length']}")
        print(f"  กำลังพูด: {'ใช่' if data['is_speaking'] else 'ไม่'}")

    print("\n" + "=" * 50)
    print("การทดสอบเสร็จสมบูรณ์!")
    print("=" * 50)
    return True

if __name__ == "__main__":
    test_tts_server()
```

### 7.4 การสร้าง Interactive Python Client

สร้างไฟล์ `interactive_client.py`:

```python
#!/usr/bin/env python3
"""
Interactive Client สำหรับ Robot TTS Server
"""

import requests
import json

SERVER_IP = "192.168.1.100"
SERVER_PORT = 8080
BASE_URL = f"http://{SERVER_IP}:{SERVER_PORT}"

def speak(text, rate=1.0, pitch=1.0):
    """ส่งข้อความให้พูด"""
    data = {"text": text, "rate": rate, "pitch": pitch}
    response = requests.post(f"{BASE_URL}/api/tts/speak", json=data)
    return response.json()

def get_status():
    """ดูสถานะปัจจุบัน"""
    response = requests.get(f"{BASE_URL}/api/tts/status")
    return response.json()

def check_health():
    """ตรวจสอบสุขภาพเซิร์ฟเวอร์"""
    response = requests.get(f"{BASE_URL}/api/tts/health")
    return response.json()

def stop_speech():
    """หยุดการพูด"""
    response = requests.post(f"{BASE_URL}/api/tts/stop")
    return response.json()

def main():
    print("Robot TTS Server - Interactive Client")
    print("=" * 40)

    # ตรวจสอบสุขภาพเซิร์ฟเวอร์
    health = check_health()
    if health['healthy']:
        print("✓ เชื่อมต่อสำเร็จ")
    else:
        print("✗ เซิร์ฟเวอร์ไม่พร้อมใช้งาน")
        return

    while True:
        print("\nเมนู:")
        print("1. พูดข้อความ")
        print("2. ดูสถานะ")
        print("3. หยุดการพูด")
        print("4. ออกจากโปรแกรม")

        choice = input("\nเลือก: ")

        if choice == "1":
            text = input("ข้อความ: ")
            result = speak(text)
            print(f"ผลลัพธ์: {result}")

        elif choice == "2":
            status = get_status()
            print(f"สถานะ: {status}")

        elif choice == "3":
            result = stop_speech()
            print(f"ผลลัพธ์: {result}")

        elif choice == "4":
            print("ออกจากโปรแกรม")
            break

if __name__ == "__main__":
    main()
```

### 7.5 การสร้าง Test Suite แบบละเอียด

ไฟล์ `scripts/test_tts_server.py` มีอยู่แล้วใน project สามารถใช้ได้ทันที:

```bash
# รัน test suite ทั้งหมด
python scripts/test_tts_server.py 192.168.1.100

# ผลลัพธ์จะแสดง:
# - Health Check
# - Speak Thai Text
# - Status Check
# - Queue Multiple Messages
# - Stop Speech
# - Different Speech Rates
# - Invalid Requests (Error Handling)
# - Robot-Specific Commands (Thai)
```

---

## 8. การแก้ปัญหาที่พบบ่อย

### 8.1 เซิร์ฟเวอร์ไม่ยอมเริ่มทำงาน

**อาการ:** แตะปุ่ม Start แล้วไม่เกิดอะไรขึ้น

**วิธีแก้:**

```bash
# 1. ตรวจสอบว่า Thai TTS ติดตั้งแล้ว
adb shell settings get system tts_default_synth

# 2. ติดตั้ง Thai TTS Language Data
# Settings → Language & Input → Text-to-Speech → Install voice data

# 3. Grant Permissions ทั้งหมด
adb shell pm grant com.robot.ttsserver android.permission.POST_NOTIFICATIONS
adb shell pm grant com.robot.ttsserver android.permission.FOREGROUND_SERVICE

# 4. ปิด Battery Optimization
adb shell dumpsys deviceidle whitelist +com.robot.ttsserver

# 5. Restart App
adb shell am force-stop com.robot.ttsserver
adb shell monkey -p com.robot.ttsserver 1
```

### 8.2 เชื่อมต่อไม่ได้จากภายนอกเครือข่าย

**อาการ:** curl จากเครื่องอื่นแล้ว timeout

**วิธีแก้:**

```bash
# 1. ตรวจสอบ IP Address
adb shell ip addr show wlan0

# 2. ตรวจสอบว่าอยู่ใน WiFi เครือข่ายเดียวกัน
ping 192.168.1.100

# 3. ลองเข้าผ่าน Browser
# http://192.168.1.100:8080

# 4. ตรวจสอบ Firewall/VPN
# ปิด VPN ชั่วคราว

# 5. ลอง port อื่น
# แก้ไขใน code หรือ settings
```

### 8.3 ภาษาไทยไม่พูด

**อาการ:** ส่งข้อความไทยแล้วไม่มีเสียงหรือพูดเป็นภาษาอื่น

**วิธีแก้:**

```bash
# 1. ตรวจสอบว่า Thai TTS ติดตั้ง
adb shell dumpsys texttospeech | grep th-TH

# 2. ติดตั้ง Thai Language Data
# Settings → Language & Input → Text-to-Speech
# เลือก Google TTS → Settings → Install voice data → Thai → Download

# 3. ตั้งค่าภาษา Thai เป็นค่าเริ่มต้น
# Settings → Language & Input → Text-to-Speech → Language → Thai

# 4. Restart Service
adb shell am force-stop com.robot.ttsserver
```

### 8.4 เสียงไม่ออกลำโพง

**อาการ:** ส่งข้อความแล้วเห็นสถานะ Speaking แต่ไม่มีเสียง

**วิธีแก้:**

```bash
# 1. เพิ่มระดับเสียง Media
adb shell service call audio 3 i32 3 i32 100

# 2. ตรวจสอบ Audio Focus
# ปิดแอปอื่นๆ ที่เล่นเสียง

# 3. ทดสอบเสียง
adb shell service call audio 1 i32 1

# 4. ตรวจสอบ Stream Type
# แก้ไขใน code ให้ใช้ STREAM_MUSIC
```

### 8.5 แบตเตอรี่หมดเร็ว

**อาการ:** Service ทำงานอยู่แต่แบตเตอรี่หมดเร็ว

**วิธีแก้:**

```bash
# 1. เชื่อมต่อชาร์จไฟตลอดเวลา

# 2. ปิด Notification
# ใน App → Settings → Show Notification → Off

# 3. ลด Speech Rate
# ส่งค่า rate = 1.5 หรือ 2.0 จะใช้ CPU น้อยลง

# 4. ตั้งค่า WiFi Sleep Policy
# Settings → Network & Internet → WiFi → WiFi preferences → Keep WiFi on during sleep

# 5. ตรวจสอบว่า Service ถูกฆ่าหรือไม่
adb shell dumpsys activity services com.robot.ttsserver
```

### 8.6 Service ถูกฆ่าโดยระบบ

**อาการ:** Service ทำงานอยู่แล้วหายไปเอง

**วิธีแก้:**

```bash
# 1. ตรวจสอบว่าเป็น Foreground Service
adb shell dumpsys activity services com.robot.ttsserver | grep foreground

# 2. แน่ใจว่ามี Notification
adb shell dumpsys notification | grep Robot

# 3. Whitelist Battery Optimization
adb shell dumpsys deviceidle whitelist +com.robot.ttsserver

# 4. ปิด Miui Security / Smart Manager (Xiaomi)
# Settings → Apps → Manage Apps → Robot TTS Server → Battery → No restrictions

# 5. ปิด App Power Monitor (Samsung)
# Settings → Device Care → Battery → Robot TTS Server → Don't optimize
```

### 8.7 Port 8080 ถูกใช้งานอยู่

**อาการ:** Start Service แล้วแจ้งว่า port ใช้ไม่ได้

**วิธีแก้:**

```bash
# 1. ตรวจสอบ port ที่ใช้งานอยู่
adb shell netstat -tuln | grep 8080

# 2. หา process ที่ใช้ port
adb shell lsof -i :8080

# 3. ปิด app อื่นที่ใช้ port

# 4. แก้ไข port ใน App Settings
# App → Settings → Server Port → 8081 (หรือ port อื่น)

# 5. Restart Service
```

### 8.8 ข้อความยาวเกินไปไม่พูด

**อาการ:** ส่งข้อความยาวๆ แล้วไม่มีเสียง

**วิธีแก้:**

```bash
# 1. ตรวจสอบขนาดสูงสุดที่ตั้งไว้ (default: 1000 chars)
# ตัดข้อความให้สั้นลง

# 2. แบ่งข้อความเป็นส่วนๆ
message = "ข้อความยาวๆ..."
parts = [message[i:i+500] for i in range(0, len(message), 500)]

for part in parts:
    speak(part)
    time.sleep(2)  # รอให้พูดเสร็จ

# 3. เพิ่ม maxTextLength ใน config
# (ต้องแก้ไขใน code)
```

### 8.9 การ Debug ด้วย Logcat

```bash
# ดู logs ทั้งหมด
adb logcat | grep RobotTtsServer

# ดู logs เฉพาะ errors
adb logcat *:E | grep RobotTtsServer

# ดู logs และบันทึกลงไฟล์
adb logcat -f robot_tts.log

# Filter logs เฉพาะ TTS
adb logcat | grep -E "RobotTtsServer|TextToSpeech"

# Clear logs
adb logcat -c
```

### 8.10 การ Reset แอป

```bash
# 1. ลบข้อมูลแอป
adb shell pm clear com.robot.ttsserver

# 2. Uninstall
adb uninstall com.robot.ttsserver

# 3. Reinstall
adb install android/app/build/outputs/apk/debug/app-debug.apk

# 4. Grant Permissions
adb shell pm grant com.robot.ttsserver android.permission.POST_NOTIFICATIONS
adb shell dumpsys deviceidle whitelist +com.robot.ttsserver
```

---

## 9. เทคนิคการใช้งานขั้นสูง

### 9.1 การใช้งานแบบ Queue (หลายข้อความ)

```python
import requests
import time

server_url = "http://192.168.1.100:8080"

messages = [
    "เริ่มต้นระบบ",
    "ตรวจสอบเซนเซอร์",
    "ทุกอย่างปกติ",
    "เริ่มทำงาน"
]

# ส่งทุกข้อความเข้าคิว
for msg in messages:
    data = {"text": msg}
    response = requests.post(f"{server_url}/api/tts/speak", json=data)
    print(f"ส่ง: {msg} - {response.json()}")

# รอให้คิวหมด
time.sleep(len(messages) * 2)
```

### 9.2 การใช้งานพร้อม Error Handling

```python
import requests
from requests.exceptions import Timeout, ConnectionError

server_url = "http://192.168.1.100:8080"

def speak_safe(text, max_retries=3):
    """ส่งข้อความพร้อม retry"""
    for attempt in range(max_retries):
        try:
            data = {"text": text}
            response = requests.post(
                f"{server_url}/api/tts/speak",
                json=data,
                timeout=5
            )
            if response.status_code == 200:
                return response.json()
            else:
                print(f"Error: HTTP {response.status_code}")
        except Timeout:
            print(f"Timeout ครั้งที่ {attempt + 1}")
        except ConnectionError:
            print(f"Connection failed ครั้งที่ {attempt + 1}")

    return None
```

### 9.3 การใช้งานกับระบบหุ่นยนต์

```python
class RobotVoice:
    """คลาสสำหรับควบคุมเสียงหุ่นยนต์"""

    def __init__(self, server_ip, port=8080):
        self.base_url = f"http://{server_ip}:{port}"

    def say(self, text, rate=1.0):
        """พูดข้อความ"""
        data = {"text": text, "rate": rate}
        response = requests.post(
            f"{self.base_url}/api/tts/speak",
            json=data
        )
        return response.json()

    def say_greeting(self):
        """ทักทาย"""
        self.say("สวัสดีครับ ยินดีต้อนรับ")

    def say_moving(self, direction):
        """แจ้งการเคลื่อนที่"""
        messages = {
            "forward": "เดินหน้าครับ",
            "backward": "ถอยหลังครับ",
            "left": "เลี้ยวซ้ายครับ",
            "right": "เลี้ยวขวาครับ"
        }
        if direction in messages:
            self.say(messages[direction])

    def say_battery(self, level):
        """แจ้งระดับแบตเตอรี่"""
        if level < 20:
            self.say("แบตเตอรี่เหลือน้อยครับ กรุณาชาร์จ")
        elif level < 50:
            self.say(f"แบตเตอรี่เหลือ {level} เปอร์เซ็นต์ครับ")

# การใช้งาน
robot = RobotVoice("192.168.1.100")
robot.say_greeting()
robot.say_moving("forward")
```

### 9.4 การ Monitor สถานะแบบ Real-time

```python
import requests
import time

def monitor_status(server_url, duration=60):
    """Monitor สถานะเป็นเวลา duration วินาที"""
    start_time = time.time()

    while time.time() - start_time < duration:
        try:
            response = requests.get(f"{server_url}/api/tts/status", timeout=2)
            data = response.json()

            print(f"[{time.strftime('%H:%M:%S')}] "
                  f"Status: {data['status']}, "
                  f"Queue: {data['queue_length']}, "
                  f"Speaking: {data['is_speaking']}")
        except Exception as e:
            print(f"Error: {e}")

        time.sleep(5)  # เช็คทุกๆ 5 วินาที

# ใช้งาน
monitor_status("http://192.168.1.100:8080", duration=60)
```

---

## 10. สรุป

### 10.1 ขั้นตอนสรุป

1. **เตรียมสภาพแวดล้อม:** ติดตั้ง Android Studio, JDK 17
2. **Clone/ดาวน์โหลด Project:** รับโค้ดจาก repository
3. **Build APK:** รัน `./gradlew assembleDebug`
4. **ติดตั้ง:** ใช้ `adb install` หรือติดตั้งแบบ manual
5. **ตั้งค่า:** Grant permissions, ปิด battery optimization
6. **เริ่มใช้งาน:** เปิด app และกด Start Service
7. **ทดสอบ:** ใช้ curl หรือ Python เพื่อทดสอบ API

### 10.2 แหล่งข้อมูลเพิ่มเติม

- **Main README:** `c:\Programing\Microchip\robot_voice\README.md`
- **Android README:** `c:\Programing\Microchip\robot_voice\android\README.md`
- **Implementation Guide:** `c:\Programing\Microchip\robot_voice\docs\IMPLEMENTATION_GUIDE.md`
- **System Architecture:** `c:\Programing\Microchip\robot_voice\docs\architecture\SYSTEM_ARCHITECTURE.md`
- **Test Script:** `c:\Programing\Microchip\robot_voice\scripts\test_tts_server.py`

### 10.3 การติดต่อสนับสนุน

หากพบปัญหาหรือมีข้อสงสัย:
- ตรวจสอบ Logcat: `adb logcat | grep RobotTtsServer`
- อ่าน Troubleshooting section ด้านบน
- ตรวจสอบสถานะ Health endpoint: `/api/tts/health`

---

## Appendix A: คำสั่ง ADB ที่ใช้บ่อย

```bash
# ติดตั้ง APK
adb install app-debug.apk

# ติดตั้งพร้อม replace
adb install -r app-debug.apk

# ติดตั้งพร้อม grant permissions
adb install -g app-debug.apk

# Uninstall
adb uninstall com.robot.ttsserver

# Grant permission
adb shell pm grant com.robot.ttsserver android.permission.POST_NOTIFICATIONS

# Battery whitelist
adb shell dumpsys deviceidle whitelist +com.robot.ttsserver

# Start app
adb shell monkey -p com.robot.ttsserver 1

# Stop app
adb shell am force-stop com.robot.ttsserver

# Clear data
adb shell pm clear com.robot.ttsserver

# View logs
adb logcat | grep RobotTtsServer

# Check IP
adb shell ip addr show wlan0

# Check connectivity
adb shell ping -c 3 192.168.1.1

# Shell access
adb shell
```

---

## Appendix B: ค่า Config Default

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

## Appendix C: HTTP Status Codes

| Code | ความหมาย | การแก้ไข |
|------|----------|----------|
| 200 | Success | ปกติ |
| 400 | Bad Request | ตรวจสอบ JSON format |
| 404 | Not Found | ตรวจสอบ URL/endpoint |
| 500 | Server Error | ตรวจสอบ logcat |
| 503 | Service Unavailable | Restart service |

---

**เอกสารฉบับนี้จัดทำขึ้นเพื่อให้การใช้งาน Robot TTS Server เป็นไปอย่างราบรื่นและมีประสิทธิภาพ**

**เวอร์ชันเอกสาร: 1.0.0**
**วันที่: 14 มกราคม 2026**
