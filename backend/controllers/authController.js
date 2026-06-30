const mongoose = require('mongoose');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const dbFallback = require('../utils/dbFallback');

const JWT_SECRET = process.env.JWT_SECRET || 'auraclinic_secret_token_key';

// Helper to generate token
const generateToken = (id) => {
  return jwt.sign({ id }, JWT_SECRET, { expiresIn: '30d' });
};

// Check if mongoose is connected
const isDbConnected = () => mongoose.connection.readyState === 1;

// @desc    Register a new user (Patient)
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  const { name, email, password, phone, role } = req.body;

  try {
    const userRole = role === 'doctor' ? 'doctor' : 'patient';

    if (isDbConnected()) {
      const userExists = await User.findOne({ email });
      if (userExists) {
        return res.status(400).json({ message: 'User already exists with this email' });
      }

      const user = await User.create({
        name,
        email,
        password,
        phone,
        role: userRole,
        avatarUrl: `https://api.dicebear.com/7.x/adventurer/svg?seed=${name}`
      });

      return res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatarUrl: user.avatarUrl,
        token: generateToken(user._id)
      });
    } else {
      // In-Memory Mode
      const userExists = dbFallback.users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (userExists) {
        return res.status(400).json({ message: 'User already exists with this email (Mock DB)' });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      
      const newUserId = new mongoose.Types.ObjectId().toString();
      const newUser = {
        _id: newUserId,
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        role: userRole,
        phone,
        avatarUrl: `https://api.dicebear.com/7.x/adventurer/svg?seed=${name}`,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      dbFallback.users.push(newUser);

      return res.status(201).json({
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        phone: newUser.phone,
        avatarUrl: newUser.avatarUrl,
        token: generateToken(newUser._id)
      });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (isDbConnected()) {
      const user = await User.findOne({ email });
      if (user && (await user.matchPassword(password))) {
        return res.json({
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          avatarUrl: user.avatarUrl,
          specialty: user.specialty,
          bio: user.bio,
          experience: user.experience,
          rating: user.rating,
          token: generateToken(user._id)
        });
      } else {
        return res.status(401).json({ message: 'Invalid email or password' });
      }
    } else {
      // In-Memory Mode
      const user = dbFallback.users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (user) {
        const isMatch = await bcrypt.compare(password, user.password);
        if (isMatch) {
          return res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            phone: user.phone,
            avatarUrl: user.avatarUrl,
            specialty: user.specialty,
            bio: user.bio,
            experience: user.experience,
            rating: user.rating,
            token: generateToken(user._id)
          });
        }
      }
      return res.status(401).json({ message: 'Invalid email or password (Mock DB)' });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    if (isDbConnected()) {
      const user = await User.findById(req.user._id).select('-password');
      if (user) {
        return res.json(user);
      } else {
        return res.status(404).json({ message: 'User not found' });
      }
    } else {
      // In-Memory Mode
      const user = dbFallback.users.find(u => u._id.toString() === req.user._id.toString());
      if (user) {
        const { password, ...userWithoutPassword } = user;
        return res.json(userWithoutPassword);
      } else {
        return res.status(404).json({ message: 'User not found (Mock DB)' });
      }
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile
};
