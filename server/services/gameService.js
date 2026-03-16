class GameService {
  getGamesByLocation(location, weather, groupSize) {
    const games = {
      outdoor: [
        {
          name: "Scavenger Hunt",
          description: "Find items like a red car, a dog, or a specific landmark",
          players: "Any number",
          duration: "30-60 mins"
        },
        {
          name: "Photo Challenge",
          description: "Take creative photos at different spots",
          players: "2+",
          duration: "Flexible"
        },
        {
          name: "Travel Bingo",
          description: "Spot things on your bingo card",
          players: "Any",
          duration: "Ongoing"
        }
      ],
      indoor: [
        {
          name: "20 Questions",
          description: "Guess what the person is thinking of",
          players: "2+",
          duration: "15-30 mins"
        },
        {
          name: "Story Building",
          description: "Each person adds a sentence to create a story",
          players: "3+",
          duration: "20-40 mins"
        },
        {
          name: "Card Games",
          description: "UNO, Crazy Eights, or Go Fish",
          players: "2-6",
          duration: "30-60 mins"
        }
      ],
      roadTrip: [
        {
          name: "License Plate Game",
          description: "Spot plates from different states/countries",
          players: "Any",
          duration: "Ongoing"
        },
        {
          name: "Alphabet Game",
          description: "Find words starting with each letter A-Z",
          players: "2+",
          duration: "30-45 mins"
        }
      ]
    };

    if (weather && (weather.includes('Rain') || weather.includes('Storm'))) {
      return games.indoor;
    } else if (location && (location.includes('Beach') || location.includes('Park'))) {
      return games.outdoor;
    } else {
      return [...games.outdoor, ...games.indoor];
    }
  }

  getTravelGames() {
    return [
      {
        name: "I Spy",
        instructions: "One person spots something and says 'I spy with my little eye...' others guess",
        bestFor: "All ages"
      },
      {
        name: "Name That Tune",
        instructions: "Hum a song, others guess the tune",
        bestFor: "Music lovers"
      },
      {
        name: "Would You Rather",
        instructions: "Take turns asking 'Would you rather...' questions",
        bestFor: "Older kids and adults"
      }
    ];
  }
}

module.exports = new GameService();