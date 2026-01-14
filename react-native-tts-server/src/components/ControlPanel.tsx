/**
 * Control Panel Component
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';

interface ControlPanelProps {
  serverRunning: boolean;
  onStartServer: () => void;
  onStopServer: () => void;
  onTestTTS: () => void;
  loading?: boolean;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  serverRunning,
  onStartServer,
  onStopServer,
  onTestTTS,
  loading = false,
}) => {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Control Panel</Text>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.startButton]}
          onPress={onStartServer}
          disabled={serverRunning || loading}
        >
          {loading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.buttonText}>Start Server</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.stopButton]}
          onPress={onStopServer}
          disabled={!serverRunning || loading}
        >
          <Text style={styles.buttonText}>Stop Server</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.button, styles.testButton]}
        onPress={onTestTTS}
        disabled={loading}
      >
        <Text style={styles.buttonText}>Test TTS</Text>
      </TouchableOpacity>

      <View style={styles.info}>
        <Text style={styles.infoText}>
          API Endpoint: http://YOUR_DEVICE_IP:8080/tts
        </Text>
        <Text style={styles.infoTextSmall}>
          Send POST request with JSON body: {`{"text": "สวัสดี"}`}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    margin: 16,
    marginTop: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  startButton: {
    backgroundColor: '#4CAF50',
  },
  stopButton: {
    backgroundColor: '#F44336',
  },
  testButton: {
    backgroundColor: '#2196F3',
    marginBottom: 12,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  info: {
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 8,
    gap: 4,
  },
  infoText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  infoTextSmall: {
    fontSize: 11,
    color: '#999',
  },
});
