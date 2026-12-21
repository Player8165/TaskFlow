# TaskFlow — MERN Stack Todo & Team Project Management System

TaskFlow is a production-style **MERN Stack Todo & Team Project Management System** built with **React.js, Node.js, Express.js, and MongoDB/Mongoose**. Designed to go beyond a basic CRUD demo, it features Email/Password, Google, and Facebook OAuth authentication, per-tab multi-session support, backend-enforced Role-Based Access Control (RBAC), project and task lifecycle management, drag-and-drop Kanban boards with optimistic UI rollback, server-side search/filter/sort/pagination, task comments, immutable project & task activity history, 6 live-preview themes, and live dashboard aggregations.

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
10. [Deploying to Vercel (Services Mode)](#deploying-to-vercel-services-mode)
11. [Testing](#testing)
12. [API Reference](#api-reference)
13. [Business Rules & Validation](#business-rules--validation)
14. [Security Highlights](#security-highlights)
15. [Troubleshooting](#troubleshooting)

---

## Key Features

### Authentication & Multi-Session Support
* **Email & Password Auth:** Secure registration and login with `bcryptjs` password hashing (12 salt rounds).
* **Social Login (OAuth 2.0):** Working **Continue with Google** (verified server-side via `google-auth-library`) and **Continue with Facebook** (full-page OAuth 2.0 redirect code exchange verified server-side via Meta Graph API `debug_token` and `/me`, with graceful fallback when `email` is omitted).
* **Multi-Tab Parallel Sessions:** Combines `HttpOnly` JWT cookies with per-tab `sessionStorage` Bearer tokens (`Authorization: Bearer <token>`) so you can test **Admin**, **Manager**, and **Member** accounts simultaneously in 3 separate tabs of the same browser, surviving refreshes.
* **Role System:** Supports `Admin`, `Manager`, and `Member` roles enforced strictly on the backend. The first registered user is automatically promoted to `Admin`; subsequent users default to `Member`.
* **Profile & Avatars:** Users can update their name, avatar URL (with live preview and clickable full-size lightbox modal), and password (for local accounts). Circular avatars with initials fallback render across the sidebar, profile, team list, project cards, and comments.
* **Public Legal Pages:** Dedicated `/privacy-policy`, `/terms-of-service`, and `/data-deletion` pages tailored for Meta & Google OAuth verification.

### Project Management
* Full CRUD operations for projects (`name`, `description`, `owner`, `members`, `status`, `startDate`, `dueDate`).
* Project statuses: `Active`, `On Hold`, `Completed`, `Archived`.
* Managers and Admins can add/remove members from both the Create/Edit Project modal and Project Details; all roles (Admin, Manager, Member) can inspect project members via the card avatar strip and Members modal.
* Removing a member automatically unassigns their open tasks in that project.
* **Safe Project Deletion:** Deleting a project cleanly cascades to remove all associated tasks, comments, and activity logs.

### Todo / Task Management & Kanban
* Full CRUD + dedicated status transition endpoint (`PATCH /api/tasks/:id/status`).
* Task statuses: `Todo`, `In Progress`, `Review`, `Completed`, `Cancelled`.
* Priorities: `Low`, `Medium`, `High`, `Critical`.
* **List & Drag-and-Drop Kanban Views:** Available on both **Project Details** and **My Tasks**, featuring optimistic UI updates with automatic rollback on API failure.
* **My Tasks Controls:** Quick filter pills (`All`, `Open`, `Overdue`, `Completed`), project/status/priority filters, search, sorting, inline status & priority dropdowns, and Add/Edit/Delete task modals.
* **Domain Rules:** Prevents assigning tasks to non-project members and blocks marking tasks `Completed` if completion rules fail.

### Comments & Immutable Activity History
* Users can comment on any task within projects they can access.
* Automatically records `TASK_CREATED`, `TASK_ASSIGNED`, `STATUS_CHANGED`, `PRIORITY_CHANGED`, `TASK_UPDATED`, and `COMMENT_ADDED` with actor, metadata, and timestamp.
* **Task & Project Activity Views:** View per-task activity on Task Details or filterable project-wide activity (`GET /api/projects/:id/activity`) inside Project Details.
* Activity history is **read-only**—protected against direct modification at both the API and Mongoose schema levels.

### Dashboard, Themes & Responsive UI
* **Live Aggregations:** Total Projects, Active Projects, My Open Tasks, Overdue Tasks, visual progress bars by status and priority, upcoming deadlines (next 7 days), and a **Team Workload Summary** table for Managers/Admins.
* **6 Dynamic Themes:** Switch between **Peacock Spruce**, **Midnight Indigo**, **Sunset Terracotta**, **Royal Plum**, **Ocean Cobalt**, and **Emerald Botanical** with live hover preview and animated transitions.
* **Performance:** Route-level code splitting (`React.lazy`), vendor chunking, in-memory SWR caching with background revalidation, and idle chunk/data prefetching.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19 (Vite), React Router v7, Redux Toolkit, Axios, React Hook Form, Zod, Tailwind CSS v4, `@react-oauth/google`, Lucide React, React Hot Toast |
| **Backend** | Node.js (ES Modules), Express 5, MongoDB, Mongoose 9, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, Zod, `google-auth-library`, Helmet, CORS, Cookie Parser, Morgan |
| **Deployment** | Vercel Services (single project with `backend` Express service + `frontend` Vite service) & MongoDB Atlas |

---

## System Architecture

```text
Client (React + Redux + Axios + SWR Cache)
        │
        ▼  (REST API: /api/* + Bearer Token / HttpOnly JWT Cookie)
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

All errors—including Mongoose `CastError`, duplicate keys (`11000`), validation errors, JWT errors, and Zod schema failures—flow into a **centralized error-handling middleware** that strips stack traces in production.

---

## Folder Structure

```text
mern-stack/
├── backend/
│   ├── src/
│   │   ├── config/db.js                 # Cached MongoDB connection (serverless-safe)
│   │   ├── models/                      # User, Project, Task, Comment, ActivityLog
│   │   ├── middlewares/                 # auth, role, validate (Zod), errorHandler
│   │   ├── validators/                  # auth, project, task Zod schemas
│   │   ├── services/                    # auth, project, task, activity, dashboard
│   │   ├── controllers/                 # auth, project, task, user, dashboard
│   │   ├── routes/                      # Express route aggregator & module routes
│   │   ├── utils/                       # AppError, asyncHandler, jwt
│   │   ├── app.js                       # Express app + CORS/Helmet/DB middleware
│   │   └── server.js                    # Local server entrypoint
│   ├── tests/api.test.js                # Node test runner suite (npm test)
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/favicon.svg
│   ├── src/
│   │   ├── api/axios.js                 # Axios instance + per-tab Bearer interceptor
│   │   ├── app/store.js                 # Redux Toolkit store
│   │   ├── features/auth/authSlice.js   # Auth thunks + per-tab sessionStorage state
│   │   ├── utils/cache.js               # In-memory SWR cache utility
│   │   ├── components/
│   │   │   ├── ui/                      # Avatar, Badge, Button, Input, Modal, StateViews, ThemeSwitcher
│   │   │   ├── layout/                  # AppLayout, LegalLayout, ProtectedRoute, RoleGuard, ErrorBoundary
│   │   │   └── auth/                    # SocialAuthButtons (Google & Facebook OAuth)
│   │   ├── pages/                       # Login, Register, Dashboard, Projects, ProjectDetails,
│   │   │                                # MyTasks, TaskDetails, Team, Profile, Legal & 404 pages
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css                    # Tailwind v4 @theme inline + 6 color themes
│   ├── .env.example
│   ├── vite.config.js                   # Dev /api proxy + manualChunks
│   └── package.json
├── .gitignore
├── package.json
├── vercel.json                          # Vercel Services config (frontend + backend)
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
| View project members & project activity | ✅ | ✅ (Accessible) | ✅ (Accessible) |
| Create tasks in accessible projects | ✅ | ✅ | ✅ |
| Reassign tasks to other project members | ✅ | ✅ | ❌ |
| Update tasks | ✅ | ✅ | ✅ (Assigned/Created only) |
| Delete tasks | ✅ | ✅ | ✅ (Created by self only) |
| View Team Members & Dashboard Team Summary | ✅ | ✅ | ❌ |
| Add team members & update user roles | ✅ | ❌ | ❌ |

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
3. Add `http://localhost:5173` and your Vercel URL (`https://<your-app>.vercel.app`) under **Authorized JavaScript origins**.
4. Set `GOOGLE_CLIENT_ID` in `backend/.env` and `VITE_GOOGLE_CLIENT_ID` in `frontend/.env`.

### Facebook Login (OAuth 2.0 Redirect Flow)
1. Go to [Meta for Developers](https://developers.facebook.com/) → **My Apps → Create App**.
2. Add the **Facebook Login** product and enable **Client OAuth Login** and **Web OAuth Login**.
3. Under **Facebook Login → Settings → Valid OAuth Redirect URIs**, add:
   * `http://localhost:5173/login`
   * `https://<your-app>.vercel.app/login`
4. Under **App Settings → Basic**, configure **App Domains**, **Privacy Policy URL** (`/privacy-policy`), **Terms of Service URL** (`/terms-of-service`), and **User Data Deletion URL** (`/data-deletion`).
5. Set `FACEBOOK_APP_ID` & `FACEBOOK_APP_SECRET` in `backend/.env` and `VITE_FACEBOOK_APP_ID` in `frontend/.env`.

---

## Local Installation & Setup

### 1. Clone & Install
```bash
git clone <your-repo-url>
cd "MERN STACK"
npm run install:all
```

### 2. Backend Environment (`backend/.env`)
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
cd backend
npm run dev
```
Verify health at `http://localhost:5000/api/health`.

### 3. Frontend Environment (`frontend/.env`)
```env
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
VITE_FACEBOOK_APP_ID=your_facebook_app_id
```

Start the frontend dev server (Vite automatically proxies `/api` to `http://localhost:5000`):
```bash
cd frontend
npm run dev
```
Open `http://localhost:5173`. Register your first account—it is automatically assigned the **Admin** role.

---

## Deploying to Vercel (Services Mode)

The root [vercel.json](vercel.json) configures **Vercel Services** with both `backend` (`express`, entrypoint `src/app.js`) and `frontend` (`vite`, `dist` with SPA fallback rewrites) on the same domain.

1. Import the repository root in Vercel (leave **Root Directory** blank).
2. Set the following in **Vercel → Project Settings → Environment Variables**:
   * `NODE_ENV=production`
   * `MONGO_URI=<MongoDB Atlas SRV string with 0.0.0.0/0 network access>`
   * `JWT_SECRET=<long random hex secret>`
   * `JWT_EXPIRES_IN=7d`
   * `CLIENT_URL=https://<your-app>.vercel.app`
   * `GOOGLE_CLIENT_ID`, `FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET`
   * `VITE_GOOGLE_CLIENT_ID`, `VITE_FACEBOOK_APP_ID`
3. Deploy (or run `vercel dev` locally to test both services together).

---

## Testing

Run backend unit & integration tests (Node built-in test runner):
```bash
cd backend
npm test
```

Build and verify the frontend bundle:
```bash
npm run build --prefix frontend
```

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
| `POST` | `/api/auth/facebook` | Public | Exchange OAuth `code` (`{ code, redirectUri }`) or verify `accessToken` |
| `GET` | `/api/auth/me` | Private | Fetch currently authenticated user profile |
| `PUT` | `/api/auth/profile` | Private | Update name, avatar, or password |
| `POST` | `/api/auth/logout` | Private | Clear `httpOnly` auth cookie |
| `GET` | `/api/users` | Admin, Manager | List workspace users (supports `?search=&role=`) |
| `POST` | `/api/users` | Admin | Create/invite a team member (`name`, `email`, `role`) |
| `PATCH` | `/api/users/:id/role` | Admin | Update a user's role (`Admin`, `Manager`, `Member`) |

### Projects
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/projects` | Admin, Manager | Create a new project |
| `GET` | `/api/projects` | Private | List accessible projects (`?search=&status=&page=1&limit=10`) |
| `GET` | `/api/projects/:id` | Private | Get project details and members |
| `GET` | `/api/projects/:id/activity` | Private | Get project-wide immutable activity feed (`?action=&limit=`) |
| `PUT` | `/api/projects/:id` | Admin, Manager | Update project fields and members |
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
| `GET` | `/api/tasks/:id/activity` | Private | Fetch read-only task activity history |

### Dashboard & Health
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/dashboard` | Private | Returns KPI cards, status/priority counts, upcoming due tasks, and team workload (Admin/Manager) |
| `GET` | `/api/health` | Public | Returns service & MongoDB connection state |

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
* **XSS & CSRF Mitigation:** JWTs are stored in `httpOnly`, `sameSite` cookies (with per-tab `sessionStorage` Bearer tokens for multi-tab testing rather than `localStorage`).
* **HTTP Hardening:** `helmet` (with `same-origin-allow-popups` for Google OAuth) and dynamic `cors` origin allowlisting.
* **Strict Input Validation:** Every route validates `body`, `params`, and `query` via Zod before hitting controllers.
* **No Information Leakage:** Production error responses never expose stack traces or internal secrets.

---

## Troubleshooting

* **`PathError: Missing parameter name at index 1: *` (Express 5):** Use `app.use((req, res, next) => ...)` instead of `app.all('*', ...)` for the 404 handler in `backend/src/app.js`.
* **`Cannot set property query` (Express 5):** In `validate.middleware.js`, use `Object.defineProperty(req, 'query', { value: result.data.query, writable: true, configurable: true, enumerable: true })`.
* **Mongoose 9 `next is not a function`:** Mongoose 9 removed callback `next` from schema `pre()` hooks; use `async function ()` or throw synchronously instead.
* **CORS / Cookie issues:** Verify `CLIENT_URL` in `backend/.env` / Vercel env vars matches your frontend origin without a trailing slash, and `withCredentials: true` is enabled in `frontend/src/api/axios.js`.
