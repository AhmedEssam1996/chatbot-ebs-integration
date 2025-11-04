require('dotenv').config();

const express = require('express');
const app = express();
const port = 8000;

app.use(express.json());

const { askGemma } = require('./models/gemmaModel');
// const { askMistral: askGemma3b } = require('./models/gemma3bModel'); // Removed as per user request
const { askEBS, isEBSQuestion } = require('./tools/ebsTool');

app.post('/ask', async (req, res) => {
  const { question, model = 'gemma' } = req.body;

  console.log(`Received request: Question='${question}', Model='${model}'`);

  if (!question) {
    console.error('Validation Error: Question is required');
    return res.status(400).json({ error: 'Question is required' });
  }

  try {
    // const isEBSQuestion = question.toLowerCase().includes('ebs') || question.toLowerCase().includes('leave balance') || question.toLowerCase().includes('absence') || question.toLowerCase().includes('balance') || question.toLowerCase().includes('subordinate') || question.toLowerCase().includes('إجاز') || question.toLowerCase().includes('رصيد') || question.toLowerCase().includes('مرؤوس');

    let answer;
    if (isEBSQuestion(question)) { // Use the imported isEBSQuestion function
      console.log('Routing to EBS tool');
      answer = await askEBS(question);
    } else {
      // Removed gemma3bModel logic as per user request
      console.log('Routing to Gemma 2B model (default)');
      answer = await askGemma(question);
    }

    console.log(`Sending response: UsedModel='${isEBSQuestion(question) ? 'EBS' : model}'`);
    res.json({ question, answer, usedModel: isEBSQuestion(question) ? 'EBS' : model });
  } catch (error) {
    console.error('Unhandled error in /ask endpoint:', error.message);
    res.status(500).json({ error: 'An unexpected error occurred.', details: error.message });
  }
});

app.listen(port, () => {
  console.log(`Chatbot backend listening at http://localhost:${port}`);
});
