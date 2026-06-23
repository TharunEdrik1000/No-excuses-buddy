import { contextBridge, ipcRenderer } from 'electron';
import { FocusSession, UserStats, WebsitePreset } from '../../shared/types';

contextBridge.exposeInMainWorld('electronAPI', {
  // Session Controls
  startSession: (durationMinutes: number, allowedWebsites: string[]) => 
    ipcRenderer.send('session:start', { durationMinutes, allowedWebsites }),
  
  stopSession: () => 
    ipcRenderer.send('session:stop'),
  
  pauseSession: () => 
    ipcRenderer.send('session:pause'),
  
  resumeSession: () => 
    ipcRenderer.send('session:resume'),
    
  updateAllowedWebsites: (allowedWebsites: string[]) =>
    ipcRenderer.send('session:update-whitelist', allowedWebsites),

  // Get status
  onStatusUpdate: (callback: (status: {
    session: FocusSession;
    stats: UserStats;
    currentTabUrl: string;
  }) => void) => {
    const subscription = (_event: any, value: any) => callback(value);
    ipcRenderer.on('session:status-update', subscription);
    return () => {
      ipcRenderer.removeListener('session:status-update', subscription);
    };
  },

  // Presets and Stats
  getPresets: () => ipcRenderer.invoke('presets:get'),
  savePreset: (preset: WebsitePreset) => ipcRenderer.invoke('presets:save', preset),
  deletePreset: (presetId: string) => ipcRenderer.invoke('presets:delete', presetId),
  getStats: () => ipcRenderer.invoke('stats:get'),
  resetStats: () => ipcRenderer.invoke('stats:reset'),

  // Window Controls
  minimizeApp: () => ipcRenderer.send('window:minimize'),
  closeApp: () => ipcRenderer.send('window:close'),
  
  // Custom scolding trigger for frontend testing
  triggerTestScold: (url: string) => ipcRenderer.send('test:scold', url),
  triggerTestPraise: () => ipcRenderer.send('test:praise')
});
