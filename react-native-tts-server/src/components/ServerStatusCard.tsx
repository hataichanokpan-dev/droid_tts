/**
 * Server Status Card Component
 */

import React from 'react';
import { View, Text, StyleSheet, StatusBar } from 'react-native';
import { ServiceStatus } from '../types';
import { formatDuration } from '../utils';

interface ServerStatusCardProps {
  status: ServiceStatus;
}

export const ServerStatusCard: React.FC<ServerStatusCardProps> = ({ status }) => {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Server Status</Text>
        <View style={[styles.statusIndicator, status.isRunning ? styles.running : styles.stopped]} />
      </View>

      <View style={styles.content}>
        <View style={styles.row}>
          <Text style={styles.label}>Status:</Text>
          <Text style={[styles.value, status.isRunning ? styles.runningText : styles.stoppedText]}>
            {status.isRunning ? 'Running' : 'Stopped'}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Port:</Text>
          <Text style={styles.value}>{status.port}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Uptime:</Text>
          <Text style={styles.value}>{formatDuration(status.uptime)}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Requests:</Text>
          <Text style={styles.value}>{status.requestCount}</Text>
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
  running: {
    backgroundColor: '#4CAF50',
  },
  stopped: {
    backgroundColor: '#F44336',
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
  runningText: {
    color: '#4CAF50',
  },
  stoppedText: {
    color: '#F44336',
  },
});
