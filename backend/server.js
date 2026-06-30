const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const mongoose = require('mongoose');

// Routes
const authRoutes = require('./routes/authRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);

// Base Route
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to AuraClinic API Server' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack
  });
});

const PORT = process.env.PORT || 5000;

// Seed doctors to database if DB is connected
const seedDoctorsToDb = async () => {
  try {
    const User = require('./models/User');
    const doctorCount = await User.countDocuments({ role: 'doctor' });
    if (doctorCount === 0) {
      console.log('MongoDB has no doctors. Seeding default doctor accounts...');
      
      const bcrypt = require('bcryptjs');
      const salt = await bcrypt.genSalt(10);
      const defaultPassword = await bcrypt.hash("doctor123", salt);

      const doctors = [
        {
          name: "Sarah Jenkins",
          email: "sarah.jenkins@auraclinic.com",
          password: defaultPassword,
          role: "doctor",
          phone: "+1 (555) 019-2834",
          specialty: "Cardiology",
          experience: 12,
          rating: 4.9,
          bio: "Dr. Sarah Jenkins is an experienced cardiologist specializing in preventive medicine, heart failure treatment, and advanced echocardiography.",
          avatarUrl: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=250"
        },
        {
          name: "Marcus Chen",
          email: "marcus.chen@auraclinic.com",
          password: defaultPassword,
          role: "doctor",
          phone: "+1 (555) 014-9988",
          specialty: "Pediatrics",
          experience: 8,
          rating: 4.8,
          bio: "Dr. Marcus Chen provides compassionate, comprehensive care for infants, children, and adolescents, with a focus on childhood wellness.",
          avatarUrl: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=250"
        },
        {
          name: "Elena Rostova",
          email: "elena.rostova@auraclinic.com",
          password: defaultPassword,
          role: "doctor",
          phone: "+1 (555) 018-7766",
          specialty: "Dermatology",
          experience: 10,
          rating: 4.7,
          bio: "Dr. Elena Rostova is a board-certified dermatologist specializing in general, surgical, and cosmetic dermatology.",
          avatarUrl: "https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=250"
        },
        {
          name: "David Vance",
          email: "david.vance@auraclinic.com",
          password: defaultPassword,
          role: "doctor",
          phone: "+1 (555) 012-3344",
          specialty: "General Medicine",
          experience: 15,
          rating: 4.9,
          bio: "Dr. David Vance is a senior general physician dedicated to family health, diagnostic wellness, and chronic disease management.",
          avatarUrl: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=250"
        }
      ];

      await User.insertMany(doctors);
      console.log('Default doctors seeded successfully in MongoDB.');
    }
  } catch (error) {
    console.error('Error seeding doctors to database:', error);
  }
};

const startServer = async () => {
  const isConnected = await connectDB();
  if (isConnected) {
    await seedDoctorsToDb();
  }
  
  app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });
};

startServer();
