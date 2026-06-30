const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');
const dbFallback = require('../utils/dbFallback');

const JWT_SECRET = process.env.JWT_SECRET || 'auraclinic_secret_token_key';

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];

      // Decode token
      const decoded = jwt.verify(token, JWT_SECRET);

      const isDbConnected = mongoose.connection.readyState === 1;

      if (isDbConnected) {
        // Database Mode
        req.user = await User.findById(decoded.id).select('-password');
      } else {
        // In-Memory Mode
        const user = dbFallback.users.find(u => u._id.toString() === decoded.id.toString());
        if (user) {
          const { password, ...userWithoutPassword } = user;
          req.user = userWithoutPassword;
        }
      }

      if (!req.user) {
        return res.status(401).json({ message: 'Not authorized, user not found' });
      }

      next();
    } catch (error) {
      console.error(error);
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }
};

const doctorOnly = (req, res, next) => {
  if (req.user && (req.user.role === 'doctor' || req.user.role === 'admin')) {
    next();
  } else {
    return res.status(403).json({ message: 'Forbidden: Access restricted to Doctors/Admins' });
  }
};

module.exports = { protect, doctorOnly };
