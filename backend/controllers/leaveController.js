const LeaveModel = require('../models/leaveModel');
const asyncHandler = require('../utils/asyncHandler');

/**
 * GET /api/leaves
 * HR: all leave requests. Employee: only their own.
 */
const getLeaves = asyncHandler(async (req, res) => {
  let leaves;
  if (req.user.role === 'hr') {
    leaves = await LeaveModel.findAll();
  } else {
    leaves = await LeaveModel.findByEmployeeId(req.user.employeeId);
  }
  res.json({ success: true, data: leaves });
});

/**
 * POST /api/leaves
 * Employee only. Apply for leave.
 */
const applyLeave = asyncHandler(async (req, res) => {
  const { startDate, endDate, reason } = req.body;

  if (new Date(endDate) < new Date(startDate)) {
    return res.status(400).json({ success: false, message: 'End date cannot be before start date' });
  }

  const leaveId = await LeaveModel.create({
    employeeId: req.user.employeeId,
    startDate,
    endDate,
    reason
  });

  const leave = await LeaveModel.findById(leaveId);
  res.status(201).json({ success: true, message: 'Leave request submitted', data: leave });
});

/**
 * PUT /api/leaves/:id/status
 * HR only. Approve or reject a leave request.
 */
const updateLeaveStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const allowed = ['approved', 'rejected', 'pending'];

  if (!allowed.includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status value' });
  }

  const leave = await LeaveModel.findById(req.params.id);
  if (!leave) {
    return res.status(404).json({ success: false, message: 'Leave request not found' });
  }

  await LeaveModel.updateStatus(req.params.id, status);
  const updated = await LeaveModel.findById(req.params.id);
  res.json({ success: true, message: `Leave request ${status}`, data: updated });
});

module.exports = { getLeaves, applyLeave, updateLeaveStatus };
