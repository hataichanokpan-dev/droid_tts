/**
 * TTS Status Card Component
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface TTSStatusProps {
  initialized: boolean;
  speaking: boolean;
  language: string;
}

export const TTSStatusCard: React.FC<TTSStatusProps> = ({
  initialized,
  speaking,
  language,
}) => {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>TTS Status</Text>
        <View
          style={[
            styles.statusIndicator,
            initialized ? styles.initialized : styles.notInitialized,
          ]}
        />
      </View>

      <View style={styles.content}>
        <View style={styles.row}>
          <Text style={styles.label}>Status:</Text>
          <Text
            style={[
              styles.value,
              initialized ? styles.initializedText : styles.notInitializedText,
            ]}
          >
            {initialized ? 'Ready' : 'Not Ready'}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Speaking:</Text>
          <Text
            style={[styles.value, speaking ? styles.speakingText : styles.idleText]}
          >
            {speaking ? 'Speaking...' : 'Idle'}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Language:</Text>
          <Text style={styles.value}>{language}</Text>
        </View>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  initialized: {
    backgroundColor: '#4CAF50',
  },
  notInitialized: {
    backgroundColor: '#FF9800',
  },
  content: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    color: '#666',
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  initializedText: {
    color: '#4CAF50',
  },
  notInitializedText: {
    color: '#FF9800',
  },
  speakingText: {
    color: '#2196F3',
  },
  idleText: {
    color: '#999',
  },
});
