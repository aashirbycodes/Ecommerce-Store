const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { asyncHandler } = require('../middleware/error');

const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
const payload = (u) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  isAdmin: u.isAdmin,
  token: sign(u._id),
});

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 6) {
    res.status(400);
    throw new Error('Name, email and a password of 6+ characters are required');
  }
  const user = await User.create({ name, email, password });
  res.status(201).json(payload(user));
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: (email || '').toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password || ''))) {
    res.status(401);
    throw new Error('Wrong email or password');
  }
  res.json(payload(user));
});

exports.me = asyncHandler(async (req, res) => {
  const u = req.user;
  res.json({ _id: u._id, name: u.name, email: u.email, isAdmin: u.isAdmin });
});
