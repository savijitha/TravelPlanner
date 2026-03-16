const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config(); // Add this line to load .env file

// Debug: Check if API key is loaded
console.log('🔑 Google AI API Key from env:', process.env.GOOGLE_AI_API_KEY ? '✅ Loaded' : '❌ Not found');
console.log('📁 Current directory:', process.cwd());

if (!process.env.GOOGLE_AI_API_KEY) {
  console.error('❌ GOOGLE_AI_API_KEY is not defined in .env file');
}

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY);

module.exports = genAI;