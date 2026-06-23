export interface FocusSession {
  id?: string;
  startTime?: number;
  durationMinutes: number;
  timeRemainingSeconds: number;
  isRunning: boolean;
  isPaused: boolean;
  allowedWebsites: string[];
  currentTabUrl: string;
  isOnTrack: boolean;
  distractionCount: number;
}

export interface UserStats {
  xp: number;
  level: number;
  streak: number;
  lastSessionTime?: number;
  totalFocusSessions: number;
  totalFocusMinutes: number;
  totalDistractionsCount: number;
}

export interface WebsitePreset {
  id: string;
  name: string;
  urls: string[];
}

export interface AppConfig {
  allowedWebsites: string[];
  sessionDuration: number; // default focus duration in minutes
  presets: WebsitePreset[];
  stats: UserStats;
}

export type WSMessageType = 
  | 'TAB_CHANGED' 
  | 'GET_STATUS' 
  | 'STATUS_UPDATE' 
  | 'SET_ALLOWED_WEBSITES'
  | 'SESSION_START'
  | 'SESSION_STOP'
  | 'SESSION_PAUSE'
  | 'SESSION_RESUME'
  | 'HEARTBEAT';

export interface WSMessage {
  type: WSMessageType;
  url?: string;
  allowedWebsites?: string[];
  durationMinutes?: number;
  status?: {
    isRunning: boolean;
    timeRemainingSeconds: number;
    isOnTrack: boolean;
    currentTabUrl: string;
  };
}
