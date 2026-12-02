# Employee Task & Leave Management System

A complete, production-ready full-stack web application for managing employees, task assignments, and leave requests — built with **HTML5, CSS3, Vanilla JavaScript, Node.js, Express, and MySQL**.

Two roles are supported:
- **HR** — manage employees, assign tasks, approve/reject leave requests, view dashboard stats
- **Employee** — view/update assigned tasks, apply for leave, manage their own profile

---

## 1. Tech Stack

| Layer      | Technology                                             |
|------------|---------------------------------------------------------|
| Frontend   | HTML5, CSS3, Vanilla JavaScript (no frameworks)          |
| Backend    | Node.js, Express.js (MVC architecture)                   |
| Database   | MySQL                                                     |
| Auth       | JWT (JSON Web Tokens) + bcrypt password hashing           |
| Validation | express-validator                                          |

No React, Angular, Vue, Bootstrap, Tailwind, jQuery, TypeScript, MongoDB, or PHP is used anywhere in this project.

---

## 2. Folder Structure

```
employee-task-leave-system/
├── backend/
│   ├── config/
│   │   └── db.js                 # MySQL connection pool
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── employeeController.js
│   │   ├── taskController.js
│   │   ├── leaveController.js
│   │   └── dashboardController.js
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT verification
│   │   ├── roleMiddleware.js     # Role-based access control
│   │   ├── validateMiddleware.js # express-validator error handler
│   │   └── errorMiddleware.js    # 404 + global error handler
│   ├── models/
│   │   ├── userModel.js
│   │   ├── employeeModel.js
│   │   ├── taskModel.js
│   │   └── leaveModel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── employeeRoutes.js
│   │   ├── taskRoutes.js
│   │   ├── leaveRoutes.js
│   │   └── dashboardRoutes.js
│   ├── utils/
│   │   ├── generateToken.js
│   │   ├── asyncHandler.js
│   │   └── seed.js               # Creates demo HR/Employee accounts
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── config.js              # API base URL
│   │   ├── api.js                 # fetch wrapper + JWT header
│   │   ├── auth.js                 # session/login guard helpers
│   │   ├── ui.js                   # toast/modal/spinner helpers
│   │   └── layout.js               # sidebar/navbar renderer
│   ├── index.html                  # Login page
│   ├── hr-dashboard.html
│   ├── add-employee.html
│   ├── view-employees.html
│   ├── edit-employee.html
│   ├── assign-task.html            # Assign task + view all tasks
│   ├── manage-leaves.html          # HR approve/reject leaves
│   ├── employee-dashboard.html
│   ├── my-tasks.html
│   ├── apply-leave.html
│   ├── leave-status.html
│   └── profile.html
├── database.sql                   # Full MySQL schema
├── render.yaml                    # Render deployment config (backend)
├── netlify.toml                   # Netlify deployment config (frontend)
├── vercel.json                    # Vercel deployment config (frontend, alternative)
├── .gitignore
└── README.md
```

---

## 3. Database Tables

| Table            | Key Columns                                                                 |
|-------------------|-------------------------------------------------------------------------------|
| `users`           | id, name, email, password (bcrypt hash), role (`hr` \| `employee`)             |
| `employees`       | id, employee_code, designation, user_id (FK → users)                          |
| `tasks`           | id, title, description, status, employee_id (FK → employees), assigned_date   |
| `leave_requests`  | id, employee_id (FK → employees), start_date, end_date, reason, status        |

See [`database.sql`](./database.sql) for the full schema with foreign keys and indexes.

---

## 4. Installation & Setup

### Prerequisites
- Node.js 18+ and npm
- MySQL 8+ (or MySQL 5.7+) running locally or remotely

### Step 1 — Clone / extract the project
```bash
cd employee-task-leave-system
```

### Step 2 — Database Setup
1. Start your MySQL server.
2. Run the schema file to create the database and tables:
   ```bash
   mysql -u root -p < database.sql
   ```
   This creates the `employee_task_leave_db` database with all four tables. It does **not** insert any users yet.

### Step 3 — Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Open `.env` and fill in your MySQL credentials:
```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=employee_task_leave_db
JWT_SECRET=replace_this_with_a_long_random_secret_string
```

Seed demo accounts (creates one HR user and one Employee user with correctly hashed passwords):
```bash
npm run seed
```
This creates:
- **HR login:** `hr@company.com` / `Hr@12345`
- **Employee login:** `john@company.com` / `Employee@123`

Start the backend:
```bash
npm run dev     # with nodemon (auto-restart on changes)
# or
npm start       # plain node
```
The API will be running at `http://localhost:5000`. Verify with:
```bash
curl http://localhost:5000/api/health
```

### Step 4 — Run Frontend
The frontend is plain static HTML/CSS/JS — no build step required. Two easy options:

**Option A — VS Code Live Server extension**
Right-click `frontend/index.html` → "Open with Live Server".

**Option B — Any static file server**
```bash
cd frontend
npx serve .
# or
python3 -m http.server 5500
```
Then open `http://localhost:5500` (or whatever port your tool uses) in your browser.

> **Important:** `frontend/js/config.js` sets `API_BASE_URL = 'http://localhost:5000/api'` by default. If your backend runs on a different port/host, update that one line.

### Step 5 — Log in
Go to the login page and use the demo credentials above. HR is redirected to the HR dashboard; Employee is redirected to the Employee dashboard.

---

## 5. API Documentation

Base URL: `http://localhost:5000/api`

All protected routes require the header:
```
Authorization: Bearer <JWT_TOKEN>
```

### Auth
| Method | Endpoint         | Access  | Description                    |
|--------|------------------|---------|----------------------------------|
| POST   | `/auth/login`    | Public  | Login with email + password, returns JWT |
| GET    | `/auth/me`       | Any     | Get currently logged-in user info |

### Employees
| Method | Endpoint                    | Access | Description                         |
|--------|------------------------------|--------|---------------------------------------|
| GET    | `/employees?search=term`    | HR     | List all employees (optional search)   |
| GET    | `/employees/:id`            | HR     | Get one employee by id                 |
| POST   | `/employees`                | HR     | Create a new employee (user + profile) |
| PUT    | `/employees/:id`            | HR     | Update employee name/email/designation |
| DELETE | `/employees/:id`            | HR     | Delete employee (cascades tasks/leaves)|
| GET    | `/employees/me/profile`     | Employee | Get own profile                     |
| PUT    | `/employees/me/profile`     | Employee | Update own name/email/(password)    |

### Tasks
| Method | Endpoint              | Access            | Description                          |
|--------|------------------------|-------------------|-----------------------------------------|
| GET    | `/tasks`               | HR / Employee     | HR: all tasks. Employee: own tasks only |
| GET    | `/tasks/:id`           | HR / Employee     | Get a single task                        |
| POST   | `/tasks`               | HR                | Assign a new task to an employee         |
| PUT    | `/tasks/:id`           | HR                | Update task title/description/assignee   |
| PUT    | `/tasks/:id/status`    | HR / Employee     | Update task status (employee: own only)  |
| DELETE | `/tasks/:id`           | HR                | Delete a task                            |

### Leave Requests
| Method | Endpoint              | Access   | Description                              |
|--------|------------------------|----------|---------------------------------------------|
| GET    | `/leaves`             | HR / Employee | HR: all requests. Employee: own only |
| POST   | `/leaves`             | Employee | Apply for leave                              |
| PUT    | `/leaves/:id/status`  | HR       | Approve/reject a leave request                |

### Dashboard
| Method | Endpoint                    | Access   | Description                     |
|--------|------------------------------|----------|------------------------------------|
| GET    | `/dashboard/stats`          | HR       | Employee count + task/leave summaries |
| GET    | `/dashboard/employee-stats` | Employee | Own task/leave summaries             |

### Example: Login request/response
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "hr@company.com",
  "password": "Hr@12345"
}
```
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": { "id": 1, "name": "Admin HR", "email": "hr@company.com", "role": "hr", "employeeId": null }
  }
}
```

---

## 6. Security Features

- **Password hashing** with bcrypt (10 salt rounds)
- **JWT authentication** with configurable expiry
- **Role-based authorization** middleware (`hr` vs `employee`)
- **Input validation** on every write endpoint via express-validator
- **Parameterized SQL queries** (mysql2) — prevents SQL injection
- **CORS** restricted to a configurable allow-list of origins
- **Environment variables** for all secrets/credentials (never hard-coded)
- Centralized error handler that avoids leaking stack traces in production

---

## 7. Deployment Guide

### Backend → Render
1. Push this project to a GitHub repository.
2. In Render, create a new **Web Service**, pointing at your repo.
   - Root directory: `backend`
   - Build command: `npm install`
   - Start command: `npm start`
3. Add environment variables in the Render dashboard (matching `.env.example`): `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN` (set this to your deployed frontend URL, e.g. `https://your-app.netlify.app`).
4. A ready-to-use [`render.yaml`](./render.yaml) blueprint is included — you can also use Render's "New → Blueprint" flow to auto-provision the service from this file.
5. Point `DB_HOST` etc. at a managed MySQL instance (e.g. PlanetScale, Railway, AWS RDS, or Render's own MySQL/Postgres options — note Render's native DB is Postgres, so an external MySQL host is typically used).

### Database → MySQL
- Use any managed MySQL provider (PlanetScale, Railway, AWS RDS, Aiven, etc).
- Run `database.sql` against it to create tables.
- Run `npm run seed` locally once, pointed at the remote DB (via `.env`), to create the demo accounts — or create your own HR account directly through the seed script.

### Frontend → Netlify or Vercel
**Netlify**
1. Push to GitHub, then "New site from Git" in Netlify.
2. Publish directory: `frontend` (already configured in [`netlify.toml`](./netlify.toml)).
3. No build command needed — it's static HTML/CSS/JS.

**Vercel**
1. Import the repo in Vercel.
2. [`vercel.json`](./vercel.json) is already configured to serve the `frontend` folder as static output.

### After deployment
1. Update `frontend/js/config.js` → set `API_BASE_URL` to your deployed backend URL, e.g.:
   ```js
   const API_BASE_URL = 'https://employee-task-leave-backend.onrender.com/api';
   ```
2. Update the backend's `CORS_ORIGIN` env var to include your deployed frontend URL.
3. Redeploy both, then test login end-to-end.

---

## 8. Default Demo Accounts

| Role     | Email               | Password       |
|----------|----------------------|----------------|
| HR       | hr@company.com       | Hr@12345       |
| Employee | john@company.com     | Employee@123   |

Created by running `npm run seed` inside `/backend`. Change these passwords (or delete the demo accounts) before using this in a real environment.

---

## 9. Troubleshooting

| Issue                                   | Fix                                                                 |
|-------------------------------------------|------------------------------------------------------------------------|
| `Cannot reach the server`                | Make sure the backend is running and `API_BASE_URL` in `config.js` is correct |
| `401 Not authorized`                     | Your session expired — log in again                                     |
| CORS error in browser console            | Add your frontend's exact origin to `CORS_ORIGIN` in backend `.env`      |
| `ER_ACCESS_DENIED_ERROR` from MySQL      | Double-check `DB_USER` / `DB_PASSWORD` in `.env`                        |
| Login fails with correct demo credentials | Run `npm run seed` again — it's safe to re-run and won't duplicate users |

---

Built as a complete, ready-to-run reference implementation. Contributions and customizations welcome.
