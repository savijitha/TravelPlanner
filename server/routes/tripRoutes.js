const express = require('express');
const router = express.Router();
const tripController = require('../controllers/tripController');
const authenticateUser = require('../middleware/auth');

// All trip routes require authentication
router.use(authenticateUser);

// Trip routes
router.post('/', tripController.createTrip);
router.get('/', tripController.getUserTrips);
router.get('/:tripId', tripController.getTrip);
router.put('/:tripId', tripController.updateTrip);
router.delete('/:tripId', tripController.deleteTrip);

module.exports = router;