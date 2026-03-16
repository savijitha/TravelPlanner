const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const authenticateUser = require('../middleware/auth');

router.use(authenticateUser);

router.post('/chat', aiController.chatWithAI);
router.get('/games', aiController.getGameSuggestions);
router.get('/weather', aiController.getWeatherRecommendations);
router.post('/optimize/:tripId', aiController.optimizeItinerary);

module.exports = router;