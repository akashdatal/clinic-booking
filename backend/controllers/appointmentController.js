const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const dbFallback = require('../utils/dbFallback');
const { sendNotification } = require('../utils/notifications');

const isDbConnected = () => mongoose.connection.readyState === 1;

// Helper to manually populate in-memory appointment
const populateInMemory = (app) => {
  const patient = dbFallback.users.find(u => u._id.toString() === app.patientId.toString()) || {};
  const doctor = dbFallback.users.find(u => u._id.toString() === app.doctorId.toString()) || {};
  
  return {
    ...app,
    patientId: {
      _id: patient._id,
      name: patient.name,
      email: patient.email,
      phone: patient.phone
    },
    doctorId: {
      _id: doctor._id,
      name: doctor.name,
      specialty: doctor.specialty,
      avatarUrl: doctor.avatarUrl,
      experience: doctor.experience,
      rating: doctor.rating
    }
  };
};

// @desc    Create a new appointment booking
// @route   POST /api/appointments
// @access  Private (Patient)
const createAppointment = async (req, res) => {
  const { doctorId, date, timeSlot, reason, notes } = req.body;
  const patientId = req.user._id;

  try {
    if (isDbConnected()) {
      // Check if slot already booked
      const slotTaken = await Appointment.findOne({
        doctorId,
        date,
        timeSlot,
        status: { $ne: 'cancelled' }
      });

      if (slotTaken) {
        return res.status(400).json({ message: 'This slot is already booked' });
      }

      const appointment = await Appointment.create({
        patientId,
        doctorId,
        date,
        timeSlot,
        reason,
        notes: notes || ''
      });

      const populated = await Appointment.findById(appointment._id)
        .populate('patientId', 'name email phone')
        .populate('doctorId', 'name specialty');

      // Send Mock Notification
      const mockAlerts = sendNotification(
        populated.patientId.name,
        populated.doctorId.name,
        populated.date,
        populated.timeSlot,
        'booking'
      );

      return res.status(201).json({
        appointment: populated,
        notifications: mockAlerts
      });
    } else {
      // In-Memory Mode
      const slotTaken = dbFallback.appointments.find(
        app => app.doctorId.toString() === doctorId.toString() &&
               app.date === date &&
               app.timeSlot === timeSlot &&
               app.status !== 'cancelled'
      );

      if (slotTaken) {
        return res.status(400).json({ message: 'This slot is already booked (Mock DB)' });
      }

      const newAppId = new mongoose.Types.ObjectId().toString();
      const newApp = {
        _id: newAppId,
        patientId: patientId.toString(),
        doctorId: doctorId.toString(),
        date,
        timeSlot,
        reason,
        notes: notes || '',
        status: 'confirmed',
        notificationSent: { email: true, whatsapp: true },
        createdAt: new Date(),
        updatedAt: new Date()
      };

      dbFallback.appointments.push(newApp);
      
      const populated = populateInMemory(newApp);

      // Send Mock Notification
      const mockAlerts = sendNotification(
        populated.patientId.name,
        populated.doctorId.name,
        populated.date,
        populated.timeSlot,
        'booking'
      );

      return res.status(201).json({
        appointment: populated,
        notifications: mockAlerts
      });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get user appointments
// @route   GET /api/appointments
// @access  Private (Patient/Doctor)
const getMyAppointments = async (req, res) => {
  const userId = req.user._id;
  const userRole = req.user.role;

  try {
    if (isDbConnected()) {
      let query = {};
      if (userRole === 'doctor') {
        query = { doctorId: userId };
      } else if (userRole === 'patient') {
        query = { patientId: userId };
      } else {
        // Admin gets all
        query = {};
      }

      const appointments = await Appointment.find(query)
        .populate('patientId', 'name email phone')
        .populate('doctorId', 'name specialty avatarUrl experience rating')
        .sort({ date: 1, timeSlot: 1 });

      return res.json(appointments);
    } else {
      // In-Memory Mode
      let list = [];
      if (userRole === 'doctor') {
        list = dbFallback.appointments.filter(app => app.doctorId.toString() === userId.toString());
      } else if (userRole === 'patient') {
        list = dbFallback.appointments.filter(app => app.patientId.toString() === userId.toString());
      } else {
        list = dbFallback.appointments;
      }

      const populatedList = list.map(app => populateInMemory(app));
      
      // Sort in-memory list by date and time
      populatedList.sort((a, b) => a.date.localeCompare(b.date) || a.timeSlot.localeCompare(b.timeSlot));

      return res.json(populatedList);
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Cancel an appointment
// @route   PUT /api/appointments/:id/cancel
// @access  Private (Patient/Doctor)
const cancelAppointment = async (req, res) => {
  const appId = req.params.id;

  try {
    if (isDbConnected()) {
      const appointment = await Appointment.findById(appId)
        .populate('patientId', 'name')
        .populate('doctorId', 'name');

      if (!appointment) {
        return res.status(404).json({ message: 'Appointment not found' });
      }

      // Check authorization (patient can cancel own, doctor can cancel own)
      if (
        appointment.patientId._id.toString() !== req.user._id.toString() &&
        appointment.doctorId._id.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({ message: 'Not authorized to cancel this appointment' });
      }

      appointment.status = 'cancelled';
      await appointment.save();

      const mockAlerts = sendNotification(
        appointment.patientId.name,
        appointment.doctorId.name,
        appointment.date,
        appointment.timeSlot,
        'cancellation'
      );

      return res.json({
        appointment,
        notifications: mockAlerts
      });
    } else {
      // In-Memory Mode
      const idx = dbFallback.appointments.findIndex(app => app._id.toString() === appId.toString());
      if (idx === -1) {
        return res.status(404).json({ message: 'Appointment not found (Mock DB)' });
      }

      const appointment = dbFallback.appointments[idx];

      if (
        appointment.patientId.toString() !== req.user._id.toString() &&
        appointment.doctorId.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({ message: 'Not authorized to cancel this appointment (Mock DB)' });
      }

      appointment.status = 'cancelled';
      appointment.updatedAt = new Date();

      dbFallback.appointments[idx] = appointment;

      const populated = populateInMemory(appointment);

      const mockAlerts = sendNotification(
        populated.patientId.name,
        populated.doctorId.name,
        populated.date,
        populated.timeSlot,
        'cancellation'
      );

      return res.json({
        appointment: populated,
        notifications: mockAlerts
      });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Reschedule an appointment
// @route   PUT /api/appointments/:id/reschedule
// @access  Private (Patient)
const rescheduleAppointment = async (req, res) => {
  const appId = req.params.id;
  const { date, timeSlot } = req.body;

  if (!date || !timeSlot) {
    return res.status(400).json({ message: 'New date and timeSlot are required' });
  }

  try {
    if (isDbConnected()) {
      const appointment = await Appointment.findById(appId)
        .populate('patientId', 'name')
        .populate('doctorId', 'name');

      if (!appointment) {
        return res.status(404).json({ message: 'Appointment not found' });
      }

      if (appointment.patientId._id.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to reschedule this appointment' });
      }

      // Check if slot taken
      const slotTaken = await Appointment.findOne({
        doctorId: appointment.doctorId._id,
        date,
        timeSlot,
        status: { $ne: 'cancelled' },
        _id: { $ne: appId }
      });

      if (slotTaken) {
        return res.status(400).json({ message: 'The requested slot is already booked' });
      }

      appointment.date = date;
      appointment.timeSlot = timeSlot;
      appointment.status = 'rescheduled';
      await appointment.save();

      const mockAlerts = sendNotification(
        appointment.patientId.name,
        appointment.doctorId.name,
        appointment.date,
        appointment.timeSlot,
        'reschedule'
      );

      return res.json({
        appointment,
        notifications: mockAlerts
      });
    } else {
      // In-Memory Mode
      const idx = dbFallback.appointments.findIndex(app => app._id.toString() === appId.toString());
      if (idx === -1) {
        return res.status(404).json({ message: 'Appointment not found (Mock DB)' });
      }

      const appointment = dbFallback.appointments[idx];

      if (appointment.patientId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to reschedule this appointment (Mock DB)' });
      }

      // Check if slot taken
      const slotTaken = dbFallback.appointments.find(
        app => app.doctorId.toString() === appointment.doctorId.toString() &&
               app.date === date &&
               app.timeSlot === timeSlot &&
               app.status !== 'cancelled' &&
               app._id.toString() !== appId.toString()
      );

      if (slotTaken) {
        return res.status(400).json({ message: 'The requested slot is already booked (Mock DB)' });
      }

      appointment.date = date;
      appointment.timeSlot = timeSlot;
      appointment.status = 'rescheduled';
      appointment.updatedAt = new Date();

      dbFallback.appointments[idx] = appointment;

      const populated = populateInMemory(appointment);

      const mockAlerts = sendNotification(
        populated.patientId.name,
        populated.doctorId.name,
        populated.date,
        populated.timeSlot,
        'reschedule'
      );

      return res.json({
        appointment: populated,
        notifications: mockAlerts
      });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  createAppointment,
  getMyAppointments,
  cancelAppointment,
  rescheduleAppointment
};
