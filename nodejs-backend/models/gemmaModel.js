const axios = require('axios');

const OLLAMA_API_URL = 'http://ollama-server:11434/api/chat';

const askGemma = async (question) => {
  console.log(`Asking Gemma (gemma:2b) with question: '${question}'`);
  try {
    const response = await axios.post(OLLAMA_API_URL, {
      model: 'gemma:2b',
      messages: [{
        role: 'user',
        content: question
      }],
      stream: false,
      options: {
        num_predict: 50
      }
    });
    console.log(`Gemma (gemma:2b) responded.`);
    return response.data.message.content;
  } catch (error) {
    console.error('Error communicating with Ollama (gemma:2b):', error.message);
    return 'Sorry, I am unable to answer general questions at the moment.';
  }
};

module.exports = { askGemma };
