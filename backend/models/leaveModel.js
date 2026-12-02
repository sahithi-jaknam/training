const { pool } = require('../config/db');

const LeaveModel = {
  async findAll() {
    const [rows] = await pool.query(
      `SELECT l.id, l.employee_id, l.start_date, l.end_date, l.reason,
              l.status, l.created_at, u.name AS employee_name, e.employee_code
       FROM leave_requests l
       JOIN employees e ON l.employee_id = e.id
       JOIN users u ON e.user_id = u.id
       ORDER BY l.created_at DESC`
    );
    return rows;
  },

  async findByEmployeeId(employeeId) {
    const [rows] = await pool.query(
      `SELECT * FROM leave_requests WHERE employee_id = ? ORDER BY created_at DESC`,
      [employeeId]
    );
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query('SELECT * FROM leave_requests WHERE id = ?', [id]);
    return rows[0] || null;
  },

  async create({ employeeId, startDate, endDate, reason }) {
    const [result] = await pool.query(
      'INSERT INTO leave_requests (employee_id, start_date, end_date, reason) VALUES (?, ?, ?, ?)',
      [employeeId, startDate, endDate, reason]
    );
    return result.insertId;
  },

  async updateStatus(id, status) {
    await pool.query('UPDATE leave_requests SET status = ? WHERE id = ?', [status, id]);
  },

  async countByStatus() {
    const [rows] = await pool.query(
      `SELECT status, COUNT(*) AS total FROM leave_requests GROUP BY status`
    );
    return rows;
  }
};

module.exports = LeaveModel;
