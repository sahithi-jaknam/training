const express = require('express');
const router = express.Router();

const { getHrStats, getEmployeeStats } = require('../controllers/dashboardController');
const protect = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');

router.get('/stats', protect, authorize('hr'), getHrStats);
router.get('/employee-stats', protect, authorize('employee'), getEmployeeStats);

module.exports = router;
