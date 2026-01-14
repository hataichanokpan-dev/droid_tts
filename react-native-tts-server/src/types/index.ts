/**
 * TTS Configuration Interface
 */
export interface TTSConfig {
  language: string;
  rate: number;
  pitch: number;
  volume: number;
}

/**
 * HTTP Request Interface
 */
export interface HttpRequest {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  headers?: Record<string, string>;
  body?: any;
}

/**
 * HTTP Response Interface
 */
export interface HttpResponse {
  statusCode: number;
  headers: Record<string, string>;
  body?: any;
}

/**
 * TTS Request Body Interface
 */
export interface TTSRequestBody {
  text: string;
  language?: string;
  rate?: number;
  pitch?: number;
  volume?: number;
}

/**
 * Service Status Interface
 */
export interface ServiceStatus {
  isRunning: boolean;
  port: number;
  uptime: number;
  requestCount: number;
}

/**
 * App State Interface
 */
export interface AppState {
  serverStatus: ServiceStatus;
  ttsStatus: {
    initialized: boolean;
    speaking: boolean;
    language: string;
  };
  config: {
    serverPort: number;
    tts: TTSConfig;
  };
  logs: LogEntry[];
}

/**
 * Log Entry Interface
 */
export interface LogEntry {
  id: string;
  timestamp: number;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  data?: any;
}

/**
 * Native Module Interface
 */
export interface NativeTTSModule {
  initialize(): Promise<boolean>;
  speak(text: string, language?: string): Promise<void>;
  stop(): Promise<void>;
  isSpeaking(): Promise<boolean>;
  setLanguage(language: string): Promise<boolean>;
  setRate(rate: number): Promise<void>;
  setPitch(pitch: number): Promise<void>;
  setVolume(volume: number): Promise<void>;
  getLanguages(): Promise<string[]>;
}

export interface NativeHttpServerModule {
  start(port: number): Promise<boolean>;
  stop(): Promise<boolean>;
  isRunning(): Promise<boolean>;
  getPort(): Promise<number>;
  setRequestHandler(handler: (request: HttpRequest) => HttpResponse): void;
}

export interface NativeForegroundServiceModule {
  start(title: string, description: string): Promise<boolean>;
  stop(): Promise<boolean>;
  isRunning(): Promise<boolean>;
  updateNotification(title: string, description: string): Promise<boolean>;
}

export interface NativeBootReceiverModule {
  enable(): Promise<boolean>;
  disable(): Promise<boolean>;
  isEnabled(): Promise<boolean>;
}
