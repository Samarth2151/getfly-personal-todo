# Getfly Technologies — Personal To-Do App

A private, multi-user task manager for keeping everyday work organized. Each account has its own task list, with due-date tracking, quick capture, search and filters, profile settings, and a light or dark theme.

## Project overview and features

- Register, sign in, and sign out with individual user accounts.
- Edit account name, email, and avatar color; change the account password.
- Create, view, edit, delete, complete, and reopen tasks.
- Record a title, optional description, low/medium/high priority, and due date and time.
- See pending, completed, overdue, and upcoming counts for the signed-in user. The upcoming window covers the next 48 hours.
- Search task titles and descriptions; filter by priority and status; sort by newest, due date, or priority.
- Add tasks with quick capture. Include `!low`, `!med`/`!medium`, or `!high` in the title to set priority; the token is removed from the saved title. If no due date is supplied, quick capture uses 6:00 PM local time today.
- Use keyboard shortcuts in the task workspace: `N` opens the create-task dialog, `/` focuses search, and `Escape` closes the dialog. `N` and `/` are ignored while typing in an input, text area, or select.
- Use the responsive layout on desktop or mobile, with a persisted light/dark theme.

## Tech stack

| Area | Technologies |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, React Router, Axios, Lucide React, React Hot Toast |
| Backend | Node.js, Express.js, Mongoose |
| Database | MongoDB |
| Authentication | JWT (`jsonwebtoken`) and salted password hashing (`bcryptjs`) |
| API hardening | Helmet, CORS, and rate limiting on authentication routes |

## Folder structure

```text
Getflytech/
├── .gitignore
├── README.md
├── server/
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   ├── server.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── taskController.js
│   ├── middleware/
│   │   ├── asyncHandler.js
│   │   └── auth.js
│   ├── models/
│   │   ├── Task.js
│   │   └── User.js
│   └── routes/
│       ├── authRoutes.js
│       └── taskRoutes.js
└── client/
    ├── .env.example
    ├── .gitignore
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── tailwind.config.js
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── api/
        │   ├── axios.js
        │   └── tasks.js
        ├── components/
        │   ├── AppLayout.jsx
        │   ├── AuthShell.jsx
        │   ├── ProtectedRoute.jsx
        │   └── tasks/
        │       ├── OverviewCards.jsx
        │       ├── QuickCaptureBar.jsx
        │       ├── TaskFilterBar.jsx
        │       ├── TaskItem.jsx
        │       └── TaskModal.jsx
        ├── context/
        │   ├── AuthContext.jsx
        │   └── ThemeContext.jsx
        ├── pages/
        │   ├── DashboardPage.jsx
        │   ├── LoginPage.jsx
        │   ├── ProfilePage.jsx
        │   └── RegisterPage.jsx
        └── utils/
            └── taskHelpers.js
```

## User accounts and strict task privacy

Each person registers and authenticates as a separate account. Passwords are salted and hashed before storage. Protected API routes use a signed bearer token to identify the current user; the client does not choose an owner ID when creating or querying tasks.

Task ownership is enforced by the backend at each task route's query or document lookup:

- The task list and account-wide statistics query with `user: req.userId`.
- New tasks are created with `user: req.userId` from the authenticated request.
- Update, toggle, and delete lookups include both the requested task ID and the authenticated owner, equivalent to `{ _id: req.params.id, user: req.userId }`.
- A task outside the current account is treated as not found. User IDs in request bodies or query strings are not used to select task ownership.

There is no admin login, task sharing, or task assignment. Users can access and manage only their own tasks.

## API routes

The backend listens on port `5000` by default. Routes are prefixed with `/api`.

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health check |
| `POST` | `/api/auth/register` | Public | Create an account |
| `POST` | `/api/auth/login` | Public | Sign in and receive a token |
| `GET` | `/api/auth/me` | Authenticated | Return the current account |
| `PUT` | `/api/auth/profile` | Authenticated | Update name, email, or avatar color |
| `PUT` | `/api/auth/password` | Authenticated | Change password |
| `GET` | `/api/tasks` | Authenticated | List/filter/sort tasks and return account-wide stats |
| `POST` | `/api/tasks` | Authenticated | Create a task |
| `PUT` | `/api/tasks/:id` | Authenticated | Edit a task |
| `PATCH` | `/api/tasks/:id/toggle` | Authenticated | Complete or reopen a task |
| `DELETE` | `/api/tasks/:id` | Authenticated | Delete a task |

## Local setup and running instructions

Prerequisites: Node.js with npm, and a MongoDB database available to the backend (local MongoDB or MongoDB Atlas).

### Backend

In a terminal from the project root:

```powershell
cd server
npm install
Copy-Item .env.example .env
```

Edit `server/.env` with your MongoDB connection string and a strong, private JWT secret. Then start the API in development mode:

```powershell
npm run dev
```

For a normal start instead, use:

```powershell
npm start
```

The API uses `PORT` (default `5000`) and allows the configured client origin. Keep the API terminal running while using the frontend.

### Frontend

Open a second terminal from the project root:

```powershell
cd client
npm install
Copy-Item .env.example .env
npm run dev
```

Vite serves the client at `http://localhost:5173` by default. To create and verify the production bundle, run from `client/`:

```powershell
npm run build
```

## Environment variables

Copy the relevant `.env.example` file to `.env` for local development. The example files contain placeholders and local development defaults only. Do not commit `.env` files or put production secrets in the README.

### Backend (`server/.env`)

| Variable | Example value | Purpose |
| --- | --- | --- |
| `PORT` | `5000` | Port used by the Express API |
| `MONGO_URI` | `your_mongodb_atlas_connection_string` | MongoDB connection string; replace with your private database URI |
| `JWT_SECRET` | `replace_with_a_strong_random_secret` | Private signing secret for authentication tokens |
| `CLIENT_URL` | `http://localhost:5173` | Allowed frontend origin; multiple origins may be comma-separated |

### Frontend (`client/.env`)

| Variable | Example value | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:5000/api` | Base URL used by the Axios API client |

## Live deployment and screenshots

Deployment targets are reserved for the assignment submission. Replace these placeholders when the services are deployed.

- **Vercel frontend URL:** Pending deployment
- **Render backend URL:** Pending deployment

### Application screenshots

Add screenshots here after deployment (for example, the login screen, task workspace, and profile settings).

<!-- Add screenshot links or images here after deployment. -->
