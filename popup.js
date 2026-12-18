document.addEventListener('DOMContentLoaded', () => {
  const speedInput =
    document.getElementById('typingSpeed') ||
    document.getElementById('speedInput');
  const delayInput =
    document.getElementById('startDelay') ||
    document.getElementById('delayInput');
  const modeSelect =
    document.getElementById('popupTypingMode') ||
    document.getElementById('typingMode');
  const statusEl =
    document.getElementById('popupStatus') ||
    
    document.getElementById('status');

  const DEFAULTS = {
    typingSpeed: 40,
    startDelay: 5,
    typingMode: 'word'
  };

  function setStatus(msg) {
    if (statusEl) {
      statusEl.textContent = msg;
    }
  }

  function clampSpeed(val) {
    const num = parseInt(val, 10);
    return Number.isNaN(num) ? DEFAULTS.typingSpeed : Math.min(300, Math.max(10, num));
  }

  function clampDelay(val) {
    const num = parseInt(val, 10);
    return Number.isNaN(num) ? DEFAULTS.startDelay : Math.min(60, Math.max(0, num));
  }

  function normalizeMode(val) {
    return val === 'letter' ? 'letter' : 'word';
  }

  function saveSettings() {
    const data = {
      typingSpeed: speedInput ? clampSpeed(speedInput.value) : DEFAULTS.typingSpeed,
      startDelay: delayInput ? clampDelay(delayInput.value) : DEFAULTS.startDelay,
      typingMode: modeSelect ? normalizeMode(modeSelect.value) : DEFAULTS.typingMode
    };

    if (speedInput) speedInput.value = String(data.typingSpeed);
    if (delayInput) delayInput.value = String(data.startDelay);
    if (modeSelect) modeSelect.value = data.typingMode;

    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
      chrome.storage.sync.set(data, () => {
        if (!chrome.runtime?.lastError) {
          setStatus('Saved');
        }
      });
    }
  }

  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
    chrome.storage.sync.get(['typingSpeed', 'startDelay', 'typingMode'], (res) => {
      if (chrome.runtime?.lastError) return;
      if (speedInput && res?.typingSpeed !== undefined) {
        speedInput.value = String(clampSpeed(res.typingSpeed));
      }
      if (delayInput && res?.startDelay !== undefined) {
        delayInput.value = String(clampDelay(res.startDelay));
      }
      if (modeSelect && res?.typingMode) {
        modeSelect.value = normalizeMode(res.typingMode);
      }
    });
  }

  if (speedInput) speedInput.addEventListener('change', saveSettings);
  if (delayInput) delayInput.addEventListener('change', saveSettings);
  if (modeSelect) modeSelect.addEventListener('change', saveSettings);
});