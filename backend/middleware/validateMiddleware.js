const { validationResult } = require('express-validator');

/**
 * Run after express-validator check(...) chains.
 * If any validation errors were collected, respond with 400
 * and a clean list of messages. Otherwise continue.
 */
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(e => ({ field: e.path, message: e.msg }))
    });
  }
  next();
}

module.exports = validate;
