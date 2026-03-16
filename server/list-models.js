const fetch = require('node-fetch');
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const API_KEY = process.env.GOOGLE_AI_API_KEY;
console.log('🔑 API Key:', API_KEY ? 'Present' : 'Missing');

async function testREST() {
  // Try different API endpoints and versions
  const endpoints = [
    {
      name: "v1/models/gemini-pro:generateContent",
      url: `https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=${API_KEY}`,
      body: { contents: [{ parts: [{ text: "Say OK" }] }] }
    },
    {
      name: "v1beta/models/gemini-pro:generateContent",
      url: `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${API_KEY}`,
      body: { contents: [{ parts: [{ text: "Say OK" }] }] }
    },
    {
      name: "v1/models/gemini-1.5-pro:generateContent",
      url: `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-pro:generateContent?key=${API_KEY}`,
      body: { contents: [{ parts: [{ text: "Say OK" }] }] }
    },
    {
      name: "v1beta/models/gemini-1.5-pro:generateContent",
      url: `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${API_KEY}`,
      body: { contents: [{ parts: [{ text: "Say OK" }] }] }
    }
  ];

  for (const endpoint of endpoints) {
    try {
      console.log(`\n📝 Testing: ${endpoint.name}`);
      const response = await fetch(endpoint.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(endpoint.body)
      });
      
      const data = await response.json();
      console.log('Status:', response.status);
      console.log('Response:', JSON.stringify(data, null, 2));
      
      if (response.ok) {
        console.log('✅ SUCCESS!');
        return;
      }
    } catch (error) {
      console.log('❌ Error:', error.message);
    }
  }
  
  // Try to list available models
  try {
    console.log('\n📋 Listing available models...');
    const listResponse = await fetch(`https://generativelanguage.googleapis.com/v1/models?key=${API_KEY}`);
    const listData = await listResponse.json();
    console.log('Available models:', JSON.stringify(listData, null, 2));
  } catch (e) {
    console.log('Could not list models:', e.message);
  }
}

// Install node-fetch if not already installed
try {
  require.resolve('node-fetch');
} catch (e) {
  console.log('⚠️  Installing node-fetch...');
  require('child_process').execSync('npm install node-fetch@2', { stdio: 'inherit' });
}

testREST();