const TripModel = {
  collectionName: 'trips',

  schema: {
    userId: { type: 'string', required: true },
    title: { type: 'string', required: true },
    destination: {
      type: 'object',
      required: true,
      properties: {
        city: { type: 'string', required: true },
        country: { type: 'string', required: true },
        coordinates: { lat: { type: 'number' }, lng: { type: 'number' } },
        placeId: { type: 'string' },
        imageUrl: { type: 'string' }
      }
    },
    startDate: { type: 'timestamp', required: true },
    endDate: { type: 'timestamp', required: true },
    duration: { type: 'number', required: true },
    budget: {
      type: 'object',
      required: true,
      properties: {
        total: { type: 'number', required: true },
        currency: { type: 'string', default: 'USD' },
        spent: { type: 'number', default: 0 },
        remaining: { type: 'number' },
        breakdown: {
          accommodation: { type: 'number', default: 0 },
          food: { type: 'number', default: 0 },
          activities: { type: 'number', default: 0 },
          transport: { type: 'number', default: 0 },
          miscellaneous: { type: 'number', default: 0 }
        }
      }
    },
    travelers: {
      type: 'object',
      required: true,
      properties: {
        adults: { type: 'number', default: 1 },
        children: { type: 'number', default: 0 },
        pets: { type: 'boolean', default: false }
      }
    },
    preferences: {
      type: 'object',
      properties: {
        interests: { type: 'array', default: [] },
        pace: { type: 'string', enum: ['relaxed', 'moderate', 'intensive'], default: 'moderate' },
        cuisine: { type: 'array', default: [] }
      }
    },
    itinerary: { type: 'array', required: true, default: [] },
    weatherForecast: { type: 'array', default: [] },
    games: { type: 'array', default: [] },
    status: { 
      type: 'string', 
      enum: ['planning', 'confirmed', 'ongoing', 'completed', 'cancelled'],
      default: 'planning'
    },
    createdAt: { type: 'timestamp', required: true },
    updatedAt: { type: 'timestamp', required: true }
  },

  validate: (data) => {
    if (!data.destination?.city || !data.destination?.country) return false;
    if (!data.startDate || !data.endDate) return false;
    if (!data.budget?.total || data.budget.total <= 0) return false;
    return true;
  },

  createDefault: (userId, tripData) => {
    const start = new Date(tripData.startDate);
    const end = new Date(tripData.endDate);
    const duration = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

    return {
      userId,
      title: tripData.title || `Trip to ${tripData.destination.city}`,
      destination: tripData.destination,
      startDate: tripData.startDate,
      endDate: tripData.endDate,
      duration,
      budget: {
        total: tripData.budget?.total || 0,
        currency: tripData.budget?.currency || 'USD',
        spent: 0,
        remaining: tripData.budget?.total || 0,
        breakdown: {
          accommodation: 0,
          food: 0,
          activities: 0,
          transport: 0,
          miscellaneous: 0
        }
      },
      travelers: tripData.travelers || { adults: 1, children: 0, pets: false },
      preferences: tripData.preferences || { interests: [], pace: 'moderate', cuisine: [] },
      itinerary: tripData.itinerary || [],
      weatherForecast: tripData.weatherForecast || [],
      games: tripData.games || [],
      status: 'planning',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }
};

module.exports = TripModel;