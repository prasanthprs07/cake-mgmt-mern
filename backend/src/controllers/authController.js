const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

async function signup(req, res) {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!name || name.length > 80) {
    return res.status(400).json({ message: 'Name is required and must be 80 characters or fewer.' });
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: 'Enter a valid email address.' });
  }
  if (password.length < 12 || password.length > 128) {
    return res.status(400).json({ message: 'Password must be between 12 and 128 characters.' });
  }

  const user = await User.create({
    name,
    email,
    password: await bcrypt.hash(password, 12)
  });
  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '12h' });
  return res.status(201).json({
    token,
    user: { id: user.id, name: user.name, email: user.email }
  });
}

async function login(req, res) {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Email or password is incorrect.' });
  }
  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '12h' });
  return res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
}

async function currentUser(req, res) {
  const user = await User.findById(req.userId).select('name email');
  if (!user) return res.status(401).json({ message: 'Account not found.' });
  return res.json(user);
}

module.exports = { signup, login, currentUser };
