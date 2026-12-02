require('dotenv').config();
const express = require('express');
const cors = require('cors');

const { testConnection } = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const taskRoutes = require('./routes/taskRoutes');
const leaveRoutes = require('./routes/leaveRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();

// -------------------- CORS --------------------
// CORS_ORIGIN in .env can be a comma-separated list of allowed origins.
const allowedOrigins = (process.env.CORS_ORIGIN || '*')
  .split(',')
  .map(o => o.trim());

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (curl, Postman, mobile apps)
    if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true
}));

// -------------------- Core middleware --------------------
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// -------------------- Health check --------------------
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Employee Task & Leave Management API is running' });
});

// -------------------- Routes --------------------
app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/dashboard', dashboardRoutes);

// -------------------- Error handling --------------------
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Verify DB connectivity before accepting traffic.
testConnection().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
  });
});

module.exports = app;
