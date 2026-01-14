#!/usr/bin/env python3
"""
Test script for Robot TTS Server

This script tests the Android TTS REST API server by sending various
requests and verifying responses.

Usage:
    python test_tts_server.py <device_ip> [port]
    python test_tts_server.py 192.168.1.100
    python test_tts_server.py 192.168.1.100 8080

Requirements:
    pip install requests

Author: Robot Voice Project
Version: 1.0.0
"""

import requests
import json
import sys
import time
from typing import Dict, Any


class Colors:
    """ANSI color codes for terminal output"""
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    BOLD = '\033[1m'
    END = '\033[0m'


def print_success(message: str):
    """Print success message in green"""
    print(f"{Colors.GREEN}✓ {message}{Colors.END}")


def print_error(message: str):
    """Print error message in red"""
    print(f"{Colors.RED}✗ {message}{Colors.END}")


def print_info(message: str):
    """Print info message in blue"""
    print(f"{Colors.BLUE}ℹ {message}{Colors.END}")


def print_section(title: str):
    """Print section header"""
    print(f"\n{Colors.BOLD}{title}{Colors.END}")
    print("=" * 60)


class TtsServerTester:
    """Test client for Robot TTS Server"""

    def __init__(self, host: str, port: int = 8080):
        self.base_url = f"http://{host}:{port}"
        self.test_results = []

    def _make_request(self, method: str, endpoint: str, data: Dict = None) -> tuple:
        """Make HTTP request and return status code and response"""
        url = f"{self.base_url}{endpoint}"

        try:
            if method == "GET":
                response = requests.get(url, timeout=10)
            elif method == "POST":
                response = requests.post(
                    url,
                    json=data,
                    headers={"Content-Type": "application/json"},
                    timeout=10
                )
            else:
                return 0, {"error": "Unsupported method"}

            return response.status_code, response.json()

        except requests.exceptions.Timeout:
            return 0, {"error": "Request timeout"}
        except requests.exceptions.ConnectionError:
            return 0, {"error": "Connection refused"}
        except Exception as e:
            return 0, {"error": str(e)}

    def test_health_check(self) -> bool:
        """Test 1: Health Check"""
        print_section("Test 1: Health Check")

        status, response = self._make_request("GET", "/api/tts/health")

        if status == 200:
            print_success(f"Server is healthy")
            print(f"  Response: {json.dumps(response, indent=2, ensure_ascii=False)}")
            return True
        else:
            print_error(f"Health check failed (HTTP {status})")
            print(f"  Response: {json.dumps(response, indent=2, ensure_ascii=False)}")
            return False

    def test_speak_thai(self) -> bool:
        """Test 2: Speak Thai Text"""
        print_section("Test 2: Speak Thai Text")

        data = {
            "text": "สวัสดีครับ",
            "rate": 1.0,
            "pitch": 1.0
        }

        print_info(f"Sending: {data['text']}")
        status, response = self._make_request("POST", "/api/tts/speak", data)

        if status == 200:
            print_success("Speech queued successfully")
            print(f"  Response: {json.dumps(response, indent=2, ensure_ascii=False)}")

            # Wait for speech to complete
            print_info("Waiting 3 seconds for speech to complete...")
            time.sleep(3)
            return True
        else:
            print_error(f"Failed to queue speech (HTTP {status})")
            print(f"  Response: {json.dumps(response, indent=2, ensure_ascii=False)}")
            return False

    def test_status_check(self) -> bool:
        """Test 3: Status Check"""
        print_section("Test 3: Status Check")

        status, response = self._make_request("GET", "/api/tts/status")

        if status == 200:
            print_success("Status retrieved successfully")
            print(f"  Response: {json.dumps(response, indent=2, ensure_ascii=False)}")
            return True
        else:
            print_error(f"Failed to get status (HTTP {status})")
            return False

    def test_queue_multiple(self) -> bool:
        """Test 4: Queue Multiple Messages"""
        print_section("Test 4: Queue Multiple Messages")

        messages = [
            "สวัสดีครับ",
            "หุ่นยนต์พูดได้",
            "ระบบทำงานปกติ",
            "ทดสอบคิวข้อความ"
        ]

        print_info(f"Queueing {len(messages)} messages...")

        for i, msg in enumerate(messages, 1):
            data = {"text": msg}
            status, response = self._make_request("POST", "/api/tts/speak", data)

            if status == 200:
                print_success(f"Message {i} queued: {msg}")
            else:
                print_error(f"Failed to queue message {i} (HTTP {status})")
                return False

        # Wait for queue to process
        print_info("Waiting 10 seconds for queue to process...")
        time.sleep(10)

        return True

    def test_stop_speech(self) -> bool:
        """Test 5: Stop Speech"""
        print_section("Test 5: Stop Speech")

        # Queue a long message first
        data = {"text": "ทดสอบการหยุดการพูด"}
        self._make_request("POST", "/api/tts/speak", data)
        time.sleep(0.5)

        # Now stop
        print_info("Sending stop command...")
        status, response = self._make_request("POST", "/api/tts/stop")

        if status == 200:
            print_success("Speech stopped successfully")
            print(f"  Response: {json.dumps(response, indent=2, ensure_ascii=False)}")
            return True
        else:
            print_error(f"Failed to stop speech (HTTP {status})")
            return False

    def test_speech_rate(self) -> bool:
        """Test 6: Different Speech Rates"""
        print_section("Test 6: Different Speech Rates")

        rates = [
            (0.5, "Slow"),
            (1.0, "Normal"),
            (1.5, "Fast"),
            (2.0, "Very Fast")
        ]

        for rate, label in rates:
            data = {
                "text": f"ทดสอบความเร็ว {label}",
                "rate": rate
            }

            print_info(f"Testing {label} speech (rate={rate})...")
            status, response = self._make_request("POST", "/api/tts/speak", data)

            if status == 200:
                print_success(f"{label} speech queued")
                time.sleep(2)
            else:
                print_error(f"Failed to queue {label} speech")
                return False

        return True

    def test_invalid_requests(self) -> bool:
        """Test 7: Invalid Requests"""
        print_section("Test 7: Invalid Requests (Error Handling)")

        test_cases = [
            {
                "name": "Empty text",
                "data": {"text": ""},
                "expected_status": 400
            },
            {
                "name": "Missing text field",
                "data": {"rate": 1.0},
                "expected_status": 400
            },
            {
                "name": "Invalid rate (too high)",
                "data": {"text": "ทดสอบ", "rate": 5.0},
                "expected_status": 200  # Server should clamp to max
            },
            {
                "name": "Very long text",
                "data": {"text": "สวัสดี" * 1000},
                "expected_status": 400
            }
        ]

        all_passed = True

        for test in test_cases:
            print_info(f"Testing: {test['name']}")
            status, response = self._make_request("POST", "/api/tts/speak", test['data'])

            if status == test['expected_status']:
                print_success(f"Correctly returned HTTP {status}")
            else:
                print_warning = f"Expected HTTP {test['expected_status']}, got HTTP {status}"
                print_error(print_warning)
                all_passed = False

        return all_passed

    def test_robots_commands(self) -> bool:
        """Test 8: Robot-Specific Commands"""
        print_section("Test 8: Robot-Specific Commands (Thai)")

        robot_commands = [
            "เดินหน้า",  # Move forward
            "ถอยหลัง",  # Move backward
            "เลี้ยวซ้าย",  # Turn left
            "เลี้ยวขวา",  # Turn right
            "หยุด",  # Stop
            "เริ่มทำงาน",  # Start working
            "หยุดทำงาน",  # Stop working
        ]

        print_info(f"Testing {len(robot_commands)} robot commands...")

        for i, command in enumerate(robot_commands, 1):
            data = {"text": command}
            status, response = self._make_request("POST", "/api/tts/speak", data)

            if status == 200:
                print_success(f"Command {i}: {command}")
            else:
                print_error(f"Failed: {command} (HTTP {status})")
                return False

            time.sleep(1.5)

        return True

    def run_all_tests(self):
        """Run all tests and report results"""
        print(f"\n{Colors.BOLD}Robot TTS Server Test Suite{Colors.END}")
        print(f"Testing server at: {self.base_url}")
        print("=" * 60)

        tests = [
            self.test_health_check,
            self.test_speak_thai,
            self.test_status_check,
            self.test_queue_multiple,
            self.test_stop_speech,
            self.test_speech_rate,
            self.test_invalid_requests,
            self.test_robots_commands,
        ]

        passed = 0
        failed = 0

        for test in tests:
            try:
                if test():
                    passed += 1
                else:
                    failed += 1
            except Exception as e:
                print_error(f"Test crashed: {e}")
                failed += 1

        # Print summary
        print_section("Test Summary")
        print_success(f"Passed: {passed}/{len(tests)}")
        if failed > 0:
            print_error(f"Failed: {failed}/{len(tests)}")
        else:
            print_info("All tests passed! ✓")

        return failed == 0


def main():
    """Main entry point"""
    if len(sys.argv) < 2:
        print("Usage: python test_tts_server.py <device_ip> [port]")
        print("\nExample:")
        print("  python test_tts_server.py 192.168.1.100")
        print("  python test_tts_server.py 192.168.1.100 8080")
        sys.exit(1)

    host = sys.argv[1]
    port = int(sys.argv[2]) if len(sys.argv) > 2 else 8080

    tester = TtsServerTester(host, port)
    success = tester.run_all_tests()

    sys.exit(0 if success else 1)


if __name__ == "__main__":
    main()
