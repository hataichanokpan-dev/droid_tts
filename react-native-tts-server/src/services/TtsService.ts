/**
 * TTS Service
 * Manages Text-to-Speech functionality for Thai language
 */

import { NativeModules, NativeEventEmitter } from 'react-native';
import { NativeTTSModule, TTSConfig } from '../types';
import { Logger, sanitizeText, isValidThaiText } from '../utils';

const { TTSModule } = NativeModules;

export class TtsService {
  private static instance: TtsService;
  private eventEmitter: NativeEventEmitter;
  private initialized = false;
  private speaking = false;
  private currentLanguage = 'th-TH';

  private constructor() {
    this.eventEmitter = new NativeEventEmitter(TTSModule);
    this.setupEventListeners();
  }

  /**
   * Get singleton instance
   */
  static getInstance(): TtsService {
    if (!TtsService.instance) {
      TtsService.instance = new TtsService();
    }
    return TtsService.instance;
  }

  /**
   * Setup native event listeners
   */
  private setupEventListeners(): void {
    this.eventEmitter.addListener('onSpeakStart', () => {
      this.speaking = true;
      Logger.info('TTS started speaking');
    });

    this.eventEmitter.addListener('onSpeakDone', () => {
      this.speaking = false;
      Logger.info('TTS finished speaking');
    });

    this.eventEmitter.addListener('onSpeakError', (error: any) => {
      this.speaking = false;
      Logger.error('TTS error', error);
    });
  }

  /**
   * Initialize TTS
   */
  async initialize(config: TTSConfig): Promise<boolean> {
    try {
      if (this.initialized) {
        Logger.warn('TTS already initialized');
        return true;
      }

      Logger.info('Initializing TTS with config:', config);

      const success = await TTSModule.initialize();

      if (success) {
        await this.setLanguage(config.language);
        await TTSModule.setRate(config.rate);
        await TTSModule.setPitch(config.pitch);
        await TTSModule.setVolume(config.volume);
        this.initialized = true;
        Logger.info('TTS initialized successfully');
      } else {
        Logger.error('Failed to initialize TTS');
      }

      return success;
    } catch (error) {
      Logger.error('TTS initialization error', error);
      return false;
    }
  }

  /**
   * Speak text
   */
  async speak(text: string, language?: string): Promise<void> {
    try {
      if (!this.initialized) {
        throw new Error('TTS not initialized');
      }

      const sanitizedText = sanitizeText(text);

      if (!isValidThaiText(sanitizedText)) {
        throw new Error('Invalid or empty Thai text');
      }

      if (language && language !== this.currentLanguage) {
        await this.setLanguage(language);
      }

      Logger.info(`Speaking: ${sanitizedText.substring(0, 50)}...`);
      await TTSModule.speak(sanitizedText, language);
    } catch (error) {
      Logger.error('Speak error', error);
      throw error;
    }
  }

  /**
   * Stop speaking
   */
  async stop(): Promise<void> {
    try {
      if (!this.initialized) {
        return;
      }

      Logger.info('Stopping TTS');
      await TTSModule.stop();
      this.speaking = false;
    } catch (error) {
      Logger.error('Stop error', error);
      throw error;
    }
  }

  /**
   * Check if currently speaking
   */
  async isSpeaking(): Promise<boolean> {
    try {
      if (!this.initialized) {
        return false;
      }

      const speaking = await TTSModule.isSpeaking();
      this.speaking = speaking;
      return speaking;
    } catch (error) {
      Logger.error('isSpeaking error', error);
      return false;
    }
  }

  /**
   * Set language
   */
  async setLanguage(language: string): Promise<boolean> {
    try {
      Logger.info(`Setting language to: ${language}`);
      const success = await TTSModule.setLanguage(language);

      if (success) {
        this.currentLanguage = language;
        Logger.info(`Language set to: ${language}`);
      } else {
        Logger.warn(`Failed to set language to: ${language}`);
      }

      return success;
    } catch (error) {
      Logger.error('Set language error', error);
      return false;
    }
  }

  /**
   * Set speech rate
   */
  async setRate(rate: number): Promise<void> {
    try {
      Logger.info(`Setting rate to: ${rate}`);
      await TTSModule.setRate(rate);
    } catch (error) {
      Logger.error('Set rate error', error);
      throw error;
    }
  }

  /**
   * Set speech pitch
   */
  async setPitch(pitch: number): Promise<void> {
    try {
      Logger.info(`Setting pitch to: ${pitch}`);
      await TTSModule.setPitch(pitch);
    } catch (error) {
      Logger.error('Set pitch error', error);
      throw error;
    }
  }

  /**
   * Set volume
   */
  async setVolume(volume: number): Promise<void> {
    try {
      Logger.info(`Setting volume to: ${volume}`);
      await TTSModule.setVolume(volume);
    } catch (error) {
      Logger.error('Set volume error', error);
      throw error;
    }
  }

  /**
   * Get available languages
   */
  async getAvailableLanguages(): Promise<string[]> {
    try {
      const languages = await TTSModule.getLanguages();
      Logger.info('Available languages:', languages);
      return languages;
    } catch (error) {
      Logger.error('Get languages error', error);
      return [];
    }
  }

  /**
   * Update TTS configuration
   */
  async updateConfig(config: Partial<TTSConfig>): Promise<void> {
    try {
      if (config.language) {
        await this.setLanguage(config.language);
      }
      if (config.rate !== undefined) {
        await this.setRate(config.rate);
      }
      if (config.pitch !== undefined) {
        await this.setPitch(config.pitch);
      }
      if (config.volume !== undefined) {
        await this.setVolume(config.volume);
      }
    } catch (error) {
      Logger.error('Update config error', error);
      throw error;
    }
  }

  /**
   * Get current status
   */
  getStatus(): {
    initialized: boolean;
    speaking: boolean;
    language: string;
  } {
    return {
      initialized: this.initialized,
      speaking: this.speaking,
      language: this.currentLanguage,
    };
  }

  /**
   * Cleanup
   */
  async cleanup(): Promise<void> {
    try {
      await this.stop();
      this.eventEmitter.removeAllListeners();
      this.initialized = false;
      Logger.info('TTS service cleaned up');
    } catch (error) {
      Logger.error('Cleanup error', error);
    }
  }
}

export default TtsService;
