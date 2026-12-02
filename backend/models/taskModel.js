const { pool } = require('../config/db');

const TaskModel = {
  async findAll() {
    const [rows] = await pool.query(
      `SELECT t.id, t.title, t.description, t.status, t.employee_id,
              t.assigned_date, t.created_at,
              u.name AS employee_name, e.employee_code
       FROM tasks t
       JOIN employees e ON t.employee_id = e.id
       JOIN users u ON e.user_id = u.id
       ORDER BY t.created_at DESC`
    );
    return rows;
  },

  async findByEmployeeId(employeeId) {
    const [rows] = await pool.query(
      `SELECT t.id, t.title, t.description, t.status, t.employee_id,
              t.assigned_date, t.created_at
       FROM tasks t
       WHERE t.employee_id = ?
       ORDER BY t.created_at DESC`,
      [employeeId]
    );
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query('SELECT * FROM tasks WHERE id = ?', [id]);
    return rows[0] || null;
  },

  async create({ title, description, employeeId, assignedDate }) {
    const [result] = await pool.query(
      'INSERT INTO tasks (title, description, employee_id, assigned_date) VALUES (?, ?, ?, ?)',
      [title, description, employeeId, assignedDate || new Date().toISOString().slice(0, 10)]
    );
    return result.insertId;
  },

  async update(id, { title, description, employeeId }) {
    await pool.query(
      'UPDATE tasks SET title = ?, description = ?, employee_id = ? WHERE id = ?',
      [title, description, employeeId, id]
    );
  },

  async updateStatus(id, status) {
    await pool.query('UPDATE tasks SET status = ? WHERE id = ?', [status, id]);
  },

  async delete(id) {
    await pool.query('DELETE FROM tasks WHERE id = ?', [id]);
  },

  async countByStatus() {
    const [rows] = await pool.query(
      `SELECT status, COUNT(*) AS total FROM tasks GROUP BY status`
    );
    return rows;
  }
};

module.exports = TaskModel;
