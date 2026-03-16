const aiService = require('../services/aiService');
const weatherService = require('../services/weatherService');
const gameService = require('../services/gameService');
const { db } = require('../config/firebase');

// Chat with AI assistant
exports.chatWithAI = async (req, res) => {
  try {
    const { message, tripId } = req.body;
    const userId = req.user.uid;

    let tripContext = null;
    
    if (tripId) {
      const tripDoc = await db.collection('trips').doc(tripId).get();
      if (tripDoc.exists && tripDoc.data().userId === userId) {
        tripContext = tripDoc.data();
      }
    }

    const response = await aiService.getChatResponse(message, tripContext || {
      destination: 'your destination',
      interests: []
    });

    res.json({
      success: true,
      response
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'AI chat failed',
      error: error.message
    });
  }
};

// Get game suggestions
exports.getGameSuggestions = async (req, res) => {
  try {
    const { location, weather, groupSize } = req.query;
    
    const games = await gameService.getGamesByLocation(location, weather, parseInt(groupSize) || 2);
    
    res.json({
      success: true,
      games
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get game suggestions',
      error: error.message
    });
  }
};

// Get weather-based recommendations
exports.getWeatherRecommendations = async (req, res) => {
  try {
    const { city, date } = req.query;
    
    const weather = await weatherService.getForecast(city, date);
    
    res.json({
      success: true,
      weather,
      recommendations: {
        indoor: weather.condition?.includes('Rain') ? [
          'Visit museums',
          'Go to cafes',
          'Shopping malls',
          'Indoor entertainment'
        ] : [],
        outdoor: !weather.condition?.includes('Rain') ? [
          'Parks and gardens',
          'Outdoor dining',
          'Sightseeing',
          'Walking tours'
        ] : []
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get weather recommendations',
      error: error.message
    });
  }
};

// Optimize itinerary based on weather
exports.optimizeItinerary = async (req, res) => {
  try {
    const { tripId } = req.params;
    const userId = req.user.uid;

    const tripRef = db.collection('trips').doc(tripId);
    const tripDoc = await tripRef.get();

    if (!tripDoc.exists || tripDoc.data().userId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized'
      });
    }

    const tripData = tripDoc.data();
    
    // Get fresh weather forecast
    const forecast = await getWeatherForecast(
      tripData.destination,
      tripData.startDate,
      tripData.endDate
    );

    // Optimize itinerary
    const optimizedItinerary = tripData.itinerary.map(day => {
      const dayForecast = forecast.find(f => f.date === day.date);
      
      if (dayForecast?.condition === 'Rain') {
        // Move outdoor activities indoors or reschedule
        day.activities = day.activities.map(activity => ({
          ...activity,
          status: activity.indoor ? 'scheduled' : 'weather-dependent',
          alternative: !activity.indoor ? 'Consider indoor alternatives' : null
        }));
      }

      return {
        ...day,
        weatherAlert: dayForecast?.recommendation,
        games: gameService.getGamesByLocation(
          tripData.destination.city || tripData.destination,
          dayForecast?.condition || 'Clear',
          (tripData.travelers.adults || 1) + (tripData.travelers.children || 0)
        )
      };
    });

    await tripRef.update({
      itinerary: optimizedItinerary,
      weatherForecast: forecast,
      updatedAt: new Date().toISOString()
    });

    res.json({
      success: true,
      itinerary: optimizedItinerary,
      forecast
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to optimize itinerary',
      error: error.message
    });
  }
};

// Helper function
async function getWeatherForecast(destination, startDate, endDate) {
  const forecast = [];
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const weather = await weatherService.getForecast(
      typeof destination === 'string' ? destination : destination.city, 
      d
    );
    forecast.push({
      date: new Date(d).toISOString().split('T')[0],
      ...weather
    });
  }
  
  return forecast;
}