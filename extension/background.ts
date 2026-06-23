// background.ts
let ws: WebSocket | null = null;
let reconnectInterval = 3000;
let isConnecting = false;

function connectWebSocket() {
  if (isConnecting || (ws && ws.readyState === WebSocket.OPEN)) return;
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
  if (!ws || ws.readyState !== WebSocket.OPEN) return;

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs && tabs[0] && tabs[0].url) {
      const url = tabs[0].url;
      // Skip chrome://, edge://, extensions pages
      if (url.startsWith('chrome://') || url.startsWith('chrome-extension://') || url.startsWith('edge://') || url.startsWith('about:')) {
        return;
      }
      
      const payload = {
        type: 'TAB_CHANGED',
        url: url
      };
      
      try {
        ws.send(JSON.stringify(payload));
        console.log('DuoFocusBuddy: Sent active URL:', url);
      } catch (e) {
        console.error('DuoFocusBuddy: Failed to send socket message:', e);
      }
    }
  });
}

// Listen for tab activation (switching tabs)
chrome.tabs.onActivated.addListener(() => {
  sendCurrentTab();
});

// Listen for tab updates (navigating to another page in same tab)
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.url) {
    sendCurrentTab();
  }
});

// Start connection on load
connectWebSocket();

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_CONNECTION_STATUS') {
    sendResponse({ connected: ws !== null && ws.readyState === WebSocket.OPEN });
  }
  return true;
});

console.log('DuoFocusBuddy: Background script loaded.');
