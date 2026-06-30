const mongoose = require('mongoose');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const dbFallback = require('../utils/dbFallback');

const DEFAULT_SLOTS = [
  "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM",
  "11:00 AM", "11:30 AM", "01:00 PM", "01:30 PM",
  "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM",
  "04:00 PM", "04:30 PM"
];

// Helper to check database state
const isDbConnected = () => mongoose.connection.readyState === 1;

// @desc    Get all doctors
// @route   GET /api/doctors
// @access  Public
const getDoctors = async (req, res) => {
  try {
    if (isDbConnected()) {
      const doctors = await User.find({ role: 'doctor' }).select('-password');
      return res.json(doctors);
    } else {
      // In-Memory Mode
      const doctors = dbFallback.users.filter(u => u.role === 'doctor');
      return res.json(doctors);
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get available slots for a doctor on a specific date
// @route   GET /api/doctors/:id/availability
// @access  Public
const getDoctorAvailability = async (req, res) => {
  const doctorId = req.params.id;
  const { date } = req.query; // Expects Format: YYYY-MM-DD

  if (!date) {
    return res.status(400).json({ message: 'Date parameter is required (YYYY-MM-DD)' });
  }

  try {
    let bookedSlots = [];

    if (isDbConnected()) {
      // Fetch active appointments (not cancelled) for this doctor and date
      const appointments = await Appointment.find({
        doctorId,
        date,
        status: { $ne: 'cancelled' }
      });
      bookedSlots = appointments.map(app => app.timeSlot);
    } else {
      // In-Memory Mode
      const appointments = dbFallback.appointments.filter(
        app => app.doctorId.toString() === doctorId.toString() &&
               app.date === date &&
               app.status !== 'cancelled'
      );
      bookedSlots = appointments.map(app => app.timeSlot);
    }

    // Build slots availability status
    const slots = DEFAULT_SLOTS.map(time => ({
      time,
      isBooked: bookedSlots.includes(time)
    }));

    return res.json({
      doctorId,
      date,
      slots
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getDoctors,
  getDoctorAvailability
};
