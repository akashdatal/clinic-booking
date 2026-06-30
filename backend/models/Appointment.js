const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: String, // Format: YYYY-MM-DD
    required: true
  },
  timeSlot: {
    type: String, // Format: "10:30 AM"
    required: true
  },
  reason: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'rescheduled'],
    default: 'confirmed'
  },
  notes: {
    type: String,
    default: ''
  },
  notificationSent: {
    email: { type: Boolean, default: true },
    whatsapp: { type: Boolean, default: true }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Appointment', appointmentSchema);
