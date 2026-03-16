// Load environment variables FIRST
require('dotenv').config(); // This must be the first thing

const express = require('express');
const cors = require('cors');

// Debug: Check if env vars are loaded
console.log('🚀 Server starting...');
console.log('📂 Current working directory:', process.cwd());
console.log('🔑 GOOGLE_AI_API_KEY exists:', !!process.env.GOOGLE_AI_API_KEY);
console.log('🌤️ OPENWEATHER_API_KEY exists:', !!process.env.OPENWEATHER_API_KEY);
console.log('🔥 FIREBASE_DATABASE_URL exists:', !!process.env.FIREBASE_DATABASE_URL);

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Log all requests (for debugging)
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Import routes
try {
  const authRoutes = require('./routes/authRoutes');
  const tripRoutes = require('./routes/tripRoutes');
  const aiRoutes = require('./routes/aiRoutes');
  const expenseRoutes = require('./routes/expenseRoutes');

  console.log('✅ Routes loaded successfully');

  // Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/trips', tripRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/expenses', expenseRoutes);

} catch (error) {
  console.error('❌ Error loading routes:', error);
}

// Test route
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'Server is working!',
    env: {
      hasGoogleKey: !!process.env.GOOGLE_AI_API_KEY,
      hasWeatherKey: !!process.env.OPENWEATHER_API_KEY,
      hasFirebaseUrl: !!process.env.FIREBASE_DATABASE_URL
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.url} not found`
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`🔗 Test API: http://localhost:${PORT}/api/test`);
});