// background.js - DuoFocusBuddy Chrome Extension Service Worker
// (Compiled from background.ts)

let ws = null;
let reconnectInterval = 3000;
let isConnecting = false;

function connectWebSocket() {
  if (isConnecting || (ws && ws.readyState === 1 /* OPEN */)) return;
  isConnecting = true;

  console.log('DuoFocusBuddy: Connecting to WebSocket server...');
  ws = new WebSocket('ws://localhost:3001');

  ws.onopen = () => {
    console.log('DuoFocusBuddy: Connected to WebSocket server');
    isConnecting = false;
    sendCurrentTab();
  };

  ws.onclose = () => {
    console.log('DuoFocusBuddy: Disconnected. Reconnecting in 3s...');
    ws = null;
    isConnecting = false;
    setTimeout(connectWebSocket, reconnectInterval);
  };

  ws.onerror = (err) => {
    console.error('DuoFocusBuddy: WebSocket error:', err);
    isConnecting = false;
  };
}

// Send active tab URL to WebSocket server
function sendCurrentTab() {
  if (!ws || ws.readyState !== 1 /* OPEN */) return;

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs && tabs[0] && tabs[0].url) {
      const url = tabs[0].url;
      // Skip internal pages
      if (
        url.startsWith('chrome://') || 
        url.startsWith('chrome-extension://') || 
        url.startsWith('edge://') || 
        url.startsWith('about:')
      ) {
        return;
      }
      
      const payload = JSON.stringify({ type: 'TAB_CHANGED', url });
      
      try {
        ws.send(payload);
        console.log('DuoFocusBuddy: Sent active URL:', url);
      } catch (e) {
        console.error('DuoFocusBuddy: Failed to send socket message:', e);
      }
    }
  });
}

// Listen for tab activation (switching between tabs)
chrome.tabs.onActivated.addListener(() => {
  sendCurrentTab();
});

// Listen for tab URL updates (navigating within a tab)
chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.url) {
    sendCurrentTab();
  }
});

// Handle messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_CONNECTION_STATUS') {
    sendResponse({ connected: ws !== null && ws.readyState === 1 /* OPEN */ });
  }
  return true;
});

// Start connection on load
connectWebSocket();
console.log('DuoFocusBuddy: Background service worker loaded.');
