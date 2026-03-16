const axios = require('axios');

class WeatherService {
  constructor() {
    this.apiKey = process.env.OPENWEATHER_API_KEY;
    this.baseUrl = 'https://api.openweathermap.org/data/2.5';
  }

  async getForecast(city, date) {
    try {
      const response = await axios.get(`${this.baseUrl}/forecast`, {
        params: {
          q: city,
          appid: this.apiKey,
          units: 'metric'
        }
      });

      return this.processForecast(response.data, date);
    } catch (error) {
      console.error('Weather API Error:', error);
      return this.getMockWeather(city, date);
    }
  }

  processForecast(data, targetDate) {
    const targetDay = new Date(targetDate).toDateString();
    const forecast = data.list.find(item => {
      const itemDate = new Date(item.dt * 1000).toDateString();
      return itemDate === targetDay;
    });

    if (!forecast) return this.getMockWeather('', targetDate);

    return {
      temperature: forecast.main.temp,
      condition: forecast.weather[0].main,
      description: forecast.weather[0].description,
      humidity: forecast.main.humidity,
      windSpeed: forecast.wind.speed,
      icon: forecast.weather[0].icon,
      recommendation: this.getActivityRecommendation(forecast.weather[0].main)
    };
  }

  getActivityRecommendation(condition) {
    const recommendations = {
      Clear: "Perfect for outdoor activities! Don't forget sunscreen.",
      Clouds: "Good for both indoor and outdoor activities.",
      Rain: "Best for indoor attractions, museums, and cafes.",
      Snow: "Great for winter activities if prepared.",
      Thunderstorm: "Stay indoors and enjoy local indoor attractions."
    };
    return recommendations[condition] || "Check local weather before planning.";
  }

  getMockWeather(city, date) {
    const conditions = ['Sunny', 'Partly Cloudy', 'Clear', 'Mild'];
    return {
      temperature: Math.floor(Math.random() * 15) + 20,
      condition: conditions[Math.floor(Math.random() * conditions.length)],
      recommendation: "Weather looks good for outdoor activities."
    };
  }
}

module.exports = new WeatherService();