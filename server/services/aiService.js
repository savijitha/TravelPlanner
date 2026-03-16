const { GoogleGenerativeAI } = require('@google/generative-ai');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

class AIService {
  constructor() {
    const API_KEY = process.env.GOOGLE_AI_API_KEY;
    
    console.log('🤖 AI Service Constructor:');
    console.log('  - API Key exists:', !!API_KEY);
    console.log('  - API Key length:', API_KEY ? API_KEY.length : 0);
    
    if (!API_KEY) {
      throw new Error('Google AI API key is required');
    }
    
    this.genAI = new GoogleGenerativeAI(API_KEY);
    
    // Use the latest available models (2025-2026)
    this.availableModels = [
      "models/gemini-2.5-flash",
      "models/gemini-2.5-pro",
      "models/gemini-2.0-flash",
      "models/gemini-2.0-flash-001"
    ];
    
    console.log('✅ AI Service initialized with model support for Gemini 2.5/2.0');
  }

  // ============ CHAT RESPONSE METHOD ============
  async getChatResponse(message, tripContext) {
    console.log('\n========== AI CHAT ==========');
    console.log('💬 User message:', message);
    
    // Extract destination intelligently
    let destination = this.extractDestination(message, tripContext);
    console.log('🌍 Using destination:', destination);
    
    // Try each available model until one works
    for (const modelName of this.availableModels) {
      try {
        console.log(`📝 Trying model: ${modelName}`);
        const model = this.genAI.getGenerativeModel({ model: modelName });
        
        const prompt = this.buildChatPrompt(message, destination);
        
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        
        console.log(`✅ Success with model: ${modelName}`);
        return text;
        
      } catch (modelError) {
        console.log(`❌ Model ${modelName} failed:`, modelError.message.substring(0, 100));
        // Continue to next model
      }
    }
    
    // If all models fail, use intelligent fallback
    console.error('❌ All models failed, using intelligent fallback');
    return this.getIntelligentResponse(message, destination);
  }

  // ============ GENERATE TRIP PLAN ============
  async generateTripPlan(userInput) {
    console.log('\n========== AI TRIP PLAN GENERATION ==========');
    console.log('📥 Input received:', JSON.stringify(userInput, null, 2));
    
    // Try each available model
    for (const modelName of this.availableModels) {
      try {
        console.log(`📝 Trying model: ${modelName}`);
        const model = this.genAI.getGenerativeModel({ model: modelName });
        
        const prompt = this.buildTripPrompt(userInput);
        
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        
        const parsedResponse = this.parseAIResponse(text);
        if (parsedResponse) {
          console.log(`✅ Success with model: ${modelName}`);
          return parsedResponse;
        }
      } catch (modelError) {
        console.log(`❌ Model ${modelName} failed:`, modelError.message.substring(0, 100));
      }
    }
    
    // If all AI models fail, throw error (let controller handle fallback)
    throw new Error('All AI models failed to generate trip plan');
  }

  // ============ EXTRACT DESTINATION INTELLIGENTLY ============
  extractDestination(message, tripContext) {
    const lowerMessage = message.toLowerCase();
    
    // Common destinations database for detection
    const destinations = {
      'kashmir': ['kashmir', 'srinagar', 'gulmarg', 'pahalgam', 'sonamarg', 'dal lake'],
      'jammu': ['jammu', 'vaishno devi', 'katra', 'patnitop'],
      'varkala': ['varkala', 'varkala beach'],
      'goa': ['goa', 'panaji', 'baga', 'calangute'],
      'kerala': ['kerala', 'kochi', 'munnar', 'alleppey'],
      'paris': ['paris', 'france'],
      'london': ['london', 'uk', 'england'],
      'new york': ['new york', 'nyc', 'manhattan'],
      'tokyo': ['tokyo', 'japan'],
      'dubai': ['dubai', 'uae'],
      'singapore': ['singapore'],
      'bangkok': ['bangkok', 'thailand'],
      'rome': ['rome', 'roma', 'italy'],
      'barcelona': ['barcelona', 'spain'],
      'mumbai': ['mumbai', 'bombay'],
      'delhi': ['delhi', 'new delhi'],
      'jaipur': ['jaipur', 'pink city'],
      'agra': ['agra', 'taj mahal']
    };
    
    // Check if message mentions any destination
    for (const [dest, keywords] of Object.entries(destinations)) {
      for (const keyword of keywords) {
        if (lowerMessage.includes(keyword)) {
          return dest;
        }
      }
    }
    
    // If no destination in message, use trip context
    if (tripContext) {
      if (typeof tripContext === 'string') return tripContext;
      if (tripContext.destination) {
        if (typeof tripContext.destination === 'string') return tripContext.destination;
        if (tripContext.destination.city) return tripContext.destination.city;
      }
      if (tripContext.city) return tripContext.city;
    }
    
    return 'your destination';
  }

  // ============ BUILD CHAT PROMPT ============
  buildChatPrompt(message, destination) {
    return `You are a knowledgeable travel assistant specializing in ${destination}.

User Question: "${message}"

Provide a helpful, detailed response about ${destination} that includes:
1. Specific recommendations relevant to the question
2. Practical tips for travelers
3. Local insights and cultural notes
4. Any relevant costs, timing, or booking advice
5. Must-visit places, local cuisine, and hidden gems

Keep the response friendly, informative, and well-structured. Use bullet points for easy reading.`;
  }

  // ============ BUILD TRIP PROMPT ============
  buildTripPrompt(input) {
    const { destination, startDate, endDate, budget, travelers, interests } = input;
    const cityName = typeof destination === 'string' ? destination : destination.city;
    const countryName = destination.country || '';
    
    // Calculate duration
    const start = new Date(startDate);
    const end = new Date(endDate);
    const duration = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
    
    return `You are an expert travel planner. Create a detailed ${duration}-day itinerary for ${cityName}, ${countryName}.

TRIP DETAILS:
- Destination: ${cityName}, ${countryName}
- Dates: ${startDate} to ${endDate} (${duration} days)
- Travelers: ${travelers.adults} adults, ${travelers.children || 0} children
- Total Budget: ${budget.total} ${budget.currency}
- Interests: ${interests.join(', ')}

INSTRUCTIONS:
1. Create a UNIQUE day-by-day itinerary with specific attractions, restaurants, and activities for ${cityName}
2. Each day must have DIFFERENT activities - no repeating
3. Match activities to the user's interests: ${interests.join(', ')}
4. Include real, existing places in ${cityName}
5. Consider local cuisine, culture, and seasonal factors
6. Distribute the budget reasonably across days
7. Include estimated costs for activities and meals
8. Add practical tips for each day (best time to visit, booking advice, etc.)

Return ONLY a valid JSON object with this EXACT structure:
{
  "dailyItinerary": [
    {
      "day": 1,
      "date": "${startDate}",
      "theme": "Brief theme for the day",
      "activities": [
        {
          "time": "09:00",
          "activity": "Specific activity name",
          "location": "Specific place name with address",
          "description": "Detailed description including what to expect",
          "cost": 0,
          "indoor": true,
          "tip": "Practical tip for this activity"
        }
      ],
      "meals": {
        "breakfast": "Recommended breakfast spot",
        "lunch": "Recommended lunch spot",
        "dinner": "Recommended dinner spot"
      },
      "dailyBudget": 0,
      "weatherNote": "Weather consideration for the day"
    }
  ],
  "games": [
    {
      "name": "Game name",
      "description": "How to play",
      "players": "Number of players",
      "indoor": true,
      "duration": "30-60 mins"
    }
  ],
  "budgetEstimate": {
    "total": ${budget.total},
    "breakdown": {
      "accommodation": 0,
      "food": 0,
      "activities": 0,
      "transport": 0,
      "shopping": 0,
      "miscellaneous": 0
    }
  },
  "travelTips": [
    "Tip 1",
    "Tip 2",
    "Tip 3"
  ],
  "localCuisine": [
    "Dish 1 - description",
    "Dish 2 - description"
  ]
}`;
  }

  // ============ PARSE AI RESPONSE ============
  parseAIResponse(text) {
    try {
      // Try to extract JSON from the response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        // Validate the structure
        if (parsed.dailyItinerary && Array.isArray(parsed.dailyItinerary)) {
          return parsed;
        }
      }
      return null;
    } catch (error) {
      console.error('Parse Error:', error.message);
      return null;
    }
  }

  // ============ INTELLIGENT FALLBACK RESPONSES ============
  getIntelligentResponse(message, destination) {
    const lowerMessage = message.toLowerCase();
    const lowerDest = destination.toLowerCase();
    
    // Kashmir response
    if (lowerDest.includes('kashmir') || lowerDest.includes('srinagar') || lowerDest.includes('gulmarg')) {
      if (lowerMessage.includes('snow') || lowerMessage.includes('ski')) {
        return `❄️ **Snow Activities in Kashmir:**

**Gulmarg - The Meadow of Snow:**
• **Gulmarg Gondola** - One of the highest cable cars in the world (Phase 1: ₹800, Phase 2: ₹950)
• **Skiing & Snowboarding** - Rentals available (₹1000-2000 per day)
• **Snow Tubing & Sledding** - Fun for all ages (₹300-500 per hour)
• **Snow Trekking** - Guided treks to Khilanmarg (₹1500-2500)

**Best Time for Snow:** December to February
**Accommodation:** Book in advance during peak season
**Tips:** Carry thermal wear, gloves, and sunscreen (snow reflects UV!)`;
      }
      
      if (lowerMessage.includes('food') || lowerMessage.includes('eat')) {
        return `🍛 **Kashmiri Cuisine Must-Try:**

**Signature Wazwan Dishes:**
• **Rogan Josh** - Aromatic lamb curry (₹300-500)
• **Gushtaba** - Spiced meatballs in yogurt gravy (₹350-550)
• **Yakhni** - Yogurt-based mutton curry (₹250-450)
• **Dum Aloo** - Potatoes in rich gravy (₹200-350)
• **Modur Pulav** - Sweet saffron rice (₹150-250)

**Beverages:**
• **Kahwa** - Green tea with saffron and nuts (₹50-100)
• **Noon Chai** - Pink salty tea (₹30-60)

**Best Restaurants:**
• Ahdoos (Srinagar) - Oldest restaurant
• Mughal Darbar (Srinagar) - Authentic Wazwan
• Shamyana Restaurant (Dal Lake) - Floating experience

💡 **Tip:** Try a traditional Wazwan feast (36-course meal) for the full experience!`;
      }
    }
    
    // Jammu response
    if (lowerDest.includes('jammu')) {
      if (lowerMessage.includes('temple') || lowerMessage.includes('pilgrimage')) {
        return `🛕 **Temples & Pilgrimage in Jammu:**

**Vaishno Devi Yatra:**
• **Distance:** 12 km trek from Katra base camp
• **Time:** 4-6 hours walk
• **Best Time:** March-October (avoid peak summer)
• **Helicopter Service:** Available from Katra (₹1600-2000 round trip)
• **Booking:** Register online at maavaishnodevi.org

**Other Important Temples:**
• **Raghunath Temple** - Largest temple complex in North India
• **Ranbireshwar Temple** - Shiva temple with huge lingam
• **Peer Kho Temple** - Ancient temple with cave shrine
• **Bahu Fort & Temple** - Historic fort with Kali temple

**Pilgrim Tips:**
• Book yatra slip online in advance
• Carry valid ID proof
• Wear comfortable walking shoes
• Book accommodation in Katra before trek`;
      }
    }
    
    // Varkala response
    if (lowerDest.includes('varkala')) {
      if (lowerMessage.includes('beach')) {
        return `🏖️ **Beaches in Varkala:**

**Main Beaches:**
• **Varkala Beach (Papanasam Beach)** - Main beach with cliffs (Entry: Free)
• **Black Sand Beach** - Unique black sand, less crowded (Entry: Free)
• **Odayam Beach** - Quiet fishing village vibe (Entry: Free)
• **Kappil Beach** - Backwaters meet the sea (Entry: Free)

**Activities:**
• Swimming (Nov-March safest)
• Sunbathing on the cliffs (₹100-200 for sunbeds)
• Ayurvedic massages on beach (₹500-1500 per session)
• Yoga classes (₹300-500 per class)
• Sunset photography at North Cliff

**Beach Shacks:**
• Café Del Mar - Mediterranean vibe
• Abba Restaurant & German Bakery
• The Juice Shack - Fresh juices
• Darjeeling Cafe - Rooftop seating

💡 **Tip:** Best time to visit is October to March. Avoid monsoon (June-August)!`;
      }
    }
    
    // Generic response for any destination
    return `**Travel Tips for ${destination}:**

**Popular Attractions:**
• Check TripAdvisor and Google Reviews for top-rated places
• Visit official tourism websites for updated information
• Ask locals for hidden gems - they know best!

**Practical Tips:**
• Book popular attractions online in advance
• Learn a few basic local phrases
• Carry local currency (not all places accept cards)
• Check weather forecast before packing
• Download offline maps (Google Maps offline)

**Food Recommendations:**
• Try local street food - often the most authentic!
• Visit morning markets for fresh produce
• Ask hotel staff for restaurant recommendations
• Check food blogs for hidden culinary spots

**Safety Tips:**
• Keep copies of important documents
• Share itinerary with family/friends
• Save emergency numbers
• Get travel insurance

What specific aspect of ${destination} would you like to know more about? I can provide detailed information about attractions, food, accommodation, transportation, or activities!`;
  }
}

module.exports = new AIService();