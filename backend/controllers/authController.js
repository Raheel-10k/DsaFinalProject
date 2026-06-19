const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { SECRET_KEY } = require('../utils/authMiddleware');

exports.register = (req, res) => {
  const { username, password, role } = req.body;
  if (!username || !password || !role) {
    return res.status(400).json({ message: 'Missing fields' });
  }
  
  if (!['Event Manager', 'Network Engineer'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role' });
  }

  try {
    const user = User.create(username, password, role); // Plaintext password for ultra-simple structure
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, SECRET_KEY);
    res.status(201).json({ token, user: { id: user.id, username, role } });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.login = (req, res) => {
  const { username, password } = req.body;
  const user = User.findByUsername(username);
  
  if (!user || user.password !== password) {
    return res.status(401).json({ message: 'Invalid username or password' });
  }

  const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, SECRET_KEY);
  res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
};
