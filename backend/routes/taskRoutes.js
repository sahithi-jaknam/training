const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask
} = require('../controllers/taskController');

const protect = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');

const taskValidationRules = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').optional().trim(),
  body('employeeId').isInt({ min: 1 }).withMessage('A valid employeeId is required')
];

router.get('/', protect, authorize('hr', 'employee'), getTasks);
router.get('/:id', protect, authorize('hr', 'employee'), getTaskById);
router.post('/', protect, authorize('hr'), taskValidationRules, validate, createTask);
router.put('/:id', protect, authorize('hr'), taskValidationRules, validate, updateTask);
router.put(
  '/:id/status',
  protect,
  authorize('hr', 'employee'),
  [body('status').isIn(['pending', 'in_progress', 'completed']).withMessage('Invalid status')],
  validate,
  updateTaskStatus
);
router.delete('/:id', protect, authorize('hr'), deleteTask);

module.exports = router;
