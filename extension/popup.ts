// popup.ts
document.addEventListener('DOMContentLoaded', () => {
  const badge = document.getElementById('status-badge');
  const dot = document.getElementById('status-dot');
  const text = document.getElementById('status-text');

  function updateStatus() {
    chrome.runtime.sendMessage({ type: 'GET_CONNECTION_STATUS' }, (response) => {
      // Check if response exists and is connected
      if (chrome.runtime.lastError) {
        console.log('Background script not responsive yet.');
        return;
      }
      
      if (response && response.connected) {
        if (badge && dot && text) {
          badge.classList.add('connected');
          text.textContent = 'Active & Connected';
        }
      } else {
        if (badge && dot && text) {
          badge.classList.remove('connected');
          text.textContent = 'Disconnected';
        }
      }
    });
  }

  // Poll for connection status updates while popup is open
  updateStatus();
  const interval = setInterval(updateStatus, 1000);

  window.addEventListener('unload', () => {
    clearInterval(interval);
  });
});
