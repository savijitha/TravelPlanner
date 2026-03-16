import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiSun, FiCloud, FiCloudRain, FiWind } from 'react-icons/fi';
import { FaUsers, FaMapMarkerAlt } from 'react-icons/fa';
import api from '../../services/api';
import Loader from '../Common/Loader';

const GameSuggestions = ({ location, weather, groupSize }) => {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchGames();
  }, [location, weather, groupSize]);

  const fetchGames = async () => {
    try {
      const data = await api.get('/ai/games', {
        params: { location, weather, groupSize }
      });
      setGames(data.games || []);
    } catch (error) {
      console.error('Failed to fetch games');
      setGames(getDefaultGames());
    } finally {
      setLoading(false);
    }
  };

  const getDefaultGames = () => {
    return [
      {
        name: "20 Questions",
        description: "One person thinks of something, others ask yes/no questions to guess it",
        players: "2+ players",
        indoor: true,
        duration: "15-30 mins",
        materials: "None"
      },
      {
        name: "I Spy",
        description: "Spot something and others guess what it is",
        players: "2+ players",
        indoor: false,
        duration: "10-20 mins",
        materials: "None"
      },
      {
        name: "Travel Bingo",
        description: "Create bingo cards with things you might see during your trip",
        players: "Any number",
        indoor: false,
        duration: "Ongoing",
        materials: "Paper, pens"
      },
      {
        name: "Story Chain",
        description: "Each person adds a sentence to create a collaborative story",
        players: "3+ players",
        indoor: true,
        duration: "20-40 mins",
        materials: "None"
      }
    ];
  };

  const getWeatherIcon = (weather) => {
    switch(weather?.toLowerCase()) {
      case 'sunny': return <FiSun className="text-yellow-500" />;
      case 'cloudy': return <FiCloud className="text-gray-500" />;
      case 'rainy': return <FiCloudRain className="text-blue-500" />;
      default: return <FiWind className="text-gray-400" />;
    }
  };

  const filteredGames = games.filter(game => 
    filter === 'all' ? true : game.indoor === (filter === 'indoor')
  );

  if (loading) {
    return (
      <div className="bg-white rounded-3xl shadow-xl p-8 text-center">
        <Loader />
        <p className="mt-4 text-gray-600">Finding fun games for you...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl shadow-xl p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold mb-2">🎮 Travel Games</h2>
          <p className="text-gray-600 flex items-center gap-4">
            <span className="flex items-center gap-1">
              <FaMapMarkerAlt className="text-primary-600" />
              {location}
            </span>
            <span className="flex items-center gap-1">
              <FaUsers className="text-primary-600" />
              {groupSize} players
            </span>
            <span className="flex items-center gap-1">
              {getWeatherIcon(weather)}
              {weather || 'Unknown'}
            </span>
          </p>
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-xl font-semibold transition-all ${
              filter === 'all'
                ? 'bg-gradient-to-r from-primary-600 to-secondary-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('outdoor')}
            className={`px-4 py-2 rounded-xl font-semibold transition-all ${
              filter === 'outdoor'
                ? 'bg-gradient-to-r from-primary-600 to-secondary-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Outdoor
          </button>
          <button
            onClick={() => setFilter('indoor')}
            className={`px-4 py-2 rounded-xl font-semibold transition-all ${
              filter === 'indoor'
                ? 'bg-gradient-to-r from-primary-600 to-secondary-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Indoor
          </button>
        </div>
      </div>

      {/* Games Grid */}
      {filteredGames.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🎲</div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2">No games found</h3>
          <p className="text-gray-600">Try adjusting your filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredGames.map((game, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 border border-gray-200 hover:shadow-xl transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">{game.name}</h3>
                  <div className="flex items-center gap-3 text-sm">
                    <span className="flex items-center gap-1 text-primary-600">
                      <FaUsers />
                      {game.players}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      game.indoor 
                        ? 'bg-purple-100 text-purple-800'
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {game.indoor ? '🏠 Indoor' : '🌳 Outdoor'}
                    </span>
                    {game.duration && (
                      <span className="text-gray-500 text-xs">
                        ⏱️ {game.duration}
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-3xl">
                  {game.indoor ? '🏠' : '🌳'}
                </div>
              </div>
              <p className="text-gray-600 mb-3">{game.description}</p>
              {game.materials && (
                <p className="text-sm text-gray-500">
                  <span className="font-semibold">Materials:</span> {game.materials}
                </p>
              )}
              {game.instructions && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  className="mt-4 text-primary-600 font-semibold text-sm flex items-center gap-1"
                >
                  View Instructions →
                </motion.button>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* Tips Section */}
      <div className="mt-8 p-6 bg-blue-50 rounded-2xl">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">💡 Travel Game Tips</h3>
        <ul className="space-y-2 text-gray-600">
          <li>• Pack a small deck of cards - they're great for any situation</li>
          <li>• Download games that don't require internet before your trip</li>
          <li>• Involve locals in your games - they might teach you new ones!</li>
          <li>• Take photos of your game moments for memories</li>
          <li>• Adapt games based on your location and available materials</li>
        </ul>
      </div>
    </div>
  );
};

export default GameSuggestions;