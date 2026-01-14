/**
 * Configuration Management Utility
 * Handles application configuration and persistence
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { TTSConfig } from '../types';

const CONFIG_KEY = '@tts_server_config';

export interface AppConfig {
  serverPort: number;
  tts: TTSConfig;
  autoStart: boolean;
  foregroundService: {
    title: string;
    description: string;
  };
}

const DEFAULT_CONFIG: AppConfig = {
  serverPort: 8080,
  tts: {
    language: 'th-TH', // Thai language
    rate: 1.0,
    pitch: 1.0,
    volume: 1.0,
  },
  autoStart: true,
  foregroundService: {
    title: 'TTS Server',
    description: 'Thai Text-to-Speech REST API Server',
  },
};

export class ConfigManager {
  private static config: AppConfig = DEFAULT_CONFIG;
  private static listeners: Array<(config: AppConfig) => void> = [];
  private static initialized = false;

  /**
   * Initialize configuration from storage
   */
  static async init(): Promise<void> {
    if (this.initialized) {
      return;
    }

    try {
      const storedConfig = await AsyncStorage.getItem(CONFIG_KEY);
      if (storedConfig) {
        this.config = { ...DEFAULT_CONFIG, ...JSON.parse(storedConfig) };
      }
      this.initialized = true;
      console.log('Configuration loaded:', this.config);
    } catch (error) {
      console.error('Failed to load configuration:', error);
      this.config = DEFAULT_CONFIG;
      this.initialized = true;
    }
  }

  /**
   * Get current configuration
   */
  static getConfig(): AppConfig {
    if (!this.initialized) {
      console.warn('ConfigManager not initialized, using defaults');
    }
    return { ...this.config };
  }

  /**
   * Update configuration
   */
  static async updateConfig(updates: Partial<AppConfig>): Promise<void> {
    try {
      this.config = { ...this.config, ...updates };
      await AsyncStorage.setItem(CONFIG_KEY, JSON.stringify(this.config));
      this.notifyListeners();
      console.log('Configuration updated:', this.config);
    } catch (error) {
      console.error('Failed to save configuration:', error);
      throw error;
    }
  }

  /**
   * Reset to default configuration
   */
  static async resetToDefaults(): Promise<void> {
    try {
      this.config = { ...DEFAULT_CONFIG };
      await AsyncStorage.setItem(CONFIG_KEY, JSON.stringify(this.config));
      this.notifyListeners();
      console.log('Configuration reset to defaults');
    } catch (error) {
      console.error('Failed to reset configuration:', error);
      throw error;
    }
  }

  /**
   * Subscribe to configuration changes
   */
  static subscribe(listener: (config: AppConfig) => void): () => void {
    this.listeners.push(listener);
    // Immediately call with current config
    listener(this.getConfig());
    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  /**
   * Notify all listeners of configuration changes
   */
  private static notifyListeners(): void {
    this.listeners.forEach(listener => listener(this.getConfig()));
  }

  /**
   * Validate configuration
   */
  static validateConfig(config: Partial<AppConfig>): boolean {
    if (config.serverPort !== undefined) {
      if (config.serverPort < 1024 || config.serverPort > 65535) {
        console.error('Invalid server port:', config.serverPort);
        return false;
      }
    }

    if (config.tts !== undefined) {
      if (config.tts.rate !== undefined && (config.tts.rate < 0.1 || config.tts.rate > 2.0)) {
        console.error('Invalid TTS rate:', config.tts.rate);
        return false;
      }
      if (config.tts.pitch !== undefined && (config.tts.pitch < 0.1 || config.tts.pitch > 2.0)) {
        console.error('Invalid TTS pitch:', config.tts.pitch);
        return false;
      }
      if (config.tts.volume !== undefined && (config.tts.volume < 0 || config.tts.volume > 1)) {
        console.error('Invalid TTS volume:', config.tts.volume);
        return false;
      }
    }

    return true;
  }
}

export default ConfigManager;
