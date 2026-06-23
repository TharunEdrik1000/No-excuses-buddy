// popup.js - DuoFocusBuddy Chrome Extension Popup
// (Compiled from popup.ts)

document.addEventListener('DOMContentLoaded', () => {
  const badge = document.getElementById('status-badge');
  const text = document.getElementById('status-text');

  function updateStatus() {
    chrome.runtime.sendMessage({ type: 'GET_CONNECTION_STATUS' }, (response) => {
      if (chrome.runtime.lastError) {
        console.log('Background script not responsive yet.');
        return;
      }
      
      if (response && response.connected) {
        if (badge && text) {
          badge.classList.add('connected');
          text.textContent = 'Active & Connected';
        }
      } else {
        if (badge && text) {
          badge.classList.remove('connected');
          text.textContent = 'Disconnected';
        }
      }
    });
  }

  updateStatus();
  const interval = setInterval(updateStatus, 1000);

  window.addEventListener('unload', () => {
    clearInterval(interval);
  });
});
