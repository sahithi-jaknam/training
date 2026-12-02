const bcrypt = require('bcrypt');
const UserModel = require('../models/userModel');
const EmployeeModel = require('../models/employeeModel');
const generateToken = require('../utils/generateToken');
const asyncHandler = require('../utils/asyncHandler');

/**
 * POST /api/auth/login
 * Public. Authenticates HR or Employee and returns a JWT.
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await UserModel.findByEmail(email);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  let employeeId = null;
  if (user.role === 'employee') {
    const employee = await EmployeeModel.findByUserId(user.id);
    employeeId = employee ? employee.id : null;
  }

  const token = generateToken({ id: user.id, role: user.role, employeeId });

  res.json({
    success: true,
    message: 'Login successful',
    data: {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        employeeId
      }
    }
  });
});

/**
 * GET /api/auth/me
 * Protected. Returns the currently logged-in user's basic info.
 */
const getMe = asyncHandler(async (req, res) => {
  const user = await UserModel.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  let employee = null;
  if (user.role === 'employee') {
    employee = await EmployeeModel.findByUserId(user.id);
  }

  res.json({ success: true, data: { user, employee } });
});

module.exports = { login, getMe };
