const { db } = require('../config/firebase');
const aiService = require('../services/aiService');
const weatherService = require('../services/weatherService');
const { TripModel } = require('../models');

// ==================== CREATE TRIP ====================
const createTrip = async (req, res) => {
  try {
    const { destination, startDate, endDate, budget, travelers, interests, title } = req.body;
    const userId = req.user.uid;

    console.log('Creating trip for user:', userId);
    console.log('Trip data:', { destination, startDate, endDate, budget, travelers, interests });

    // Validate using model
    const tripData = {
      destination,
      startDate,
      endDate,
      budget,
      travelers,
      title
    };

    if (!TripModel.validate(tripData)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid trip data. Please check all required fields.'
      });
    }

    // Calculate duration
    const duration = calculateDays(startDate, endDate);
    console.log('Trip duration:', duration, 'days');

    // Try to generate AI plan
    let aiPlan = {
      dailyItinerary: [],
      games: [],
      budgetEstimate: { breakdown: {} }
    };

    try {
      console.log('Calling AI service with:', {
        destination: typeof destination === 'string' ? destination : destination.city,
        duration,
        budget,
        travelers,
        interests,
        month: new Date(startDate).toLocaleString('default', { month: 'long' })
      });

      aiPlan = await aiService.generateTripPlan({
        destination: typeof destination === 'string' ? destination : destination.city,
        duration,
        budget,
        travelers,
        interests,
        month: new Date(startDate).toLocaleString('default', { month: 'long' })
      });

      console.log('AI plan generated successfully:', {
        hasItinerary: !!aiPlan.dailyItinerary,
        itineraryLength: aiPlan.dailyItinerary?.length || 0,
        hasGames: !!aiPlan.games,
        gamesCount: aiPlan.games?.length || 0
      });

    } catch (aiError) {
      console.error('AI Service Error Details:', {
        message: aiError.message,
        stack: aiError.stack,
        name: aiError.name
      });

      // Create a basic itinerary when AI fails
      aiPlan = createFallbackItinerary(destination, duration, budget, travelers);
      console.log('Using fallback itinerary due to AI error');
    }

    // Get weather forecast
    let weatherForecast = [];
    try {
      const cityName = typeof destination === 'string' ? destination : destination.city;
      weatherForecast = await getWeatherForecast(cityName, startDate, endDate);
      console.log('Weather forecast fetched:', weatherForecast.length, 'days');
    } catch (weatherError) {
      console.error('Weather Service Error:', weatherError.message);
      // Continue without weather data
    }

    // Create trip using model helper
    const newTrip = TripModel.createDefault(userId, {
      title: title || `Trip to ${typeof destination === 'string' ? destination : destination.city}`,
      destination,
      startDate,
      endDate,
      budget: {
        total: budget.total,
        currency: budget.currency || 'USD'
      },
      travelers,
      preferences: { 
        interests: interests || [], 
        pace: 'moderate' 
      },
      itinerary: aiPlan.dailyItinerary || [],
      weatherForecast,
      games: aiPlan.games || []
    });

    // Add budget breakdown from AI if available
    if (aiPlan.budgetEstimate?.breakdown) {
      newTrip.budget.breakdown = {
        ...newTrip.budget.breakdown,
        ...aiPlan.budgetEstimate.breakdown
      };
    }

    console.log('Saving trip to Firebase...');

    // Save to Firebase
    const tripRef = await db.collection('trips').add(newTrip);
    
    console.log('Trip saved successfully with ID:', tripRef.id);

    res.status(201).json({
      success: true,
      message: aiPlan.dailyItinerary.length > 0 ? 'Trip created with AI itinerary' : 'Trip created with basic itinerary',
      tripId: tripRef.id,
      trip: { 
        id: tripRef.id, 
        ...newTrip,
        _aiGenerated: aiPlan.dailyItinerary.length > 0
      }
    });

  } catch (error) {
    console.error('Create Trip Critical Error:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    });

    res.status(500).json({
      success: false,
      message: 'Failed to create trip',
      error: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

// ==================== GET ALL TRIPS ====================
const getUserTrips = async (req, res) => {
  try {
    const userId = req.user.uid;
    console.log('Fetching trips for user:', userId);
    
    const tripsSnapshot = await db.collection('trips')
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .get();

    const trips = [];
    tripsSnapshot.forEach(doc => {
      trips.push({
        id: doc.id,
        ...doc.data()
      });
    });

    console.log(`Found ${trips.length} trips for user`);

    res.json({
      success: true,
      count: trips.length,
      trips
    });
  } catch (error) {
    console.error('Get User Trips Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch trips',
      error: error.message
    });
  }
};

// ==================== GET SINGLE TRIP ====================
const getTrip = async (req, res) => {
  try {
    const { tripId } = req.params;
    const userId = req.user.uid;

    console.log('Fetching trip:', tripId, 'for user:', userId);

    const tripDoc = await db.collection('trips').doc(tripId).get();

    if (!tripDoc.exists) {
      console.log('Trip not found:', tripId);
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    const tripData = tripDoc.data();
    
    // Verify ownership
    if (tripData.userId !== userId) {
      console.log('Unauthorized access attempt for trip:', tripId);
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to view this trip'
      });
    }

    console.log('Trip found successfully');

    res.json({
      success: true,
      trip: {
        id: tripDoc.id,
        ...tripData
      }
    });
  } catch (error) {
    console.error('Get Trip Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch trip',
      error: error.message
    });
  }
};

// ==================== UPDATE TRIP ====================
const updateTrip = async (req, res) => {
  try {
    const { tripId } = req.params;
    const userId = req.user.uid;
    const updates = req.body;

    console.log('Updating trip:', tripId, 'for user:', userId);

    const tripRef = db.collection('trips').doc(tripId);
    const tripDoc = await tripRef.get();

    if (!tripDoc.exists) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    if (tripDoc.data().userId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to update this trip'
      });
    }

    await tripRef.update({
      ...updates,
      updatedAt: new Date().toISOString()
    });

    console.log('Trip updated successfully');

    res.json({
      success: true,
      message: 'Trip updated successfully'
    });
  } catch (error) {
    console.error('Update Trip Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update trip',
      error: error.message
    });
  }
};

// ==================== DELETE TRIP ====================
const deleteTrip = async (req, res) => {
  try {
    const { tripId } = req.params;
    const userId = req.user.uid;

    console.log('Deleting trip:', tripId, 'for user:', userId);

    const tripRef = db.collection('trips').doc(tripId);
    const tripDoc = await tripRef.get();

    if (!tripDoc.exists) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    if (tripDoc.data().userId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to delete this trip'
      });
    }

    // Delete all associated expenses first
    const expensesSnapshot = await db.collection('expenses')
      .where('tripId', '==', tripId)
      .get();

    const batch = db.batch();
    expensesSnapshot.forEach(doc => {
      batch.delete(doc.ref);
    });
    
    // Delete the trip
    batch.delete(tripRef);
    await batch.commit();

    console.log('Trip and associated expenses deleted successfully');

    res.json({
      success: true,
      message: 'Trip and associated expenses deleted successfully'
    });
  } catch (error) {
    console.error('Delete Trip Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete trip',
      error: error.message
    });
  }
};

// ==================== HELPER FUNCTIONS ====================
function calculateDays(start, end) {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const diffTime = Math.abs(endDate - startDate);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays + 1;
}

async function getWeatherForecast(city, startDate, endDate) {
  const forecast = [];
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    try {
      const weather = await weatherService.getForecast(city, d);
      forecast.push({
        date: new Date(d).toISOString().split('T')[0],
        ...weather
      });
    } catch (error) {
      console.log(`Weather fetch failed for ${city} on ${d}:`, error.message);
      // Add default weather for this day
      forecast.push({
        date: new Date(d).toISOString().split('T')[0],
        temperature: 25,
        condition: 'Sunny',
        recommendation: 'Good weather for outdoor activities'
      });
    }
  }
  
  return forecast;
}

function createFallbackItinerary(destination, duration, budget, travelers) {
  const cityName = typeof destination === 'string' ? destination : destination.city;
  const dailyBudget = budget.total / duration;
  
  const activities = [
    {
      time: "09:00",
      activity: `Explore ${cityName}`,
      location: "City Center",
      description: "Discover local attractions and culture",
      cost: dailyBudget * 0.3,
      indoor: false
    },
    {
      time: "13:00",
      activity: "Lunch Break",
      location: "Local Restaurant",
      description: "Try authentic local cuisine",
      cost: dailyBudget * 0.2,
      indoor: true
    },
    {
      time: "15:00",
      activity: "Sightseeing",
      location: "Popular Spots",
      description: "Visit main attractions",
      cost: dailyBudget * 0.3,
      indoor: false
    },
    {
      time: "19:00",
      activity: "Dinner",
      location: "Recommended Restaurant",
      description: "Enjoy evening meal",
      cost: dailyBudget * 0.2,
      indoor: true
    }
  ];

  const itinerary = [];
  const startDate = new Date();
  
  for (let i = 0; i < duration; i++) {
    const currentDate = new Date(startDate);
    currentDate.setDate(startDate.getDate() + i);
    
    itinerary.push({
      day: i + 1,
      date: currentDate.toISOString().split('T')[0],
      theme: i === 0 ? "Arrival & Exploration" : 
             i === duration - 1 ? "Departure Day" : 
             `Day ${i + 1} in ${cityName}`,
      activities: activities.map(act => ({
        ...act,
        activity: i === duration - 1 && act.activity.includes("Dinner") ? 
                  "Farewell Dinner" : act.activity
      }))
    });
  }

  const games = [
    {
      name: "Travel Scavenger Hunt",
      description: "Find items like local food, landmarks, souvenirs",
      players: `${travelers.adults + travelers.children} players`,
      indoor: false,
      duration: "30-60 mins"
    },
    {
      name: "20 Questions",
      description: "Guess the landmark or local item",
      players: "2+ players",
      indoor: true,
      duration: "15-30 mins"
    },
    {
      name: "Photo Challenge",
      description: "Take creative photos at each location",
      players: "Any number",
      indoor: false,
      duration: "Ongoing"
    },
    {
      name: "Local Trivia",
      description: "Learn fun facts about the destination",
      players: "All ages",
      indoor: true,
      duration: "20-40 mins"
    }
  ];

  return {
    dailyItinerary: itinerary,
    games: games,
    budgetEstimate: {
      total: budget.total,
      breakdown: {
        accommodation: budget.total * 0.4,
        food: budget.total * 0.3,
        activities: budget.total * 0.2,
        transport: budget.total * 0.1
      }
    }
  };
}

// ==================== EXPORT ALL FUNCTIONS ====================
module.exports = {
  createTrip,
  getUserTrips,
  getTrip,
  updateTrip,
  deleteTrip
};