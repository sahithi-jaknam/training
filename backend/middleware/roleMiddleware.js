/**
 * Restricts a route to one or more roles.
 * Usage: authorize('hr') or authorize('hr', 'employee')
 * Must be used AFTER the `protect` middleware (needs req.user).
 */
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authorized.' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Access denied. Insufficient permissions.' });
    }
    next();
  };
}

module.exports = authorize;
