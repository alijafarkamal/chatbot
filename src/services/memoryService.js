class MemoryService {
  constructor() {
    this.maxMessages = 50;
    this.maxSummaryLength = 1000;
  }

  generateUserId() {
    let userId = localStorage.getItem('chatbot_user_id');
    if (!userId) {
      userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('chatbot_user_id', userId);
    }
    return userId;
  }

  getConversationHistory(userId) {
    const key = `conversation_${userId}`;
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : [];
  }

  saveConversationHistory(userId, messages) {
    const key = `conversation_${userId}`;
    localStorage.setItem(key, JSON.stringify(messages));
  }

  getMemorySummary(userId) {
    const key = `memory_summary_${userId}`;
    return localStorage.getItem(key) || '';
  }

  saveMemorySummary(userId, summary) {
    const key = `memory_summary_${userId}`;
    localStorage.setItem(key, summary);
  }

  async summarizeConversation(messages, apiKey) {
    if (messages.length < 10) {
      return '';
    }

    const recentMessages = messages.slice(-20);
    const conversationText = recentMessages
      .map(msg => `${msg.sender}: ${msg.text}`)
      .join('\n');

    const summaryPrompt = `Please provide a brief summary (max 200 words) of this conversation to maintain context for future interactions:\n\n${conversationText}`;

    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            { role: 'user', parts: [{ text: summaryPrompt }] }
          ],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 300,
          }
        })
      });

      if (response.ok) {
        const data = await response.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
      }
    } catch (error) {
      console.warn('Failed to generate summary:', error);
    }

    return '';
  }

  buildPromptWithMemory(userMessage, messages, memorySummary, apiKey) {
    const recentMessages = messages.slice(-this.maxMessages);
    
    let prompt = 'You are a helpful AI assistant. Provide clear and concise responses.\n\n';
    
    if (memorySummary) {
      prompt += `Previous conversation summary: ${memorySummary}\n\n`;
    }
    
    if (recentMessages.length > 0) {
      prompt += 'Recent conversation:\n';
      recentMessages.forEach(msg => {
        prompt += `${msg.sender === 'user' ? 'Human' : 'Assistant'}: ${msg.text}\n`;
      });
      prompt += '\n';
    }
    
    prompt += `Human: ${userMessage}\nAssistant:`;
    
    return prompt;
  }

  async processMessageWithMemory(userMessage, messages, apiKey, userId) {
    const updatedMessages = [...messages, {
      id: Date.now(),
      text: userMessage,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString()
    }];

    const memorySummary = this.getMemorySummary(userId);
    const prompt = this.buildPromptWithMemory(userMessage, messages, memorySummary, apiKey);

    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            { role: 'user', parts: [{ text: prompt }] }
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1000,
          }
        })
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || 'No response from AI.';

      const botMessage = {
        id: Date.now() + 1,
        text: aiResponse,
        sender: 'bot',
        timestamp: new Date().toLocaleTimeString()
      };

      const finalMessages = [...updatedMessages, botMessage];
      
      this.saveConversationHistory(userId, finalMessages);

      if (finalMessages.length > 20) {
        const newSummary = await this.summarizeConversation(finalMessages, apiKey);
        if (newSummary) {
          this.saveMemorySummary(userId, newSummary);
        }
      }

      return aiResponse;
    } catch (error) {
      console.error('Memory service error:', error);
      throw error;
    }
  }

  clearMemory(userId) {
    localStorage.removeItem(`conversation_${userId}`);
    localStorage.removeItem(`memory_summary_${userId}`);
  }

  getMemoryStats(userId) {
    const messages = this.getConversationHistory(userId);
    const summary = this.getMemorySummary(userId);
    
    return {
      messageCount: messages.length,
      hasSummary: !!summary,
      summaryLength: summary.length,
      userId: userId
    };
  }
}

export default new MemoryService(); 