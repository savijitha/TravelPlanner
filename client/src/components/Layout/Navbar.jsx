import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMenu, FiX, FiUser, FiLogOut, FiHome, FiMap, FiPlusCircle } from 'react-icons/fi';
import { FaRobot, FaUserCircle } from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navLinks = [
    { name: 'Home', path: '/', icon: <FiHome /> },
    { name: 'Dashboard', path: '/dashboard', icon: <FiMap />, protected: true },
    { name: 'Create Trip', path: '/create-trip', icon: <FiPlusCircle />, protected: true },
  ];

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`fixed w-full z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/80 backdrop-blur-lg shadow-lg' : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex items-center space-x-2"
            >
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <FaRobot className="text-3xl text-primary-600" />
              </motion.div>
              <span className="text-xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
                AI Travel Planner
              </span>
            </motion.div>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-4">
            {navLinks.map((link) => {
              if (link.protected && !user) return null;
              return (
                <Link key={link.name} to={link.path}>
                  <motion.div
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center space-x-1 px-3 py-2 rounded-xl hover:bg-primary-50 text-gray-700 hover:text-primary-600 transition-colors"
                  >
                    <span>{link.icon}</span>
                    <span>{link.name}</span>
                  </motion.div>
                </Link>
              );
            })}

            {user ? (
              <div className="flex items-center space-x-2 ml-4">
                <Link to="/profile">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="flex items-center space-x-2 px-3 py-2 rounded-xl bg-gradient-to-r from-primary-600 to-secondary-600 text-white"
                  >
                    <FaUserCircle className="text-xl" />
                    <span className="max-w-[100px] truncate">{user.name}</span>
                  </motion.div>
                </Link>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleLogout}
                  className="p-2 rounded-xl hover:bg-red-50 text-red-600 transition-colors"
                >
                  <FiLogOut />
                </motion.button>
              </div>
            ) : (
              <div className="flex items-center space-x-2 ml-4">
                <Link to="/login">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-4 py-2 rounded-xl border-2 border-primary-600 text-primary-600 hover:bg-primary-50 transition-colors"
                  >
                    Login
                  </motion.button>
                </Link>
                <Link to="/register">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-primary-600 to-secondary-600 text-white hover:shadow-lg transition-all"
                  >
                    Sign Up
                  </motion.button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-xl hover:bg-gray-100"
            >
              {isOpen ? <FiX className="text-2xl" /> : <FiMenu className="text-2xl" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white/90 backdrop-blur-lg"
          >
            <div className="px-4 py-2 space-y-2">
              {navLinks.map((link) => {
                if (link.protected && !user) return null;
                return (
                  <Link key={link.name} to={link.path} onClick={() => setIsOpen(false)}>
                    <motion.div
                      whileHover={{ x: 10 }}
                      className="flex items-center space-x-2 px-3 py-2 rounded-xl hover:bg-primary-50 text-gray-700"
                    >
                      <span className="text-primary-600">{link.icon}</span>
                      <span>{link.name}</span>
                    </motion.div>
                  </Link>
                );
              })}
              
              {user ? (
                <>
                  <Link to="/profile" onClick={() => setIsOpen(false)}>
                    <div className="flex items-center space-x-2 px-3 py-2 rounded-xl bg-gradient-to-r from-primary-600 to-secondary-600 text-white">
                      <FaUserCircle />
                      <span>{user.name}</span>
                    </div>
                  </Link>
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsOpen(false);
                    }}
                    className="flex items-center space-x-2 px-3 py-2 rounded-xl hover:bg-red-50 text-red-600 w-full"
                  >
                    <FiLogOut />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <Link to="/login" onClick={() => setIsOpen(false)}>
                    <button className="w-full px-4 py-2 rounded-xl border-2 border-primary-600 text-primary-600">
                      Login
                    </button>
                  </Link>
                  <Link to="/register" onClick={() => setIsOpen(false)}>
                    <button className="w-full px-4 py-2 rounded-xl bg-gradient-to-r from-primary-600 to-secondary-600 text-white">
                      Sign Up
                    </button>
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;