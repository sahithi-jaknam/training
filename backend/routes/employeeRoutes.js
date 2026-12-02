const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getMyProfile,
  updateMyProfile
} = require('../controllers/employeeController');

const protect = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');

const employeeValidationRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('employeeCode').trim().notEmpty().withMessage('Employee code is required'),
  body('designation').trim().notEmpty().withMessage('Designation is required')
];

const updateValidationRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('designation').trim().notEmpty().withMessage('Designation is required')
];

// -------- Employee self-service routes (must come before /:id) --------
router.get('/me/profile', protect, authorize('employee'), getMyProfile);
router.put(
  '/me/profile',
  protect,
  authorize('employee'),
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('A valid email is required').normalizeEmail(),
    body('password').optional({ checkFalsy: true }).isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
  ],
  validate,
  updateMyProfile
);

// -------- HR management routes --------
router.get('/', protect, authorize('hr'), getEmployees);
router.get('/:id', protect, authorize('hr'), getEmployeeById);
router.post('/', protect, authorize('hr'), employeeValidationRules, validate, createEmployee);
router.put('/:id', protect, authorize('hr'), updateValidationRules, validate, updateEmployee);
router.delete('/:id', protect, authorize('hr'), deleteEmployee);

module.exports = router;
