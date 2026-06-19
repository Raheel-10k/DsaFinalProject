const jwt = require('jsonwebtoken');

const SECRET_KEY = 'eventmesh_secret_key_for_dsa_project';

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: 'No token provided' });

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    req.user = decoded; // { id, username, role }
    next();
  } catch (error) {
    res.status(403).json({ message: 'Invalid token' });
  }
};

const roleMiddleware = (allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden: Insufficient role permissions' });
    }
    next();
  };
};

module.exports = { authMiddleware, roleMiddleware, SECRET_KEY };
