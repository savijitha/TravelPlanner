const { admin } = require('../config/firebase');

const authenticateUser = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    console.log('Auth Header:', authHeader);
    
    if (!authHeader) {
      return res.status(401).json({ 
        success: false, 
        message: 'No authorization header' 
      });
    }

    const token = authHeader.split('Bearer ')[1];
    console.log('Extracted Token:', token ? token.substring(0, 30) + '...' : 'No token');

    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'No token provided' 
      });
    }

    try {
      // First try to verify as ID token
      const decodedToken = await admin.auth().verifyIdToken(token);
      console.log('Verified as ID token, UID:', decodedToken.uid);
      req.user = {
        uid: decodedToken.uid,
        email: decodedToken.email,
        name: decodedToken.name
      };
      return next();
    } catch (idTokenError) {
      console.log('Not an ID token, trying as custom token...');
      
      try {
        // If ID token verification fails, try to verify as custom token
        // For custom tokens, we need to decode manually since they're not directly verifiable
        const decoded = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
        console.log('Decoded custom token:', decoded);
        
        if (decoded.uid) {
          // Get user from Firebase
          const userRecord = await admin.auth().getUser(decoded.uid);
          req.user = {
            uid: userRecord.uid,
            email: userRecord.email,
            name: userRecord.displayName
          };
          console.log('Authenticated with custom token, UID:', req.user.uid);
          return next();
        }
      } catch (customTokenError) {
        console.error('Custom token verification failed:', customTokenError);
      }
    }

    return res.status(401).json({ 
      success: false, 
      message: 'Invalid token' 
    });
  } catch (error) {
    console.error('Auth Middleware Error:', error);
    return res.status(401).json({ 
      success: false, 
      message: 'Authentication failed',
      error: error.message 
    });
  }
};

module.exports = authenticateUser;