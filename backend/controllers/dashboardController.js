const EmployeeModel = require('../models/employeeModel');
const TaskModel = require('../models/taskModel');
const LeaveModel = require('../models/leaveModel');
const asyncHandler = require('../utils/asyncHandler');

/**
 * GET /api/dashboard/stats
 * HR only. Aggregated counts for the dashboard cards/charts.
 */
const getHrStats = asyncHandler(async (req, res) => {
  const totalEmployees = await EmployeeModel.countAll();
  const taskStatusCounts = await TaskModel.countByStatus();
  const leaveStatusCounts = await LeaveModel.countByStatus();

  const tasksSummary = { pending: 0, in_progress: 0, completed: 0 };
  taskStatusCounts.forEach(row => { tasksSummary[row.status] = row.total; });

  const leavesSummary = { pending: 0, approved: 0, rejected: 0 };
  leaveStatusCounts.forEach(row => { leavesSummary[row.status] = row.total; });

  res.json({
    success: true,
    data: {
      totalEmployees,
      tasks: tasksSummary,
      leaves: leavesSummary
    }
  });
});

/**
 * GET /api/dashboard/employee-stats
 * Employee only. Summary of their own tasks + leaves.
 */
const getEmployeeStats = asyncHandler(async (req, res) => {
  const tasks = await TaskModel.findByEmployeeId(req.user.employeeId);
  const leaves = await LeaveModel.findByEmployeeId(req.user.employeeId);

  const tasksSummary = { pending: 0, in_progress: 0, completed: 0 };
  tasks.forEach(t => { tasksSummary[t.status] = (tasksSummary[t.status] || 0) + 1; });

  const leavesSummary = { pending: 0, approved: 0, rejected: 0 };
  leaves.forEach(l => { leavesSummary[l.status] = (leavesSummary[l.status] || 0) + 1; });

  res.json({
    success: true,
    data: {
      totalTasks: tasks.length,
      totalLeaves: leaves.length,
      tasks: tasksSummary,
      leaves: leavesSummary
    }
  });
});

module.exports = { getHrStats, getEmployeeStats };
