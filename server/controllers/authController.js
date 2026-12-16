const jwt = require('jsonwebtoken');
const User = require('../models/User');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    avatarColor: user.avatarColor,
  };
}

function createToken(userId) {
  return jwt.sign({ id: userId.toString() }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function validName(name) {
  return typeof name === 'string' && name.trim().length >= 2 && name.trim().length <= 80;
}

function validEmail(email) {
  return typeof email === 'string' && EMAIL_PATTERN.test(email.trim());
}

function validPassword(password) {
  return typeof password === 'string' && password.length >= 6;
}

async function register(req, res) {
  const { name, email, password } = req.body || {};
  if (!validName(name) || !validEmail(email) || !validPassword(password)) {
    return res.status(400).json({ message: 'Please provide a valid name, email, and password of at least 6 characters' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    return res.status(409).json({ message: 'An account with this email already exists' });
  }

  const user = await User.create({ name: name.trim(), email: normalizedEmail, password });
  return res.status(201).json({ token: createToken(user._id), user: publicUser(user) });
}

async function login(req, res) {
  const { email, password } = req.body || {};
  if (!validEmail(email) || !validPassword(password)) {
    return res.status(400).json({ message: 'Please provide a valid email and password' });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  return res.status(200).json({ token: createToken(user._id), user: publicUser(user) });
}

async function getMe(req, res) {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  return res.status(200).json({ user: publicUser(user) });
}

async function updateProfile(req, res) {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });

  const { name, email, avatarColor } = req.body || {};
  if (name !== undefined) {
    if (!validName(name)) {
      return res.status(400).json({ message: 'Name must be between 2 and 80 characters' });
    }
    user.name = name.trim();
  }

  if (email !== undefined) {
    if (!validEmail(email)) return res.status(400).json({ message: 'Please provide a valid email' });
    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail !== user.email) {
      const existingUser = await User.findOne({ email: normalizedEmail, _id: { $ne: user._id } });
      if (existingUser) {
        return res.status(409).json({ message: 'An account with this email already exists' });
      }
    }
    user.email = normalizedEmail;
  }

  if (avatarColor !== undefined) {
    if (typeof avatarColor !== 'string' || avatarColor.trim().length === 0) {
      return res.status(400).json({ message: 'Avatar color must be a non-empty string' });
    }
    user.avatarColor = avatarColor.trim();
  }

  await user.save();
  return res.status(200).json({ user: publicUser(user) });
}

async function updatePassword(req, res) {
  const { currentPassword, newPassword } = req.body || {};
  if (typeof currentPassword !== 'string' || !validPassword(newPassword)) {
    return res.status(400).json({ message: 'Current password and a new password of at least 6 characters are required' });
  }

  const user = await User.findById(req.userId).select('+password');
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (!(await user.matchPassword(currentPassword))) {
    return res.status(400).json({ message: 'Current password is incorrect' });
  }

  user.password = newPassword;
  await user.save();
  return res.status(200).json({ message: 'Password updated successfully' });
}

module.exports = { register, login, getMe, updateProfile, updatePassword };
