import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { FiPlus } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import Loader from '../components/Common/Loader';
import Stats from '../components/Dashboard/Stats';
import TripCard from '../components/Dashboard/TripCard';

const DashboardPage = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      console.log('No token found, redirecting to login');
      navigate('/login');
      return;
    }
    fetchTrips();
  }, [token, navigate]);

  const fetchTrips = async () => {
    try {
      console.log('Fetching trips with token:', token); // Debug log
      const response = await api.get('/trips');
      console.log('Trips response:', response); // Debug log
      
      // Handle different response structures
      if (response && response.trips) {
        setTrips(response.trips);
      } else if (response && response.data && response.data.trips) {
        setTrips(response.data.trips);
      } else if (Array.isArray(response)) {
        setTrips(response);
      } else {
        console.error('Unexpected response format:', response);
        setTrips([]);
      }
    } catch (error) {
      console.error('Failed to fetch trips:', error);
      
      // More specific error messages
      if (error.response) {
        if (error.response.status === 401) {
          toast.error('Session expired. Please login again.');
          navigate('/login');
        } else if (error.response.status === 403) {
          toast.error('You don\'t have permission to view trips');
        } else {
          toast.error(error.response.data?.message || 'Failed to fetch trips');
        }
      } else if (error.request) {
        toast.error('Cannot connect to server. Make sure backend is running.');
      } else {
        toast.error('Failed to fetch trips');
      }
      
      setTrips([]);
    } finally {
      setLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 100,
      },
    },
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-8"
    >
      {/* Welcome Section */}
      <motion.div
        variants={itemVariants}
        className="relative overflow-hidden bg-gradient-to-r from-primary-600 to-secondary-600 rounded-3xl p-8 mb-8"
      >
        <motion.div
          className="absolute inset-0 bg-white/20"
          animate={{
            x: ['0%', '100%'],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
        <div className="relative z-10">
          <h1 className="text-4xl font-bold text-white mb-2">
            Welcome back, {user?.name || 'Traveler'}! 👋
          </h1>
          <p className="text-xl text-white/90">
            You have {trips.length} {trips.length === 1 ? 'trip' : 'trips'} planned
          </p>
        </div>
      </motion.div>

      {/* Stats Section */}
      <motion.div variants={itemVariants} className="mb-8">
        <Stats trips={trips} />
      </motion.div>

      {/* Trips Section */}
      <motion.div variants={itemVariants}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
            Your Trips
          </h2>
          <Link to="/create-trip">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 bg-gradient-to-r from-primary-600 to-secondary-600 text-white px-6 py-3 rounded-full shadow-lg hover:shadow-xl transition-all"
            >
              <FiPlus className="text-xl" />
              Create New Trip
            </motion.button>
          </Link>
        </div>

        {trips.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20 bg-white rounded-3xl shadow-xl"
          >
            <motion.div
              animate={{ y: [0, -20, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-8xl mb-4"
            >
              ✈️
            </motion.div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">No trips yet</h3>
            <p className="text-gray-600 mb-6">Start planning your first adventure!</p>
            <Link to="/create-trip">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-gradient-to-r from-primary-600 to-secondary-600 text-white px-8 py-3 rounded-full shadow-lg"
              >
                Plan Your First Trip
              </motion.button>
            </Link>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trips.map((trip, index) => (
              <TripCard key={trip.id} trip={trip} index={index} />
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default DashboardPage;