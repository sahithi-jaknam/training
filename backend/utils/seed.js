/**
 * One-time seed script.
 * Run with: npm run seed
 *
 * Creates:
 *  - HR login       -> hr@company.com     / Hr@12345
 *  - Employee login -> john@company.com   / Employee@123
 *  - A couple of sample tasks and a sample leave request
 *
 * Safe to re-run: it checks for existing records before inserting.
 */
require('dotenv').config();
const bcrypt = require('bcrypt');
const { pool } = require('../config/db');

async function seed() {
  const conn = await pool.getConnection();
  try {
    console.log('🌱 Seeding database...');

    // ---- HR user ----
    const [hrExisting] = await conn.query('SELECT id FROM users WHERE email = ?', ['hr@company.com']);
    let hrUserId;
    if (hrExisting.length) {
      hrUserId = hrExisting[0].id;
      console.log('ℹ️  HR user already exists, skipping creation');
    } else {
      const hrHash = await bcrypt.hash('Hr@12345', 10);
      const [result] = await conn.query(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        ['Admin HR', 'hr@company.com', hrHash, 'hr']
      );
      hrUserId = result.insertId;
      console.log('✅ Created HR user: hr@company.com / Hr@12345');
    }

    // ---- Employee user ----
    const [empExisting] = await conn.query('SELECT id FROM users WHERE email = ?', ['john@company.com']);
    let employeeRecordId;
    if (empExisting.length) {
      console.log('ℹ️  Employee user already exists, skipping creation');
      const [empRow] = await conn.query('SELECT id FROM employees WHERE user_id = ?', [empExisting[0].id]);
      employeeRecordId = empRow.length ? empRow[0].id : null;
    } else {
      const empHash = await bcrypt.hash('Employee@123', 10);
      const [result] = await conn.query(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        ['John Doe', 'john@company.com', empHash, 'employee']
      );
      const empUserId = result.insertId;

      const [empRecordResult] = await conn.query(
        'INSERT INTO employees (employee_code, designation, user_id) VALUES (?, ?, ?)',
        ['EMP001', 'Software Engineer', empUserId]
      );
      employeeRecordId = empRecordResult.insertId;
      console.log('✅ Created Employee user: john@company.com / Employee@123');
    }

    // ---- Sample tasks & leave request ----
    if (employeeRecordId) {
      const [taskCount] = await conn.query('SELECT COUNT(*) AS c FROM tasks WHERE employee_id = ?', [employeeRecordId]);
      if (taskCount[0].c === 0) {
        await conn.query(
          `INSERT INTO tasks (title, description, status, employee_id, assigned_date) VALUES
           (?, ?, 'completed', ?, CURDATE()),
           (?, ?, 'in_progress', ?, CURDATE())`,
          [
            'Setup development environment', 'Install Node.js, MySQL and clone the repository', employeeRecordId,
            'Build login page', 'Create the login UI and connect it to the auth API', employeeRecordId
          ]
        );
        console.log('✅ Added sample tasks');
      }

      const [leaveCount] = await conn.query('SELECT COUNT(*) AS c FROM leave_requests WHERE employee_id = ?', [employeeRecordId]);
      if (leaveCount[0].c === 0) {
        await conn.query(
          `INSERT INTO leave_requests (employee_id, start_date, end_date, reason, status) VALUES
           (?, DATE_ADD(CURDATE(), INTERVAL 5 DAY), DATE_ADD(CURDATE(), INTERVAL 7 DAY), 'Family function', 'pending')`,
          [employeeRecordId]
        );
        console.log('✅ Added sample leave request');
      }
    }

    console.log('🎉 Seeding complete!');
  } catch (err) {
    console.error('❌ Seeding failed:', err.message);
  } finally {
    conn.release();
    process.exit(0);
  }
}

seed();
