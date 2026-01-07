<template>
  <div class="popup-container">
    <header class="header ae-glass">
      <div class="logo">
        <span class="icon-bg">✨</span>
        <span class="title">AutoEngine</span>
      </div>
      <button class="settings-btn" @click="openOptions" title="Settings">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
      </button>
    </header>

    <main class="main-content">
      <div class="input-group">
        <label>Tone</label>
        <div class="select-wrapper">
          <select v-model="selectedTone" class="ae-input">
            <option value="Professional">Professional</option>
            <option value="Casual">Casual</option>
            <option value="Friendly">Friendly</option>
            <option value="Direct">Direct</option>
            <option value="Confident">Confident</option>
          </select>
          <span class="select-arrow">▼</span>
        </div>
      </div>

      <div class="input-group">
        <textarea
          v-model="prompt"
          class="ae-input prompt-input"
          placeholder="Describe what you want to write..."
          rows="3"
        ></textarea>
      </div>

      <div class="action-area">
        <button class="ae-btn generate-btn" @click="generateContent" :disabled="isLoading">
          <span v-if="isLoading" class="loader"></span>
          <span v-else>Generate Draft</span>
        </button>
        <p v-if="errorMessage" class="error-text">{{ errorMessage }}</p>
      </div>

      <transition name="slide-fade">
        <div v-if="generatedText" class="result-area ae-glass">
          <textarea class="ae-input result-input" readonly :value="generatedText"></textarea>
          <div class="result-actions">
            <button class="ae-btn secondary" @click="copyToClipboard">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
              Copy
            </button>
            <button class="ae-btn" @click="insertText">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              Insert
            </button>
          </div>
        </div>
      </transition>
    </main>
  </div>
</template>

<script setup>
import { generateText } from '../services/ai'

const prompt = ref('')
const selectedTone = ref('Professional')
const generatedText = ref('')
const isLoading = ref(false)
const errorMessage = ref('') 

const openOptions = () => {
  if (chrome.runtime.openOptionsPage) {
    chrome.runtime.openOptionsPage();
  } else {
    window.open(chrome.runtime.getURL('src/options/index.html'));
  }
}

const generateContent = async () => {
  if (!prompt.value) return
  
  isLoading.value = true
  errorMessage.value = ''
  generatedText.value = ''

  try {
    const result = await new Promise((resolve) => {
      chrome.storage.sync.get(['openaiApiKey'], async (data) => {
        resolve(data.openaiApiKey);
      });
    });

    if (!result) {
      errorMessage.value = 'Please set your API Key in Settings.'
      isLoading.value = false
      return
    }

    const text = await generateText(result, prompt.value, selectedTone.value)
    generatedText.value = text
  } catch (e) {
    errorMessage.value = e.message
  } finally {
    isLoading.value = false
  }
}

const copyToClipboard = () => {
  navigator.clipboard.writeText(generatedText.value)
}

const insertText = async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab) {
    chrome.tabs.sendMessage(tab.id, { 
      action: 'insertText', 
      text: generatedText.value 
    });
  }
}
</script>

<style scoped>
.popup-container {
  width: 360px;
  min-height: 400px;
  background: transparent; /* Rely on body gradient */
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  border-radius: var(--ae-radius);
  margin-bottom: 0.5rem;
}

.logo {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.icon-bg {
  background: rgba(255,255,255,0.5);
  padding: 0.25rem;
  border-radius: 8px;
  font-size: 1.2rem;
}

.title {
  font-weight: 800;
  font-size: 1.25rem;
  background: var(--ae-gradient);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.settings-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  color: var(--ae-text-muted);
  padding: 0.5rem;
  border-radius: 50%;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.settings-btn:hover {
  background: rgba(0,0,0,0.05);
  color: var(--ae-primary);
  transform: rotate(45deg);
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.input-group label {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--ae-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-left: 0.25rem;
}

.select-wrapper {
  position: relative;
}

.select-arrow {
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--ae-text-muted);
  pointer-events: none;
  font-size: 0.7rem;
}

.generate-btn {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 1rem;
  padding: 0.8rem;
}

.loader {
  border: 2px solid rgba(255,255,255,0.3);
  border-radius: 50%;
  border-top: 2px solid white;
  width: 16px;
  height: 16px;
  animation: spin 1s linear infinite;
}

.result-area {
  padding: 1rem;
  border-radius: var(--ae-radius);
  margin-top: 0.5rem;
}

.result-input {
  background: transparent;
  border: none;
  box-shadow: none;
  padding: 0;
  margin-bottom: 1rem;
  resize: none;
  min-height: 80px;
  color: var(--ae-text);
}

.result-input:focus {
  box-shadow: none;
}

.result-actions {
  display: flex;
  gap: 0.75rem;
}

.result-actions .ae-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  font-size: 0.9rem;
}

.ae-btn.secondary {
  background: white;
  color: var(--ae-text);
  border: 1px solid var(--ae-border);
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
}

.ae-btn.secondary:hover {
  background: #f9fafb;
  transform: translateY(-1px);
}

.slide-fade-enter-active {
  transition: all 0.3s ease-out;
}
.slide-fade-leave-active {
  transition: all 0.2s cubic-bezier(1, 0.5, 0.8, 1);
}
.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateY(10px);
  opacity: 0;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-text {
  color: #ef4444;
  font-size: 0.8rem;
  text-align: center;
  margin-top: 0.5rem;
}
</style>
