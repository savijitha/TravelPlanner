import React from 'react';
import { motion } from 'framer-motion';
import { FiCalendar, FiDollarSign, FiMap, FiUsers } from 'react-icons/fi';

const Stats = ({ trips }) => {
  const totalTrips = trips.length;
  const totalBudget = trips.reduce((sum, trip) => sum + (trip.budget?.total || 0), 0);
  const totalSpent = trips.reduce((sum, trip) => sum + (trip.budget?.spent || 0), 0);
  const upcomingTrips = trips.filter(trip => new Date(trip.startDate) > new Date()).length;

  const stats = [
    {
      title: 'Total Trips',
      value: totalTrips,
      icon: <FiMap className="text-2xl" />,
      color: 'from-blue-500 to-blue-600',
      bg: 'bg-blue-100',
      suffix: ''
    },
    {
      title: 'Upcoming Trips',
      value: upcomingTrips,
      icon: <FiCalendar className="text-2xl" />,
      color: 'from-green-500 to-green-600',
      bg: 'bg-green-100',
      suffix: ''
    },
    {
      title: 'Total Budget',
      value: `₹${totalBudget.toLocaleString()}`,
      icon: <FiDollarSign className="text-2xl" />,
      color: 'from-purple-500 to-purple-600',
      bg: 'bg-purple-100',
      prefix: '₹'
    },
    {
      title: 'Total Spent',
      value: `₹${totalSpent.toLocaleString()}`,
      icon: <FiUsers className="text-2xl" />,
      color: 'from-orange-500 to-orange-600',
      bg: 'bg-orange-100',
      prefix: '₹'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          whileHover={{ scale: 1.05, y: -5 }}
          className={`bg-gradient-to-br ${stat.color} rounded-2xl p-6 text-white shadow-xl`}
        >
          <div className="flex items-center justify-between mb-4">
            <div className={`p-3 ${stat.bg} bg-opacity-30 rounded-xl`}>
              {stat.icon}
            </div>
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <div className="text-3xl opacity-75">✨</div>
            </motion.div>
          </div>
          <h3 className="text-lg opacity-90 mb-1">{stat.title}</h3>
          <div className="text-3xl font-bold">
            {stat.value}
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default Stats;