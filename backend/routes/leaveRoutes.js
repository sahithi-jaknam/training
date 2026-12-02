const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const { getLeaves, applyLeave, updateLeaveStatus } = require('../controllers/leaveController');
const protect = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');

router.get('/', protect, authorize('hr', 'employee'), getLeaves);

router.post(
  '/',
  protect,
  authorize('employee'),
  [
    body('startDate').isISO8601().withMessage('A valid start date is required'),
    body('endDate').isISO8601().withMessage('A valid end date is required'),
    body('reason').trim().notEmpty().withMessage('Reason is required')
  ],
  validate,
  applyLeave
);

router.put(
  '/:id/status',
  protect,
  authorize('hr'),
  [body('status').isIn(['approved', 'rejected', 'pending']).withMessage('Invalid status')],
  validate,
  updateLeaveStatus
);

module.exports = router;
