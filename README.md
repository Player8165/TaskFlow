<<<<<<< HEAD
# TaskFlow — MERN Stack Todo & Team Project Management System

TaskFlow is a production-style **MERN Stack Todo & Team Project Management System** built with **React.js, Node.js, Express.js, and MongoDB/Mongoose**. Designed to go beyond a basic CRUD demo, it features Email/Password, Google, and Facebook authentication, backend-enforced Role-Based Access Control (RBAC), project and task lifecycle management, server-side search/filter/sort/pagination, task comments, immutable activity history, and real-time dashboard aggregations.

---

## Table of Contents

1. [Key Features](#key-features)
2. [Tech Stack](#tech-stack)
3. [System Architecture](#system-architecture)
4. [Folder Structure](#folder-structure)
5. [Database Design & Indexing](#database-design--indexing)
6. [Role-Based Access Control (RBAC) Matrix](#role-based-access-control-rbac-matrix)
7. [Prerequisites](#prerequisites)
8. [OAuth Provider Setup (Google & Facebook)](#oauth-provider-setup-google--facebook)
9. [Local Installation & Setup](#local-installation--setup)
10. [API Reference](#api-reference)
11. [Business Rules & Validation](#business-rules--validation)
12. [Security Highlights](#security-highlights)
13. [Troubleshooting](#troubleshooting)
14. [Future Enhancements](#future-enhancements)

---

## Key Features

### Authentication & User Management
* **Email & Password Auth:** Secure registration and login with `bcryptjs` password hashing (12 salt rounds).
* **Social Login (OAuth 2.0):** Working **Continue with Google** (verified server-side via `google-auth-library`) and **Continue with Facebook** (verified server-side via Facebook Graph API `debug_token` and `/me`).
* **JWT & Cookie Security:** Stateless JWT authentication stored in `httpOnly` cookies (with `Authorization: Bearer <token>` header fallback for API clients).
* **Role System:** Supports `Admin`, `Manager`, and `Member` roles enforced strictly on the backend. The first registered user is automatically promoted to `Admin`; subsequent users default to `Member`.
* **Profile Management:** Users can update their name, avatar URL, and password (for local accounts).

### Project Management
* Full CRUD operations for projects (`name`, `description`, `owner`, `members`, `status`, `startDate`, `dueDate`).
* Project statuses: `Active`, `On Hold`, `Completed`, `Archived`.
* Managers and Admins can add or remove project members; removing a member automatically unassigns their open tasks in that project.
* **Safe Project Deletion:** Deleting a project cleanly cascades to remove all associated tasks, comments, and activity logs to prevent orphaned records.

### Todo / Task Management
* Full CRUD + dedicated status transition endpoint (`PATCH /api/tasks/:id/status`).
* Task statuses: `Todo`, `In Progress`, `Review`, `Completed`, `Cancelled`.
* Priorities: `Low`, `Medium`, `High`, `Critical`.
* **Server-Side Querying:** Search (title, description, labels), filter (project, status, priority, assignee, `mine=true`), sort (`dueDate`, `createdAt`, `priority`, `status`, `title`), and paginate.
* **Domain Rules:** Prevents assigning tasks to non-project members and blocks marking tasks `Completed` if required validation/business rules fail.

### Comments & Immutable Activity History
* Users can comment on any task within projects they can access.
* Automatically records `TASK_CREATED`, `TASK_ASSIGNED`, `STATUS_CHANGED`, `PRIORITY_CHANGED`, `TASK_UPDATED`, and `COMMENT_ADDED` with actor, metadata, and timestamp.
* Activity history is **read-only**—protected against direct modification at both the API and Mongoose schema levels.

### Dashboard & Responsive Frontend
* **Live Aggregations:** Total Projects, Active Projects, My Open Tasks, Overdue Tasks, counts by status and priority, upcoming deadlines (next 7 days), and a **Team Workload Summary** table for Managers/Admins.
* **Modern UI/UX:** Built with React + Tailwind CSS, reusable UI primitives (`Button`, `Input`, `Badge`, `Modal`, `StateViews`), React Hook Form + Zod field-level validation, loading/empty/error states, 404 page, and a global React Error Boundary.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19 (Vite), React Router v7, Redux Toolkit, Axios, React Hook Form, Zod, Tailwind CSS v4, `@react-oauth/google`, Lucide React, React Hot Toast |
| **Backend** | Node.js (ES Modules), Express.js, MongoDB, Mongoose, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, Zod, `google-auth-library`, Helmet, CORS, Cookie Parser, Morgan |

---

## System Architecture

The backend follows a clean, layered architecture to separate HTTP transport concerns from business logic and database operations:

```text
Client (React + Redux + Axios)
        │
        ▼  (REST API + httpOnly JWT Cookie)
Express Routes (auth, projects, tasks, users, dashboard)
        │
        ▼  (authenticate -> authorize -> validate)
Controllers (req/res handling via asyncHandler)
        │
        ▼
Services (Business rules, RBAC checks, Activity logging, Aggregations)
        │
        ▼
Mongoose Models (Schemas, Hooks, Indexes) ──► MongoDB
```

All errors—including Mongoose `CastError`, duplicate keys (`11000`), validation errors, JWT errors, and Zod schema failures—flow into a **centralized error-handling middleware** that returns a consistent JSON payload and strips stack traces in production:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Valid email is required" }
  ]
}
```

---

## Folder Structure

```text
mern-project-manager/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                    # MongoDB connection
│   │   ├── models/
│   │   │   ├── User.js                  # User schema + bcrypt pre-save hook
│   │   │   ├── Project.js               # Project schema + owner-in-members hook
│   │   │   ├── Task.js                  # Task schema + search/filter indexes
│   │   │   ├── Comment.js               # Task comments schema
│   │   │   └── ActivityLog.js           # Immutable audit trail schema
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.js       # JWT verification (cookie/header)
│   │   │   ├── role.middleware.js       # RBAC authorization guard
│   │   │   ├── validate.middleware.js   # Zod validation (body, params, query)
│   │   │   └── error.middleware.js      # Centralized error handler
│   │   ├── validators/
│   │   │   ├── auth.validator.js
│   │   │   ├── project.validator.js
│   │   │   └── task.validator.js
│   │   ├── services/
│   │   │   ├── auth.service.js          # Local, Google, Facebook auth logic
│   │   │   ├── project.service.js       # Project CRUD, member mgmt, safe delete
│   │   │   ├── task.service.js          # Task CRUD, pagination, business rules
│   │   │   ├── activity.service.js      # Internal activity logger
│   │   │   └── dashboard.service.js     # MongoDB aggregation pipelines
│   │   ├── controllers/
│   │   │   ├── auth.controller.js
│   │   │   ├── project.controller.js
│   │   │   ├── task.controller.js
│   │   │   ├── user.controller.js
│   │   │   └── dashboard.controller.js
│   │   ├── routes/
│   │   │   ├── index.js                 # Route aggregator
│   │   │   ├── auth.routes.js
│   │   │   ├── project.routes.js
│   │   │   ├── task.routes.js
│   │   │   ├── user.routes.js
│   │   │   └── dashboard.routes.js
│   │   ├── utils/
│   │   │   ├── AppError.js
│   │   │   ├── asyncHandler.js
│   │   │   └── jwt.js
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js                 # Axios instance (withCredentials: true)
│   │   ├── app/
│   │   │   └── store.js                 # Redux Toolkit store
│   │   ├── features/
│   │   │   └── auth/authSlice.js        # Auth state & async thunks
│   │   ├── components/
│   │   │   ├── ui/                      # Button, Input, Badge, Modal, StateViews
│   │   │   ├── layout/                  # AppLayout, ProtectedRoute, RoleGuard, ErrorBoundary
│   │   │   └── auth/                    # SocialAuthButtons (Google & Facebook)
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── ProjectsPage.jsx
│   │   │   ├── ProjectDetailsPage.jsx
│   │   │   ├── MyTasksPage.jsx
│   │   │   ├── TaskDetailsPage.jsx
│   │   │   ├── TeamPage.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   └── NotFoundPage.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── vite.config.js
│   └── package.json
└── README.md
```

---

## Database Design & Indexing

* **`User`:** Unique index on `email`; index on `role`. `password` uses `select: false` so hashes are never returned by default.
* **`Project`:** Compound index on `{ owner: 1, status: 1 }` and index on `{ members: 1 }` for fast role-scoped project listing.
* **`Task`:** Compound indexes on `{ projectId: 1, status: 1 }` and `{ assignedTo: 1, status: 1, dueDate: 1 }` for dashboard metrics and overdue queries, plus a text index on `{ title: 'text', description: 'text' }`.
* **`Comment`:** Indexed on `taskId`.
* **`ActivityLog`:** Compound index on `{ taskId: 1, timestamp: -1 }` for chronological timelines. `updateOne` and `findOneAndUpdate` hooks reject modifications.

---

## Role-Based Access Control (RBAC) Matrix

| Capability | Admin | Manager | Member |
| :--- | :---: | :---: | :---: |
| View all workspace projects & tasks | ✅ | ❌ (Own/Member only) | ❌ (Member only) |
| Create / Edit / Delete projects | ✅ | ✅ (Own projects) | ❌ |
| Add / Remove project members | ✅ | ✅ (Own projects) | ❌ |
| Create tasks in accessible projects | ✅ | ✅ | ✅ |
| Reassign tasks to other project members | ✅ | ✅ | ❌ |
| Update tasks | ✅ | ✅ | ✅ (Assigned/Created only) |
| Delete tasks | ✅ | ✅ | ✅ (Created by self only) |
| View Team Members & Dashboard Team Summary | ✅ | ✅ | ❌ |
| Promote / Demote user roles | ✅ | ❌ | ❌ |

---

## Prerequisites

* **Node.js** `v18+` (tested on Node v22)
* **MongoDB** (Local Community Server or MongoDB Atlas cluster)
* **Google Cloud Console** OAuth 2.0 Client ID (for Google Login)
* **Meta for Developers** App ID & App Secret (for Facebook Login)

---

## OAuth Provider Setup (Google & Facebook)

### Google OAuth 2.0
1. Go to [Google Cloud Console](https://console.cloud.google.com/) → **APIs & Services → Credentials**.
2. Create an **OAuth 2.0 Client ID** (Application type: **Web application**).
3. Add `http://localhost:5173` under **Authorized JavaScript origins**.
4. Copy the **Client ID** into both `backend/.env` (`GOOGLE_CLIENT_ID`) and `frontend/.env` (`VITE_GOOGLE_CLIENT_ID`).

### Facebook Login
1. Go to [Meta for Developers](https://developers.facebook.com/) → **My Apps → Create App** (Consumer / Authenticate and request data).
2. Add the **Facebook Login** product and enable **Login with the JavaScript SDK**.
3. Add `http://localhost:5173` to **Allowed Domains for the JavaScript SDK**.
4. Copy the **App ID** and **App Secret** into `backend/.env` (`FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET`) and the **App ID** into `frontend/.env` (`VITE_FACEBOOK_APP_ID`).

---

## Local Installation & Setup

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd mern-project-manager
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env`:
```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/mern_project_manager
CLIENT_URL=http://localhost:5173

JWT_SECRET=replace_with_a_long_random_64_char_secret
JWT_EXPIRES_IN=7d

GOOGLE_CLIENT_ID=your_google_oauth_client_id
FACEBOOK_APP_ID=your_facebook_app_id
FACEBOOK_APP_SECRET=your_facebook_app_secret
```

Start the backend server:
```bash
npm run dev
```
Verify it is running at `http://localhost:5000/api/health`.

### 3. Frontend Setup
Open a new terminal:
```bash
cd frontend
npm install
cp .env.example .env
```

Edit `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
VITE_FACEBOOK_APP_ID=your_facebook_app_id
```

Start the frontend dev server:
```bash
npm run dev
```
Open `http://localhost:5173` in your browser. Register your first account—it will automatically be assigned the **Admin** role.

---

## API Reference

All responses follow a consistent JSON envelope:
* **Success:** `{ "success": true, "data": { ... } }`
* **Error:** `{ "success": false, "message": "...", "errors": [...] }`

### Auth & Users
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user with email & password |
| `POST` | `/api/auth/login` | Public | Authenticate with email & password |
| `POST` | `/api/auth/google` | Public | Verify Google ID token (`{ credential }`) and sign in |
| `POST` | `/api/auth/facebook` | Public | Verify Facebook access token (`{ accessToken }`) and sign in |
| `GET` | `/api/auth/me` | Private | Fetch currently authenticated user profile |
| `PUT` | `/api/auth/profile` | Private | Update name, avatar, or password |
| `POST` | `/api/auth/logout` | Private | Clear `httpOnly` auth cookie |
| `GET` | `/api/users` | Admin, Manager | List workspace users (supports `?search=&role=`) |
| `PATCH` | `/api/users/:id/role` | Admin | Update a user's role (`Admin`, `Manager`, `Member`) |

### Projects
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/projects` | Admin, Manager | Create a new project |
| `GET` | `/api/projects` | Private | List accessible projects (`?search=&status=&page=1&limit=10`) |
| `GET` | `/api/projects/:id` | Private | Get project details and members |
| `PUT` | `/api/projects/:id` | Admin, Manager | Update project fields |
| `DELETE` | `/api/projects/:id` | Admin, Manager | Delete project and safely cascade-delete tasks, comments & activity |
| `POST` | `/api/projects/:id/members` | Admin, Manager | Add a member (`{ userId }`) |
| `DELETE` | `/api/projects/:id/members/:userId` | Admin, Manager | Remove a member and unassign their open tasks |

### Tasks, Comments & Activity
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/tasks` | Private | Create a task in an accessible project |
| `GET` | `/api/tasks` | Private | Query tasks (`?search=&projectId=&assignedTo=&mine=true&status=&priority=&sortBy=dueDate&order=asc&page=1&limit=10`) |
| `GET` | `/api/tasks/:id` | Private | Get full task details |
| `PUT` | `/api/tasks/:id` | Private | Update task fields (enforces RBAC & business rules) |
| `PATCH` | `/api/tasks/:id/status` | Private | Transition task status |
| `DELETE` | `/api/tasks/:id` | Private | Delete task (Admin, Manager, or creator) |
| `POST` | `/api/tasks/:id/comments` | Private | Add a comment to an accessible task |
| `GET` | `/api/tasks/:id/comments` | Private | Fetch task comments |
| `GET` | `/api/tasks/:id/activity` | Private | Fetch read-only activity history |

### Dashboard
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/dashboard` | Private | Returns KPI cards, status/priority counts, upcoming due tasks, and team workload (Admin/Manager) |

---

## Business Rules & Validation

1. **Member-Only Assignment:** Tasks cannot be assigned to users who are not members of the task's project.
2. **Completion Guardrails:** A task cannot be marked `Completed` if:
   * It has no `assignedTo` user.
   * Its `description` is shorter than 5 characters.
   * Its current status is `Cancelled` (must be reopened first).
3. **Date Integrity:** Project `dueDate` must be on or after `startDate`.
4. **Immutable Audit Trail:** Activity records have no `PUT`/`PATCH`/`DELETE` endpoints and are locked at the Mongoose schema level.

---

## Security Highlights

* **Password Hashing:** `bcryptjs` with 12 salt rounds; password hashes are never serialized in API responses.
* **XSS & CSRF Mitigation:** JWTs are stored in `httpOnly`, `sameSite` cookies rather than `localStorage`.
* **HTTP Hardening:** `helmet` sets secure HTTP headers; `cors` restricts origins to `CLIENT_URL` with `credentials: true`.
* **Strict Input Validation:** Every route validates `body`, `params`, and `query` via Zod before hitting controllers.
* **No Information Leakage:** Production error responses never expose stack traces or internal secrets.

---

## Troubleshooting

* **`PathError: Missing parameter name at index 1: *` (Express 5):** Use `app.use((req, res, next) => ...)` instead of `app.all('*', ...)` for the 404 handler in `backend/src/app.js`.
* **`Cannot set property query` (Express 5):** In `validate.middleware.js`, use `Object.defineProperty(req, 'query', { value: result.data.query, writable: true, configurable: true, enumerable: true })`.
* **`Missing script: "dev"` in frontend:** Ensure `frontend/package.json` has `"type": "module"` and `"scripts": { "dev": "vite", "build": "vite build", "preview": "vite preview" }`.
* **CORS / Cookie not sent:** Verify `CLIENT_URL` in `backend/.env` matches your frontend URL (`http://localhost:5173`) without a trailing slash, and `withCredentials: true` is enabled in `frontend/src/api/axios.js`.

---

## Future Enhancements

* Refresh-token rotation flow with token revocation.
* Real-time task & comment updates via **Socket.IO**.
* Drag-and-drop **Kanban board** with persistent column ordering.
* Optimistic UI updates with automatic rollback on API failure.
* Automated unit & integration tests (Jest + Supertest) and **Docker Compose** setup.
=======
# TaskFlow
>>>>>>> 0155190e01c1fe96178ce443024f18375a06608b
