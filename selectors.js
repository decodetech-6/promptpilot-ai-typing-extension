const AI_SELECTORS = {
  'chatgpt.com': { name: 'ChatGPT', input: '#prompt-textarea', type: 'contenteditable' },
  'chat.openai.com': { name: 'ChatGPT', input: '#prompt-textarea', type: 'contenteditable' },
  'gemini.google.com': { name: 'Gemini', input: 'div[contenteditable="true"], textarea', type: 'contenteditable' },
  'claude.ai': { name: 'Claude', input: 'fieldset div[contenteditable="true"], div[contenteditable="true"]', type: 'contenteditable' },
  'chat.deepseek.com': { name: 'DeepSeek', input: 'textarea#chat-input, textarea', type: 'textarea' },
  'copilot.microsoft.com': { name: 'Copilot', input: 'textarea#searchbox, textarea', type: 'textarea' }
};

function getActiveAIConfig() {
  const host = window.location.hostname;
  for (const domain in AI_SELECTORS) {
    if (host.includes(domain)) {
      return AI_SELECTORS[domain];
    }
  }
  return { name: 'Universal AI Interface', input: 'textarea, div[contenteditable="true"]', type: 'auto' };
}