/**
 * TTS Server - Main Application
 * React Native with TypeScript
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  StatusBar,
  View,
  Text,
  AppState,
} from 'react-native';
import { ServerStatusCard, TTSStatusCard, ControlPanel, LogViewer } from './src/components';
import {
  TtsService,
  HttpServerService,
  ForegroundService,
  BootReceiver,
} from './src/services';
import { ConfigManager, Logger } from './src/utils';
import { AppState as IAppState, LogEntry } from './src/types';

export default function App() {
  const [appState, setAppState] = useState<IAppState>({
    serverStatus: {
      isRunning: false,
      port: 8080,
      uptime: 0,
      requestCount: 0,
    },
    ttsStatus: {
      initialized: false,
      speaking: false,
      language: 'th-TH',
    },
    config: {
      serverPort: 8080,
      tts: {
        language: 'th-TH',
        rate: 1.0,
        pitch: 1.0,
        volume: 1.0,
      },
    },
    logs: [],
  });

  const [loading, setLoading] = useState(false);

  // Initialize services
  useEffect(() => {
    initializeApp();
    return () => {
      cleanupApp();
    };
  }, []);

  // Subscribe to log changes
  useEffect(() => {
    const unsubscribe = Logger.subscribe((logs) => {
      setAppState((prev) => ({ ...prev, logs }));
    });

    return unsubscribe;
  }, []);

  // Handle app state changes
  useEffect(() => {
    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription.remove();
    };
  }, []);

  // Update server status periodically
  useEffect(() => {
    const interval = setInterval(() => {
      if (appState.serverStatus.isRunning) {
        const httpServer = HttpServerService.getInstance();
        setAppState((prev) => ({
          ...prev,
          serverStatus: httpServer.getStatus(),
        }));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [appState.serverStatus.isRunning]);

  // Update TTS status periodically
  useEffect(() => {
    const interval = setInterval(() => {
      const tts = TtsService.getInstance();
      setAppState((prev) => ({
        ...prev,
        ttsStatus: tts.getStatus(),
      }));
    }, 500);

    return () => clearInterval(interval);
  }, []);

  /**
   * Initialize application
   */
  const initializeApp = async () => {
    try {
      Logger.info('Initializing TTS Server application');

      // Load configuration
      await ConfigManager.init();
      const config = ConfigManager.getConfig();
      setAppState((prev) => ({ ...prev, config }));

      // Initialize TTS
      const tts = TtsService.getInstance();
      const ttsInitialized = await tts.initialize(config.tts);
      if (!ttsInitialized) {
        Logger.error('Failed to initialize TTS');
      }

      // Enable boot receiver
      const bootReceiver = BootReceiver.getInstance();
      await bootReceiver.enable();

      // Start foreground service
      const foregroundService = ForegroundService.getInstance();
      await foregroundService.start(
        config.foregroundService.title,
        config.foregroundService.description
      );

      // Auto-start server if configured
      if (config.autoStart) {
        await startServer();
      }

      Logger.info('Application initialized successfully');
    } catch (error) {
      Logger.error('Failed to initialize application', error);
    }
  };

  /**
   * Cleanup on app exit
   */
  const cleanupApp = async () => {
    try {
      Logger.info('Cleaning up application');

      const httpServer = HttpServerService.getInstance();
      await httpServer.cleanup();

      const tts = TtsService.getInstance();
      await tts.cleanup();

      const foregroundService = ForegroundService.getInstance();
      await foregroundService.cleanup();

      Logger.info('Application cleaned up');
    } catch (error) {
      Logger.error('Cleanup error', error);
    }
  };

  /**
   * Handle app state changes
   */
  const handleAppStateChange = async (nextAppState: string) => {
    if (nextAppState === 'background' || nextAppState === 'inactive') {
      Logger.info(`App moved to ${nextAppState}`);
      // Ensure foreground service is running
      const foregroundService = ForegroundService.getInstance();
      const isRunning = await foregroundService.isRunning();
      if (!isRunning && appState.serverStatus.isRunning) {
        const config = ConfigManager.getConfig();
        await foregroundService.start(
          config.foregroundService.title,
          config.foregroundService.description
        );
      }
    } else if (nextAppState === 'active') {
      Logger.info('App became active');
    }
  };

  /**
   * Start HTTP server
   */
  const startServer = async () => {
    try {
      setLoading(true);
      Logger.info('Starting server...');

      const config = ConfigManager.getConfig();
      const httpServer = HttpServerService.getInstance();
      const success = await httpServer.start(config.serverPort);

      if (success) {
        Logger.info(`Server started on port ${config.serverPort}`);
        setAppState((prev) => ({
          ...prev,
          serverStatus: httpServer.getStatus(),
        }));
      } else {
        Logger.error('Failed to start server');
      }
    } catch (error) {
      Logger.error('Start server error', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Stop HTTP server
   */
  const stopServer = async () => {
    try {
      setLoading(true);
      Logger.info('Stopping server...');

      const httpServer = HttpServerService.getInstance();
      await httpServer.stop();

      Logger.info('Server stopped');
      setAppState((prev) => ({
        ...prev,
        serverStatus: httpServer.getStatus(),
      }));
    } catch (error) {
      Logger.error('Stop server error', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Test TTS
   */
  const testTTS = async () => {
    try {
      Logger.info('Testing TTS...');

      const tts = TtsService.getInstance();
      await tts.speak('สวัสดี นี่คือการทดสอบระบบเสียงพูด');

      Logger.info('TTS test completed');
    } catch (error) {
      Logger.error('TTS test error', error);
    }
  };

  /**
   * Clear logs
   */
  const clearLogs = () => {
    Logger.clearLogs();
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>TTS Server</Text>
          <Text style={styles.headerSubtitle}>Thai Text-to-Speech REST API</Text>
        </View>

        <ServerStatusCard status={appState.serverStatus} />
        <TTSStatusCard
          initialized={appState.ttsStatus.initialized}
          speaking={appState.ttsStatus.speaking}
          language={appState.ttsStatus.language}
        />
        <ControlPanel
          serverRunning={appState.serverStatus.isRunning}
          onStartServer={startServer}
          onStopServer={stopServer}
          onTestTTS={testTTS}
          loading={loading}
        />
        <LogViewer logs={appState.logs} onClearLogs={clearLogs} />

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Powered by React Native + TypeScript
          </Text>
          <Text style={styles.footerTextSmall}>Version 1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    backgroundColor: '#2196F3',
    padding: 20,
    paddingTop: 30,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#ffffff',
    opacity: 0.9,
    marginTop: 4,
  },
  footer: {
    alignItems: 'center',
    padding: 20,
    marginTop: 20,
  },
  footerText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  footerTextSmall: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
});
