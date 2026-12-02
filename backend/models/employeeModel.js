const { pool } = require('../config/db');

const EmployeeModel = {
  // Returns all employees joined with their user info
  async findAll(searchTerm) {
    let query = `
      SELECT e.id, e.employee_code, e.designation, e.user_id,
             u.name, u.email, u.role, e.created_at
      FROM employees e
      JOIN users u ON e.user_id = u.id
    `;
    const params = [];
    if (searchTerm) {
      query += ` WHERE u.name LIKE ? OR u.email LIKE ? OR e.employee_code LIKE ? OR e.designation LIKE ?`;
      const like = `%${searchTerm}%`;
      params.push(like, like, like, like);
    }
    query += ' ORDER BY e.id DESC';
    const [rows] = await pool.query(query, params);
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query(
      `SELECT e.id, e.employee_code, e.designation, e.user_id,
              u.name, u.email, u.role, e.created_at
       FROM employees e
       JOIN users u ON e.user_id = u.id
       WHERE e.id = ?`,
      [id]
    );
    return rows[0] || null;
  },

  async findByUserId(userId) {
    const [rows] = await pool.query(
      `SELECT e.id, e.employee_code, e.designation, e.user_id,
              u.name, u.email, u.role, e.created_at
       FROM employees e
       JOIN users u ON e.user_id = u.id
       WHERE e.user_id = ?`,
      [userId]
    );
    return rows[0] || null;
  },

  async create({ employeeCode, designation, userId }) {
    const [result] = await pool.query(
      'INSERT INTO employees (employee_code, designation, user_id) VALUES (?, ?, ?)',
      [employeeCode, designation, userId]
    );
    return result.insertId;
  },

  async update(id, { designation }) {
    await pool.query('UPDATE employees SET designation = ? WHERE id = ?', [designation, id]);
  },

  async delete(id) {
    await pool.query('DELETE FROM employees WHERE id = ?', [id]);
  },

  async countAll() {
    const [rows] = await pool.query('SELECT COUNT(*) AS total FROM employees');
    return rows[0].total;
  }
};

module.exports = EmployeeModel;
