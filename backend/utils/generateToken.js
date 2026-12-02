const jwt = require('jsonwebtoken');
require('dotenv').config();

/**
 * Generate a signed JWT for an authenticated user.
 * Payload contains only non-sensitive identifiers.
 */
function generateToken(user) {
  return jwt.sign(
    {
      id: user.id,
      role: user.role,
      employeeId: user.employeeId || null
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );
}

module.exports = generateToken;
