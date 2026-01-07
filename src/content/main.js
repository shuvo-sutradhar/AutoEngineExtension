import './styles.css';
import { detectPlatform, extractContext, formatContextForAI } from './platformExtractors.js';

console.log('AutoEngine Content Script Loaded');

let currentField = null;
let currentContext = null;
let fab = null;
let inlineEditor = null;

// ========== FAB (Floating Action Button) ==========
function createFAB() {
  const container = document.createElement('div');
  container.className = 'ae-fab-container';
  container.style.display = 'none';
  
  const button = document.createElement('button');
  button.className = 'ae-fab-btn';
  button.innerHTML = '✨';
  button.title = 'Generate with AutoEngine';
  
  button.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    openInlineEditor(currentField);
  });
  
  container.appendChild(button);
  document.body.appendChild(container);
  return container;
}

function updateFABPosition(target) {
  if (!fab) fab = createFAB();
  
  const rect = target.getBoundingClientRect();
  const scrollX = window.scrollX;
  const scrollY = window.scrollY;
  
  fab.style.left = `${rect.right + scrollX - 44}px`;
  fab.style.top = `${rect.bottom + scrollY - 44}px`;
  fab.style.display = 'block';
  currentField = target;
  
  // Extract context when FAB is shown
  currentContext = extractContext(target);
}

function hideFAB() {
  if (fab) fab.style.display = 'none';
}

// ========== Inline Editor ==========
function createInlineEditor() {
  const editor = document.createElement('div');
  editor.className = 'ae-inline-editor';
  editor.style.display = 'none';
  
  editor.innerHTML = `
    <div class="ae-editor-header ae-draggable">
      <span class="ae-editor-title">✨ AutoEngine</span>
      <span class="ae-platform-badge"></span>
      <button class="ae-editor-close">×</button>
    </div>
    <div class="ae-editor-body">
      <div class="ae-context-preview" style="display: none;">
        <div class="ae-context-label">📄 Context Detected</div>
        <div class="ae-context-text"></div>
      </div>
      <div class="ae-field-group">
        <label class="ae-field-label">Tone</label>
        <select class="ae-select ae-tone-select">
          <option value="Professional">Professional</option>
          <option value="Casual">Casual</option>
          <option value="Friendly">Friendly</option>
          <option value="Direct">Direct</option>
          <option value="Confident">Confident</option>
          <option value="Enthusiastic">Enthusiastic</option>
          <option value="Empathetic">Empathetic</option>
        </select>
      </div>
      <div class="ae-field-group">
        <label class="ae-field-label">What to write?</label>
        <textarea class="ae-textarea ae-prompt-input" placeholder="e.g., 'Write a supportive comment' or 'Reply agreeing with them'"></textarea>
      </div>
      <div class="ae-quick-actions">
        <button class="ae-quick-btn" data-action="agree">👍 Agree</button>
        <button class="ae-quick-btn" data-action="congratulate">🎉 Congrats</button>
        <button class="ae-quick-btn" data-action="question">❓ Ask</button>
        <button class="ae-quick-btn" data-action="thanks">🙏 Thanks</button>
      </div>
      <button class="ae-generate-btn">
        <span class="ae-btn-text">Generate</span>
      </button>
      <div class="ae-result-container" style="display: none;">
        <div class="ae-result-area">
          <div class="ae-result-text"></div>
          <div class="ae-result-actions">
            <button class="ae-action-btn secondary ae-regenerate-btn">🔄 Regenerate</button>
            <button class="ae-action-btn secondary ae-copy-btn">📋 Copy</button>
            <button class="ae-action-btn primary ae-insert-btn">✓ Insert</button>
          </div>
        </div>
      </div>
      <div class="ae-error" style="display: none;"></div>
    </div>
  `;
  
  // Event Listeners
  editor.querySelector('.ae-editor-close').addEventListener('click', closeInlineEditor);
  editor.querySelector('.ae-generate-btn').addEventListener('click', handleGenerate);
  editor.querySelector('.ae-copy-btn').addEventListener('click', handleCopy);
  editor.querySelector('.ae-insert-btn').addEventListener('click', handleInsert);
  editor.querySelector('.ae-regenerate-btn').addEventListener('click', handleGenerate);
  
  // Quick action buttons
  editor.querySelectorAll('.ae-quick-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.action;
      const prompts = {
        agree: 'Write a comment agreeing with this post',
        congratulate: 'Write a congratulatory comment for this post',
        question: 'Write a thoughtful question about this post',
        thanks: 'Write a thank you comment for sharing this'
      };
      editor.querySelector('.ae-prompt-input').value = prompts[action] || '';
      handleGenerate();
    });
  });
  
  // ========== DRAG FUNCTIONALITY ==========
  const header = editor.querySelector('.ae-editor-header');
  let isDragging = false;
  let dragOffsetX = 0;
  let dragOffsetY = 0;
  
  header.addEventListener('mousedown', (e) => {
    // Don't drag if clicking close button
    if (e.target.classList.contains('ae-editor-close')) return;
    
    isDragging = true;
    dragOffsetX = e.clientX - editor.getBoundingClientRect().left;
    dragOffsetY = e.clientY - editor.getBoundingClientRect().top;
    header.style.cursor = 'grabbing';
    e.preventDefault();
  });
  
  document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    
    const newX = e.clientX - dragOffsetX;
    const newY = e.clientY - dragOffsetY;
    
    editor.style.left = `${Math.max(0, newX)}px`;
    editor.style.top = `${Math.max(0, newY + window.scrollY)}px`;
  });
  
  document.addEventListener('mouseup', () => {
    isDragging = false;
    header.style.cursor = 'grab';
  });
  
  // Prevent clicks inside editor from closing it
  editor.addEventListener('click', (e) => e.stopPropagation());
  
  document.body.appendChild(editor);
  return editor;
}

function openInlineEditor(targetField) {
  if (!inlineEditor) inlineEditor = createInlineEditor();
  
  // IMPORTANT: Save reference to the field and re-extract context
  currentField = targetField;
  currentContext = extractContext(targetField);
  
  console.log('AutoEngine: Opening editor for field', targetField.tagName);
  console.log('AutoEngine: Extracted context', currentContext);
  
  const rect = targetField.getBoundingClientRect();
  const scrollX = window.scrollX;
  const scrollY = window.scrollY;
  
  // Position editor above or below the field
  const editorHeight = 400;
  const spaceBelow = window.innerHeight - rect.bottom;
  
  if (spaceBelow > editorHeight || spaceBelow > rect.top) {
    inlineEditor.style.top = `${rect.bottom + scrollY + 8}px`;
  } else {
    inlineEditor.style.top = `${rect.top + scrollY - editorHeight - 8}px`;
  }
  
  inlineEditor.style.left = `${Math.max(10, rect.left + scrollX)}px`;
  inlineEditor.style.display = 'block';
  
  // Reset state completely
  inlineEditor.querySelector('.ae-prompt-input').value = '';
  inlineEditor.querySelector('.ae-result-container').style.display = 'none';
  inlineEditor.querySelector('.ae-result-text').textContent = '';
  inlineEditor.querySelector('.ae-error').style.display = 'none';
  
  // Show platform badge
  const platformBadge = inlineEditor.querySelector('.ae-platform-badge');
  platformBadge.textContent = currentContext?.platform || '';
  platformBadge.style.display = currentContext?.platform ? 'inline-block' : 'none';
  
  // Show context preview if available
  const contextPreview = inlineEditor.querySelector('.ae-context-preview');
  const contextText = inlineEditor.querySelector('.ae-context-text');
  
  if (currentContext && (currentContext.postContent || currentContext.commentContent)) {
    let preview = '';
    if (currentContext.authorName) {
      preview += `By: ${currentContext.authorName}\n`;
    }
    if (currentContext.postContent) {
      preview += currentContext.postContent.substring(0, 150) + (currentContext.postContent.length > 150 ? '...' : '');
    }
    if (currentContext.commentContent) {
      preview += `\n\n↳ Comment: "${currentContext.commentContent.substring(0, 100)}..."`;
    }
    
    contextText.textContent = preview;
    contextPreview.style.display = 'block';
  } else {
    contextPreview.style.display = 'none';
  }
  
  inlineEditor.querySelector('.ae-prompt-input').focus();
  
  // Close when clicking outside
  setTimeout(() => {
    document.addEventListener('click', handleOutsideClick);
  }, 100);
}

function closeInlineEditor() {
  if (inlineEditor) {
    inlineEditor.style.display = 'none';
  }
  document.removeEventListener('click', handleOutsideClick);
}

function handleOutsideClick(e) {
  if (inlineEditor && !inlineEditor.contains(e.target) && !fab.contains(e.target)) {
    closeInlineEditor();
  }
}

// ========== AI Generation ==========
async function handleGenerate() {
  const promptInput = inlineEditor.querySelector('.ae-prompt-input');
  let prompt = promptInput.value.trim();
  
  // If no prompt, use a default based on context
  if (!prompt && currentContext?.postContent) {
    prompt = 'Write a relevant and engaging comment on this post';
  }
  
  if (!prompt) {
    inlineEditor.querySelector('.ae-error').textContent = 'Please enter what you want to write';
    inlineEditor.querySelector('.ae-error').style.display = 'block';
    return;
  }
  
  const tone = inlineEditor.querySelector('.ae-tone-select').value;
  const generateBtn = inlineEditor.querySelector('.ae-generate-btn');
  const btnText = generateBtn.querySelector('.ae-btn-text');
  const resultContainer = inlineEditor.querySelector('.ae-result-container');
  const resultText = inlineEditor.querySelector('.ae-result-text');
  const errorEl = inlineEditor.querySelector('.ae-error');
  
  // Loading state
  generateBtn.disabled = true;
  btnText.innerHTML = '<span class="ae-loader"></span>';
  errorEl.style.display = 'none';
  resultContainer.style.display = 'none';
  
  try {
    const data = await chrome.storage.sync.get(['openaiApiKey']);
    const apiKey = data.openaiApiKey;
    
    if (!apiKey) {
      throw new Error('Please set your API Key in extension settings (right-click icon → Options)');
    }
    
    const generatedText = await callOpenAI(apiKey, prompt, tone, currentContext);
    resultText.textContent = generatedText;
    resultContainer.style.display = 'block';
    
  } catch (err) {
    errorEl.textContent = err.message;
    errorEl.style.display = 'block';
  } finally {
    generateBtn.disabled = false;
    btnText.textContent = 'Generate';
  }
}

async function callOpenAI(apiKey, prompt, tone, context) {
  // Build a sophisticated, human-centric system prompt
  let systemPrompt = `You are a real person writing a genuine social media comment. Your goal is to sound authentically human - like someone who actually read and understood the post, not an AI.

CRITICAL RULES:
1. NEVER start with "Great post!" or generic praise
2. NEVER summarize what the post says back to the author
3. NEVER use phrases like "I completely agree" or "This is so true" as openers
4. NEVER use corporate buzzwords or overly polished language
5. Write like a real professional having a genuine conversation

WHAT MAKES A GREAT COMMENT:
- Pick ONE specific idea from the post and add YOUR perspective on it
- Share a brief personal experience or insight that relates
- Ask a thoughtful question that shows you engaged deeply
- Agree by ADDING value, not just echoing
- Use natural, conversational language with occasional imperfections
- Match the energy and depth of the original post

TONE: ${tone}

LENGTH: 1-3 sentences max. Real comments are concise.`;

  let userPrompt = prompt;
  
  // Add rich context to the prompt
  if (context && (context.postContent || context.commentContent)) {
    const contextInfo = formatContextForAI(context);
    
    // Determine the type of interaction
    let interactionType = 'commenting on a post';
    if (context.commentContent) {
      interactionType = 'replying to a comment';
    }
    
    userPrompt = `You are ${interactionType} on ${context.platform}.

${contextInfo}

Your task: ${prompt}

Remember: Sound like a real person who genuinely engaged with this content. Reference specific details from the post to show you actually read it. Be authentic, not performative.`;

    // Add platform-specific guidance
    const platformStyles = {
      'LinkedIn': 'Professional but warm. People appreciate insights and experiences. Light use of emojis (1-2 max) is acceptable.',
      'Facebook': 'Casual and friendly. Personal stories resonate well. Emojis are welcome.',
      'Instagram': 'Brief and punchy. Emojis are common. Keep it light and positive.',
      'X/Twitter': 'Sharp and witty. Get to the point fast. Minimal emojis.',
      'Web': 'Match the tone of the content you are responding to.'
    };
    
    systemPrompt += `\n\nPLATFORM STYLE (${context.platform}): ${platformStyles[context.platform] || platformStyles['Web']}`;
    
    // CRITICAL: Multi-language support
    systemPrompt += `\n\nLANGUAGE RULE (VERY IMPORTANT):
- Detect the language of the original post/comment
- ALWAYS respond in the SAME language as the post
- If the post is in English, write in English
- If the post is in Bangla (বাংলা), write in Bangla
- If the post is in German (Deutsch), write in German
- If the post is in Hindi, write in Hindi
- If the post is in Spanish, write in Spanish
- And so on for any other language
- NEVER translate or switch languages - match the original exactly`;
  }
  
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.9,
      max_tokens: 200,
      presence_penalty: 0.6,
      frequency_penalty: 0.4
    })
  });
  
  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || 'API request failed');
  }
  
  const data = await response.json();
  return data.choices[0].message.content.trim();
}

function handleCopy() {
  const text = inlineEditor.querySelector('.ae-result-text').textContent;
  navigator.clipboard.writeText(text);
  
  const copyBtn = inlineEditor.querySelector('.ae-copy-btn');
  copyBtn.textContent = '✓ Copied!';
  setTimeout(() => { copyBtn.textContent = '📋 Copy'; }, 1500);
}

function handleInsert() {
  const text = inlineEditor.querySelector('.ae-result-text').textContent;
  
  if (!text) {
    console.warn('AutoEngine: No text to insert');
    return;
  }
  
  console.log('AutoEngine: Attempting to insert:', text.substring(0, 50) + '...');
  console.log('AutoEngine: Target field:', currentField);
  
  // Focus the field first
  if (currentField) {
    currentField.focus();
    
    // Small delay to ensure focus is set
    setTimeout(() => {
      insertTextIntoField(currentField, text);
      closeInlineEditor();
    }, 50);
  } else {
    console.warn('AutoEngine: No currentField saved, trying document.activeElement');
    insertTextIntoField(document.activeElement, text);
    closeInlineEditor();
  }
}

// ========== Text Insertion ==========
function insertTextIntoField(field, text) {
  if (!field) {
    console.warn('AutoEngine: No field to insert into');
    alert('Could not find the text field. Please click in the comment box and try again.');
    return;
  }
  
  console.log('AutoEngine: Inserting into', field.tagName, 'class:', field.className);
  
  // For standard input/textarea elements
  if (field.tagName === 'TEXTAREA' || field.tagName === 'INPUT') {
    const start = field.selectionStart || 0;
    const end = field.selectionEnd || 0;
    const original = field.value || '';
    field.value = original.substring(0, start) + text + original.substring(end);
    
    // Trigger multiple events for React/Vue/Angular compatibility
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
    
    // Set cursor at end of inserted text
    field.selectionStart = field.selectionEnd = start + text.length;
    field.focus();
    console.log('AutoEngine: Inserted into textarea/input successfully');
    return;
  }
  
  // For contenteditable elements (LinkedIn, Facebook, etc.)
  if (field.isContentEditable || field.getAttribute('contenteditable') === 'true') {
    field.focus();
    
    // Clear any existing selection
    const selection = window.getSelection();
    
    // Try to place cursor at end if no selection
    if (selection.rangeCount === 0) {
      const range = document.createRange();
      range.selectNodeContents(field);
      range.collapse(false); // Collapse to end
      selection.removeAllRanges();
      selection.addRange(range);
    }
    
    // Method 1: execCommand (works on most browsers)
    let success = document.execCommand('insertText', false, text);
    
    if (success) {
      console.log('AutoEngine: execCommand insertText succeeded');
      field.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: text }));
      return;
    }
    
    // Method 2: Use Selection API
    console.log('AutoEngine: execCommand failed, trying Selection API');
    if (selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      range.deleteContents();
      const textNode = document.createTextNode(text);
      range.insertNode(textNode);
      
      // Move cursor to end of inserted text
      range.setStartAfter(textNode);
      range.setEndAfter(textNode);
      selection.removeAllRanges();
      selection.addRange(range);
      
      field.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: text }));
      console.log('AutoEngine: Selection API insert succeeded');
      return;
    }
    
    // Method 3: Direct innerHTML manipulation (last resort)
    console.log('AutoEngine: Trying direct text append');
    field.textContent = (field.textContent || '') + text;
    field.dispatchEvent(new InputEvent('input', { bubbles: true }));
    return;
  }
  
  // Look for nested contenteditable (LinkedIn sometimes has nested structure)  
  const nestedEditable = field.querySelector('[contenteditable="true"]');
  if (nestedEditable) {
    console.log('AutoEngine: Found nested contenteditable, retrying');
    insertTextIntoField(nestedEditable, text);
    return;
  }
  
  // Fallback for any other element type
  console.warn('AutoEngine: Unknown field type, trying value property');
  if (field.value !== undefined) {
    field.value = text;
    field.dispatchEvent(new Event('input', { bubbles: true }));
  } else {
    // Absolute last resort
    field.textContent = text;
    field.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

// ========== Event Listeners ==========
function handleFocus(e) {
  const target = e.target;
  if (target.matches('textarea, input[type="text"], input[type="email"], [contenteditable="true"]')) {
    updateFABPosition(target);
  }
}

document.addEventListener('focusin', handleFocus);

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'insertText') {
    insertTextIntoField(document.activeElement, request.text);
  }
});
