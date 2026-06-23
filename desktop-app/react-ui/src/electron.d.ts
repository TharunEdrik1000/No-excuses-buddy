import type { FocusSession, UserStats, WebsitePreset } from '../../../shared/types';

interface ElectronAPI {
  startSession: (durationMinutes: number, allowedWebsites: string[]) => void;
  stopSession: () => void;
  pauseSession: () => void;
  resumeSession: () => void;
  updateAllowedWebsites: (allowedWebsites: string[]) => void;
  onStatusUpdate: (callback: (status: {
    session: FocusSession;
    stats: UserStats;
    currentTabUrl: string;
    speechText?: string;
  }) => void) => () => void;
  getPresets: () => Promise<WebsitePreset[]>;
  savePreset: (preset: WebsitePreset) => Promise<WebsitePreset[]>;
  deletePreset: (presetId: string) => Promise<WebsitePreset[]>;
  getStats: () => Promise<UserStats>;
  resetStats: () => Promise<UserStats>;
  minimizeApp: () => void;
  closeApp: () => void;
  triggerTestScold: (url: string) => void;
  triggerTestPraise: () => void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
