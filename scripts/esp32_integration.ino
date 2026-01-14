/**
 * ESP32 Integration with Robot TTS Server
 *
 * This example demonstrates how to control the Android TTS Server
 * from an ESP32 microcontroller. The ESP32 can send Thai text commands
 * to the Android device, which will then speak them out loud.
 *
 * Hardware Required:
 * - ESP32 development board
 * - WiFi connection
 * - Android device running TTS Server app
 *
 * Circuit:
 * - Connect ESP32 to your robot's motors/servos
 * - Use TTS for voice feedback of robot status
 *
 * Created: 2024
 * Author: Robot Voice Project
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// =====================================================
// CONFIGURATION
// =====================================================

// WiFi Credentials
const char* WIFI_SSID = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";

// TTS Server Configuration
const char* TTS_SERVER_IP = "192.168.1.100";  // Your Android device IP
const int TTS_SERVER_PORT = 8080;

// Robot Motor Pins (example configuration)
const int MOTOR_LEFT_FORWARD = 26;
const int MOTOR_LEFT_BACKWARD = 27;
const int MOTOR_RIGHT_FORWARD = 14;
const int MOTOR_RIGHT_BACKWARD = 12;

// =====================================================
// GLOBAL VARIABLES
// =====================================================

WiFiClient wifiClient;
HTTPClient http;
String ttsServerUrl;

// Robot state
enum RobotState {
  IDLE,
  MOVING_FORWARD,
  MOVING_BACKWARD,
  TURNING_LEFT,
  TURNING_RIGHT,
  STOPPED
};

RobotState currentState = IDLE;

// =====================================================
// FUNCTION DECLARATIONS
// =====================================================

bool connectToWiFi();
void speakThai(String text);
void speakThai(String text, float rate, float pitch);
void moveForward(int durationMs);
void moveBackward(int durationMs);
void turnLeft(int durationMs);
void turnRight(int durationMs);
void stopMotors();
void processCommand(String command);
void announceStartup();
void announceConnected();

// =====================================================
// SETUP
// =====================================================

void setup() {
  Serial.begin(115200);
  delay(1000);

  Serial.println("\n======================================");
  Serial.println("Robot TTS Controller - ESP32");
  Serial.println("======================================\n");

  // Initialize motor pins
  pinMode(MOTOR_LEFT_FORWARD, OUTPUT);
  pinMode(MOTOR_LEFT_BACKWARD, OUTPUT);
  pinMode(MOTOR_RIGHT_FORWARD, OUTPUT);
  pinMode(MOTOR_RIGHT_BACKWARD, OUTPUT);

  // Stop motors initially
  stopMotors();

  // Build TTS server URL
  ttsServerUrl = "http://" + String(TTS_SERVER_IP) + ":" + String(TTS_SERVER_PORT);

  // Connect to WiFi
  if (connectToWiFi()) {
    announceConnected();
  }

  // Demonstrate robot commands
  delay(2000);
  demonstrateRobot();
}

// =====================================================
// MAIN LOOP
// =====================================================

void loop() {
  // Check WiFi connection
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi disconnected! Reconnecting...");
    connectToWiFi();
  }

  // Process serial commands (for testing)
  if (Serial.available()) {
    String command = Serial.readStringUntil('\n');
    command.trim();
    processCommand(command);
  }

  // Your robot's main logic here
  // For example, read sensors and make decisions

  delay(100);
}

// =====================================================
// WIFI FUNCTIONS
// =====================================================

bool connectToWiFi() {
  Serial.println("Connecting to WiFi...");
  Serial.print("SSID: ");
  Serial.println(WIFI_SSID);

  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n✓ WiFi connected!");
    Serial.print("IP address: ");
    Serial.println(WiFi.localIP());
    Serial.print("Signal strength: ");
    Serial.print(WiFi.RSSI());
    Serial.println(" dBm");
    return true;
  } else {
    Serial.println("\n✗ Failed to connect to WiFi");
    return false;
  }
}

// =====================================================
// TTS FUNCTIONS
// =====================================================

/**
 * Speak Thai text with default rate and pitch
 */
void speakThai(String text) {
  speakThai(text, 1.0, 1.0);
}

/**
 * Speak Thai text with custom rate and pitch
 *
 * @param text Thai text to speak
 * @param rate Speech rate (0.5 to 2.0, 1.0 = normal)
 * @param pitch Voice pitch (0.5 to 2.0, 1.0 = normal)
 */
void speakThai(String text, float rate, float pitch) {
  String url = ttsServerUrl + "/api/tts/speak";

  // Create JSON document
  StaticJsonDocument<200> doc;
  doc["text"] = text;
  doc["rate"] = rate;
  doc["pitch"] = pitch;

  String jsonString;
  serializeJson(doc, jsonString);

  // Send HTTP POST request
  http.begin(wifiClient, url);
  http.addHeader("Content-Type", "application/json");

  Serial.print("Speaking: ");
  Serial.println(text);

  int httpResponseCode = http.POST(jsonString);

  if (httpResponseCode > 0) {
    Serial.print("HTTP Response code: ");
    Serial.println(httpResponseCode);

    String response = http.getString();
    Serial.println("Response: " + response);

    // Parse response
    StaticJsonDocument<200> responseDoc;
    DeserializationError error = deserializeJson(responseDoc, response);

    if (!error) {
      const char* status = responseDoc["status"];
      const char* utteranceId = responseDoc["utterance_id"];
      int queuePosition = responseDoc["queue_position"];

      Serial.print("Status: ");
      Serial.println(status);
      Serial.print("Queue position: ");
      Serial.println(queuePosition);
    }
  } else {
    Serial.print("Error on sending POST: ");
    Serial.println(httpResponseCode);
    Serial.println(http.errorToString(httpResponseCode));
  }

  http.end();
}

/**
 * Get TTS server status
 */
bool getTtsStatus() {
  String url = ttsServerUrl + "/api/tts/status";

  http.begin(wifiClient, url);
  int httpResponseCode = http.GET();

  if (httpResponseCode == 200) {
    String response = http.getString();
    StaticJsonDocument<200> doc;
    DeserializationError error = deserializeJson(doc, response);

    if (!error) {
      bool isSpeaking = doc["is_speaking"];
      int queueLength = doc["queue_length"];

      Serial.print("Server speaking: ");
      Serial.println(isSpeaking ? "Yes" : "No");
      Serial.print("Queue length: ");
      Serial.println(queueLength);

      http.end();
      return true;
    }
  }

  http.end();
  return false;
}

/**
 * Check if TTS server is healthy
 */
bool checkTtsHealth() {
  String url = ttsServerUrl + "/api/tts/health";

  http.begin(wifiClient, url);
  int httpResponseCode = http.GET();

  if (httpResponseCode == 200) {
    String response = http.getString();
    Serial.println("TTS Server Health: " + response);
    http.end();
    return true;
  } else {
    Serial.println("TTS Server not responding");
    http.end();
    return false;
  }
}

// =====================================================
// ROBOT CONTROL FUNCTIONS
// =====================================================

void moveForward(int durationMs) {
  Serial.println("Moving forward...");
  speakThai("เดินหน้า");

  digitalWrite(MOTOR_LEFT_FORWARD, HIGH);
  digitalWrite(MOTOR_LEFT_BACKWARD, LOW);
  digitalWrite(MOTOR_RIGHT_FORWARD, HIGH);
  digitalWrite(MOTOR_RIGHT_BACKWARD, LOW);

  currentState = MOVING_FORWARD;
  delay(durationMs);
  stopMotors();
}

void moveBackward(int durationMs) {
  Serial.println("Moving backward...");
  speakThai("ถอยหลัง");

  digitalWrite(MOTOR_LEFT_FORWARD, LOW);
  digitalWrite(MOTOR_LEFT_BACKWARD, HIGH);
  digitalWrite(MOTOR_RIGHT_FORWARD, LOW);
  digitalWrite(MOTOR_RIGHT_BACKWARD, HIGH);

  currentState = MOVING_BACKWARD;
  delay(durationMs);
  stopMotors();
}

void turnLeft(int durationMs) {
  Serial.println("Turning left...");
  speakThai("เลี้ยวซ้าย");

  digitalWrite(MOTOR_LEFT_FORWARD, LOW);
  digitalWrite(MOTOR_LEFT_BACKWARD, HIGH);
  digitalWrite(MOTOR_RIGHT_FORWARD, HIGH);
  digitalWrite(MOTOR_RIGHT_BACKWARD, LOW);

  currentState = TURNING_LEFT;
  delay(durationMs);
  stopMotors();
}

void turnRight(int durationMs) {
  Serial.println("Turning right...");
  speakThai("เลี้ยวขวา");

  digitalWrite(MOTOR_LEFT_FORWARD, HIGH);
  digitalWrite(MOTOR_LEFT_BACKWARD, LOW);
  digitalWrite(MOTOR_RIGHT_FORWARD, LOW);
  digitalWrite(MOTOR_RIGHT_BACKWARD, HIGH);

  currentState = TURNING_RIGHT;
  delay(durationMs);
  stopMotors();
}

void stopMotors() {
  digitalWrite(MOTOR_LEFT_FORWARD, LOW);
  digitalWrite(MOTOR_LEFT_BACKWARD, LOW);
  digitalWrite(MOTOR_RIGHT_FORWARD, LOW);
  digitalWrite(MOTOR_RIGHT_BACKWARD, LOW);

  if (currentState != IDLE) {
    Serial.println("Motors stopped");
    speakThai("หยุด");
    currentState = IDLE;
  }
}

// =====================================================
// ANNOUNCEMENT FUNCTIONS
// =====================================================

void announceStartup() {
  Serial.println("Announcing startup...");
  speakThai("เริ่มต้นระบบหุ่นยนต์", 1.0, 1.0);
  delay(1000);
}

void announceConnected() {
  Serial.println("Announcing connection...");
  speakThai("เชื่อมต่อไวไฟสำเร็จ", 1.0, 1.0);
  delay(1000);
}

// =====================================================
// DEMONSTRATION
// =====================================================

void demonstrateRobot() {
  Serial.println("\n=== Robot Demonstration ===\n");

  // Announce start
  speakThai("เริ่มการทดสอบระบบ");
  delay(2000);

  // Move forward
  moveForward(2000);
  delay(1000);

  // Turn left
  turnLeft(1000);
  delay(1000);

  // Move forward again
  moveForward(2000);
  delay(1000);

  // Turn right
  turnRight(1000);
  delay(1000);

  // Move backward
  moveBackward(2000);
  delay(1000);

  // Announce completion
  speakThai("การทดสอบเสร็จสิ้น");
}

// =====================================================
// COMMAND PROCESSING
// =====================================================

void processCommand(String command) {
  Serial.println("Processing command: " + command);
  command.toLowerCase();

  if (command == "forward" || command == "f") {
    moveForward(2000);
  }
  else if (command == "backward" || command == "b") {
    moveBackward(2000);
  }
  else if (command == "left" || command == "l") {
    turnLeft(1000);
  }
  else if (command == "right" || command == "r") {
    turnRight(1000);
  }
  else if (command == "stop" || command == "s") {
    stopMotors();
  }
  else if (command == "demo") {
    demonstrateRobot();
  }
  else if (command == "status") {
    getTtsStatus();
  }
  else if (command == "health") {
    checkTtsHealth();
  }
  else if (command.startsWith("say ")) {
    String text = command.substring(4);
    speakThai(text);
  }
  else {
    speakThai("ไม่เข้าใจคำสั่ง");  // "I don't understand"
  }
}

// =====================================================
// SERIAL HELP
// =====================================================

void printHelp() {
  Serial.println("\n=== Available Commands ===");
  Serial.println("forward, f      - Move forward");
  Serial.println("backward, b     - Move backward");
  Serial.println("left, l         - Turn left");
  Serial.println("right, r        - Turn right");
  Serial.println("stop, s         - Stop motors");
  Serial.println("demo            - Run demonstration");
  Serial.println("status          - Get TTS server status");
  Serial.println("health          - Check TTS server health");
  Serial.println("say <text>      - Speak Thai text");
  Serial.println("============================\n");
}
