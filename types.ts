export enum ConnectionStatus {
  DISCONNECTED = 'DISCONNECTED',
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  ERROR = 'ERROR'
}

export interface ServerProfile {
  id: string;
  name: string;
  host: string;
  port: string;
  username?: string;
  password?: string;
  payload: string;
  sni?: string; // Server Name Indication for SSL
}

export interface LogEntry {
  id: string;
  timestamp: number;
  type: 'info' | 'error' | 'rx' | 'tx';
  message: string;
}

export interface BrowserTab {
  id: string;
  url: string;
  content: string;
}