const bcrypt = require('bcrypt');
const UserModel = require('../models/userModel');
const EmployeeModel = require('../models/employeeModel');
const asyncHandler = require('../utils/asyncHandler');

/**
 * GET /api/employees
 * HR only. Supports ?search=term
 */
const getEmployees = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const employees = await EmployeeModel.findAll(search);
  res.json({ success: true, data: employees });
});

/**
 * GET /api/employees/:id
 * HR only.
 */
const getEmployeeById = asyncHandler(async (req, res) => {
  const employee = await EmployeeModel.findById(req.params.id);
  if (!employee) {
    return res.status(404).json({ success: false, message: 'Employee not found' });
  }
  res.json({ success: true, data: employee });
});

/**
 * POST /api/employees
 * HR only. Creates a user (role=employee) + employee profile in one call.
 */
const createEmployee = asyncHandler(async (req, res) => {
  const { name, email, password, employeeCode, designation } = req.body;

  const existing = await UserModel.findByEmail(email);
  if (existing) {
    return res.status(409).json({ success: false, message: 'A user with this email already exists' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const userId = await UserModel.create({ name, email, hashedPassword, role: 'employee' });
  const employeeId = await EmployeeModel.create({ employeeCode, designation, userId });

  const employee = await EmployeeModel.findById(employeeId);
  res.status(201).json({ success: true, message: 'Employee created successfully', data: employee });
});

/**
 * PUT /api/employees/:id
 * HR only. Updates name, email and designation.
 */
const updateEmployee = asyncHandler(async (req, res) => {
  const { name, email, designation } = req.body;

  const employee = await EmployeeModel.findById(req.params.id);
  if (!employee) {
    return res.status(404).json({ success: false, message: 'Employee not found' });
  }

  await UserModel.updateProfile(employee.user_id, { name, email });
  await EmployeeModel.update(req.params.id, { designation });

  const updated = await EmployeeModel.findById(req.params.id);
  res.json({ success: true, message: 'Employee updated successfully', data: updated });
});

/**
 * DELETE /api/employees/:id
 * HR only. Deletes the employee record + linked user (cascades tasks/leaves).
 */
const deleteEmployee = asyncHandler(async (req, res) => {
  const employee = await EmployeeModel.findById(req.params.id);
  if (!employee) {
    return res.status(404).json({ success: false, message: 'Employee not found' });
  }

  // Deleting the user cascades to the employees row (FK ON DELETE CASCADE)
  await UserModel.delete(employee.user_id);
  res.json({ success: true, message: 'Employee deleted successfully' });
});

/**
 * GET /api/employees/me/profile
 * Employee only. Returns own profile.
 */
const getMyProfile = asyncHandler(async (req, res) => {
  const employee = await EmployeeModel.findByUserId(req.user.id);
  if (!employee) {
    return res.status(404).json({ success: false, message: 'Employee profile not found' });
  }
  res.json({ success: true, data: employee });
});

/**
 * PUT /api/employees/me/profile
 * Employee only. Updates own name/email (and optionally password).
 */
const updateMyProfile = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  await UserModel.updateProfile(req.user.id, { name, email });

  if (password && password.trim().length > 0) {
    const hashedPassword = await bcrypt.hash(password, 10);
    await UserModel.updatePassword(req.user.id, hashedPassword);
  }

  const employee = await EmployeeModel.findByUserId(req.user.id);
  res.json({ success: true, message: 'Profile updated successfully', data: employee });
});

module.exports = {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getMyProfile,
  updateMyProfile
};
