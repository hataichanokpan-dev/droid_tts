/**
 * Foreground Service
 * Manages Android foreground service to keep the app running
 */

import { NativeModules, NativeEventEmitter } from 'react-native';
import { Logger } from '../utils';

const { ForegroundServiceModule } = NativeModules;

export class ForegroundService {
  private static instance: ForegroundService;
  private eventEmitter: NativeEventEmitter;
  private running = false;

  private constructor() {
    this.eventEmitter = new NativeEventEmitter(ForegroundServiceModule);
    this.setupEventListeners();
  }

  /**
   * Get singleton instance
   */
  static getInstance(): ForegroundService {
    if (!ForegroundService.instance) {
      ForegroundService.instance = new ForegroundService();
    }
    return ForegroundService.instance;
  }

  /**
   * Setup native event listeners
   */
  private setupEventListeners(): void {
    this.eventEmitter.addListener('onForegroundServiceStart', () => {
      this.running = true;
      Logger.info('Foreground service started');
    });

    this.eventEmitter.addListener('onForegroundServiceStop', () => {
      this.running = false;
      Logger.info('Foreground service stopped');
    });

    this.eventEmitter.addListener('onForegroundServiceError', (error: any) => {
      Logger.error('Foreground service error', error);
    });
  }

  /**
   * Start foreground service
   */
  async start(title: string, description: string): Promise<boolean> {
    try {
      if (this.running) {
        Logger.warn('Foreground service already running');
        return true;
      }

      Logger.info(`Starting foreground service: ${title}`);

      const success = await ForegroundServiceModule.start(title, description);

      if (success) {
        this.running = true;
        Logger.info('Foreground service started successfully');
      } else {
        Logger.error('Failed to start foreground service');
      }

      return success;
    } catch (error) {
      Logger.error('Start foreground service error', error);
      return false;
    }
  }

  /**
   * Stop foreground service
   */
  async stop(): Promise<boolean> {
    try {
      if (!this.running) {
        Logger.warn('Foreground service not running');
        return true;
      }

      Logger.info('Stopping foreground service');

      const success = await ForegroundServiceModule.stop();

      if (success) {
        this.running = false;
        Logger.info('Foreground service stopped successfully');
      } else {
        Logger.error('Failed to stop foreground service');
      }

      return success;
    } catch (error) {
      Logger.error('Stop foreground service error', error);
      return false;
    }
  }

  /**
   * Check if foreground service is running
   */
  async isRunning(): Promise<boolean> {
    try {
      const running = await ForegroundServiceModule.isRunning();
      this.running = running;
      return running;
    } catch (error) {
      Logger.error('Check foreground service status error', error);
      return false;
    }
  }

  /**
   * Update notification
   */
  async updateNotification(title: string, description: string): Promise<boolean> {
    try {
      if (!this.running) {
        Logger.warn('Foreground service not running');
        return false;
      }

      Logger.info(`Updating notification: ${title}`);

      const success = await ForegroundServiceModule.updateNotification(
        title,
        description
      );

      if (success) {
        Logger.info('Notification updated successfully');
      } else {
        Logger.error('Failed to update notification');
      }

      return success;
    } catch (error) {
      Logger.error('Update notification error', error);
      return false;
    }
  }

  /**
   * Get status
   */
  getStatus(): {
    running: boolean;
  } {
    return {
      running: this.running,
    };
  }

  /**
   * Cleanup
   */
  async cleanup(): Promise<void> {
    try {
      await this.stop();
      this.eventEmitter.removeAllListeners();
      Logger.info('Foreground service cleaned up');
    } catch (error) {
      Logger.error('Cleanup error', error);
    }
  }
}

export default ForegroundService;
