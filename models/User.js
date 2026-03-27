const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  ecoPoints: {
    type: Number,
    default: 100,
  },
  scans: {
    type: Number,
    default: 0,
  },
  history: {
    type: Array,
    default: [],
  },
  emailNotifications: {
    type: Boolean,
    default: true,
  },
  locationServices: {
    type: Boolean,
    default: true,
  },
  publicProfile: {
    type: Boolean,
    default: false,
  },
  referralCode: {
    type: String,
    unique: true,
    sparse: true,
  },
  referredBy: {
    type: String,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

module.exports = mongoose.model('User', userSchema);
