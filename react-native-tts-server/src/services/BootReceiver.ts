/**
 * Boot Receiver Service
 * Manages auto-start on device boot
 */

import { NativeModules, NativeEventEmitter } from 'react-native';
import { Logger } from '../utils';

const { BootReceiverModule } = NativeModules;

export class BootReceiver {
  private static instance: BootReceiver;
  private eventEmitter: NativeEventEmitter;
  private enabled = false;

  private constructor() {
    this.eventEmitter = new NativeEventEmitter(BootReceiverModule);
    this.setupEventListeners();
  }

  /**
   * Get singleton instance
   */
  static getInstance(): BootReceiver {
    if (!BootReceiver.instance) {
      BootReceiver.instance = new BootReceiver();
    }
    return BootReceiver.instance;
  }

  /**
   * Setup native event listeners
   */
  private setupEventListeners(): void {
    this.eventEmitter.addListener('onBootCompleted', () => {
      Logger.info('Boot completed - auto-starting services');
    });

    this.eventEmitter.addListener('onBootReceiverError', (error: any) => {
      Logger.error('Boot receiver error', error);
    });
  }

  /**
   * Enable boot receiver
   */
  async enable(): Promise<boolean> {
    try {
      if (this.enabled) {
        Logger.warn('Boot receiver already enabled');
        return true;
      }

      Logger.info('Enabling boot receiver');

      const success = await BootReceiverModule.enable();

      if (success) {
        this.enabled = true;
        Logger.info('Boot receiver enabled successfully');
      } else {
        Logger.error('Failed to enable boot receiver');
      }

      return success;
    } catch (error) {
      Logger.error('Enable boot receiver error', error);
      return false;
    }
  }

  /**
   * Disable boot receiver
   */
  async disable(): Promise<boolean> {
    try {
      if (!this.enabled) {
        Logger.warn('Boot receiver not enabled');
        return true;
      }

      Logger.info('Disabling boot receiver');

      const success = await BootReceiverModule.disable();

      if (success) {
        this.enabled = false;
        Logger.info('Boot receiver disabled successfully');
      } else {
        Logger.error('Failed to disable boot receiver');
      }

      return success;
    } catch (error) {
      Logger.error('Disable boot receiver error', error);
      return false;
    }
  }

  /**
   * Check if boot receiver is enabled
   */
  async isEnabled(): Promise<boolean> {
    try {
      const enabled = await BootReceiverModule.isEnabled();
      this.enabled = enabled;
      return enabled;
    } catch (error) {
      Logger.error('Check boot receiver status error', error);
      return false;
    }
  }

  /**
   * Get status
   */
  getStatus(): {
    enabled: boolean;
  } {
    return {
      enabled: this.enabled,
    };
  }

  /**
   * Cleanup
   */
  async cleanup(): Promise<void> {
    try {
      await this.disable();
      this.eventEmitter.removeAllListeners();
      Logger.info('Boot receiver cleaned up');
    } catch (error) {
      Logger.error('Cleanup error', error);
    }
  }
}

export default BootReceiver;
