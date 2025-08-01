import memoryService from './memoryService.js'

export async function sendMessage(userMessage, messageHistory, apiKey, userId, model = "gemini-2.5-flash") {
  if (!apiKey) {
    await new Promise(res => setTimeout(res, 1200));
    return `This is a simulated response. (No API key provided)\nYou said: "${userMessage}"`;
  }

  try {
    const response = await memoryService.processMessageWithMemory(userMessage, messageHistory, apiKey, userId);
    return response;
  } catch (error) {
    console.error('Memory service error:', error);
    throw new Error(`Failed to process message: ${error.message}`);
  }
}

async function sendMessageDirect(userMessage, messageHistory, apiKey, model = "gemini-2.5-flash") {
  const systemPrompt = 'You are a helpful AI assistant. Provide clear and concise responses.';

  const formattedHistory = [
    ...messageHistory.map(m => ({
      role: m.sender === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }]
    })),
    { role: 'user', parts: [{ text: userMessage }] }
  ];

  if (!apiKey) {
    await new Promise(res => setTimeout(res, 1200));
    return `This is a simulated response. (No API key provided)\nYou said: "${userMessage}"`;
  }

  console.log('API Key loaded:', apiKey ? `${apiKey.substring(0, 10)}...` : 'NOT FOUND');

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          { role: 'user', parts: [{ text: systemPrompt }] },
          ...formattedHistory
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1000,
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemini API Error:', response.status, errorText);
      throw new Error(`Gemini API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || 'No response from AI.';
  } catch (err) {
    console.error('Gemini API Error:', err);
    throw new Error(`Failed to fetch from Gemini API: ${err.message}`);
  }
} 