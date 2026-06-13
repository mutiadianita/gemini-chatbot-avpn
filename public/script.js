const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const themeToggle = document.getElementById('theme-toggle');
const API_URL = '/api/chat';

function applySavedTheme() {
  const savedTheme = localStorage.getItem('chat-theme');
  const theme = savedTheme === 'dark' ? 'dark' : 'light';
  document.body.dataset.theme = theme;
  themeToggle.textContent = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
}

themeToggle?.addEventListener('click', () => {
  const currentTheme = document.body.dataset.theme === 'dark' ? 'dark' : 'light';
  const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('chat-theme', nextTheme);
  applySavedTheme();
});

document.addEventListener('DOMContentLoaded', applySavedTheme);

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage('user', userMessage);
  input.value = '';
  input.focus();

  const thinkingMessage = appendLoadingMessage();

  const payload = {
    conversation: [
      { role: 'user', text: userMessage }
    ]
  };

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`Server returned status ${response.status}`);
    }

    const data = await response.json();
    const result = data && typeof data.result === 'string' ? data.result.trim() : '';

    if (result.length > 0) {
      updateMessage(thinkingMessage, formatModelResponse(result));
    } else {
      updateMessage(thinkingMessage, 'Sorry, no response received.');
    }
  } catch (error) {
    console.error('Chat request failed:', error);
    updateMessage(thinkingMessage, 'Failed to get response from server.');
  }
});

function appendLoadingMessage() {
  const message = document.createElement('div');
  message.classList.add('message', 'bot', 'loading');

  const loader = document.createElement('div');
  loader.className = 'loader';

  for (let i = 0; i < 3; i += 1) {
    const dot = document.createElement('span');
    dot.className = 'loader-dot';
    loader.appendChild(dot);
  }

  const label = document.createElement('span');
  label.textContent = 'Loading...';

  message.appendChild(loader);
  message.appendChild(label);
  chatBox.appendChild(message);
  chatBox.scrollTop = chatBox.scrollHeight;
  return message;
}

function appendMessage(sender, text) {
  const message = document.createElement('div');
  message.classList.add('message', sender);
  message.textContent = text;
  chatBox.appendChild(message);
  chatBox.scrollTop = chatBox.scrollHeight;
  return message;
}

function updateMessage(messageElement, text) {
  messageElement.classList.remove('loading');
  messageElement.textContent = text;
  chatBox.scrollTop = chatBox.scrollHeight;
}

function formatModelResponse(text) {
  return text
    .replace(/\*\*(.*?)\*\*/gs, '$1')
    .replace(/\*(.*?)\*/gs, '$1')
    .replace(/`(.*?)`/gs, '$1')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/^\s*[-*]\s*/gm, '• ')
    .replace(/^\s*(\d+)\.\s*/gm, '$1. ')
    .replace(/\r\n|\r/g, '\n')
    .replace(/\n{2,}/g, '\n\n')
    .trim();
}
