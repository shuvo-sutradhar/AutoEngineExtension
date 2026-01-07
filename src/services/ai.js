export async function generateText(apiKey, prompt, tone, context = '') {
  if (!apiKey) {
    throw new Error('API Key is missing. Please configure it in the extension settings.');
  }

  const systemPrompt = `You are AutoEngine, an intelligent writing assistant.
Your goal is to help the user write content, comments, or replies.
Tone: ${tone}.
Context: ${context || 'General writing task'}.
Output: Provide only the drafted text, ready to be pasted. Do not include conversational filler like "Here is a draft".`;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 500
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Failed to generate text');
    }

    const data = await response.json();
    return data.choices[0].message.content.trim();
  } catch (error) {
    console.error('AI Generation Error:', error);
    throw error;
  }
}
