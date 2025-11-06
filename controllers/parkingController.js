const ParkingSpot = require('../models/ParkingSpot');

// Get all parking spots
exports.getAllSpots = async (req, res) => {
  try {
    const spots = await ParkingSpot.find();
    res.json(spots);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get available spots
exports.getAvailableSpots = async (req, res) => {
  try {
    const spots = await ParkingSpot.find({ status: 'available' });
    res.json(spots);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create parking spot
exports.createSpot = async (req, res) => {
  try {
    const spot = new ParkingSpot(req.body);
    const savedSpot = await spot.save();
    res.status(201).json(savedSpot);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update spot status
exports.updateSpotStatus = async (req, res) => {
  try {
    const spot = await ParkingSpot.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    res.json(spot);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};