const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const connString = process.env.MONGO_URI || 'mongodb://localhost:27017/clinic-booking';
    console.log(`Attempting connection to MongoDB at: ${connString}`);
    const conn = await mongoose.connect(connString, {
      serverSelectionTimeoutMS: 5000 // 5 seconds timeout
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    console.log('WARNING: The application will run in Mock/In-Memory Mode for data persistence if MongoDB is unavailable.');
    return false;
  }
};

module.exports = connectDB;
