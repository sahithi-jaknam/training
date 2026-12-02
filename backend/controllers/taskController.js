const TaskModel = require('../models/taskModel');
const EmployeeModel = require('../models/employeeModel');
const asyncHandler = require('../utils/asyncHandler');

/**
 * GET /api/tasks
 * HR: returns all tasks. Employee: returns only their own tasks.
 */
const getTasks = asyncHandler(async (req, res) => {
  let tasks;
  if (req.user.role === 'hr') {
    tasks = await TaskModel.findAll();
  } else {
    tasks = await TaskModel.findByEmployeeId(req.user.employeeId);
  }
  res.json({ success: true, data: tasks });
});

/**
 * GET /api/tasks/:id
 */
const getTaskById = asyncHandler(async (req, res) => {
  const task = await TaskModel.findById(req.params.id);
  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found' });
  }
  // Employees may only view their own task
  if (req.user.role === 'employee' && task.employee_id !== req.user.employeeId) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }
  res.json({ success: true, data: task });
});

/**
 * POST /api/tasks
 * HR only. Assign a new task to an employee.
 */
const createTask = asyncHandler(async (req, res) => {
  const { title, description, employeeId, assignedDate } = req.body;

  const employee = await EmployeeModel.findById(employeeId);
  if (!employee) {
    return res.status(404).json({ success: false, message: 'Target employee not found' });
  }

  const taskId = await TaskModel.create({ title, description, employeeId, assignedDate });
  const task = await TaskModel.findById(taskId);
  res.status(201).json({ success: true, message: 'Task assigned successfully', data: task });
});

/**
 * PUT /api/tasks/:id
 * HR only. Update task title/description/assignee.
 */
const updateTask = asyncHandler(async (req, res) => {
  const { title, description, employeeId } = req.body;

  const task = await TaskModel.findById(req.params.id);
  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found' });
  }

  await TaskModel.update(req.params.id, { title, description, employeeId });
  const updated = await TaskModel.findById(req.params.id);
  res.json({ success: true, message: 'Task updated successfully', data: updated });
});

/**
 * PUT /api/tasks/:id/status
 * Employee (own tasks) or HR. Updates only the status field.
 */
const updateTaskStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const allowedStatuses = ['pending', 'in_progress', 'completed'];

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status value' });
  }

  const task = await TaskModel.findById(req.params.id);
  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found' });
  }

  if (req.user.role === 'employee' && task.employee_id !== req.user.employeeId) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }

  await TaskModel.updateStatus(req.params.id, status);
  const updated = await TaskModel.findById(req.params.id);
  res.json({ success: true, message: 'Task status updated', data: updated });
});

/**
 * DELETE /api/tasks/:id
 * HR only.
 */
const deleteTask = asyncHandler(async (req, res) => {
  const task = await TaskModel.findById(req.params.id);
  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found' });
  }
  await TaskModel.delete(req.params.id);
  res.json({ success: true, message: 'Task deleted successfully' });
});

module.exports = { getTasks, getTaskById, createTask, updateTask, updateTaskStatus, deleteTask };
