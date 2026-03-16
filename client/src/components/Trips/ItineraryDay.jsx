import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSun, FiCloud, FiMapPin, FiClock, FiDollarSign, FiCalendar, FiChevronDown, FiChevronUp } from 'react-icons/fi';  // Added FiCalendar here

const ItineraryDay = ({ itinerary }) => {
  const [expandedDay, setExpandedDay] = useState(0);

  if (!itinerary || itinerary.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-3xl shadow-xl">
        <div className="text-6xl mb-4">📅</div>
        <h3 className="text-2xl font-bold text-gray-800 mb-2">No itinerary yet</h3>
        <p className="text-gray-600">Check back later for your AI-generated plan</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {itinerary.map((day, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100"
        >
          {/* Day Header */}
          <div
            onClick={() => setExpandedDay(expandedDay === index ? -1 : index)}
            className="p-6 cursor-pointer hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-r from-primary-600 to-secondary-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                  {day.day}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800">
                    Day {day.day}: {day.theme || `Explore ${day.activities?.[0]?.location || 'Destination'}`}
                  </h3>
                  <p className="text-gray-600 flex items-center gap-2 mt-1">
                    <FiCalendar className="text-primary-600" />  {/* This was causing the error */}
                    {new Date(day.date).toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                {day.weather && (
                  <div className="flex items-center gap-2 text-gray-600">
                    {day.weather.condition === 'Sunny' ? <FiSun className="text-yellow-500" /> : <FiCloud className="text-gray-400" />}
                    <span>{day.weather.temperature}°C</span>
                  </div>
                )}
                <button className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                  {expandedDay === index ? <FiChevronUp /> : <FiChevronDown />}
                </button>
              </div>
            </div>
          </div>

          {/* Day Activities */}
          <AnimatePresence>
            {expandedDay === index && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="border-t border-gray-100"
              >
                <div className="p-6 space-y-4">
                  {day.activities?.map((activity, actIndex) => (
                    <motion.div
                      key={actIndex}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: actIndex * 0.05 }}
                      className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                    >
                      <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-xl flex flex-col items-center justify-center text-primary-700">
                        <FiClock className="text-xl" />
                        <span className="text-sm font-semibold">{activity.time}</span>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-800">{activity.activity}</h4>
                        <p className="text-sm text-gray-600 mt-1 flex items-center gap-2">
                          <FiMapPin className="text-primary-600" />
                          {activity.location}
                        </p>
                        <p className="text-gray-700 mt-2">{activity.description}</p>
                        {activity.tip && (
                          <p className="text-sm text-primary-600 mt-2 bg-primary-50 p-2 rounded-lg">
                            💡 Tip: {activity.tip}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1 text-lg font-semibold text-green-600">
                          <FiDollarSign />
                          {activity.cost}
                        </div>
                        <span className="text-xs text-gray-500">
                          {activity.indoor ? '🏠 Indoor' : '🌳 Outdoor'}
                        </span>
                      </div>
                    </motion.div>
                  ))}

                  {/* Meals Section */}
                  {day.meals && (
                    <div className="mt-6 p-4 bg-orange-50 rounded-xl">
                      <h4 className="font-semibold text-gray-800 mb-3">🍽️ Meals</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {day.meals.breakfast && (
                          <div className="text-center">
                            <span className="text-sm text-gray-600">Breakfast</span>
                            <p className="font-semibold">{day.meals.breakfast}</p>
                          </div>
                        )}
                        {day.meals.lunch && (
                          <div className="text-center">
                            <span className="text-sm text-gray-600">Lunch</span>
                            <p className="font-semibold">{day.meals.lunch}</p>
                          </div>
                        )}
                        {day.meals.dinner && (
                          <div className="text-center">
                            <span className="text-sm text-gray-600">Dinner</span>
                            <p className="font-semibold">{day.meals.dinner}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Daily Summary */}
                  <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-200">
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-gray-600">Daily Budget:</span>
                      <span className="font-semibold text-green-600">
                        ₹{day.dailyBudget || day.activities?.reduce((sum, act) => sum + (act.cost || 0), 0)}
                      </span>
                    </div>
                    {day.weatherNote && (
                      <div className="text-sm text-gray-600 flex items-center gap-2">
                        <FiSun className="text-yellow-500" />
                        {day.weatherNote}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      ))}
    </div>
  );
};

export default ItineraryDay;