const { admin, db } = require('../config/firebase');
const { UserModel } = require('../models');

// Register with email/password
const register = async (req, res) => {
  try {
    const { email, password, name } = req.body;

    // Validate using model
    if (!UserModel.validate({ email, name })) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user data'
      });
    }

    // Create user in Firebase Auth
    const userRecord = await admin.auth().createUser({
      email,
      password,
      displayName: name
    });

    // Create custom token
    const customToken = await admin.auth().createCustomToken(userRecord.uid);

    // Create user profile using model helper
    const userProfile = UserModel.createDefault(userRecord.uid, email, name);

    // Save to Firestore
    await db.collection('users').doc(userRecord.uid).set(userProfile);

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      token: customToken,
      user: {
        uid: userRecord.uid,
        email: userRecord.email,
        name: userRecord.displayName
      }
    });
  } catch (error) {
    console.error('Registration Error:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Login
const login = async (req, res) => {
  try {
    const { uid } = req.body;

    // Verify user exists
    const userRecord = await admin.auth().getUser(uid);
    
    // Generate custom token
    const token = await admin.auth().createCustomToken(uid);

    // Get user profile
    const userDoc = await db.collection('users').doc(uid).get();
    const userData = userDoc.data();

    // Update last login
    await db.collection('users').doc(uid).update({
      lastLogin: new Date().toISOString()
    });

    res.json({
      success: true,
      token,
      user: {
        uid: userRecord.uid,
        email: userRecord.email,
        name: userRecord.displayName,
        ...userData
      }
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Authentication failed',
      error: error.message
    });
  }
};

// Get user profile
const getProfile = async (req, res) => {
  try {
    const userId = req.user.uid;

    const userDoc = await db.collection('users').doc(userId).get();
    
    if (!userDoc.exists) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user: {
        uid: userId,
        ...userDoc.data()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile',
      error: error.message
    });
  }
};

// Update profile
const updateProfile = async (req, res) => {
  try {
    const userId = req.user.uid;
    const updates = req.body;

    // Update in Firebase Auth if name changes
    if (updates.name) {
      await admin.auth().updateUser(userId, {
        displayName: updates.name
      });
    }

    // Update in Firestore
    await db.collection('users').doc(userId).update({
      ...updates,
      updatedAt: new Date().toISOString()
    });

    res.json({
      success: true,
      message: 'Profile updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: error.message
    });
  }
};

// Login with password (new)
const loginWithPassword = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Get user by email
    const userRecord = await admin.auth().getUserByEmail(email);
    
    // For testing, we'll create a custom token
    const customToken = await admin.auth().createCustomToken(userRecord.uid);
    
    // Update last login
    await db.collection('users').doc(userRecord.uid).update({
      lastLogin: new Date().toISOString()
    });

    // Get user profile
    const userDoc = await db.collection('users').doc(userRecord.uid).get();
    const userData = userDoc.data();

    res.json({
      success: true,
      message: "For testing, use this token in Authorization header",
      token: customToken,
      user: {
        uid: userRecord.uid,
        email: userRecord.email,
        name: userRecord.displayName,
        ...userData
      }
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(401).json({
      success: false,
      message: 'Invalid email or password',
      error: error.message
    });
  }
};

// Export all functions
module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  loginWithPassword
};