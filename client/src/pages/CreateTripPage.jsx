import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FiMap, FiCalendar, FiUsers, FiDollarSign, FiHeart, FiPlus, FiMinus } from 'react-icons/fi';
import { FaRobot, FaGlobeAsia } from 'react-icons/fa';
import api from '../services/api';
import toast from 'react-hot-toast';
import Tilt from 'react-parallax-tilt';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";

const CreateTripPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    title: '',
    destination: {
      city: '',
      country: ''
    },
    startDate: new Date(),
    endDate: new Date(new Date().setDate(new Date().getDate() + 7)),
    budget: {
      total: 50000,
      currency: 'INR'
    },
    travelers: {
      adults: 2,
      children: 0
    },
    interests: []
  });

  const [interestInput, setInterestInput] = useState('');

  const interestOptions = [
    'nature', 'beach', 'mountains', 'food', 'history', 'museums',
    'shopping', 'adventure', 'culture', 'nightlife', 'photography',
    'wildlife', 'trekking', 'skiing', 'yoga', 'spiritual', 'architecture'
  ];

  // Handle interest addition
  const handleAddInterest = () => {
    if (interestInput && !formData.interests.includes(interestInput)) {
      setFormData({
        ...formData,
        interests: [...formData.interests, interestInput]
      });
      setInterestInput('');
    }
  };

  // Handle interest removal
  const handleRemoveInterest = (interest) => {
    setFormData({
      ...formData,
      interests: formData.interests.filter(i => i !== interest)
    });
  };

  // Form submission
  // Replace your existing handleSubmit with this:
const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);

  try {
    console.log('Submitting trip data:', formData); // Debug log
    const response = await api.post('/trips', formData);
    console.log('Trip created response:', response); // Debug log
    
    toast.success('Trip created successfully!');
    
    // Make sure response has the correct structure
    if (response && response.tripId) {
      // Navigate to the trip details page
      navigate(`/trip/${response.tripId}`);
    } else if (response && response.data && response.data.tripId) {
      navigate(`/trip/${response.data.tripId}`);
    } else {
      console.error('Unexpected response structure:', response);
      toast.error('Trip created but could not redirect');
      navigate('/dashboard'); // Fallback to dashboard
    }
  } catch (error) {
    console.error('Create trip error:', error);
    toast.error(error.response?.data?.message || 'Failed to create trip');
  } finally {
    setLoading(false);
  }
};

  // Navigation between steps
  const nextStep = () => {
    if (currentStep === 1) {
      if (!formData.title || !formData.destination.city || !formData.destination.country) {
        toast.error('Please fill in all required fields');
        return;
      }
    }
    setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    setCurrentStep(currentStep - 1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-6xl mb-4"
          >
            ✨
          </motion.div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-secondary-600">
              Create Your Dream Trip
            </span>
          </h1>
          <p className="text-xl text-gray-600">
            Let our AI create the perfect itinerary for you
          </p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                  currentStep >= step 
                    ? 'bg-gradient-to-r from-primary-600 to-secondary-600 text-white' 
                    : 'bg-gray-200 text-gray-600'
                }`}>
                  {step}
                </div>
                {step < 3 && (
                  <div className={`w-24 h-1 mx-2 ${
                    currentStep > step ? 'bg-gradient-to-r from-primary-600 to-secondary-600' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-sm font-semibold text-gray-600">Basic Info</span>
            <span className="text-sm font-semibold text-gray-600">Details</span>
            <span className="text-sm font-semibold text-gray-600">Review</span>
          </div>
        </div>

        <Tilt tiltMaxAngleX={3} tiltMaxAngleY={3}>
          <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl p-8 border border-white/30">
            <form onSubmit={handleSubmit}>
              {/* Step 1: Basic Info */}
              {currentStep === 1 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">Basic Information</h2>
                  
                  {/* Trip Title */}
                  <div>
                    <label className="block text-gray-700 text-lg font-semibold mb-3">
                      Trip Title
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                      placeholder="e.g., Summer Vacation in Paris"
                      required
                    />
                  </div>

                  {/* Destination */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-gray-700 text-lg font-semibold mb-3">
                        City
                      </label>
                      <div className="relative">
                        <FiMap className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <input
                          type="text"
                          value={formData.destination.city}
                          onChange={(e) => setFormData({
                            ...formData,
                            destination: { ...formData.destination, city: e.target.value }
                          })}
                          className="w-full pl-12 pr-4 p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                          placeholder="Enter city"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-gray-700 text-lg font-semibold mb-3">
                        Country
                      </label>
                      <div className="relative">
                        <FaGlobeAsia className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <input
                          type="text"
                          value={formData.destination.country}
                          onChange={(e) => setFormData({
                            ...formData,
                            destination: { ...formData.destination, country: e.target.value }
                          })}
                          className="w-full pl-12 pr-4 p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                          placeholder="Enter country"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Dates */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-gray-700 text-lg font-semibold mb-3">
                        Start Date
                      </label>
                      <div className="relative">
                        <FiCalendar className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 z-10" />
                        <DatePicker
                          selected={formData.startDate}
                          onChange={(date) => setFormData({ ...formData, startDate: date })}
                          className="w-full pl-12 pr-4 p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                          dateFormat="yyyy-MM-dd"
                          minDate={new Date()}
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-gray-700 text-lg font-semibold mb-3">
                        End Date
                      </label>
                      <div className="relative">
                        <FiCalendar className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 z-10" />
                        <DatePicker
                          selected={formData.endDate}
                          onChange={(date) => setFormData({ ...formData, endDate: date })}
                          className="w-full pl-12 pr-4 p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                          dateFormat="yyyy-MM-dd"
                          minDate={formData.startDate}
                          required
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 2: Trip Details */}
              {currentStep === 2 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">Trip Details</h2>

                  {/* Budget */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-gray-700 text-lg font-semibold mb-3">
                        Total Budget
                      </label>
                      <div className="relative">
                        <FiDollarSign className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <input
                          type="number"
                          value={formData.budget.total}
                          onChange={(e) => setFormData({
                            ...formData,
                            budget: { ...formData.budget, total: parseInt(e.target.value) }
                          })}
                          className="w-full pl-12 pr-4 p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                          min="0"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-gray-700 text-lg font-semibold mb-3">
                        Currency
                      </label>
                      <select
                        value={formData.budget.currency}
                        onChange={(e) => setFormData({
                          ...formData,
                          budget: { ...formData.budget, currency: e.target.value }
                        })}
                        className="w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                      >
                        <option value="INR">INR (₹)</option>
                        <option value="USD">USD ($)</option>
                        <option value="EUR">EUR (€)</option>
                        <option value="GBP">GBP (£)</option>
                      </select>
                    </div>
                  </div>

                  {/* Travelers */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-gray-700 text-lg font-semibold mb-3">
                        Adults
                      </label>
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => setFormData({
                            ...formData,
                            travelers: { ...formData.travelers, adults: Math.max(1, formData.travelers.adults - 1) }
                          })}
                          className="p-3 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
                        >
                          <FiMinus />
                        </button>
                        <span className="text-2xl font-bold w-12 text-center">{formData.travelers.adults}</span>
                        <button
                          type="button"
                          onClick={() => setFormData({
                            ...formData,
                            travelers: { ...formData.travelers, adults: formData.travelers.adults + 1 }
                          })}
                          className="p-3 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
                        >
                          <FiPlus />
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-gray-700 text-lg font-semibold mb-3">
                        Children
                      </label>
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => setFormData({
                            ...formData,
                            travelers: { ...formData.travelers, children: Math.max(0, formData.travelers.children - 1) }
                          })}
                          className="p-3 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
                        >
                          <FiMinus />
                        </button>
                        <span className="text-2xl font-bold w-12 text-center">{formData.travelers.children}</span>
                        <button
                          type="button"
                          onClick={() => setFormData({
                            ...formData,
                            travelers: { ...formData.travelers, children: formData.travelers.children + 1 }
                          })}
                          className="p-3 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
                        >
                          <FiPlus />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Interests */}
                  <div>
                    <label className="block text-gray-700 text-lg font-semibold mb-3">
                      Interests
                    </label>
                    <div className="flex gap-2 mb-3">
                      <input
                        type="text"
                        value={interestInput}
                        onChange={(e) => setInterestInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddInterest())}
                        className="flex-1 p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                        placeholder="Add interests (e.g., beach, food, museums)"
                      />
                      <button
                        type="button"
                        onClick={handleAddInterest}
                        className="px-6 bg-gradient-to-r from-primary-600 to-secondary-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                      >
                        Add
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {formData.interests.map((interest, index) => (
                        <span
                          key={index}
                          className="px-3 py-2 bg-primary-100 text-primary-800 rounded-full text-sm font-semibold flex items-center gap-2"
                        >
                          #{interest}
                          <button
                            type="button"
                            onClick={() => handleRemoveInterest(interest)}
                            className="hover:text-red-600 transition-colors"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 3: Review */}
              {currentStep === 3 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">Review Your Trip</h2>
                  
                  <div className="bg-gray-50 rounded-2xl p-6 space-y-4">
                    <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                      <span className="text-gray-600">Trip Title</span>
                      <span className="font-semibold">{formData.title}</span>
                    </div>
                    <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                      <span className="text-gray-600">Destination</span>
                      <span className="font-semibold">{formData.destination.city}, {formData.destination.country}</span>
                    </div>
                    <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                      <span className="text-gray-600">Dates</span>
                      <span className="font-semibold">
                        {formData.startDate.toLocaleDateString()} - {formData.endDate.toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                      <span className="text-gray-600">Duration</span>
                      <span className="font-semibold">
                        {Math.ceil((formData.endDate - formData.startDate) / (1000 * 60 * 60 * 24)) + 1} days
                      </span>
                    </div>
                    <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                      <span className="text-gray-600">Budget</span>
                      <span className="font-semibold">{formData.budget.currency} {formData.budget.total.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                      <span className="text-gray-600">Travelers</span>
                      <span className="font-semibold">{formData.travelers.adults} Adults, {formData.travelers.children} Children</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Interests</span>
                      <div className="flex flex-wrap gap-2 justify-end">
                        {formData.interests.map((interest, index) => (
                          <span key={index} className="px-2 py-1 bg-primary-100 text-primary-800 rounded-full text-xs">
                            #{interest}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* AI Message */}
                  <div className="bg-blue-50 rounded-2xl p-6">
                    <div className="flex items-start gap-4">
                      <FaRobot className="text-4xl text-primary-600" />
                      <div>
                        <h3 className="font-semibold text-gray-800 mb-2">AI-Powered Planning</h3>
                        <p className="text-gray-600">
                          Our AI will create a personalized itinerary based on your preferences,
                          including activities, restaurant recommendations, and travel tips.
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between mt-8">
                {currentStep > 1 && (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={prevStep}
                    className="px-8 py-3 border-2 border-primary-600 text-primary-600 rounded-xl font-semibold hover:bg-primary-50 transition-colors"
                  >
                    Previous
                  </motion.button>
                )}
                {currentStep < 3 ? (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={nextStep}
                    className="ml-auto px-8 py-3 bg-gradient-to-r from-primary-600 to-secondary-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all"
                  >
                    Next
                  </motion.button>
                ) : (
                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="ml-auto px-8 py-3 bg-gradient-to-r from-primary-600 to-secondary-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Creating...
                      </div>
                    ) : (
                      'Create Trip'
                    )}
                  </motion.button>
                )}
              </div>
            </form>
          </div>
        </Tilt>
      </motion.div>
    </div>
  );
};

export default CreateTripPage;