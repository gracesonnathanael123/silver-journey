const express = require('express');
const router = express.Router();
const parkingController = require('../controllers/parkingController');

router.get('/', parkingController.getAllSpots);
router.get('/available', parkingController.getAvailableSpots);
router.post('/', parkingController.createSpot);
router.patch('/:id/status', parkingController.updateSpotStatus);

module.exports = router;