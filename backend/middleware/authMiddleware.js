const jwt = require('jsonwebtoken');
require('dotenv').config();

/**
 * Verifies the Bearer JWT token sent in the Authorization header.
 * On success attaches { id, role, employeeId } to req.user.
 */
function protect(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Not authorized. No token provided.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, role, employeeId }
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Not authorized. Token invalid or expired.' });
  }
}

module.exports = protect;
