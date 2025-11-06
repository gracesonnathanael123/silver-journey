const Reservation = require('../models/Reservation');
const ParkingSpot = require('../models/ParkingSpot');

// Create reservation
exports.createReservation = async (req, res) => {
  try {
    const { parkingSpot, startTime, endTime, user, vehicleNumber } = req.body;
    
    // Check if spot is available
    const spot = await ParkingSpot.findById(parkingSpot);
    if (!spot || spot.status !== 'available') {
      return res.status(400).json({ message: 'Parking spot not available' });
    }

    // Calculate total price
    const hours = Math.ceil((new Date(endTime) - new Date(startTime)) / (1000 * 60 * 60));
    const totalPrice = hours * spot.pricePerHour;

    const reservation = new Reservation({
      user,
      parkingSpot,
      startTime,
      endTime,
      vehicleNumber,
      totalPrice,
      status: 'confirmed'
    });

    await reservation.save();

    // Update spot status
    spot.status = 'reserved';
    await spot.save();

    res.status(201).json(reservation);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get all reservations
exports.getAllReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find()
      .populate('user', 'name email')
      .populate('parkingSpot', 'spotNumber floor');
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get user reservations
exports.getUserReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({ user: req.params.userId })
      .populate('parkingSpot');
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Cancel reservation
exports.cancelReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    reservation.status = 'cancelled';
    await reservation.save();

    // Update parking spot status
    const spot = await ParkingSpot.findById(reservation.parkingSpot);
    spot.status = 'available';
    await spot.save();

    res.json({ message: 'Reservation cancelled successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};