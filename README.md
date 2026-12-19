# Campus Connect 🎓

> **Project Status:** Backend **Completed** · Frontend **In Progress** (Auth & Q&A Forum live; Documents, CampusBuzz feed, and Profile/Follow UI currently being built)

A full-stack campus networking, resource-sharing, and academic Q&A platform built with the MERN stack. It provides a secure MVC REST API powered by Node.js, Express 5, and MongoDB alongside a React 19 + Vite client designed to help students ask branch-specific doubts, share course documents, and stay connected across campus.

---

## 🛠️ Tech Stack

**Backend**
* **Runtime & Framework:** Node.js, Express.js (`^5.2.1`)
* **Database:** MongoDB & Mongoose (`^9.7.4`, DB name: `CAMPUS_CONNECT`)
* **Authentication & Security:** JWT (`jsonwebtoken` access & refresh tokens), `bcrypt`, `cookie-parser`, `cors`
* **File Uploads & Media:** Multer (10 MB limit) & Cloudinary
* **Architecture:** MVC (Models, Controllers, Routes, Middlewares, Utils)

**Frontend (`Frontend/Campus-Connect`)**
* **Framework & Build:** React 19, Vite
* **Styling & Icons:** Tailwind CSS v4, `lucide-react`
* **Routing & State:** React Router v7, TanStack Query v5, React Context (`AuthContext`)
* **HTTP Client:** Axios (with `withCredentials`, response unwrapping, and `401` token-refresh queue)

---

## ✨ Features & Status

### Backend API — 35 REST Endpoints · 6 Mongoose Models
* **Authentication & Account Management:** Register (optional avatar upload), login (username or email), logout, JWT access/refresh token rotation via `httpOnly` cookies or `Authorization: Bearer`, profile updates, password changes, and cascading account deletion (MongoDB + Cloudinary).
* **Follow System:** Follow/unfollow toggle (self-follow prevented, unique compound index on `{ follower, following }`) plus paginated followers and following lists.
* **Academic Q&A Forum:** Full CRUD for questions and nested answers (`mergeParams`), branch/topic/status filtering, case-insensitive escaped title search, pagination, atomic upvote toggles, and asker-only `Solved`/`Unsolved` toggle.
* **Course Documents:** Upload documents (PDFs/notes/media via Multer + Cloudinary) tagged with `courseCode` and `branch`, browse with search/filters/pagination, and owner-only deletion with Cloudinary cleanup.
* **CampusBuzz Feed:** Microblog posts (500-character limit) with full CRUD, pagination, and like toggles.
* **Unified User Activity:** Parallelized activity lookup (`Promise.all`) returning a user's paginated questions, answers, documents, and CampusBuzz posts, plus profile stats.
* **Consistent Error/Response Contract:** Standardized `ApiResponse`, `ApiError`, and centralized Express error middleware.

### Frontend Client — In Progress
* **Auth Flows:** Login & Registration (with optional avatar preview and auto-login), session persistence, protected & public-only routes, and automatic `401` token refresh queue.
* **Q&A Forum:** Question listing with branch pill strip, debounced search & topic filters, status filter synced to URL query params, and pagination.
* **Question & Answer Management:** Ask/Edit question form, detail page, `Solved`/`Unsolved` toggle, answer creation, inline editing, confirmation delete dialogs, and optimistic upvote toggles with rollback via TanStack Query.
* **App Shell:** Collapsible sidebar, navbar, basic authenticated home view, and 404 page.
* **Documents UI:** Upload form, course-code/branch filtering, and document preview/delete screens.
* **CampusBuzz Feed UI:** Post composer, paginated feed, edit/delete actions, and like toggles.
* **Profiles & Settings UI:** User profile view with stats, follow/followers/following lists, activity tabs, edit profile, change password, and account deletion screens.

**Supported Branches:** `CSE`, `ECE`, `MECH`, `CIVIL`, `EEE`, `CHEM`, `MME`, `BIOTECH`

---

## 📡 API Reference

Protected routes accept the access token via either the `accessToken` `httpOnly` cookie or an `Authorization: Bearer <token>` header.

### Users & Follows — `/api/v2/users` (13 endpoints)
| Method | Route | Auth | Description |
| :--- | :--- | :---: | :--- |
| `POST` | `/register` | Public | Register a user (`multipart/form-data`, optional `avatarImage`) |
| `POST` | `/login` | Public | Log in with email/username and password |
| `POST` | `/logout` | Required | Log out and clear refresh token |
| `POST` | `/refresh-token` | Public | Rotate access & refresh tokens (cookie or body) |
| `GET` | `/me` | Required | Get the currently authenticated user |
| `PATCH` | `/update-profile` | Required | Update `fullName`, `branch`, or `avatarImage` |
| `PATCH` | `/change-password` | Required | Change password using `oldPassword` and `newPassword` |
| `DELETE` | `/delete-account` | Required | Password-verified cascading delete of user, data & Cloudinary files |
| `GET` | `/:id/profile` | Public | Get public user profile and counts |
| `GET` | `/:id/activity` | Public | Get paginated questions, answers, documents & posts |
| `POST` | `/:id/follow` | Required | Toggle follow/unfollow on another user |
| `GET` | `/:id/followers` | Public | List paginated followers |
| `GET` | `/:id/following` | Public | List paginated following |

### Questions — `/api/questions` (7 endpoints)
| Method | Route | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/` | Public | List questions (`search`, `branch`, `topic`, `status`, `page`, `limit`) |
| `POST` | `/` | Required | Create a new question |
| `GET` | `/:id` | Public | Fetch a single question by ID |
| `PATCH` | `/:id` | Required | Update a question (asker only) |
| `DELETE` | `/:id` | Required | Delete a question and its answers (asker only) |
| `POST` | `/:id/upvote` | Required | Toggle upvote on a question |
| `PATCH` | `/:id/solve` | Required | Toggle `Solved` / `Unsolved` status (asker only) |

### Answers — `/api/questions/:questionId/answers` (5 endpoints)
| Method | Route | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/` | Public | List paginated answers for a question |
| `POST` | `/` | Required | Post an answer to a question |
| `PATCH` | `/:id` | Required | Edit an answer (author only) |
| `DELETE` | `/:id` | Required | Delete an answer (author only) |
| `POST` | `/:id/upvote` | Required | Toggle upvote on an answer |

### Documents — `/api/documents` (4 endpoints)
| Method | Route | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/` | Public | List documents (`search`, `branch`, `courseCode`, `page`, `limit`) |
| `GET` | `/:id` | Public | Fetch a single document by ID |
| `POST` | `/upload` | Required | Upload a file (`multipart/form-data`, field `file`, max 10 MB) |
| `DELETE` | `/:id` | Required | Delete document from Cloudinary & MongoDB (uploader only) |

### CampusBuzz — `/api/campusbuzz` (6 endpoints)
| Method | Route | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/` | Public | List paginated CampusBuzz posts |
| `GET` | `/:id` | Public | Fetch a single post by ID |
| `POST` | `/` | Required | Create a post (max 500 characters) |
| `PATCH` | `/:id` | Required | Update a post (author only) |
| `DELETE` | `/:id` | Required | Delete a post (author only) |
| `POST` | `/:id/like` | Required | Toggle like on a post |

---

## 📂 Project Structure

```text
Campus-Connect/
├── Backend/
│   ├── src/
│   │   ├── controllers/   # user, question, answer, document, campusbuzz
│   │   ├── db/            # MongoDB connection setup
│   │   ├── middlewares/   # JWT verification & Multer disk storage
│   │   ├── models/        # User, Follow, Question, Answer, Document, CampusBuzz
│   │   ├── routes/        # Express routers (incl. nested answer router)
│   │   ├── utils/         # ApiError, ApiResponse, asyncHandler, cloudinary, helpers
│   │   ├── app.js         # Middleware, CORS, route mounting & error handler
│   │   ├── constants.js   # Database name
│   │   └── index.js       # Entry point
│   ├── env.sample
│   └── package.json
└── Frontend/
    └── Campus-Connect/
        ├── src/
        │   ├── api/        # Axios instance + auth, questions & answers API modules
        │   ├── components/ # common, layout (Navbar/Sidebar) & reusable ui primitives
        │   ├── constants/  # branches, queryKeys, routes
        │   ├── context/    # AuthContext
        │   ├── features/   # auth, questions & answers hooks/components
        │   ├── hooks/      # useAuth, useDebounce
        │   ├── lib/        # queryClient, utility helpers
        │   ├── pages/      # Home, Login, Register, Questions, QuestionDetail, AskQuestion, NotFound
        │   └── routes/     # AppRoutes, ProtectedRoute, PublicOnlyRoute
        ├── .env.example
        ├── vite.config.js
        └── package.json
```

---

## 🚀 Getting Started (Local Development)

### Prerequisites
* **Node.js** (v18+ recommended)
* **MongoDB** (local instance or MongoDB Atlas cluster)
* **Cloudinary** account (for avatar & document uploads)

### 1. Clone the Repository
```bash
git clone https://github.com/Shivaganesh092007/Campus-Connect.git
cd Campus-Connect
```

### 2. Backend Setup
```bash
cd Backend
npm install
cp env.sample .env
```

Fill in `Backend/.env` using `env.sample`:
```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
ACCESS_TOKEN_SECRET=your_access_token_secret
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRY=10d
CORS_ORIGIN=http://localhost:5173
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
NODE_ENV=development
```

> **Note:** Setting `PORT=3000` matches the Vite dev proxy in `Frontend/Campus-Connect/vite.config.js` (if `PORT` is omitted, the server defaults to `8000`). Make sure `Backend/public/temp` exists locally so Multer can stage uploads before sending them to Cloudinary.

Start the backend server:
```bash
npm start
```

### 3. Frontend Setup
Open a new terminal from the repository root:
```bash
cd Frontend/Campus-Connect
npm install
cp .env.example .env
```

By default, `.env.example` sets:
```env
VITE_API_URL=/api
```
This routes API calls through Vite's dev proxy to `http://localhost:3000`.

Start the Vite dev server:
```bash
npm run dev
```
The frontend runs at `http://localhost:5173` (default `CORS_ORIGIN` in `Backend/src/app.js`).

---

## 🗺️ Roadmap

* Complete the remaining frontend screens (**Documents**, **CampusBuzz feed**, and **User Profiles / Follow / Settings**).
* Add production deployment links (Render / Vercel) once frontend screens are complete.
* Explore real-time notifications (e.g., Socket.io) for answers, upvotes, and follows.
