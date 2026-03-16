import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiMap, FiCalendar, FiUsers, FiDollarSign, FiEdit2, FiTrash2 } from 'react-icons/fi';
import api from '../services/api';
import toast from 'react-hot-toast';
import Loader from '../components/Common/Loader';
import ItineraryDay from '../components/Trips/ItineraryDay';
import ExpenseTracker from '../components/Trips/ExpenseTracker';
import AIChatbot from '../components/AI/AIChatbot';
import GameSuggestions from '../components/AI/GameSuggestions';

const TripDetailPage = () => {
  const { tripId } = useParams();
  const navigate = useNavigate();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('itinerary');

  useEffect(() => {
    fetchTripDetails();
  }, [tripId]);

  const fetchTripDetails = async () => {
    try {
      const data = await api.get(`/trips/${tripId}`);
      setTrip(data.trip);
    } catch (error) {
      toast.error('Failed to fetch trip details');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };
// Add this function inside your TripDetailPage component
const handleBudgetUpdate = (updatedBudget) => {
  setTrip(prevTrip => ({
    ...prevTrip,
    budget: updatedBudget
  }));
};

// Then in your ExpenseTracker component, pass this function:
{activeTab === 'expenses' && (
  <ExpenseTracker 
    tripId={tripId} 
    budget={trip.budget} 
    onBudgetUpdate={handleBudgetUpdate}
  />
)};


  const handleDeleteTrip = async () => {
    if (window.confirm('Are you sure you want to delete this trip?')) {
      try {
        await api.delete(`/trips/${tripId}`);
        toast.success('Trip deleted successfully');
        navigate('/dashboard');
      } catch (error) {
        toast.error('Failed to delete trip');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  if (!trip) return null;

  const startDate = new Date(trip.startDate);
  const endDate = new Date(trip.endDate);
  const duration = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Back Button */}
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate(-1)}
          className="mb-6 flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors"
        >
          <FiArrowLeft />
          <span>Back to Dashboard</span>
        </motion.button>

        {/* Trip Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl p-8 mb-8 border border-white/30"
        >
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-800 mb-2">{trip.title}</h1>
              <p className="text-xl text-gray-600 flex items-center gap-2">
                <FiMap className="text-primary-600" />
                {trip.destination.city}, {trip.destination.country}
              </p>
            </div>
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate(`/edit-trip/${tripId}`)}
                className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors"
              >
                <FiEdit2 />
                Edit
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleDeleteTrip}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors"
              >
                <FiTrash2 />
                Delete
              </motion.button>
            </div>
          </div>

          {/* Trip Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            <div className="bg-blue-50 rounded-xl p-4">
              <FiCalendar className="text-blue-600 text-xl mb-2" />
              <p className="text-sm text-gray-600">Duration</p>
              <p className="text-lg font-semibold">{duration} Days</p>
              <p className="text-xs text-gray-500">
                {startDate.toLocaleDateString()} - {endDate.toLocaleDateString()}
              </p>
            </div>
            <div className="bg-green-50 rounded-xl p-4">
              <FiUsers className="text-green-600 text-xl mb-2" />
              <p className="text-sm text-gray-600">Travelers</p>
              <p className="text-lg font-semibold">{trip.travelers.adults} Adults</p>
              {trip.travelers.children > 0 && (
                <p className="text-xs text-gray-500">{trip.travelers.children} Children</p>
              )}
            </div>
            <div className="bg-purple-50 rounded-xl p-4">
              <FiDollarSign className="text-purple-600 text-xl mb-2" />
              <p className="text-sm text-gray-600">Budget</p>
              <p className="text-lg font-semibold">
                ₹{trip.budget.total.toLocaleString()} {trip.budget.currency}
              </p>
              <p className="text-xs text-gray-500">Spent: ₹{trip.budget.spent.toLocaleString()}</p>
            </div>
            <div className="bg-orange-50 rounded-xl p-4">
              <div className="text-orange-600 text-xl mb-2">🎯</div>
              <p className="text-sm text-gray-600">Interests</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {trip.preferences?.interests?.slice(0, 2).map((interest, i) => (
                  <span key={i} className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded-full">
                    {interest}
                  </span>
                ))}
                {trip.preferences?.interests?.length > 2 && (
                  <span className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded-full">
                    +{trip.preferences.interests.length - 2}
                  </span>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b border-gray-200">
          {['itinerary', 'expenses', 'games'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 font-semibold capitalize transition-colors relative ${
                activeTab === tab
                  ? 'text-primary-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              {tab}
              {activeTab === tab && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600"
                />
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'itinerary' && (
            <ItineraryDay itinerary={trip.itinerary} />
          )}
          {activeTab === 'expenses' && (
            <ExpenseTracker tripId={tripId} budget={trip.budget} />
          )}
          {activeTab === 'games' && (
            <GameSuggestions 
              location={trip.destination.city}
              weather={trip.weatherForecast?.[0]?.condition}
              groupSize={trip.travelers.adults + (trip.travelers.children || 0)}
            />
          )}
        </motion.div>

        {/* AI Chatbot */}
        <AIChatbot tripId={tripId} tripContext={trip} />
      </div>
    </div>
  );
};

export default TripDetailPage;