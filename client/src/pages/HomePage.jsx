import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { TypeAnimation } from 'react-type-animation';
import { FiMap, FiCompass, FiSun, FiUsers, FiDollarSign, FiHeart } from 'react-icons/fi';
import { FaRobot, FaGlobeAsia, FaUmbrellaBeach } from 'react-icons/fa';
import Tilt from 'react-parallax-tilt';
import { useInView } from 'react-intersection-observer';
import Confetti from 'react-confetti';

const HomePage = () => {
  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 });

  const features = [
    {
      icon: <FaRobot className="text-4xl text-primary-600" />,
      title: 'AI-Powered Planning',
      description: 'Let our AI create personalized itineraries based on your preferences, budget, and interests.',
      color: 'from-blue-400 to-blue-600'
    },
    {
      icon: <FiMap className="text-4xl text-secondary-600" />,
      title: 'Smart Itineraries',
      description: 'Get day-by-day plans with optimal routing, timing, and activity suggestions.',
      color: 'from-purple-400 to-purple-600'
    },
    {
      icon: <FiSun className="text-4xl text-yellow-500" />,
      title: 'Weather Adaptive',
      description: 'Itineraries automatically adjust based on weather forecasts and conditions.',
      color: 'from-yellow-400 to-yellow-600'
    },
    {
      icon: <FiDollarSign className="text-4xl text-green-600" />,
      title: 'Budget Tracking',
      description: 'Track expenses in real-time with visual budget breakdowns and insights.',
      color: 'from-green-400 to-green-600'
    },
    {
      icon: <FiUsers className="text-4xl text-red-500" />,
      title: 'Group Planning',
      description: 'Perfect for families, couples, or solo travelers with customizable options.',
      color: 'from-red-400 to-red-600'
    },
    {
      icon: <FiHeart className="text-4xl text-pink-500" />,
      title: 'Personalized Games',
      description: 'Get fun activity suggestions and travel games based on your group size.',
      color: 'from-pink-400 to-pink-600'
    }
  ];

  const destinations = [
    { name: 'Paris', image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34', icon: '🇫🇷' },
    { name: 'Bali', image: 'https://www.goatsontheroad.com/wp-content/uploads/2019/08/hindu-temple-where-to-go-in-bali.jpg', icon: '🇮🇩' },
    { name: 'Switzerland', image: 'https://images.unsplash.com/photo-1527668752968-14dc70a27c95', icon: '🇨🇭' },
    { name: 'Japan', image: 'https://japaninsidersecrets.com/wp-content/uploads/2024/05/Beautiful-Places-to-Visit-in-Japan.webp', icon: '🇯🇵' },
  ];

  return (
    <div className="overflow-hidden">
      {/* Hero Section with Animated Background */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 w-full h-full">
          <div className="absolute inset-0 bg-gradient-to-br from-primary-900 via-secondary-900 to-blue-900 animate-gradient bg-300%"></div>
          <div className="absolute inset-0 opacity-30">
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute rounded-full bg-white"
                style={{
                  width: Math.random() * 300 + 50,
                  height: Math.random() * 300 + 50,
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                }}
                animate={{
                  x: [0, Math.random() * 100 - 50, 0],
                  y: [0, Math.random() * 100 - 50, 0],
                }}
                transition={{
                  duration: Math.random() * 10 + 10,
                  repeat: Infinity,
                  ease: "linear"
                }}
              />
            ))}
          </div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 text-center text-white px-4">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
          >
            <h1 className="text-6xl md:text-8xl font-bold mb-6">
              <TypeAnimation
                sequence={[
                  'Travel Smarter',
                  2000,
                  'Travel Better',
                  2000,
                  'Travel with AI',
                  2000,
                ]}
                wrapper="span"
                speed={50}
                repeat={Infinity}
                className="bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-500"
              />
            </h1>
            <p className="text-2xl md:text-3xl mb-8 max-w-4xl mx-auto">
              Your personal AI travel assistant that creates perfect itineraries, 
              tracks expenses, and suggests activities based on weather and interests.
            </p>
            <motion.div
              className="flex flex-col sm:flex-row gap-4 justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <Link to="/register">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-4 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full text-xl font-semibold shadow-2xl hover:shadow-primary-500/50 transition-all duration-300"
                >
                  Start Your Journey
                </motion.button>
              </Link>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-4 bg-white/20 backdrop-blur-lg rounded-full text-xl font-semibold border-2 border-white hover:bg-white/30 transition-all duration-300"
                onClick={() => {
                  document.getElementById('features').scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Explore Features
              </motion.button>
            </motion.div>
          </motion.div>

          {/* Floating Elements */}
          <motion.div
            className="absolute bottom-10 left-1/2 transform -translate-x-1/2"
            animate={{ y: [0, 20, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <FiCompass className="text-4xl text-white animate-pulse" />
          </motion.div>
        </div>

        {/* Confetti Effect */}
        <Confetti
          numberOfPieces={50}
          recycle={false}
          colors={['#3b82f6', '#ec4899', '#f59e0b', '#10b981']}
        />
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 bg-white" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="max-w-7xl mx-auto"
        >
          <h2 className="text-5xl font-bold text-center mb-4">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-secondary-600">
              Why Choose AI Travel Planner?
            </span>
          </h2>
          <p className="text-xl text-gray-600 text-center mb-12 max-w-3xl mx-auto">
            Experience the future of travel planning with our AI-powered features
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Tilt key={index} tiltMaxAngleX={10} tiltMaxAngleY={10} scale={1.05}>
                <motion.div
                  initial={{ opacity: 0, y: 50 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className={`bg-gradient-to-br ${feature.color} p-8 rounded-3xl shadow-2xl text-white transform hover:rotate-1 transition-all duration-300`}
                >
                  <div className="mb-4">{feature.icon}</div>
                  <h3 className="text-2xl font-bold mb-3">{feature.title}</h3>
                  <p className="text-white/90">{feature.description}</p>
                </motion.div>
              </Tilt>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Popular Destinations */}
      <section className="py-20 px-4 bg-gradient-to-b from-gray-50 to-white">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className="max-w-7xl mx-auto"
        >
          <h2 className="text-5xl font-bold text-center mb-4">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-secondary-600">
              Popular Destinations
            </span>
          </h2>
          <p className="text-xl text-gray-600 text-center mb-12">
            Let our AI create the perfect itinerary for these amazing places
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {destinations.map((dest, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ scale: 1.05, rotate: 2 }}
                className="relative group cursor-pointer"
              >
                <div className="relative h-80 rounded-3xl overflow-hidden shadow-2xl">
                  <img
                    src={dest.image}
                    alt={dest.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                  <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                    <div className="text-4xl mb-2">{dest.icon}</div>
                    <h3 className="text-2xl font-bold">{dest.name}</h3>
                    <motion.button
                      whileHover={{ x: 10 }}
                      className="mt-2 text-primary-300 flex items-center gap-2"
                    >
                      Plan Trip <FiCompass />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-primary-600 to-secondary-600">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto text-center text-white"
        >
          <h2 className="text-5xl font-bold mb-6">Ready to Start Your Adventure?</h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of travelers who use AI to plan their perfect trips
          </p>
          <Link to="/register">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-12 py-5 bg-white text-primary-600 rounded-full text-2xl font-bold shadow-2xl hover:shadow-white/50 transition-all duration-300"
            >
              Create Free Account
            </motion.button>
          </Link>
          <p className="mt-4 text-sm opacity-75">No credit card required • Free forever</p>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { number: '10K+', label: 'Happy Travelers', icon: '👥' },
            { number: '50K+', label: 'Trips Planned', icon: '✈️' },
            { number: '100+', label: 'Destinations', icon: '🌍' },
            { number: '24/7', label: 'AI Support', icon: '🤖' },
          ].map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="text-center"
            >
              <div className="text-5xl mb-2">{stat.icon}</div>
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 100 }}
                className="text-4xl font-bold text-primary-600 mb-2"
              >
                {stat.number}
              </motion.div>
              <div className="text-gray-600">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;