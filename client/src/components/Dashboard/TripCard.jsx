import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiCalendar, FiUsers, FiDollarSign, FiMap, FiMoreHorizontal } from 'react-icons/fi';
import Tilt from 'react-parallax-tilt';

const TripCard = ({ trip, index }) => {
  const startDate = new Date(trip.startDate);
  const endDate = new Date(trip.endDate);
  const duration = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;

  const getStatusColor = (status) => {
    switch(status) {
      case 'planning': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'confirmed': return 'bg-green-100 text-green-800 border-green-200';
      case 'ongoing': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'completed': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'planning': return '📝';
      case 'confirmed': return '✅';
      case 'ongoing': return '🚀';
      case 'completed': return '🎉';
      default: return '📌';
    }
  };

  const spentPercentage = (trip.budget.spent / trip.budget.total) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -10 }}
    >
      <Tilt tiltMaxAngleX={5} tiltMaxAngleY={5}>
        <Link to={`/trip/${trip.id}`}>
          <div className="bg-white rounded-3xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-300 border border-gray-100">
            {/* Header Image */}
            <div className="relative h-48 bg-gradient-to-r from-primary-500 to-secondary-500 overflow-hidden">
              <motion.div
                className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors"
                whileHover={{ scale: 1.1 }}
              />
              
              {/* Status Badge */}
              <div className="absolute top-4 right-4">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className={`px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColor(trip.status)} flex items-center gap-1`}
                >
                  <span>{getStatusIcon(trip.status)}</span>
                  <span className="capitalize">{trip.status}</span>
                </motion.div>
              </div>

              {/* Destination Info */}
              <div className="absolute bottom-4 left-4 text-white">
                <h3 className="text-2xl font-bold mb-1 line-clamp-1">{trip.title}</h3>
                <p className="text-lg opacity-90 flex items-center gap-2">
                  <FiMap className="text-sm" />
                  {trip.destination.city}, {trip.destination.country}
                </p>
              </div>

              {/* Floating Elements */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full"
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                className="absolute -bottom-10 -left-10 w-24 h-24 bg-white/10 rounded-full"
              />
            </div>

            {/* Trip Details */}
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="flex items-center gap-2 text-gray-600">
                  <FiCalendar className="text-primary-600" />
                  <span className="text-sm">
                    {startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <FiUsers className="text-primary-600" />
                  <span className="text-sm">{trip.travelers.adults} Adults</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <FiDollarSign className="text-primary-600" />
                  <span className="text-sm">₹{trip.budget.total.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <FiMap className="text-primary-600" />
                  <span className="text-sm">{duration} Days</span>
                </div>
              </div>

              {/* Budget Progress */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Budget Progress</span>
                  <span className="text-gray-600">
                    ₹{trip.budget.spent.toLocaleString()} / ₹{trip.budget.total.toLocaleString()}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${spentPercentage}%` }}
                    transition={{ duration: 1, delay: index * 0.2 }}
                    className="h-full bg-gradient-to-r from-primary-600 to-secondary-600 rounded-full"
                  />
                </div>
              </div>

              {/* Interests Pills */}
              {trip.preferences?.interests && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {trip.preferences.interests.slice(0, 3).map((interest, i) => (
                    <span
                      key={i}
                      className="px-2 py-1 bg-gray-100 rounded-full text-xs text-gray-600"
                    >
                      #{interest}
                    </span>
                  ))}
                  {trip.preferences.interests.length > 3 && (
                    <span className="px-2 py-1 bg-gray-100 rounded-full text-xs text-gray-600">
                      +{trip.preferences.interests.length - 3} more
                    </span>
                  )}
                </div>
              )}

              {/* View Details Link */}
              <motion.div
                className="mt-4 flex justify-end items-center text-primary-600 font-semibold"
                whileHover={{ x: 5 }}
              >
                <span className="flex items-center gap-2">
                  View Details
                  <FiMoreHorizontal className="group-hover:translate-x-1 transition-transform" />
                </span>
              </motion.div>
            </div>
          </div>
        </Link>
      </Tilt>
    </motion.div>
  );
};

export default TripCard;