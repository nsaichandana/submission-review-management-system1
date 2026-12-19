# Submission Review Management System (ReviewFlow) — FSD-11

A full-stack MERN (MongoDB, Express.js, React, Node.js) workflow application designed to manage project/task submissions, peer evaluations, and controlled revision cycles with strict Role-Based Access Control (RBAC).

---

## Live Deployment & Repository Links

| Resource | URL |
| :--- | :--- |
| **Live Frontend (Vercel)** | https://submission-review-frontend-six.vercel.app/ |
| **Live Backend API (Render)** | https://submission-review-backend-e7g4.onrender.com |
| **Full-Stack Monorepo** | https://github.com/nsaichandana/submission-review-management-system1 |
| **Standalone Backend Repo** | https://github.com/nsaichandana/submission-review-backend |
| **Standalone Frontend Repo** | https://github.com/nsaichandana/submission-review-frontend |

---

> **Note:** The backend API is hosted on Render's free tier; the first request after a period of inactivity may take ~30–40 seconds to wake the server.

---

## 1. Project Overview & Core Workflow

The **Submission Review Management System (ReviewFlow)** streamlines how contributors submit deliverables and how reviewers evaluate, approve, or request revisions:

1. **Controlled Submission Lifecycle:** Contributors submit work (`title`, `description`, `contentUrl`), which starts in `PENDING` status and is locked from edits during active evaluation.
2. **Peer Evaluation & Mandatory Remarks:** Reviewers inspect contributors in a drill-down workspace, filter submissions by status, and either **Approve** (locking the entry permanently) or **Reject** with mandatory actionable remarks.
3. **Maximum 2 Resubmissions Rule:** Only `REJECTED` submissions can be edited and resubmitted by their original owner, strictly capped at **2 resubmission attempts** (`resubmissionCount <= 2`) at both the API controller and Mongoose schema layers.
4. **Chronological Attempt History:** Every review decision is recorded inside a `reviewHistory` audit log (`Attempt 1`, `Attempt 2`, etc.) so earlier rejections remain visible even after subsequent resubmissions or approvals.
5. **Adaptive Light/Dark UI:** Features a split-screen authentication experience and a persistent Light/Dark theme toggle across all workspaces.

### Submission State Lifecycle

```text
[Contributor Submits] ──▶ PENDING (Locked from contributor edits)
                             │
              ┌──────────────┴──────────────┐
              ▼                             ▼
          APPROVED                      REJECTED (Requires reviewer remarks)
  (Locked permanently;          (Unlocked for contributor edit & resubmission;
   no further actions)           strictly capped at max 2 attempts)
```

---

## 2. Screenshots

| Split-Screen Sign In | Contributor Workspace | Reviewer Evaluation View |
| :---: | :---: | :---: |
| ![Login](./screenshots/login.png) | ![Contributor](./screenshots/contributor.png) | ![Reviewer](./screenshots/reviewer.png) |

---

## 3. Tech Stack

* **Frontend:** React 19, Vite, React Router v7, Axios (with JWT request & `401` auto-logout response interceptors), Bootstrap 6, Custom CSS Variables
* **Backend:** Node.js, Express.js, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, Helmet, CORS, `express-rate-limit`
* **Database:** MongoDB Atlas & Mongoose ODM
* **Hosting & Deployment:** Vercel (Frontend SPA) & Render (Backend Web Service)

---

## 4. Project Structure

```text
submission-review-management-system1/
├── backend/
│   ├── config/
│   │   └── db.js                        # MongoDB Atlas connection handler
│   ├── controllers/
│   │   ├── authController.js            # User registration & email/username login
│   │   └── submissionController.js      # CRUD, contributor counts, review & resubmission rules
│   ├── middleware/
│   │   └── authMiddleware.js            # JWT verification (protect) & RBAC (authorizeRoles)
│   ├── models/
│   │   ├── User.js                      # User schema (CONTRIBUTOR / REVIEWER)
│   │   └── Submission.js                # Submission schema + resubmissionCount & reviewHistory
│   ├── routes/
│   │   ├── authRoutes.js                # /api/auth endpoints
│   │   └── submissionRoutes.js          # /api/submissions endpoints
│   └── server.js                        # Express app entry point, Helmet, CORS & error handler
├── frontend/
│   ├── public/                          # Static icons & favicon
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js                 # Axios instance + JWT & 401 auto-logout interceptors
│   │   ├── components/
│   │   │   ├── AuthHeroPanel.jsx        # Split-screen brand & live workflow preview panel
│   │   │   ├── Navbar.jsx               # Navigation bar with Light/Dark toggle & role badge
│   │   │   └── ProtectedRoute.jsx       # Role-based route guard
│   │   ├── context/
│   │   │   └── AuthContext.jsx          # Global auth & persistent Light/Dark theme state
│   │   ├── pages/
│   │   │   ├── Login.jsx                # Sign-in page (email or username)
│   │   │   ├── Register.jsx             # Contributor registration page
│   │   │   ├── ContributorDashboard.jsx # Submission creation, metrics & resubmission UI
│   │   │   └── ReviewerDashboard.jsx    # Contributor drill-down & evaluation UI
│   │   ├── App.jsx                      # Application router
│   │   ├── index.css                    # Light/Dark CSS variables & custom styles
│   │   └── main.jsx                     # React DOM entry point
│   ├── index.html
│   ├── package.json
│   └── vercel.json                      # SPA client-side routing rewrite
└── screenshots/                         # Application UI screenshots
```
---

## 5. User Roles & Permissions (RBAC)

| Role | Permissions & Capabilities |
| :--- | :--- |
| **CONTRIBUTOR** | Register & sign in; create new submissions (`PENDING`); view personal submission metrics, statuses, and reviewer remarks; edit & resubmit `REJECTED` submissions up to **2 times**; delete own submissions. |
| **REVIEWER** | Sign in; view all registered contributors with total and pending submission counts; drill down into any contributor's submissions; filter by status (`PENDING`, `APPROVED`, `REJECTED`); approve or reject (with mandatory remarks) non-approved entries. |

---

## 6. API Endpoints Reference

**Production Base URL:** `https://submission-review-backend-e7g4.onrender.com`

### Health & Authentication Routes (3 Endpoints)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Health check returning `{ "status": "OK", "message": "Submission Review API is running" }` [0.1.23] |
| `POST` | `/api/auth/register` | Public | Register a new user (`name`, `email`, `password`, `role`) |
| `POST` | `/api/auth/login` | Public | Authenticate via `identifier` (email or username) + `password` and receive JWT |

### Submission Routes (`/api/submissions` — 8 Endpoints)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/submissions` | `CONTRIBUTOR`, `ADMIN` | Create a new submission (`status: "PENDING"`, `resubmissionCount: 0`) |
| `GET` | `/api/submissions/my` | `CONTRIBUTOR`, `REVIEWER`, `ADMIN` | Retrieve logged-in contributor's submissions (or reviewer's evaluated items) |
| `GET` | `/api/submissions/contributors` | `REVIEWER`, `ADMIN` | List all contributors with `totalSubmissions` and `pendingCount` |
| `GET` | `/api/submissions` | `REVIEWER`, `ADMIN` | List submissions with optional `?submittedBy=<id>` and `?status=` filters |
| `GET` | `/api/submissions/:id` | Owner, `REVIEWER`, `ADMIN` | Get full details of a single submission |
| `PUT` | `/api/submissions/:id` | `CONTRIBUTOR` (Owner), `ADMIN` | Edit & resubmit a `REJECTED` submission (enforces max 2 resubmissions) |
| `PATCH` | `/api/submissions/:id/review` | `REVIEWER`, `ADMIN` | Approve or reject (requires `reviewComments`) and append to `reviewHistory` |
| `DELETE` | `/api/submissions/:id` | Owner, `ADMIN` | Delete a submission |

### Sample API Requests & Responses

#### Create Submission (`POST /api/submissions`)
**Request Body:**
```json
{
  "title": "JWT Authentication & RBAC Middleware",
  "description": "Implemented secure user login, password hashing with bcryptjs, and role-based route protection.",
  "contentUrl": "https://github.com"
}


### Sample API Requests & Responses

#### Create Submission (`POST /api/submissions`)
**Request Body:**
```json
{
  "title": "JWT Authentication & RBAC Middleware",
  "description": "Implemented secure user login, password hashing with bcryptjs, and role-based route protection.",
  "contentUrl": "https://github.com"
}
```
**Response (`201 Created`):**
```json
{
  "message": "Submission created successfully",
  "submission": {
    "_id": "6b20c2806dde6561d1f944a2",
    "title": "JWT Authentication & RBAC Middleware",
    "status": "PENDING",
    "resubmissionCount": 0,
    "reviewHistory": []
  }
}
```

#### Review Submission (`PATCH /api/submissions/:id/review`)
**Request Body:**
```json
{
  "status": "REJECTED",
  "reviewComments": "Please include live deployment URLs in the repository README."
}
```
**Response (`200 OK`):**
```json
{
  "message": "Submission reviewed successfully",
  "submission": {
    "_id": "6b20c2806dde6561d1f944a2",
    "status": "REJECTED",
    "reviewComments": "Please include live deployment URLs in the repository README.",
    "resubmissionCount": 0,
    "reviewHistory": [
      {
        "attempt": 1,
        "status": "REJECTED",
        "comments": "Please include live deployment URLs in the repository README."
      }
    ]
  }
}
```

---

## 7. Database Schema (MongoDB / Mongoose)

### `User` Collection
* `name` (String, required, trimmed)
* `email` (String, required, unique, lowercase)
* `password` (String, required, minlength: 6, `select: false`, hashed via `bcryptjs`)
* `role` (Enum: `"CONTRIBUTOR"` | `"REVIEWER"`, default: `"CONTRIBUTOR"`)
* `timestamps` (`createdAt`, `updatedAt`)

### `Submission` Collection
* `title` (String, required)
* `description` (String, required)
* `contentUrl` (String, required, validated HTTP/HTTPS URL)
* `status` (Enum: `"PENDING"` | `"APPROVED"` | `"REJECTED"` | `"CHANGES_REQUESTED"`, default: `"PENDING"`)
* `submittedBy` (ObjectId ref `User`, required)
* `reviewedBy` (ObjectId ref `User`, default: `null`)
* `reviewComments` (String, default: `""`)
* `resubmissionCount` (Number, default: `0`, min: `0`, max: `2`)
* `reviewHistory` (Array of `{ attempt, status, comments, reviewedAt }`)
* `timestamps` (`createdAt`, `updatedAt`)

---

## 8. Security & Validation Highlights

* **Authentication & Password Safety:** Passwords hashed with `bcryptjs` (`select: false` in Mongoose); stateless JWTs (`1d` expiry) verified via Bearer token middleware on all protected routes.
* **API Hardening:** `helmet` security headers, origin-restricted `cors`, `express-rate-limit` on `/api/auth` (20 attempts per 15 minutes), `10kb` JSON payload limit, and centralized Mongoose `CastError` / JWT error handling.
* **Client Session Handling:** Axios interceptors automatically attach Bearer tokens and clear expired sessions on `401 Unauthorized` responses.

---

## 9. Local Setup & Installation

### Prerequisites
* Node.js (v18+ recommended)
* MongoDB Atlas connection URI

### Backend Setup
```bash
cd backend
npm install
```
Create `backend/.env`:
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_super_secret_jwt_key
CLIENT_URL=http://localhost:5173
```
Start the backend server:
```bash
node server.js
```

### Frontend Setup
```bash
cd frontend
npm install
```
Create `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```
Start the Vite development server:
```bash
npm run dev
```

---

## 10. Demo Credentials for Evaluation

* **Reviewer Account:** `reviewer@example.com` / `password123`
* **Contributor Account:** Register any new account via `/register` (defaults to `CONTRIBUTOR`).
