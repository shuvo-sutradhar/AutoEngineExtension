<template>
  <div class="options-container">
    <header class="header">
      <h1>AutoEngine Settings</h1>
    </header>
    
    <main class="settings-form">
      <div class="setting-item">
        <label>API Key (OpenAI or Compatible)</label>
        <input type="password" v-model="apiKey" class="ae-input" placeholder="sk-..." />
        <p class="help-text">Your key is stored locally in your browser.</p>
      </div>

      <div class="setting-item">
        <button class="ae-btn" @click="saveSettings">Save Settings</button>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const apiKey = ref('')

onMounted(() => {
  chrome.storage.sync.get(['openaiApiKey'], (result) => {
    if (result.openaiApiKey) {
      apiKey.value = result.openaiApiKey
    }
  })
})

const saveSettings = () => {
  chrome.storage.sync.set({ openaiApiKey: apiKey.value }, () => {
    alert('Settings saved!')
  })
}
</script>

<style scoped>
.options-container {
  max-width: 600px;
  margin: 2rem auto;
  padding: 2rem;
  background: white;
  border-radius: var(--ae-radius);
  box-shadow: var(--ae-shadow);
}

.header {
  border-bottom: 1px solid var(--ae-border);
  margin-bottom: 2rem;
  padding-bottom: 1rem;
}

.header h1 {
  color: var(--ae-primary);
  margin: 0;
}

.setting-item {
  margin-bottom: 1.5rem;
}

.setting-item label {
  display: block;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.help-text {
  font-size: 0.85rem;
  color: var(--ae-text-muted);
  margin-top: 0.25rem;
}
</style>
