(function () {
  if (document.getElementById('decodetech-pilot-widget')) return;

  const config = typeof getActiveAIConfig === 'function'
    ? getActiveAIConfig()
    : { name: 'AI', input: 'textarea, div[contenteditable="true"]' };

  let state = {
    isTyping: false,
    isPaused: false,
    timer: null,
    countdownTimer: null,
    chunks: [],
    currentIndex: 0,
    speedWpm: 40,
    startDelay: 5,
    typingMode: 'word', // 'word' or 'letter'
    isMinimized: true
  };

  const widget = document.createElement('div');
  widget.id = 'decodetech-pilot-widget';
  widget.innerHTML = `
    <div class="dt-header">
      <div class="dt-brand">
        <span class="dt-brand-dot"></span>
        <span>DecodeTech PromptPilot</span>
      </div>
      <div class="dt-header-right">
        <span class="dt-badge">${config.name}</span>
        <button id="dt-hide-btn" class="dt-hide-icon" title="Minimize to Launcher">✕</button>
      </div>
    </div>

    <div class="dt-body">
      <div class="dt-settings-grid">
        <div class="dt-field">
          <label for="dt-speed-input">Speed (WPM)</label>
          <input id="dt-speed-input" class="dt-input" type="number" min="10" max="300" step="5" value="40" />
        </div>

        <div class="dt-field">
          <label for="dt-delay-input">Delay (sec)</label>
          <input id="dt-delay-input" class="dt-input" type="number" min="0" max="60" step="1" value="5" />
        </div>

        <div class="dt-field dt-field-full">
          <label for="dt-typing-mode">Typing Mode</label>
          <select id="dt-typing-mode" class="dt-select">
            <option value="word">Word by Word</option>
            <option value="letter">Letter by Letter</option>
          </select>
        </div>
      </div>

      <textarea id="dt-prompt-input" class="dt-textarea" placeholder="Paste your master prompt here..."></textarea>

      <div class="dt-controls">
        <button id="dt-start" class="dt-btn dt-btn-primary">Start</button>
        <button id="dt-pause" class="dt-btn dt-btn-warning" disabled>Pause</button>
        <button id="dt-resume" class="dt-btn dt-btn-secondary" disabled>Resume</button>
        <button id="dt-stop" class="dt-btn dt-btn-danger" disabled>Stop</button>
      </div>

      <div class="dt-progress-container">
        <div id="dt-progress" class="dt-progress-bar"></div>
      </div>

      <div class="dt-status-bar">
        <span id="dt-status-text">Ready</span>
        <span id="dt-target-info">${config.name} Detected</span>
      </div>
    </div>
  `;

  document.body.appendChild(widget);

  const launcher = document.createElement('div');
  launcher.id = 'decodetech-pilot-launcher';
  launcher.innerHTML = `🚀 PromptPilot`;
  launcher.style.display = 'none';
  document.body.appendChild(launcher);

  const promptInput = document.getElementById('dt-prompt-input');
  const speedInput = document.getElementById('dt-speed-input');
  const delayInput = document.getElementById('dt-delay-input');
  const modeSelect = document.getElementById('dt-typing-mode');
  const btnStart = document.getElementById('dt-start');
  const btnPause = document.getElementById('dt-pause');
  const btnResume = document.getElementById('dt-resume');
  const btnStop = document.getElementById('dt-stop');
  const statusText = document.getElementById('dt-status-text');
  const progressBar = document.getElementById('dt-progress');
  const hideBtn = document.getElementById('dt-hide-btn');

  function syncInputsToState() {
    const parsedSpeed = parseInt(speedInput.value, 10);
    const parsedDelay = parseInt(delayInput.value, 10);

    state.speedWpm = Number.isNaN(parsedSpeed) ? 40 : Math.min(300, Math.max(10, parsedSpeed));
    state.startDelay = Number.isNaN(parsedDelay) ? 5 : Math.min(60, Math.max(0, parsedDelay));
    state.typingMode = modeSelect.value === 'letter' ? 'letter' : 'word';

    speedInput.value = String(state.speedWpm);
    delayInput.value = String(state.startDelay);
  }

  function saveSettingsToStorage() {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
      chrome.storage.sync.set({
        typingSpeed: state.speedWpm,
        startDelay: state.startDelay,
        typingMode: state.typingMode
      });
    }
  }

  function setMinimized(minimized, persist = true) {
    state.isMinimized = Boolean(minimized);
    if (state.isMinimized) {
      widget.style.display = 'none';
      launcher.style.display = 'flex';
    } else {
      widget.style.display = 'block';
      launcher.style.display = 'none';
    }
    if (persist) {
      try {
        sessionStorage.setItem('dt_pilot_minimized', String(state.isMinimized));
      } catch (e) {}
    }
  }

  let initialMinimized = true;
  try {
    const savedMin = sessionStorage.getItem('dt_pilot_minimized');
    if (savedMin !== null) {
      initialMinimized = savedMin === 'true';
    }
  } catch (e) {}
  setMinimized(initialMinimized, false);

  hideBtn.addEventListener('click', () => {
    setMinimized(true, true);
  });

  launcher.addEventListener('click', () => {
    setMinimized(false, true);
  });

  speedInput.addEventListener('change', () => {
    syncInputsToState();
    saveSettingsToStorage();
  });

  delayInput.addEventListener('change', () => {
    syncInputsToState();
    saveSettingsToStorage();
  });

  modeSelect.addEventListener('change', () => {
    syncInputsToState();
    saveSettingsToStorage();
  });

  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
    chrome.storage.sync.get(['typingSpeed', 'startDelay', 'typingMode'], (res) => {
      if (res.typingSpeed !== undefined) {
        state.speedWpm = parseInt(res.typingSpeed, 10) || 40;
        speedInput.value = String(state.speedWpm);
      }
      if (res.startDelay !== undefined) {
        state.startDelay = parseInt(res.startDelay, 10) || 0;
        delayInput.value = String(state.startDelay);
      }
      if (res.typingMode === 'letter' || res.typingMode === 'word') {
        state.typingMode = res.typingMode;
        modeSelect.value = res.typingMode;
      }
    });

    chrome.storage.onChanged.addListener((changes, namespace) => {
      if (namespace === 'sync') {
        if (changes.typingSpeed && changes.typingSpeed.newValue !== undefined) {
          state.speedWpm = parseInt(changes.typingSpeed.newValue, 10) || 40;
          speedInput.value = String(state.speedWpm);
        }
        if (changes.startDelay && changes.startDelay.newValue !== undefined) {
          state.startDelay = parseInt(changes.startDelay.newValue, 10) || 0;
          delayInput.value = String(state.startDelay);
        }
        if (changes.typingMode && (changes.typingMode.newValue === 'letter' || changes.typingMode.newValue === 'word')) {
          state.typingMode = changes.typingMode.newValue;
          modeSelect.value = changes.typingMode.newValue;
        }
      }
    });
  }

  function getTargetInputField() {
    if (config && config.input) {
      const el = document.querySelector(config.input);
      if (el) return el;
    }
    return document.querySelector('textarea, div[contenteditable="true"]');
  }

  function simulateTypingIntoElement(element, text) {
    element.focus();

    const scrollToBottom = (el) => {
      let parent = el.parentElement;
      while (parent && parent !== document.body) {
        const style = window.getComputedStyle(parent);
        if (
          style.overflowY === 'auto' ||
          style.overflowY === 'scroll' ||
          style.overflow === 'auto'
        ) {
          parent.scrollTop = parent.scrollHeight;
          break;
        }
        parent = parent.parentElement;
      }
      el.scrollTop = el.scrollHeight;
    };

    if (element.tagName === 'TEXTAREA' || element.tagName === 'INPUT') {
      const existing = element.value;
      const valueSetter = Object.getOwnPropertyDescriptor(element, 'value')?.set;
      const prototype = Object.getPrototypeOf(element);
      const prototypeValueSetter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set;

      const newVal = existing + text;
      if (prototypeValueSetter && valueSetter !== prototypeValueSetter) {
        prototypeValueSetter.call(element, newVal);
      } else if (valueSetter) {
        valueSetter.call(element, newVal);
      } else {
        element.value = newVal;
      }

      element.selectionStart = element.selectionEnd = element.value.length;
      scrollToBottom(element);

      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('change', { bubbles: true }));
    } else if (element.isContentEditable) {
      const existing = element.innerText || element.textContent || '';
      const newVal = existing + text;
      element.textContent = newVal;

      const range = document.createRange();
      const sel = window.getSelection();
      range.selectNodeContents(element);
      range.collapse(false);
      sel.removeAllRanges();
      sel.addRange(range);

      scrollToBottom(element);

      element.dispatchEvent(new InputEvent('input', {
        bubbles: true,
        cancelable: true,
        inputType: 'insertText',
        data: text
      }));
    }
  }

  btnStart.addEventListener('click', () => {
    const text = promptInput.value.trim();
    if (!text) {
      statusText.innerText = 'Error: Prompt is empty!';
      return;
    }

    const targetEl = getTargetInputField();
    if (!targetEl) {
      statusText.innerText = 'Error: Target input box not found!';
      return;
    }

    syncInputsToState();
    saveSettingsToStorage();

    if (targetEl.isContentEditable) {
      targetEl.textContent = '';
    } else {
      targetEl.value = '';
    }

    state.chunks = state.typingMode === 'letter'
      ? Array.from(text)
      : text.split(/(\s+)/);
    state.currentIndex = 0;
    state.isTyping = true;
    state.isPaused = false;

    btnStart.disabled = true;
    btnPause.disabled = false;
    btnStop.disabled = false;

    let countdown = state.startDelay;
    if (countdown > 0) {
      statusText.innerText = `Starting in ${countdown}s...`;
      state.countdownTimer = setInterval(() => {
        countdown--;
        if (countdown > 0) {
          statusText.innerText = `Starting in ${countdown}s...`;
        } else {
          clearInterval(state.countdownTimer);
          statusText.innerText = 'Automating typing...';
          const currentTarget = getTargetInputField() || targetEl;
          currentTarget.focus();
          executeTypingLoop(currentTarget);
        }
      }, 1000);
    } else {
      statusText.innerText = 'Automating typing...';
      targetEl.focus();
      executeTypingLoop(targetEl);
    }
  });

  function executeTypingLoop(targetEl) {
    if (!state.isTyping || state.isPaused) return;

    const activeEl = getTargetInputField() || targetEl;

    if (state.currentIndex >= state.chunks.length) {
      statusText.innerText = 'Done! Review & press Enter manually.';
      progressBar.style.width = '100%';
      resetControls();
      return;
    }

    const currentChunk = state.chunks[state.currentIndex];
    simulateTypingIntoElement(activeEl, currentChunk);

    state.currentIndex++;

    const pct = Math.round((state.currentIndex / state.chunks.length) * 100);
    progressBar.style.width = `${pct}%`;

    const speedFactor = state.typingMode === 'letter'
      ? state.speedWpm * 4.5
      : state.speedWpm * 1.2;
    const baseDelayMs = (60 / Math.max(15, speedFactor)) * 1000;
    const jitter = Math.floor(Math.random() * 35) - 15;
    const delay = Math.max(25, baseDelayMs + jitter);

    state.timer = setTimeout(() => {
      executeTypingLoop(activeEl);
    }, delay);
  }

  btnPause.addEventListener('click', () => {
    if (!state.isTyping || state.isPaused) return;
    state.isPaused = true;
    clearTimeout(state.timer);
    clearInterval(state.countdownTimer);
    statusText.innerText = 'Paused';
    btnPause.disabled = true;
    btnResume.disabled = false;
  });

  btnResume.addEventListener('click', () => {
    if (!state.isTyping || !state.isPaused) return;
    state.isPaused = false;
    statusText.innerText = 'Resuming...';
    btnPause.disabled = false;
    btnResume.disabled = true;

    const targetEl = getTargetInputField();
    if (targetEl) {
      targetEl.focus();
      executeTypingLoop(targetEl);
    }
  });

  btnStop.addEventListener('click', () => {
    stopAutomation();
    statusText.innerText = 'Stopped by user.';
  });

  function stopAutomation() {
    state.isTyping = false;
    state.isPaused = false;
    clearTimeout(state.timer);
    clearInterval(state.countdownTimer);
    progressBar.style.width = '0%';
    resetControls();
  }

  function resetControls() {
    btnStart.disabled = false;
    btnPause.disabled = true;
    btnResume.disabled = true;
    btnStop.disabled = true;
  }
})();