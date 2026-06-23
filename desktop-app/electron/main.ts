import { app, BrowserWindow, ipcMain, screen } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import DuoFocusWSServer from '../../backend/websocket-server/server';
import GeminiAIService from '../../backend/ai/gemini';
import NotificationHelper from '../notifications/notification-helper';
import { FocusSession, UserStats, WebsitePreset, AppConfig } from '../../shared/types';

// App Window reference
let mainWindow: BrowserWindow | null = null;

// Services
let wsServer: DuoFocusWSServer | null = null;
let aiService: GeminiAIService | null = null;

// Configuration and State paths
const CONFIG_FILE = path.join(app.getPath('userData'), 'duofocus_userdata.json');

// Default Stats & Presets
const DEFAULT_CONFIG: AppConfig = {
  allowedWebsites: ['google.com', 'github.com', 'stackoverflow.com', 'wikipedia.org'],
  sessionDuration: 25,
  presets: [
    { id: '1', name: 'Coding', urls: ['github.com', 'stackoverflow.com', 'google.com', 'local-dev'] },
    { id: '2', name: 'Research', urls: ['wikipedia.org', 'scholar.google.com', 'medium.com'] }
  ],
  stats: {
    xp: 0,
    level: 1,
    streak: 0,
    totalFocusSessions: 0,
    totalFocusMinutes: 0,
    totalDistractionsCount: 0
  }
};

let currentConfig: AppConfig = { ...DEFAULT_CONFIG };

// Session State
let activeSession: FocusSession = {
  durationMinutes: 25,
  timeRemainingSeconds: 25 * 60,
  isRunning: false,
  isPaused: false,
  allowedWebsites: [],
  currentTabUrl: '',
  isOnTrack: true,
  distractionCount: 0
};

// Timers and Loops
let timerInterval: NodeJS.Timeout | null = null;
let scoldLoopInterval: NodeJS.Timeout | null = null;
let lastActiveUrl = '';
let lastSpeechText = 'Hello! Ready to stay focused today? 🦉';

// Load User Data
function loadUserData() {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const data = fs.readFileSync(CONFIG_FILE, 'utf-8');
      const loaded = JSON.parse(data);
      currentConfig = {
        ...DEFAULT_CONFIG,
        ...loaded,
        stats: { ...DEFAULT_CONFIG.stats, ...loaded.stats }
      };
      console.log('DuoFocusBuddy: User data loaded successfully');
    } else {
      saveUserData();
    }
  } catch (e) {
    console.error('DuoFocusBuddy: Failed to load user data, using defaults:', e);
  }
}

// Save User Data
function saveUserData() {
  try {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(currentConfig, null, 2), 'utf-8');
  } catch (e) {
    console.error('DuoFocusBuddy: Failed to save user data:', e);
  }
}

// Shakes the Electron Window
function shakeWindow() {
  if (!mainWindow) return;
  const bounds = mainWindow.getBounds();
  const duration = 600; // ms
  const magnitude = 10; // pixels
  const startTime = Date.now();

  const shakeInterval = setInterval(() => {
    const elapsed = Date.now() - startTime;
    if (elapsed >= duration) {
      mainWindow?.setBounds({
        x: bounds.x,
        y: bounds.y,
        width: bounds.width,
        height: bounds.height
      });
      clearInterval(shakeInterval);
      return;
    }

    const dx = Math.round((Math.random() - 0.5) * 2 * magnitude);
    const dy = Math.round((Math.random() - 0.5) * 2 * magnitude);
    mainWindow?.setBounds({
      x: bounds.x + dx,
      y: bounds.y + dy,
      width: bounds.width,
      height: bounds.height
    });
  }, 30);
}

// Flash Taskbar and Pop App Window to Top
function focusAndAlertUser() {
  if (!mainWindow) return;
  
  // Flash taskbar icon
  mainWindow.flashFrame(true);
  
  // Pop to top / focus
  mainWindow.show();
  mainWindow.focus();
  mainWindow.setAlwaysOnTop(true, 'screen-saver');
  
  // Disable always on top after a short delay so user can interact/close tabs
  setTimeout(() => {
    mainWindow?.setAlwaysOnTop(false);
  }, 1500);

  shakeWindow();
}

// Check if a URL matches the allowed list
function isUrlAllowed(urlStr: string, allowedList: string[]): boolean {
  if (!urlStr || urlStr.trim() === '') return true; // Empty URL (new tabs, settings) are allowed
  if (urlStr.startsWith('chrome://') || urlStr.startsWith('edge://') || urlStr.startsWith('about:')) return true;

  try {
    const parsed = new URL(urlStr);
    const hostname = parsed.hostname.toLowerCase();
    
    return allowedList.some(allowed => {
      const cleanAllowed = allowed.trim().toLowerCase();
      if (!cleanAllowed) return false;
      
      // Match exact domain or subdomains
      return hostname === cleanAllowed || hostname.endsWith('.' + cleanAllowed);
    });
  } catch (e) {
    // If not a parseable URL, check simple substring match
    const cleanUrl = urlStr.toLowerCase();
    return allowedList.some(allowed => cleanUrl.includes(allowed.toLowerCase()));
  }
}

// Send updated status to the React frontend
function sendStatusToUI() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('session:status-update', {
      session: activeSession,
      stats: currentConfig.stats,
      currentTabUrl: activeSession.currentTabUrl,
      speechText: lastSpeechText
    });
  }
  
  // Also broadcast status to Chrome extension if connected
  wsServer?.broadcast({
    type: 'STATUS_UPDATE',
    status: {
      isRunning: activeSession.isRunning,
      timeRemainingSeconds: activeSession.timeRemainingSeconds,
      isOnTrack: activeSession.isOnTrack,
      currentTabUrl: activeSession.currentTabUrl
    }
  });
}

// Start Scolding Loop (repeats scolding every 7 seconds)
function startScoldingLoop(domain: string) {
  if (scoldLoopInterval) return;
  
  console.log(`DuoFocusBuddy: Starting scolding loop for URL...`);
  
  scoldLoopInterval = setInterval(async () => {
    if (!activeSession.isRunning || activeSession.isPaused || activeSession.isOnTrack) {
      stopScoldingLoop();
      return;
    }

    try {
      const scolding = await aiService!.getScoldingMessage(activeSession.currentTabUrl);
      NotificationHelper.showNotification('FOCUS SCOLDING! 🦉', scolding);
      focusAndAlertUser();
    } catch (e) {
      console.error('Failed in scolding interval:', e);
    }
  }, 7000);
}

// Stop Scolding Loop
function stopScoldingLoop() {
  if (scoldLoopInterval) {
    clearInterval(scoldLoopInterval);
    scoldLoopInterval = null;
    console.log('DuoFocusBuddy: Scolding loop stopped.');
  }
}

// URL state handling
async function handleUrlChanged(url: string) {
  activeSession.currentTabUrl = url;
  
  if (!activeSession.isRunning || activeSession.isPaused) {
    sendStatusToUI();
    return;
  }

  const allowed = isUrlAllowed(url, activeSession.allowedWebsites);
  const wasOnTrack = activeSession.isOnTrack;

  if (allowed) {
    activeSession.isOnTrack = true;
    stopScoldingLoop();

    if (!wasOnTrack) {
      // Returned to work! Praise the user
      const praise = await aiService!.getPraiseMessage();
      lastSpeechText = praise;
      NotificationHelper.showNotification('GOOD JOB! 🦉', praise);
      
      // Award minor XP (2 XP for returning on track)
      currentConfig.stats.xp += 2;
      checkLevelUp();
      saveUserData();
    }
  } else {
    activeSession.isOnTrack = false;
    
    // Only trigger notifications if the user actually transitioned to a new distracting domain
    const oldDomain = lastActiveUrl ? new URL(lastActiveUrl).hostname : '';
    const newDomain = new URL(url).hostname;
    
    if (wasOnTrack || oldDomain !== newDomain) {
      activeSession.distractionCount++;
      currentConfig.stats.totalDistractionsCount++;
      saveUserData();

      // Trigger immediate scolding
      const scolding = await aiService!.getScoldingMessage(url);
      lastSpeechText = scolding;
      NotificationHelper.showNotification('YOU WANDERED OFF! 🦉', scolding);
      focusAndAlertUser();
      
      // Start the repeating loop
      startScoldingLoop(newDomain);
    }
  }

  lastActiveUrl = url;
  sendStatusToUI();
}

// Check for user level-up (every 100 XP is a level)
function checkLevelUp() {
  const xpNeeded = currentConfig.stats.level * 100;
  if (currentConfig.stats.xp >= xpNeeded) {
    currentConfig.stats.xp -= xpNeeded;
    currentConfig.stats.level += 1;
    NotificationHelper.showNotification('LEVEL UP! 🎉', `You reached Level ${currentConfig.stats.level}! Duo-Buddy is proud.`);
  }
}

// Main Window setup
function createWindow() {
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width: screenWidth, height: screenHeight } = primaryDisplay.workAreaSize;

  mainWindow = new BrowserWindow({
    width: 950,
    height: 680,
    x: Math.round((screenWidth - 950) / 2),
    y: Math.round((screenHeight - 680) / 2),
    frame: false, // frameless for custom Kurzgesagt design
    resizable: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    backgroundColor: '#0b0f19',
    show: false
  });

  // Load React UI
  // Dev mode: load Vite dev server
  // Prod mode: load index.html from dist
  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../react-ui/dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// App Lifecycle
app.whenReady().then(() => {
  loadUserData();
  
  // Setup AI service
  aiService = new GeminiAIService();

  // Start WebSocket server on port 3001
  wsServer = new DuoFocusWSServer(3001, (url) => {
    handleUrlChanged(url);
  });
  wsServer.start();

  // Create Window
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  // Stop services
  wsServer?.stop();
  stopScoldingLoop();
  if (timerInterval) clearInterval(timerInterval);
  
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC Handler Registrations

// Start session
ipcMain.on('session:start', (event, { durationMinutes, allowedWebsites }) => {
  stopScoldingLoop();
  if (timerInterval) clearInterval(timerInterval);
  lastSpeechText = 'Focus session active! Stay on task. 🦉';

  activeSession = {
    durationMinutes,
    timeRemainingSeconds: durationMinutes * 60,
    isRunning: true,
    isPaused: false,
    allowedWebsites,
    currentTabUrl: activeSession.currentTabUrl, // preserve current URL
    isOnTrack: isUrlAllowed(activeSession.currentTabUrl, allowedWebsites),
    distractionCount: 0
  };

  lastActiveUrl = activeSession.currentTabUrl;

  // Start ticking
  timerInterval = setInterval(() => {
    if (!activeSession.isRunning || activeSession.isPaused) return;

    if (activeSession.timeRemainingSeconds <= 0) {
      // Focus session complete!
      activeSession.isRunning = false;
      if (timerInterval) clearInterval(timerInterval);
      stopScoldingLoop();

      // Update metrics
      currentConfig.stats.totalFocusSessions += 1;
      currentConfig.stats.totalFocusMinutes += activeSession.durationMinutes;
      
      // Focus session completed gives 50 XP + 5 XP per minute focused
      const xpEarned = 50 + activeSession.durationMinutes * 5;
      currentConfig.stats.xp += xpEarned;
      
      // Update streak
      const today = new Date().toDateString();
      const lastSessionDate = currentConfig.stats.lastSessionTime 
        ? new Date(currentConfig.stats.lastSessionTime).toDateString()
        : '';
        
      if (lastSessionDate !== today) {
        currentConfig.stats.streak += 1;
      }
      currentConfig.stats.lastSessionTime = Date.now();
      
      checkLevelUp();
      saveUserData();

      lastSpeechText = `Outstanding! You focused for ${activeSession.durationMinutes} minutes. Earned +${xpEarned} XP!`;
      NotificationHelper.showNotification(
        'SESSION COMPLETED! 🎓', 
        lastSpeechText
      );
      
      if (mainWindow) {
        mainWindow.flashFrame(true);
        mainWindow.show();
      }
    } else {
      activeSession.timeRemainingSeconds -= 1;
    }

    sendStatusToUI();
  }, 1000);

  sendStatusToUI();
  
  // If starting session off-track, trigger immediate warning
  if (!activeSession.isOnTrack && activeSession.currentTabUrl) {
    handleUrlChanged(activeSession.currentTabUrl);
  } else {
    NotificationHelper.showNotification('FOCUS BEGUN! 🦉', "Stay locked in! Duo-Buddy is watching.");
  }
});

// Stop session
ipcMain.on('session:stop', () => {
  stopScoldingLoop();
  if (timerInterval) clearInterval(timerInterval);
  lastSpeechText = 'Session abandoned. Duo-Buddy is very sad... 😭';
  activeSession.isRunning = false;
  activeSession.isPaused = false;
  activeSession.timeRemainingSeconds = activeSession.durationMinutes * 60;
  sendStatusToUI();
  
  NotificationHelper.showNotification('SESSION ABANDONED 🦉', "You quit early. Duo-Buddy is looking at you with sad eyes.");
});

// Pause session
ipcMain.on('session:pause', () => {
  activeSession.isPaused = true;
  stopScoldingLoop();
  sendStatusToUI();
});

// Resume session
ipcMain.on('session:resume', () => {
  activeSession.isPaused = false;
  sendStatusToUI();
  
  // Re-check URL on resume
  if (activeSession.currentTabUrl) {
    handleUrlChanged(activeSession.currentTabUrl);
  }
});

// Update Whitelist
ipcMain.on('session:update-whitelist', (event, whitelist) => {
  activeSession.allowedWebsites = whitelist;
  currentConfig.allowedWebsites = whitelist;
  saveUserData();
  
  // Recheck current URL
  if (activeSession.isRunning && !activeSession.isPaused && activeSession.currentTabUrl) {
    handleUrlChanged(activeSession.currentTabUrl);
  } else {
    sendStatusToUI();
  }
});

// Preset handlers
ipcMain.handle('presets:get', () => {
  return currentConfig.presets;
});

ipcMain.handle('presets:save', (event, preset: WebsitePreset) => {
  const existingIndex = currentConfig.presets.findIndex(p => p.id === preset.id);
  if (existingIndex > -1) {
    currentConfig.presets[existingIndex] = preset;
  } else {
    currentConfig.presets.push(preset);
  }
  saveUserData();
  return currentConfig.presets;
});

ipcMain.handle('presets:delete', (event, presetId: string) => {
  currentConfig.presets = currentConfig.presets.filter(p => p.id !== presetId);
  saveUserData();
  return currentConfig.presets;
});

// Stats handlers
ipcMain.handle('stats:get', () => {
  return currentConfig.stats;
});

ipcMain.handle('stats:reset', () => {
  currentConfig.stats = { ...DEFAULT_CONFIG.stats };
  saveUserData();
  sendStatusToUI();
  return currentConfig.stats;
});

// Window controls
ipcMain.on('window:minimize', () => {
  mainWindow?.minimize();
});

ipcMain.on('window:close', () => {
  mainWindow?.close();
});

// Manual Test hooks from frontend
ipcMain.on('test:scold', async (event, url) => {
  const scolding = await aiService!.getScoldingMessage(url || 'youtube.com');
  NotificationHelper.showNotification('TEST SCOLD 🦉', scolding);
  focusAndAlertUser();
});

ipcMain.on('test:praise', async () => {
  const praise = await aiService!.getPraiseMessage();
  NotificationHelper.showNotification('TEST PRAISE 🦉', praise);
});
