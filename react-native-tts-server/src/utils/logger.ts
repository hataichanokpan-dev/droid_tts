/**
 * Logger Utility
 * Provides structured logging for the TTS Server application
 */

import { LogEntry } from '../types';

export class Logger {
  private static logs: LogEntry[] = [];
  private static maxLogs = 100;
  private static listeners: Array<(logs: LogEntry[]) => void> = [];

  /**
   * Add a log entry
   */
  private static addLog(level: LogEntry['level'], message: string, data?: any): void {
    const logEntry: LogEntry = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      level,
      message,
      data,
    };

    this.logs.push(logEntry);

    // Keep only the last maxLogs entries
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }

    // Notify listeners
    this.listeners.forEach(listener => listener([...this.logs]));

    // Console output for debugging
    const consoleMessage = `[${level.toUpperCase()}] ${message}`;
    switch (level) {
      case 'error':
        console.error(consoleMessage, data || '');
        break;
      case 'warn':
        console.warn(consoleMessage, data || '');
        break;
      case 'info':
        console.info(consoleMessage, data || '');
        break;
      case 'debug':
        console.debug(consoleMessage, data || '');
        break;
    }
  }

  /**
   * Log info message
   */
  static info(message: string, data?: any): void {
    this.addLog('info', message, data);
  }

  /**
   * Log warning message
   */
  static warn(message: string, data?: any): void {
    this.addLog('warn', message, data);
  }

  /**
   * Log error message
   */
  static error(message: string, data?: any): void {
    this.addLog('error', message, data);
  }

  /**
   * Log debug message
   */
  static debug(message: string, data?: any): void {
    this.addLog('debug', message, data);
  }

  /**
   * Get all logs
   */
  static getLogs(): LogEntry[] {
    return [...this.logs];
  }

  /**
   * Clear all logs
   */
  static clearLogs(): void {
    this.logs = [];
    this.listeners.forEach(listener => listener([]));
  }

  /**
   * Subscribe to log changes
   */
  static subscribe(listener: (logs: LogEntry[]) => void): () => void {
    this.listeners.push(listener);
    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  /**
   * Format log entry for display
   */
  static formatLogEntry(entry: LogEntry): string {
    const date = new Date(entry.timestamp);
    const timeStr = date.toLocaleTimeString();
    return `[${timeStr}] [${entry.level.toUpperCase()}] ${entry.message}`;
  }
}

export default Logger;
