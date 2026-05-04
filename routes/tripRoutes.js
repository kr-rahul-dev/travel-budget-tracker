// routes/tripRoutes.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getTrips, getTripById, createTrip, deleteTrip } = require('../controllers/tripController');

router.use(auth); // All trip routes are protected

router.get('/', getTrips);
router.get('/:id', getTripById);
router.post('/', createTrip);
router.delete('/:id', deleteTrip);

module.exports = router;