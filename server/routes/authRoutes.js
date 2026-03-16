const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authenticateUser = require('../middleware/auth');

// Check if controller is loaded properly
console.log('Auth Controller loaded:', authController);

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/login-password', authController.loginWithPassword);
router.get('/profile', authenticateUser, authController.getProfile);
router.put('/profile', authenticateUser, authController.updateProfile);

module.exports = router;