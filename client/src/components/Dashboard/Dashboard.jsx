import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiPlus, FiMap, FiCalendar, FiDollarSign, FiUsers, FiTrendingUp } from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import Loader from '../Common/Loader';
import Stats from './Stats';
import TripCard from './TripCard';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
  const { user } = useAuth();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalTrips: 0,
    totalBudget: 0,
    totalSpent: 0,
    upcomingTrips: 0,
    completedTrips: 0
  });
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    try {
      const data = await api.get('/trips');
      setTrips(data.trips || []);
      calculateStats(data.trips || []);
      prepareChartData(data.trips || []);
    } catch (error) {
      toast.error('Failed to fetch trips');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (trips) => {
    const totalBudget = trips.reduce((sum, trip) => sum + (trip.budget?.total || 0), 0);
    const totalSpent = trips.reduce((sum, trip) => sum + (trip.budget?.spent || 0), 0);
    const upcomingTrips = trips.filter(trip => new Date(trip.startDate) > new Date()).length;
    const completedTrips = trips.filter(trip => trip.status === 'completed').length;

    setStats({
      totalTrips: trips.length,
      totalBudget,
      totalSpent,
      upcomingTrips,
      completedTrips
    });
  };

  const prepareChartData = (trips) => {
    // Group trips by month
    const monthlyData = {};
    trips.forEach(trip => {
      const month = new Date(trip.startDate).toLocaleString('default', { month: 'short' });
      if (!monthlyData[month]) {
        monthlyData[month] = { month, trips: 0, budget: 0 };
      }
      monthlyData[month].trips += 1;
      monthlyData[month].budget += trip.budget?.total || 0;
    });
    
    setChartData(Object.values(monthlyData));
  };

  const upcomingTrips = trips
    .filter(trip => new Date(trip.startDate) > new Date())
    .sort((a, b) => new Date(a.startDate) - new Date(b.startDate))
    .slice(0, 3);

  const recentTrips = trips
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6);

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
      {/* Welcome Section with Animated Background */}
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
            Welcome back, {user?.name}! 👋
          </h1>
          <p className="text-xl text-white/90">
            You have {stats.upcomingTrips} upcoming {stats.upcomingTrips === 1 ? 'trip' : 'trips'} to look forward to
          </p>
        </div>

        {/* Quick Stats Row */}
        <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
          <div className="bg-white/20 backdrop-blur-lg rounded-xl p-4 text-white">
            <div className="flex items-center gap-2 mb-1">
              <FiMap className="text-lg" />
              <span className="text-sm opacity-90">Total Trips</span>
            </div>
            <span className="text-2xl font-bold">{stats.totalTrips}</span>
          </div>
          <div className="bg-white/20 backdrop-blur-lg rounded-xl p-4 text-white">
            <div className="flex items-center gap-2 mb-1">
              <FiTrendingUp className="text-lg" />
              <span className="text-sm opacity-90">Completed</span>
            </div>
            <span className="text-2xl font-bold">{stats.completedTrips}</span>
          </div>
          <div className="bg-white/20 backdrop-blur-lg rounded-xl p-4 text-white">
            <div className="flex items-center gap-2 mb-1">
              <FiCalendar className="text-lg" />
              <span className="text-sm opacity-90">Upcoming</span>
            </div>
            <span className="text-2xl font-bold">{stats.upcomingTrips}</span>
          </div>
          <div className="bg-white/20 backdrop-blur-lg rounded-xl p-4 text-white">
            <div className="flex items-center gap-2 mb-1">
              <FiDollarSign className="text-lg" />
              <span className="text-sm opacity-90">Total Budget</span>
            </div>
            <span className="text-2xl font-bold">₹{stats.totalBudget.toLocaleString()}</span>
          </div>
        </div>
      </motion.div>

      {/* Main Stats Section */}
      <motion.div variants={itemVariants} className="mb-8">
        <Stats trips={trips} />
      </motion.div>

      {/* Charts and Upcoming Trips */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Chart */}
        <motion.div
          variants={itemVariants}
          className="lg:col-span-2 bg-white rounded-3xl shadow-xl p-6"
        >
          <h3 className="text-xl font-bold text-gray-800 mb-4">Trip Activity</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Area 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="trips" 
                  stroke="#3b82f6" 
                  fill="#93c5fd" 
                  name="Number of Trips"
                />
                <Area 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="budget" 
                  stroke="#ec4899" 
                  fill="#f9a8d4" 
                  name="Budget (₹)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Upcoming Trips */}
        <motion.div
          variants={itemVariants}
          className="bg-white rounded-3xl shadow-xl p-6"
        >
          <h3 className="text-xl font-bold text-gray-800 mb-4">Upcoming Trips</h3>
          {upcomingTrips.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-3">📅</div>
              <p className="text-gray-600">No upcoming trips</p>
              <Link to="/create-trip">
                <button className="mt-4 text-primary-600 font-semibold hover:text-primary-800">
                  Plan one now →
                </button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {upcomingTrips.map((trip, index) => {
                const daysUntil = Math.ceil((new Date(trip.startDate) - new Date()) / (1000 * 60 * 60 * 24));
                return (
                  <Link key={trip.id} to={`/trip/${trip.id}`}>
                    <motion.div
                      whileHover={{ scale: 1.02, x: 5 }}
                      className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                    >
                      <div className="w-10 h-10 bg-gradient-to-r from-primary-600 to-secondary-600 rounded-full flex items-center justify-center text-white font-bold">
                        {daysUntil}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-800">{trip.title}</h4>
                        <p className="text-sm text-gray-600">
                          {new Date(trip.startDate).toLocaleDateString()} • {trip.destination.city}
                        </p>
                      </div>
                      <div className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                        {daysUntil === 0 ? 'Today' : daysUntil === 1 ? 'Tomorrow' : `${daysUntil} days`}
                      </div>
                    </motion.div>
                  </Link>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>

      {/* Recent Trips */}
      <motion.div variants={itemVariants}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
            Recent Trips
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

        {recentTrips.length === 0 ? (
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
            {recentTrips.map((trip, index) => (
              <TripCard key={trip.id} trip={trip} index={index} />
            ))}
          </div>
        )}
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        variants={itemVariants}
        className="fixed bottom-6 right-6 flex flex-col gap-3"
      >
        <Link to="/create-trip">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="w-14 h-14 bg-gradient-to-r from-primary-600 to-secondary-600 rounded-full shadow-xl flex items-center justify-center text-white text-2xl hover:shadow-2xl transition-all"
          >
            <FiPlus />
          </motion.button>
        </Link>
      </motion.div>

      {/* Stats Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
        <motion.div
          variants={itemVariants}
          className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-100 rounded-xl">
              <FiMap className="text-2xl text-blue-600" />
            </div>
            <span className="text-3xl font-bold text-blue-600">{stats.totalTrips}</span>
          </div>
          <h3 className="text-gray-600">Total Trips</h3>
          <p className="text-sm text-gray-400 mt-1">All time</p>
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-green-100 rounded-xl">
              <FiCalendar className="text-2xl text-green-600" />
            </div>
            <span className="text-3xl font-bold text-green-600">{stats.upcomingTrips}</span>
          </div>
          <h3 className="text-gray-600">Upcoming Trips</h3>
          <p className="text-sm text-gray-400 mt-1">Next 30 days</p>
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-purple-100 rounded-xl">
              <FiDollarSign className="text-2xl text-purple-600" />
            </div>
            <span className="text-3xl font-bold text-purple-600">₹{stats.totalBudget.toLocaleString()}</span>
          </div>
          <h3 className="text-gray-600">Total Budget</h3>
          <p className="text-sm text-gray-400 mt-1">Across all trips</p>
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-orange-100 rounded-xl">
              <FiUsers className="text-2xl text-orange-600" />
            </div>
            <span className="text-3xl font-bold text-orange-600">{stats.completedTrips}</span>
          </div>
          <h3 className="text-gray-600">Completed Trips</h3>
          <p className="text-sm text-gray-400 mt-1">Successful journeys</p>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Dashboard;